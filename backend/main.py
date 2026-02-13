"""
Private Knowledge Q&A — FastAPI Backend
"""
import os
import uuid
import logging
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from config import UPLOADS_DIR, ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB
from database import get_db, init_db
from models import Document
import rag

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(title="Private Knowledge Q&A", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Startup
# ---------------------------------------------------------------------------
@app.on_event("startup")
def startup():
    init_db()
    logger.info("Database initialized.")


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
class AskRequest(BaseModel):
    question: str


class AskResponse(BaseModel):
    answer: str
    sources: list


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/status")
def status(db: Session = Depends(get_db)):
    """Health check for all services."""
    backend_status = {"status": "healthy"}

    try:
        db.execute(__import__("sqlalchemy").text("SELECT 1"))
        db_status = {"status": "healthy"}
    except Exception as e:
        db_status = {"status": "unhealthy", "error": str(e)}

    vectorstore_status = rag.check_vectorstore_health()
    llm_status = rag.check_llm_health()
    embedding_status = rag.check_embedding_health()

    return {
        "backend": backend_status,
        "database": db_status,
        "vectorstore": vectorstore_status,
        "llm": llm_status,
        "embedding": embedding_status,
    }


@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Upload a text document and ingest it into the RAG pipeline."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided.")

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    content = await file.read()

    size_mb = len(content) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=400,
            detail=f"File too large ({size_mb:.1f} MB). Max allowed: {MAX_FILE_SIZE_MB} MB.",
        )

    if len(content) == 0:
        raise HTTPException(status_code=400, detail="File is empty.")

    stored_name = f"{uuid.uuid4().hex}{ext}"
    file_path = UPLOADS_DIR / stored_name
    file_path.write_bytes(content)

    doc = Document(
        filename=stored_name,
        original_filename=file.filename,
        file_size=len(content),
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    try:
        chunk_count = rag.ingest_document(
            file_path=str(file_path),
            doc_id=doc.id,
            original_filename=file.filename,
        )
        doc.chunk_count = chunk_count
        db.commit()
    except Exception as e:
        logger.error(f"RAG ingestion failed: {e}")
        db.delete(doc)
        db.commit()
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Failed to process document: {str(e)}")

    return {"message": "Document uploaded and processed.", "document": doc.to_dict()}


@app.get("/api/documents")
def list_documents(db: Session = Depends(get_db)):
    """List all uploaded documents."""
    docs = db.query(Document).order_by(Document.upload_date.desc()).all()
    return {"documents": [d.to_dict() for d in docs]}


@app.delete("/api/documents/{doc_id}")
def delete_document(doc_id: int, db: Session = Depends(get_db)):
    """Delete a document and its chunks."""
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    try:
        rag.delete_document_chunks(doc_id)
    except Exception as e:
        logger.warning(f"Failed to delete chunks from vector store: {e}")

    file_path = UPLOADS_DIR / doc.filename
    file_path.unlink(missing_ok=True)

    db.delete(doc)
    db.commit()

    return {"message": "Document deleted.", "id": doc_id}


@app.post("/api/ask", response_model=AskResponse)
def ask_question(req: AskRequest, db: Session = Depends(get_db)):
    """Ask a question about the uploaded documents."""
    question = req.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    if len(question) > 2000:
        raise HTTPException(status_code=400, detail="Question is too long (max 2000 characters).")

    doc_count = db.query(Document).count()
    if doc_count == 0:
        return AskResponse(
            answer="No documents have been uploaded yet. Please upload some documents first before asking questions.",
            sources=[],
        )

    try:
        result = rag.query(question)
        return AskResponse(answer=result["answer"], sources=result["sources"])
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Query failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process question: {str(e)}")


# ---------------------------------------------------------------------------
# Serve React Frontend (IMPORTANT FOR RENDER)
# ---------------------------------------------------------------------------
FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/")
    def serve_frontend():
        return FileResponse(FRONTEND_DIST / "index.html")

    # SPA routing fix → refresh on /ask, /documents etc. should not 404
    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        return FileResponse(FRONTEND_DIST / "index.html")


# ---------------------------------------------------------------------------

# Run (for local dev only)
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)