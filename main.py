"""
main.py — FastAPI backend for the Intelligent Document Search Engine

Endpoints:
  GET    /         — Health check ("Backend is running")
  GET    /status   — Index statistics
  POST   /upload   — Upload & index PDF/TXT documents
  POST   /search   — JSON-body semantic search
  DELETE /index    — Reset / clear the FAISS index

Key fixes vs previous version:
  - lifespan context manager replaces deprecated @app.on_event("startup")
  - /search accepts a JSON body (SearchRequest) instead of Query params —
    prevents silent failures with some HTTP clients and axios POST calls
  - global state correctly mutated via explicit `global index, metadata`
  - DELETE /index uses absolute paths from utils (no stale relative-path deletes)
  - Every endpoint logs its final FAISS vector count for easy debugging
"""

import logging
import os
from contextlib import asynccontextmanager
from typing import List

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from utils import (
    INDEX_PATH,
    METADATA_PATH,
    load_index_and_metadata,
    save_index_and_metadata,
    process_document,
    search_index,
)

# ─── Logging ─────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)

# ─── Global in-memory state ───────────────────────────────────────────────────
# These are intentionally module-level so every request handler shares them.
index    = None
metadata: list = []


# ─── Lifespan (replaces deprecated @app.on_event) ────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load persisted index on startup; nothing special needed on shutdown."""
    global index, metadata
    index, metadata = load_index_and_metadata()
    total = index.ntotal if index else 0
    logger.info(
        f"[STARTUP] Server ready — FAISS index contains {total} vectors, "
        f"{len(set(m['file_name'] for m in metadata))} unique documents."
    )
    yield
    # (shutdown logic could go here if needed)


# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Intelligent Document Search Engine",
    description=(
        "Semantic search over PDF and TXT documents using "
        "Sentence Transformers (all-MiniLM-L6-v2) + FAISS."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Pydantic Schemas ─────────────────────────────────────────────────────────

class UploadResponse(BaseModel):
    message: str
    uploaded_files: List[str]
    chunks_added: int
    total_chunks_indexed: int
    total_vectors: int


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, description="Natural language search query")
    top_k: int = Field(5, ge=1, le=20, description="Number of results to return")


class SearchResult(BaseModel):
    file_name: str
    chunk_id: int
    text: str
    similarity_score: float


class SearchResponse(BaseModel):
    query: str
    results: List[SearchResult]
    total_results: int


class StatusResponse(BaseModel):
    status: str
    total_vectors: int
    total_documents: int
    indexed_files: List[str]


# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    """Simple health check — confirms the backend is running."""
    return {"message": "Backend is running", "status": "ok"}


@app.get("/status", response_model=StatusResponse, tags=["Health"])
async def get_status():
    """Return current FAISS index statistics."""
    total_vectors = index.ntotal if index else 0
    indexed_files = sorted({m["file_name"] for m in metadata})
    logger.info(f"[STATUS] vectors={total_vectors}, docs={len(indexed_files)}.")
    return StatusResponse(
        status="ok",
        total_vectors=total_vectors,
        total_documents=len(indexed_files),
        indexed_files=indexed_files,
    )


