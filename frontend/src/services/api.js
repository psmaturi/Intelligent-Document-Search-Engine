import axios from 'axios'

const BASE_URL = 'http://127.0.0.1:8000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
})

// ─── Request interceptor (log + headers) ──────────────────────────────────
api.interceptors.request.use(
  (config) => {
    console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => Promise.reject(error),
)

// ─── Response interceptor (normalise errors) ──────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const detail =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(detail))
  },
)

// ─── Endpoints ────────────────────────────────────────────────────────────

/**
 * Upload one or more PDF / TXT files.
 * @param {File[]} files
 * @param {(progress: number) => void} onProgress
 */
export async function uploadDocuments(files, onProgress) {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file))

  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (evt.total && onProgress) {
        onProgress(Math.round((evt.loaded * 100) / evt.total))
      }
    },
  })
  return data
}

/**
 * Semantic search over indexed documents.
 * @param {string} query
 * @param {number} topK
 */
export async function searchDocuments(query, topK = 5) {
  const { data } = await api.post('/search', { query, top_k: topK })
  return data
}

/**
 * Get FAISS index statistics.
 */
export async function getStatus() {
  const { data } = await api.get('/status')
  return data
}

/**
 * Reset / clear the index.
 */
export async function resetIndex() {
  const { data } = await api.delete('/index')
  return data
}

export default api
