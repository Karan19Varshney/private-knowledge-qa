import { useState, useEffect, useCallback } from 'react'
import { Upload, FileText, Trash2, Loader2, AlertCircle, CheckCircle2, HardDrive } from 'lucide-react'

const API_BASE = '/api'

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [dragActive, setDragActive] = useState(false)

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/documents`)
      const data = await res.json()
      setDocuments(data.documents || [])
    } catch (err) {
      setError('Failed to load documents. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDocuments() }, [fetchDocuments])

  const uploadFile = async (file) => {
    setError('')
    setSuccess('')
    setUploading(true)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_BASE}/documents/upload`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.detail || 'Upload failed')
        return
      }

      setSuccess(`"${file.name}" uploaded and processed (${data.document?.chunk_count || 0} chunks)`)
      fetchDocuments()
    } catch (err) {
      setError('Upload failed. Check your connection and try again.')
    } finally {
      setUploading(false)
    }
  }

  const deleteDocument = async (doc) => {
    if (!confirm(`Delete "${doc.original_filename}"?`)) return
    setError('')

    try {
      const res = await fetch(`${API_BASE}/documents/${doc.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        setError(data.detail || 'Delete failed')
        return
      }
      setSuccess(`"${doc.original_filename}" deleted.`)
      fetchDocuments()
    } catch (err) {
      setError('Delete failed.')
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files[0]
    if (file) uploadFile(file)
  }

  const handleFileInput = (e) => {
    const file = e.target.files[0]
    if (file) uploadFile(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Documents</h1>
        <p className="text-gray-400">Upload text files to build your knowledge base</p>
      </div>

      {/* Status messages */}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm animate-fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
          <button onClick={() => setError('')} className="ml-auto text-red-400/60 hover:text-red-400">✕</button>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-green-400 text-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          {success}
          <button onClick={() => setSuccess('')} className="ml-auto text-green-400/60 hover:text-green-400">✕</button>
        </div>
      )}

      {/* Upload area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`glass-card border-2 border-dashed text-center cursor-pointer transition-all duration-300
          ${dragActive
            ? 'border-brand-500 bg-brand-500/10 scale-[1.01]'
            : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
          }
          ${uploading ? 'pointer-events-none opacity-60' : ''}
        `}
        onClick={() => !uploading && document.getElementById('file-input').click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".txt,.md,.csv,.log,.json,.py,.js,.html,.css"
          onChange={handleFileInput}
          className="hidden"
        />
        {uploading ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
            <p className="text-gray-300 font-medium">Processing document...</p>
            <p className="text-xs text-gray-500">Chunking, embedding, and indexing</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="w-14 h-14 bg-brand-600/20 rounded-2xl flex items-center justify-center">
              <Upload className="w-7 h-7 text-brand-400" />
            </div>
            <div>
              <p className="text-gray-300 font-medium">Drop a file here or click to browse</p>
              <p className="text-xs text-gray-500 mt-1">
                Supports: .txt, .md, .csv, .log, .json, .py, .js, .html, .css — Max 10 MB
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Document list */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-gray-400" />
            Uploaded Documents
          </h2>
          <span className="text-sm text-gray-500">{documents.length} file{documents.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="glass-card flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
          </div>
        ) : documents.length === 0 ? (
          <div className="glass-card text-center py-12">
            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No documents yet</p>
            <p className="text-sm text-gray-500 mt-1">Upload your first file to get started</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="glass-card flex items-center justify-between gap-4 py-4 hover:border-white/20 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 bg-brand-600/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-brand-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{doc.original_filename}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatBytes(doc.file_size)} · {doc.chunk_count} chunks · {formatDate(doc.upload_date)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => deleteDocument(doc)}
                  className="btn-danger flex items-center gap-1.5 text-xs flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
