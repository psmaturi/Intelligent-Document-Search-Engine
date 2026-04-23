# 🔍 Intelligent Document Search Engine

A production-grade NLP application for **semantic document retrieval** using Sentence Transformers and FAISS.  
Retrieve documents based on **meaning**, not keyword matching.

---

## 🏗 Architecture Overview

```
User Query ──► Sentence Transformer ──► Query Embedding
                                              │
                                    FAISS Cosine Similarity
                                              │
                              Top-K Ranked Chunks ◄── Document Embeddings
                                                             ▲
                          PDF/TXT ──► Extract ──► Chunk ──► Embed ──► Index
```

**NLP Stack:**
- **Model:** `all-MiniLM-L6-v2` (Sentence Transformers) — 384-dim embeddings
- **Index:** FAISS `IndexFlatIP` (inner product on L2-normalised vectors = cosine similarity)
- **Chunking:** 250-word windows with 30-word overlap to preserve context

---

## 📁 Project Structure

```
intelligent-doc-search/
├── backend/
│   ├── main.py              # FastAPI app — /upload, /search, /status, /index
│   ├── utils.py             # NLP pipeline — extract, chunk, embed, index, search
│   └── requirements.txt     # Python dependencies
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── index.js         # React entry point
│   │   ├── App.js           # Router + sidebar shell
│   │   ├── pages/
│   │   │   ├── UploadPage.js    # Drag-and-drop file upload
│   │   │   └── SearchPage.js    # Semantic search interface
│   │   ├── components/
│   │   │   └── SearchResult.js  # Individual result card
│   │   └── styles/
│   │       ├── global.css
│   │       ├── App.css
│   │       ├── UploadPage.css
│   │       ├── SearchPage.css
│   │       └── SearchResult.css
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.9+ 
- Node.js 18+
- npm or yarn

---

### 1. Backend Setup

```bash
# Navigate to backend directory
cd intelligent-doc-search/backend

# Create and activate a virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt
```

> **Note:** The first time you run the backend, `all-MiniLM-L6-v2` (~90 MB) will be
> downloaded automatically from HuggingFace.

---

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd intelligent-doc-search/frontend

# Install Node dependencies
npm install
```

---

## 🚀 Running the Application

### Start the Backend (Terminal 1)

```bash
cd intelligent-doc-search/backend
source venv/bin/activate   # if using venv
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at: **http://localhost:8000**  
Interactive API docs: **http://localhost:8000/docs**

---

### Start the Frontend (Terminal 2)

```bash
cd intelligent-doc-search/frontend
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 📖 Usage

### Uploading Documents

1. Open **http://localhost:3000**
2. Go to the **Upload** page (default)
3. Drag and drop PDF or TXT files onto the drop zone, or click to browse
4. Click **"Index Files"** — the backend will:
   - Extract text from each file
   - Split into 250-word overlapping chunks
   - Generate embeddings using `all-MiniLM-L6-v2`
   - Store in the FAISS index (persisted to disk)

### Searching Documents

1. Navigate to the **Search** page
2. Type a natural language query, e.g.:
   - _"What are the main conclusions of this research?"_
   - _"Explain the methodology used"_
   - _"Key findings about climate change"_
3. Press **Enter** or click **Search**
4. Results are ranked by cosine similarity score:
   - **≥ 0.75** — High relevance (green)
   - **≥ 0.50** — Medium relevance (amber)
   - **< 0.50** — Lower relevance (orange)

---

## 🔌 API Reference

### `POST /upload`
Upload and index documents.
```
Content-Type: multipart/form-data
Body: files[] — one or more PDF/TXT files
```
Response:
```json
{
  "message": "Successfully indexed 2 file(s).",
  "uploaded_files": ["research.pdf", "notes.txt"],
  "chunks_added": 48,
  "total_chunks_indexed": 48
}
```

### `POST /search`
Semantic search over indexed documents.
```
Query params:
  query  (str)  — natural language query
  top_k  (int)  — number of results (default: 5, max: 20)
```
Response:
```json
{
  "query": "main conclusions",
  "results": [
    {
      "file_name": "research.pdf",
      "chunk_id": 12,
      "text": "In conclusion, the study demonstrates...",
      "similarity_score": 0.8231
    }
  ],
  "total_results": 5
}
```

### `GET /status`
Returns index statistics (total vectors, document count, file list).

### `DELETE /index`
Clears the FAISS index and all metadata (irreversible).

---

## 🧠 Technical Details

### Embedding Model
- **Model:** `sentence-transformers/all-MiniLM-L6-v2`
- **Dimension:** 384
- **Normalization:** L2-normalized (enables cosine similarity via dot product)

### Chunking Strategy
- **Chunk size:** ~250 words
- **Overlap:** 30 words between consecutive chunks
- Prevents context loss at chunk boundaries

### FAISS Index
- **Type:** `IndexFlatIP` (exact inner product search)
- **Similarity:** Cosine (via normalized vectors)
- **Persistence:** Saved to `faiss_index.bin` + `metadata.pkl` on every upload
- **Reload:** Automatically loaded on server startup — no recomputation needed

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend Framework | FastAPI |
| NLP / Embeddings | Sentence Transformers (`all-MiniLM-L6-v2`) |
| Vector Search | FAISS (CPU) |
| PDF Parsing | PyPDF2 |
| Frontend | React 18 |
| HTTP Client | Axios |
| Fonts | Syne, DM Sans, DM Mono |

---

## 🔧 Troubleshooting

**CORS errors?**  
Ensure the backend is running on port 8000 and the frontend on port 3000. CORS is already configured for `localhost:3000`.

**"No documents indexed" error on search?**  
Upload documents first via the Upload page.

**Model download slow?**  
The `all-MiniLM-L6-v2` model (~90 MB) downloads once and is cached by HuggingFace in `~/.cache/huggingface/`.

**Scanned PDFs return no text?**  
PyPDF2 extracts digital text only. Scanned image PDFs require OCR (e.g., Tesseract) — outside current scope.

---

## 📊 Sample Similarity Scores

| Score Range | Interpretation |
|-------------|----------------|
| 0.85 – 1.00 | Near-identical meaning |
| 0.70 – 0.85 | Highly relevant |
| 0.50 – 0.70 | Related content |
| 0.30 – 0.50 | Loosely related |
| < 0.30       | Likely irrelevant |

---

*Built as a production-ready ML Engineer portfolio project.*
