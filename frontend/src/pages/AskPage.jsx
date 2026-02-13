import { useState } from 'react'
import { Send, Loader2, MessageCircleQuestion, FileText, AlertCircle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'

const API_BASE = '/api'

function SourceCard({ source, index }) {
  const [expanded, setExpanded] = useState(false)
  const preview = source.text.length > 200 ? source.text.slice(0, 200) + '…' : source.text
  const hasMore = source.text.length > 200

  return (
    <div className="glass-card hover:border-brand-500/20 transition-all duration-200">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-4 h-4 text-brand-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-white group-hover:text-brand-300 transition-colors uppercase tracking-wider text-[10px] opacity-70 mb-0.5">Source {index + 1}</p>
            <p className="text-sm font-semibold text-white truncate max-w-[200px]">{source.filename}</p>
            {source.score !== null && (
              <p className="text-[10px] text-brand-400 font-mono mt-0.5">
                {(source.score * 100).toFixed(1)}% Match
              </p>
            )}
          </div>
        </div>
        {/* Removed redundant Source label */}
      </div>

      <div className="bg-white/[0.03] rounded-xl p-4 border border-white/5">
        <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap break-words">
          {expanded ? source.text : preview}
        </p>
        {hasMore && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-brand-400 mt-2 hover:text-brand-300 transition-colors"
          >
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {expanded ? 'Show less' : 'Show full excerpt'}
          </button>
        )}
      </div>
    </div>
  )
}

export default function AskPage() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAsk = async (e) => {
    e.preventDefault()
    const q = question.trim()
    if (!q) {
      setError('Please enter a question.')
      return
    }

    setError('')
    setAnswer(null)
    setSources([])
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.detail || 'Failed to get answer')
        return
      }

      setAnswer(data.answer)
      setSources(data.sources || [])
    } catch (err) {
      setError('Failed to reach the server. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Ask a Question</h1>
        <p className="text-gray-400">Query your knowledge base and get cited answers</p>
      </div>

      {/* Question form */}
      <form onSubmit={handleAsk} className="glass-card">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <MessageCircleQuestion className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What would you like to know about your documents?"
              className="input-field pl-12"
              disabled={loading}
              maxLength={2000}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Ask
          </button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm animate-fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="glass-card flex flex-col items-center gap-4 py-12 animate-fade-in">
          <div className="relative">
            <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
            <Sparkles className="w-4 h-4 text-brand-300 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <div className="text-center">
            <p className="text-gray-300 font-medium">Searching your knowledge base...</p>
            <p className="text-xs text-gray-500 mt-1">Finding relevant passages and generating an answer</p>
          </div>
        </div>
      )}

      {/* Answer */}
      {answer && !loading && (
        <div className="space-y-6 animate-slide-up">
          <div className="glass-card border-brand-500/20 group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-400" />
                <h2 className="text-lg font-semibold text-white">Answer</h2>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(answer)
                  // Could add a toast here
                }}
                className="text-xs text-gray-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100 flex items-center gap-1"
              >
                Copy Answer
              </button>
            </div>
            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300 text-base leading-7 whitespace-pre-wrap">{answer}</p>
            </div>
          </div>

          {/* Sources */}
          {sources.length > 0 && (
            <div>
              <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-400" />
                Sources ({sources.length})
              </h3>
              <div className="space-y-3">
                {sources.map((source, i) => (
                  <SourceCard key={i} source={source} index={i} />
                ))}
              </div>
            </div>
          )}

          {sources.length === 0 && (
            <div className="glass-card text-center py-6">
              <p className="text-gray-400 text-sm">No specific sources found for this answer.</p>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!answer && !loading && !error && (
        <div className="glass-card text-center py-16">
          <MessageCircleQuestion className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">Ask anything about your uploaded documents</p>
          <p className="text-sm text-gray-500 mt-2">
            Upload documents first, then ask questions to get AI-powered answers with source citations
          </p>
        </div>
      )}
    </div>
  )
}
