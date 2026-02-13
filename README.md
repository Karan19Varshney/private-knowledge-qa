# Private Knowledge Q&A

A RAG-powered web app where you can upload text documents, ask questions in natural language, and get **AI-generated answers with source citations** — showing exactly which document and passage helped answer your question.

## Architecture

```text
Frontend (React + Vite + Tailwind)  →  Backend (FastAPI)  →  LlamaIndex RAG Pipeline
                                                ↕                      ↕
                                           SQLite (metadata)     ChromaDB (vectors)
                                                                        ↕
                                                                    Groq LLM (Llama 3.3)
                                                               Google Gemini (Embeddings)
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React + Vite + Tailwind CSS v3 | UI with dark theme, premium glassmorphism |
| **Backend** | Python 3.13 + FastAPI | REST API, file handling, orchestration |
| **Database** | SQLite (SQLAlchemy ORM) | Document metadata storage |
| **Vector Store** | ChromaDB | Document chunk embeddings & similarity search |
| **RAG Framework**| LlamaIndex | Ingestion, chunking, querying, source tracking |
| **LLM** | Groq (Llama-3.3-70b-versatile) | High-speed response generation |
| **Embeddings** | Google Gemini (embedding-001) | API-based text embeddings |

## How to Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- A Google Gemini API key ([get one free](https://aistudio.google.com/apikey))
- A Groq API key ([get one free](https://console.groq.com/keys))

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure your API keys
cp .env.example .env
# Edit .env and set:
# - GROQ_API_KEY (for LLM)
# - GEMINI_API_KEY (for Embeddings)

# Start the server
python main.py
```

Backend runs at http://localhost:8000 (API docs at http://localhost:8000/docs)

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5174

### 3. Use the App

1. Open http://localhost:5174
2. Go to **Documents** → upload `.txt`, `.md`, or other text files
3. Go to **Ask** → type a question about your documents
4. See the AI answer + source citations (which document & passage helped)
5. Check **Status** to verify all services are healthy

### Docker (Alternative)

```bash
# Configure your API keys
cp backend/.env.example backend/.env
# Edit backend/.env and set GROQ_API_KEY and GEMINI_API_KEY

# Build and run
docker compose up --build
```

- **App**: http://localhost:5174
- **API**: http://localhost:8000
- **Support**: Uses `host.docker.internal` for cross-container communication on Linux.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/documents/upload` | POST | Upload a text file |
| `/api/documents` | GET | List all documents |
| `/api/documents/{id}` | DELETE | Delete a document |
| `/api/ask` | POST | Ask a question |
| `/api/status` | GET | Health check |

## What Is Done

- ✅ **High-Performance LLM**: Switched to Groq (Llama 3.3) for near-instant responses.
- ✅ **API-Based Embeddings**: Integrated Gemini Embeddings (no heavy local 4GB downloads).
- ✅ **Premium UI**: Dark-themed, glassmorphic layout with source citation display.
- ✅ **RAG Pipeline**: Full ingestion, chunking, vector search, and cited Q&A flow.
- ✅ **Docker Ready**: Complete `Dockerfile` and `docker-compose.yml` with `host-gateway` support.
- ✅ **Health Dashboard**: Real-time status page to monitor all services (LLM, Embeddings, DB).
- ✅ **Hosting Guide**: Instructions for free hosting via Ngrok or cloud providers.

## Not Done / Future Improvements

- [ ] **Auth**: Add user login (Clerk or Auth0).
- [ ] **Cloud DB**: Switch to Supabase (PostgreSQL) and Pinecone for fully serverless hosting.
- [ ] **Memory**: Add chat history and session persistence.
- [ ] **Formats**: Support PDF, DOCX, and CSV uploads (currently text/markdown only).
- [ ] **Refactoring**: Migrate to `google.genai` (current library is deprecated).
- [ ] **Security**: Add rate limiting and robust CORS configuration for production.
