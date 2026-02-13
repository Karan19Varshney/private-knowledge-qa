import { Link } from 'react-router-dom'
import { Upload, MessageCircleQuestion, BookOpen, ArrowRight, Sparkles, Shield, Zap } from 'lucide-react'

const steps = [
  {
    num: '01',
    title: 'Upload Documents',
    description: 'Add your text files — notes, reports, articles, code, or any knowledge base you want to query.',
    icon: Upload,
    color: 'from-blue-500 to-cyan-400',
    link: '/documents',
  },
  {
    num: '02',
    title: 'Ask Questions',
    description: 'Type a natural language question about your documents. Our AI reads and understands your content.',
    icon: MessageCircleQuestion,
    color: 'from-brand-500 to-purple-500',
    link: '/ask',
  },
  {
    num: '03',
    title: 'Get Cited Answers',
    description: 'Receive accurate answers with source attribution — see exactly which document and passage helped.',
    icon: BookOpen,
    color: 'from-purple-500 to-pink-500',
    link: '/ask',
  },
]

const features = [
  { icon: Sparkles, title: 'AI-Powered', desc: 'Powered by Google Gemini and LlamaIndex RAG' },
  { icon: Shield, title: 'Private', desc: 'Your documents stay on your machine' },
  { icon: Zap, title: 'Fast', desc: 'Lightning-fast vector search with ChromaDB' },
]

export default function HomePage() {
  return (
    <div className="space-y-20 animate-fade-in">
      {/* Hero */}
      <section className="text-center pt-12 pb-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-400 text-sm font-medium mb-6">
          <Sparkles className="w-4 h-4" />
          Private Knowledge Assistant
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
          <span className="bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            Ask your documents
          </span>
          <br />
          <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
            anything.
          </span>
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
          Upload your text files, ask questions in plain English, and get answers with exact source citations.
          All powered by AI, all running locally.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/documents" className="btn-primary flex items-center gap-2">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/status" className="btn-secondary">
            Check System Status
          </Link>
        </div>
      </section>

      {/* Steps */}
      <section>
        <h2 className="text-2xl font-bold text-center mb-12">
          <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            How It Works
          </span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => {
            const Icon = step.icon
            return (
              <Link
                key={step.num}
                to={step.link}
                className="glass-card group hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${step.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-5xl font-black text-white/5 group-hover:text-white/10 transition-colors">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{step.description}</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Features */}
      <section className="glass-card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f) => {
            const Icon = f.icon
            return (
              <div key={f.title} className="flex items-start gap-3">
                <Icon className="w-5 h-5 text-brand-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-white text-sm">{f.title}</h4>
                  <p className="text-xs text-gray-400 mt-1">{f.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