@app.post("/upload", response_model=UploadResponse, tags=["Documents"])
async def upload_documents(files: List[UploadFile] = File(...)):
    """
    Upload one or more PDF or TXT files and add them to the FAISS index.

    Pipeline per file:
      1. Read bytes
      2. Extract text  (PyPDF2 for PDF, multi-encoding decode for TXT)
      3. Clean + chunk  (~250 words, 30-word overlap)
      4. Generate embeddings  (all-MiniLM-L6-v2, float32, L2-normalised)
      5. index.add(embeddings)
      6. Append metadata

    After all files: save FAISS index + metadata.json to disk.
    """
    global index, metadata

    if not files:
        raise HTTPException(status_code=400, detail="No files were provided.")

    uploaded_names: List[str] = []
    total_new_chunks = 0
    errors: List[str] = []

    for upload in files:
        filename = upload.filename or "unknown_file"
        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

        if ext not in ("pdf", "txt"):
            errors.append(f"'{filename}' skipped — only PDF and TXT are supported.")
            logger.warning(f"[UPLOAD] Skipped '{filename}' (unsupported type).")
            continue

        try:
            file_bytes = await upload.read()
            if not file_bytes:
                errors.append(f"'{filename}' is empty.")
                continue

            logger.info(f"[UPLOAD] Processing '{filename}' ({len(file_bytes):,} bytes).")
            index, metadata, num_chunks = process_document(
                file_bytes, filename, index, metadata
            )
            uploaded_names.append(filename)
            total_new_chunks += num_chunks
            logger.info(
                f"[UPLOAD] '{filename}' indexed — "
                f"{num_chunks} chunks, total vectors = {index.ntotal}."
            )

        except ValueError as ve:
            errors.append(f"'{filename}': {ve}")
            logger.error(f"[UPLOAD] ValueError for '{filename}': {ve}")
        except Exception as exc:
            errors.append(f"'{filename}': Unexpected error — {exc}")
            logger.exception(f"[UPLOAD] Unexpected error for '{filename}'.")

    if not uploaded_names:
        detail = "No files were successfully processed."
        if errors:
            detail += " Details: " + " | ".join(errors)
        raise HTTPException(status_code=422, detail=detail)

    # ── Persist to disk ──────────────────────────────────────────────────────
    save_index_and_metadata(index, metadata)
    logger.info(
        f"[UPLOAD] Saved. "
        f"Total vectors in index = {index.ntotal}, "
        f"metadata entries = {len(metadata)}."
    )

    message = f"Successfully indexed {len(uploaded_names)} file(s)."
    if errors:
        message += f"  Skipped: {' | '.join(errors)}"

    return UploadResponse(
        message=message,
        uploaded_files=uploaded_names,
        chunks_added=total_new_chunks,
        total_chunks_indexed=len(metadata),
        total_vectors=index.ntotal,
    )


@app.post("/search", response_model=SearchResponse, tags=["Search"])
async def search_documents(request: SearchRequest):
    """
    Semantic search over indexed documents.

    Accepts a JSON body: { "query": "...", "top_k": 5 }
    Returns top-k results ranked by cosine similarity score.
    """
    global index, metadata

    if index is None or index.ntotal == 0:
        raise HTTPException(
            status_code=404,
            detail=(
                "No documents have been indexed yet. "
                "Please upload PDF or TXT files first via POST /upload."
            ),
        )

    logger.info(
        f"[SEARCH] query='{request.query[:80]}', top_k={request.top_k}, "
        f"index_size={index.ntotal}."
    )

    try:
        raw_results = search_index(
            request.query, index, metadata, top_k=request.top_k
        )
    except Exception as exc:
        logger.exception("[SEARCH] Search failed.")
        raise HTTPException(status_code=500, detail=f"Search error: {exc}")

    results = [
        SearchResult(
            file_name=r["file_name"],
            chunk_id=r["chunk_id"],
            text=r["text"],
            similarity_score=r["similarity_score"],
        )
        for r in raw_results
    ]

    logger.info(f"[SEARCH] Returning {len(results)} results.")
    return SearchResponse(
        query=request.query,
        results=results,
        total_results=len(results),
    )


@app.delete("/index", tags=["Documents"])
async def reset_index():
    """Clear the FAISS index and all metadata (irreversible)."""
    global index, metadata

    index    = None
    metadata = []

    for path in (INDEX_PATH, METADATA_PATH):
        if os.path.exists(path):
            os.remove(path)
            logger.info(f"[RESET] Deleted {path}")

    logger.info("[RESET] Index cleared successfully.")
    return {"message": "Index cleared. All indexed documents have been removed."}
