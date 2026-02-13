"""
RAG pipeline using LlamaIndex + ChromaDB + Gemini.
"""
import logging
from pathlib import Path
from typing import Optional

import chromadb
from llama_index.core import (
    StorageContext,
    VectorStoreIndex,
    Document as LIDocument,
)
from llama_index.core.node_parser import SentenceSplitter
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.embeddings.gemini import GeminiEmbedding
from llama_index.llms.groq import Groq
from llama_index.core import Settings

from config import (
    CHROMA_DIR,
    GEMINI_API_KEY,
    GROQ_API_KEY,
    GROQ_MODEL,
    EMBEDDING_MODEL,
    CHUNK_SIZE,
    CHUNK_OVERLAP,
    SIMILARITY_TOP_K,
)

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Globals (initialized lazily)
# ---------------------------------------------------------------------------
_chroma_client: Optional[chromadb.PersistentClient] = None
_chroma_collection = None
_vector_store = None
_embed_model = None
_llm = None
_index: Optional[VectorStoreIndex] = None


def _get_chroma_client():
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    return _chroma_client


def _get_collection():
    global _chroma_collection
    if _chroma_collection is None:
        _chroma_collection = _get_chroma_client().get_or_create_collection("documents")
    return _chroma_collection


def _get_vector_store():
    global _vector_store
    if _vector_store is None:
        _vector_store = ChromaVectorStore(chroma_collection=_get_collection())
    return _vector_store


def _get_embed_model():
    global _embed_model
    if _embed_model is None:
        _embed_model = GeminiEmbedding(model_name=EMBEDDING_MODEL, api_key=GEMINI_API_KEY)
        Settings.embed_model = _embed_model
    return _embed_model


def _get_llm():
    global _llm
    if _llm is None:
        if not GROQ_API_KEY:
            raise ValueError("GROQ_API_KEY environment variable is not set.")
        _llm = Groq(model=GROQ_MODEL, api_key=GROQ_API_KEY)
        Settings.llm = _llm
    return _llm


def _get_index() -> VectorStoreIndex:
    """Get or create the vector store index."""
    global _index
    if _index is None:
        storage_context = StorageContext.from_defaults(
            vector_store=_get_vector_store()
        )
        _get_embed_model()
        _index = VectorStoreIndex.from_vector_store(
            vector_store=_get_vector_store(),
            storage_context=storage_context,
            embed_model=_get_embed_model(),
        )
    return _index


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def ingest_document(file_path: str, doc_id: int, original_filename: str) -> int:
    """
    Read a text file, chunk it, embed it, and store in ChromaDB.
    Returns the number of chunks created.
    """
    text = Path(file_path).read_text(encoding="utf-8", errors="replace")

    splitter = SentenceSplitter(chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP)

    li_doc = LIDocument(
        text=text,
        metadata={
            "doc_id": doc_id,
            "filename": original_filename,
            "source": original_filename,
        },
    )

    nodes = splitter.get_nodes_from_documents([li_doc])

    # Tag each node with the doc_id for later deletion
    for node in nodes:
        node.metadata["doc_id"] = doc_id
        node.metadata["filename"] = original_filename
        node.metadata["source"] = original_filename

    index = _get_index()
    index.insert_nodes(nodes)

    logger.info(f"Ingested {len(nodes)} chunks for doc_id={doc_id} ({original_filename})")
    return len(nodes)


def delete_document_chunks(doc_id: int):
    """Remove all chunks belonging to a document from ChromaDB."""
    collection = _get_collection()
    # ChromaDB supports filtering by metadata
    results = collection.get(where={"doc_id": doc_id})
    if results and results["ids"]:
        collection.delete(ids=results["ids"])
        logger.info(f"Deleted {len(results['ids'])} chunks for doc_id={doc_id}")

    # Reset the index so it re-reads from the updated vector store
    global _index
    _index = None


def query(question: str) -> dict:
    """
    Ask a question against the ingested documents.
    Returns answer text and source information.
    """
    if not question or not question.strip():
        return {"answer": "Please provide a non-empty question.", "sources": []}

    _get_llm()  # Ensure LLM is initialized
    index = _get_index()

    query_engine = index.as_query_engine(
        similarity_top_k=SIMILARITY_TOP_K,
        response_mode="compact",
    )

    response = query_engine.query(question)

    sources = []
    seen = set()
    for node in response.source_nodes:
        meta = node.metadata
        source_key = (meta.get("filename", "Unknown"), node.text[:100])
        if source_key not in seen:
            seen.add(source_key)
            sources.append({
                "filename": meta.get("filename", "Unknown"),
                "doc_id": meta.get("doc_id"),
                "text": node.text,
                "score": round(node.score, 4) if node.score else None,
            })

    return {
        "answer": str(response),
        "sources": sources,
    }


# ---------------------------------------------------------------------------
# Health checks
# ---------------------------------------------------------------------------

def check_vectorstore_health() -> dict:
    """Check if ChromaDB is accessible."""
    try:
        collection = _get_collection()
        count = collection.count()
        return {"status": "healthy", "chunk_count": count}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}


def check_llm_health() -> dict:
    """Check if Groq LLM is reachable."""
    try:
        if not GROQ_API_KEY:
            return {"status": "unhealthy", "error": "GROQ_API_KEY not set"}
        llm = _get_llm()
        resp = llm.complete("Say OK")
        return {"status": "healthy", "model": GROQ_MODEL, "test_response": str(resp)[:50]}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}


def check_embedding_health() -> dict:
    """Check if the embedding model loads."""
    try:
        model = _get_embed_model()
        _ = model.get_text_embedding("test")
        return {"status": "healthy", "model": EMBEDDING_MODEL}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}
