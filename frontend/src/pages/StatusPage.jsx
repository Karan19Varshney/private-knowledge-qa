import { useState, useEffect } from 'react'
import { Activity, Server, Database, Brain, Cpu, RefreshCw, CheckCircle2, XCircle, Loader2 } from 'lucide-react'

const API_BASE = '/api'

function StatusCard({ title, icon: Icon, status, details }) {
  const isHealthy = status === 'healthy'
  const isLoading = status === 'checking'

  return (
    <div className={`glass-card transition-all duration-300 ${isHealthy ? 'border-green-500/20' : isLoading ? 'border-white/10' : 'border-red-500/20'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isHealthy ? 'bg-green-500/20' : isLoading ? 'bg-white/10' : 'bg-red-500/20'
          }`}>
            <Icon className={`w-5 h-5 ${
              isHealthy ? 'text-green-400' : isLoading ? 'text-gray-400' : 'text-red-400'
            }`} />
          </div>
          <h3 className="font-semibold text-white">{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          {isLoading ? (
            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
          ) : isHealthy ? (
            <CheckCircle2 className="w-5 h-5 text-green-400" />
          ) : (
            <XCircle className="w-5 h-5 text-red-400" />
          )}
          <span className={`text-sm font-medium ${
            isHealthy ? 'text-green-400' : isLoading ? 'text-gray-400' : 'text-red-400'
          }`}>
            {isLoading ? 'Checking...' : isHealthy ? 'Healthy' : 'Unhealthy'}
          </span>
        </div>
      </div>

      {details && Object.keys(details).length > 0 && (
        <div className="bg-black/20 rounded-xl p-3 space-y-1.5">
          {Object.entries(details).map(([key, value]) => (
            key !== 'status' && (
              <div key={key} className="flex justify-between text-xs">
                <span className="text-gray-500 capitalize">{key.replace(/_/g, ' ')}</span>
                <span className="text-gray-300 font-mono truncate ml-4 max-w-[200px]">{String(value)}</span>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  )
}

export default function StatusPage() {
  const [statuses, setStatuses] = useState({
    backend: { status: 'checking' },
    database: { status: 'checking' },
    vectorstore: { status: 'checking' },
    llm: { status: 'checking' },
    embedding: { status: 'checking' },
  })
  const [lastChecked, setLastChecked] = useState(null)
  const [checking, setChecking] = useState(false)

  const checkHealth = async () => {
    setChecking(true)
    setStatuses({
      backend: { status: 'checking' },
      database: { status: 'checking' },
      vectorstore: { status: 'checking' },
      llm: { status: 'checking' },
      embedding: { status: 'checking' },
    })

    try {
      const res = await fetch(`${API_BASE}/status`)
      if (!res.ok) throw new Error('Backend unreachable')
      const data = await res.json()
      setStatuses({
        backend: data.backend || { status: 'healthy' },
        database: data.database || { status: 'unhealthy', error: 'No response' },
        vectorstore: data.vectorstore || { status: 'unhealthy', error: 'No response' },
        llm: data.llm || { status: 'unhealthy', error: 'No response' },
        embedding: data.embedding || { status: 'unhealthy', error: 'No response' },
      })
      setLastChecked(new Date())
    } catch (err) {
      setStatuses({
        backend: { status: 'unhealthy', error: err.message },
        database: { status: 'unhealthy', error: 'Backend unreachable' },
        vectorstore: { status: 'unhealthy', error: 'Backend unreachable' },
        llm: { status: 'unhealthy', error: 'Backend unreachable' },
        embedding: { status: 'unhealthy', error: 'Backend unreachable' },
      })
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => { checkHealth() }, [])

  const allHealthy = Object.values(statuses).every(s => s.status === 'healthy')
  const anyChecking = Object.values(statuses).some(s => s.status === 'checking')

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">System Status</h1>
          <p className="text-gray-400">Monitor the health of all services</p>
        </div>
        <div className="flex items-center gap-4">
          {lastChecked && (
            <span className="text-xs text-gray-500">
              Last checked: {lastChecked.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={checkHealth}
            disabled={checking}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Overall status */}
      <div className={`glass-card text-center py-6 ${
        anyChecking ? '' : allHealthy ? 'border-green-500/20' : 'border-red-500/20'
      }`}>
        <div className={`inline-flex items-center gap-3 px-6 py-2 rounded-full ${
          anyChecking
            ? 'bg-white/10 text-gray-300'
            : allHealthy
              ? 'bg-green-500/10 text-green-400'
              : 'bg-red-500/10 text-red-400'
        }`}>
          {anyChecking ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : allHealthy ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <XCircle className="w-5 h-5" />
          )}
          <span className="font-semibold">
            {anyChecking ? 'Checking services...' : allHealthy ? 'All Systems Operational' : 'Some Services Need Attention'}
          </span>
        </div>
      </div>

      {/* Individual services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatusCard title="Backend Server" icon={Server} status={statuses.backend.status} details={statuses.backend} />
        <StatusCard title="SQLite Database" icon={Database} status={statuses.database.status} details={statuses.database} />
        <StatusCard title="ChromaDB Vector Store" icon={Activity} status={statuses.vectorstore.status} details={statuses.vectorstore} />
        <StatusCard title="Groq LLM" icon={Brain} status={statuses.llm.status} details={statuses.llm} />
        <StatusCard title="Embedding Model" icon={Cpu} status={statuses.embedding.status} details={statuses.embedding} />
      </div>
    </div>
  )
}
