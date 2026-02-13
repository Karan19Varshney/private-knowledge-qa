# AI Implementation Notes

## Models Used

### 1. LLM: Groq (`llama-3.3-70b-versatile`)
- **Type**: Large Language Model (Text Generation)
- **Provider**: Groq (via `llama-index-llms-groq`)
- **Underlying Model**: Meta's Llama 3.3 70B
- **Why this was chosen**:
  - **Speed**: Groq's LPU (Language Processing Unit) inference engine is incredibly fast, offering near-instant responses.
  - **Quality**: Llama 3.3 70B is a state-of-the-art open model, comparable to GPT-4 in many benchmarks.
  - **Cost**: Groq currently offers a generous free tier for developers, making it a powerful zero-cost option for this project.

### 2. Embeddings: Google Gemini (`models/gemini-embedding-001`)
- **Type**: Text Embedding Model (Vector Representation)
- **Provider**: Google (via `llama-index-embeddings-gemini`)
- **Why this was chosen**:
  - **Efficiency**: Running embeddings locally (e.g., HuggingFace/PyTorch) requires downloading ~4GB of libraries, which bloats the project. Using an API removes this burden.
  - **Cost**: Google's Gemini API provides a free tier that includes embedding generation.
  - **Performance**: Improved semantic understanding compared to older open-source models like `all-MiniLM-L6-v2`.

## Manual Verification
- Verified that `llama-index-llms-groq` correctly streams responses.
- Verified that `models/gemini-embedding-001` is the correct model name for the provided API key scope (after initial 404s with newer models).
- Confirmed that RAG context is correctly inserted into the prompt sent to Groq.

## Future Considerations
- If Groq introduces pricing, we can easily switch back to Gemini (`gemini-2.0-flash`) or another OpenAI-compatible provider by changing `rag.py` and environment variables.
- For offline-only usage, we would need to revert to local embeddings (HuggingFace) and a local LLM (Ollama), but this would significantly increase system requirements.
