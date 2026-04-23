"""
utils.py — Core NLP utilities for the Intelligent Document Search Engine

Pipeline: Upload → Extract → Clean → Chunk → Embed → FAISS.add() → Save → Load → Search

Key fixes vs previous version:
  - Absolute paths anchored to this file's directory (no working-dir surprises)
  - Metadata stored as JSON (not pickle) — portable and inspectable
  - Integrity check: index + metadata are always in sync on load
  - np.ascontiguousarray() before index.add() — prevents FAISS C-extension crashes
  - Verbose logging at every stage so you can see exactly where things stand
"""

import io
import os
import re
import json
import logging
from pathlib import Path
from typing import List, Tuple, Dict, Optional

import faiss
import numpy as np
import PyPDF2
from sentence_transformers import SentenceTransformer

# ─── Logging ─────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)

# ─── Constants ────────────────────────────────────────────────────────────────
MODEL_NAME       = "all-MiniLM-L6-v2"
CHUNK_SIZE_WORDS = 250   # target words per chunk  (200-300 range)
CHUNK_OVERLAP    = 30    # word overlap between consecutive chunks
EMBEDDING_DIM    = 384   # all-MiniLM-L6-v2 output dimension

# Persist files in the same directory as this script — never relative to CWD
_HERE         = Path(__file__).parent.resolve()
INDEX_PATH    = str(_HERE / "faiss.index")
METADATA_PATH = str(_HERE / "metadata.json")

# ─── Singleton model ──────────────────────────────────────────────────────────
_model: Optional[SentenceTransformer] = None


def get_model() -> SentenceTransformer:
    """Load and cache the SentenceTransformer model (singleton pattern)."""
    global _model
    if _model is None:
        logger.info(f"[MODEL] Loading '{MODEL_NAME}' ...")
        _model = SentenceTransformer(MODEL_NAME)
        logger.info(f"[MODEL] Loaded successfully. Embedding dim = {EMBEDDING_DIM}")
    return _model


