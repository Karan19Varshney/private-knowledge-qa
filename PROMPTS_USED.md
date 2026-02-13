# Prompts Used During Development

This document records the key prompts used during the development of the Private Knowledge Q&A app.

> **Note**: Agent responses and API keys have been excluded.

---

## Prompt 1: Initial Tech Stack Discussion

**Purpose**: Decide on the tech stack for the project.

```
Problem statement A: Private Knowledge Q&A (your mini workspace)
Build a web app where I can:
* add a few documents (text files are enough)
* see the list of uploaded documents
* ask a question
* get an answer
* see "where the answer came from" (show which document and the part of it that helped)
Make it your own: for example, you can choose how documents are stored and how the UI looks.

First tell tech stack should I use
```

---

## Prompt 2: RAG Framework Selection

**Purpose**: Evaluate LlamaIndex vs manual RAG pipeline.

```
why not llamaindex for RAG ?
```

---

## Prompt 3: Build Command

**Purpose**: Start the build with Tailwind CSS.

```
also use tailwind as managing responsiveness for all view would be easier and you can start building for the project and just give me command what I have run on my terminal
```

---

## Prompt 4: Implementation Approval

**Purpose**: Approve the implementation plan and proceed with building.

```
please proceed
```

---

## Prompt 5: Debugging Status Check Failure

**Purpose**: Fix the issue where the frontend status check was failing due to backend API routing configuration.

```
Getting error in status check and 
```

The issue was identified as the catch-all SPA route shadowing the API routes in `backend/main.py` when the frontend build (`dist`) was present. This was fixed by moving the frontend serving logic to the end of the file.

---

## Prompt 6: Update .gitignore

**Purpose**: Ensure `env`, `venv`, and `data` folders are globally ignored.

```
Now fix my .gitignore file as I don't have to push env or venv or data folder 
```

The `.gitignore` was updated to change `backend/data/` to `data/` to ignore data directories globally, ensuring project data remains local.

---

## Prompt 7: Documentation Update

**Purpose**: Record the prompts used during the debugging and enhancement session.

```
update the prompt_used.md 
```