# ─── Text Extraction ──────────────────────────────────────────────────────────

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract plain text from raw PDF bytes using PyPDF2."""
    parts = []
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        total_pages = len(reader.pages)
        logger.info(f"[PDF] {total_pages} pages found.")
        for i, page in enumerate(reader.pages):
            text = page.extract_text()
            if text and text.strip():
                parts.append(text.strip())
    except Exception as exc:
        raise ValueError(f"PyPDF2 extraction failed: {exc}") from exc

    full = "\n".join(parts)
    if not full.strip():
        raise ValueError(
            "No readable text extracted from PDF. "
            "It may be a scanned / image-only PDF (OCR not supported)."
        )
    logger.info(f"[PDF] Extracted {len(full)} characters.")
    return full


def extract_text_from_txt(file_bytes: bytes) -> str:
    """Decode TXT bytes trying multiple encodings."""
    for enc in ("utf-8", "utf-8-sig", "latin-1", "cp1252"):
        try:
            text = file_bytes.decode(enc)
            logger.info(f"[TXT] Decoded with '{enc}', {len(text)} characters.")
            return text
        except (UnicodeDecodeError, LookupError):
            continue
    raise ValueError("Cannot decode TXT file — unsupported encoding.")


def extract_text(file_bytes: bytes, filename: str) -> str:
    """Dispatch to the correct extractor based on file extension."""
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext == ".txt":
        return extract_text_from_txt(file_bytes)
    raise ValueError(f"Unsupported file type '{ext}'. Only .pdf and .txt are accepted.")


# ─── Text Cleaning ────────────────────────────────────────────────────────────

def clean_text(text: str) -> str:
    """Collapse whitespace and strip non-ASCII noise."""
    text = re.sub(r'[ \t]+', ' ', text)        # multiple spaces/tabs → single space
    text = re.sub(r'\n{3,}', '\n\n', text)     # 3+ newlines → 2
    text = re.sub(r'[^\x00-\x7F]', ' ', text) # non-ASCII → space
    return text.strip()


# ─── Chunking ─────────────────────────────────────────────────────────────────

def chunk_text(
    text: str,
    chunk_size: int = CHUNK_SIZE_WORDS,
    overlap: int = CHUNK_OVERLAP,
) -> List[str]:
    """
    Split text into overlapping word-based chunks.

    Chunk size: ~250 words (200-300 range).
    Overlap   : 30 words so context is preserved across boundaries.
    """
    words = text.split()
    if not words:
        logger.warning("[CHUNK] Input text produced 0 words after split.")
        return []

    chunks: List[str] = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunk = " ".join(words[start:end]).strip()
        if chunk:
            chunks.append(chunk)
        if end >= len(words):
            break
        start += chunk_size - overlap   # slide with overlap

    logger.info(f"[CHUNK] {len(words)} words → {len(chunks)} chunks "
                f"(size={chunk_size}, overlap={overlap}).")
    return chunks


# ─── Embedding Generation ─────────────────────────────────────────────────────

def generate_embeddings(texts: List[str]) -> np.ndarray:
    """
    Generate L2-normalised sentence embeddings.

    Returns a contiguous float32 numpy array of shape (N, 384).
    normalize_embeddings=True → cosine similarity == inner product.
    np.ascontiguousarray() → required for FAISS C-extension compatibility.
    """
    if not texts:
        raise ValueError("generate_embeddings() received an empty list.")

    model = get_model()
    logger.info(f"[EMBED] Encoding {len(texts)} texts ...")
    raw = model.encode(
        texts,
        batch_size=32,
        show_progress_bar=False,
        convert_to_numpy=True,
        normalize_embeddings=True,   # L2 norm → unit vectors
    )
    embeddings = np.ascontiguousarray(raw, dtype=np.float32)
    logger.info(f"[EMBED] Done — shape {embeddings.shape}, dtype {embeddings.dtype}.")
    return embeddings


# ─── Persistence ──────────────────────────────────────────────────────────────

def save_index_and_metadata(index: faiss.Index, metadata: List[Dict]) -> None:
    """
    Write FAISS index to faiss.index and metadata to metadata.json.
    Both files live in the same directory as utils.py (absolute path).
    """
    faiss.write_index(index, INDEX_PATH)
    with open(METADATA_PATH, "w", encoding="utf-8") as f:
        json.dump(metadata, f, ensure_ascii=False, indent=2)

    logger.info(
        f"[SAVE] FAISS index → {INDEX_PATH}  ({index.ntotal} vectors)\n"
        f"       Metadata   → {METADATA_PATH} ({len(metadata)} entries)"
    )


def load_index_and_metadata() -> Tuple[Optional[faiss.Index], List[Dict]]:
    """
    Load the FAISS index and metadata from disk.

    Integrity check: if one file exists without the other, both are discarded
    to avoid a vector/metadata count mismatch.

    Returns (None, []) when no index has been saved yet.
    """
    index_exists    = os.path.exists(INDEX_PATH)
    metadata_exists = os.path.exists(METADATA_PATH)

    # ── Integrity guard ──────────────────────────────────────────────────────
    if index_exists != metadata_exists:
        logger.warning(
            "[LOAD] Index and metadata files are out of sync "
            f"(index={index_exists}, metadata={metadata_exists}). "
            "Starting fresh to avoid corruption."
        )
        for p in (INDEX_PATH, METADATA_PATH):
            if os.path.exists(p):
                os.remove(p)
        return None, []

    if not index_exists:
        logger.info("[LOAD] No existing index found. Starting with empty index.")
        return None, []

    # ── Load both ────────────────────────────────────────────────────────────
    try:
        index = faiss.read_index(INDEX_PATH)
        logger.info(f"[LOAD] FAISS index loaded — {index.ntotal} vectors.")
    except Exception as exc:
        logger.error(f"[LOAD] Failed to read FAISS index: {exc}. Starting fresh.")
        return None, []

    try:
        with open(METADATA_PATH, "r", encoding="utf-8") as f:
            metadata: List[Dict] = json.load(f)
        logger.info(f"[LOAD] Metadata loaded — {len(metadata)} entries.")
    except Exception as exc:
        logger.error(f"[LOAD] Failed to read metadata: {exc}. Starting fresh.")
        return None, []

    # ── Second integrity check: counts must match ────────────────────────────
    if index.ntotal != len(metadata):
        logger.error(
            f"[LOAD] Vector count ({index.ntotal}) ≠ metadata count ({len(metadata)}). "
            "Starting fresh."
        )
        return None, []

    return index, metadata


# ─── FAISS Index Build / Update ───────────────────────────────────────────────

def build_or_update_index(
    new_embeddings: np.ndarray,
    new_metadata: List[Dict],
    existing_index: Optional[faiss.Index],
    existing_metadata: List[Dict],
) -> Tuple[faiss.Index, List[Dict]]:
    """
    Append new embeddings to the FAISS index (creates it if it doesn't exist yet).

    Uses IndexFlatIP — exact inner-product search.
    On L2-normalised vectors this equals cosine similarity.
    """
    if new_embeddings.ndim != 2 or new_embeddings.shape[1] != EMBEDDING_DIM:
        raise ValueError(
            f"Embedding shape {new_embeddings.shape} is invalid. "
            f"Expected (N, {EMBEDDING_DIM})."
        )

    if existing_index is None:
        index = faiss.IndexFlatIP(EMBEDDING_DIM)
        logger.info(f"[FAISS] Created new IndexFlatIP (dim={EMBEDDING_DIM}).")
    else:
        index = existing_index
        logger.info(f"[FAISS] Appending to existing index ({index.ntotal} vectors).")

    vectors_before = index.ntotal
    index.add(new_embeddings)          # ← THE critical call
    vectors_after  = index.ntotal

    logger.info(
        f"[FAISS] index.add() called — "
        f"added {vectors_after - vectors_before} vectors, "
        f"total now = {vectors_after}."
    )

    updated_metadata = existing_metadata + new_metadata

    if index.ntotal != len(updated_metadata):
        raise RuntimeError(
            f"BUG: FAISS has {index.ntotal} vectors but metadata has "
            f"{len(updated_metadata)} entries after update."
        )

    return index, updated_metadata


# ─── Search ───────────────────────────────────────────────────────────────────

def search_index(
    query: str,
    index: faiss.Index,
    metadata: List[Dict],
    top_k: int = 5,
) -> List[Dict]:
    """
    Embed a natural-language query and retrieve the top-k most similar chunks.

    Returns a list of dicts: file_name, chunk_id, text, similarity_score.
    Scores are cosine similarities in [−1, 1]; higher is more relevant.
    """
    if index is None or index.ntotal == 0:
        logger.warning("[SEARCH] Index is empty — returning no results.")
        return []

    actual_k = min(top_k, index.ntotal)
    query_vec = generate_embeddings([query])   # shape (1, 384)

    logger.info(f"[SEARCH] Query='{query[:80]}', top_k={actual_k}, "
                f"index size={index.ntotal}.")

    distances, indices = index.search(query_vec, actual_k)

    results: List[Dict] = []
    for score, idx in zip(distances[0], indices[0]):
        if idx < 0:
            continue
        if idx >= len(metadata):
            logger.error(f"[SEARCH] idx {idx} out of metadata range {len(metadata)}.")
            continue
        meta = metadata[int(idx)]
        results.append({
            "file_name":        meta["file_name"],
            "chunk_id":         meta["chunk_id"],
            "text":             meta["text"],
            "similarity_score": float(round(float(score), 4)),
        })

    results.sort(key=lambda x: x["similarity_score"], reverse=True)
    logger.info(f"[SEARCH] Returning {len(results)} results.")
    return results


# ─── Full Document Processing Pipeline ───────────────────────────────────────

def process_document(
    file_bytes: bytes,
    filename: str,
    existing_index: Optional[faiss.Index],
    existing_metadata: List[Dict],
) -> Tuple[faiss.Index, List[Dict], int]:
    """
    End-to-end pipeline for a single document:
      1. Extract text  (PDF / TXT)
      2. Clean text
      3. Chunk into 250-word windows with 30-word overlap
      4. Generate embeddings  (all-MiniLM-L6-v2, float32, L2-normalised)
      5. Add embeddings to FAISS index  (creates new if needed)
      6. Return updated index, updated metadata, and chunk count

    Does NOT save to disk — the caller (main.py) saves after all files are processed.
    """
    logger.info(f"[PIPELINE] ── Start: '{filename}' ──────────────────────────")

    raw_text     = extract_text(file_bytes, filename)
    cleaned_text = clean_text(raw_text)
    logger.info(f"[PIPELINE] Cleaned text length: {len(cleaned_text)} chars.")

    chunks = chunk_text(cleaned_text)
    if not chunks:
        raise ValueError(f"'{filename}' produced 0 chunks after cleaning.")
    logger.info(f"[PIPELINE] Chunks generated: {len(chunks)}.")

    embeddings = generate_embeddings(chunks)
    logger.info(f"[PIPELINE] Embeddings shape: {embeddings.shape}.")

    chunk_metadata = [
        {"file_name": filename, "chunk_id": i, "text": chunk}
        for i, chunk in enumerate(chunks)
    ]
    updated_index, updated_metadata = build_or_update_index(
        embeddings, chunk_metadata, existing_index, existing_metadata
    )

    logger.info(
        f"[PIPELINE] ── Done: '{filename}' | "
        f"chunks={len(chunks)}, "
        f"total vectors={updated_index.ntotal} ──────────────"
    )
    return updated_index, updated_metadata, len(chunks)
