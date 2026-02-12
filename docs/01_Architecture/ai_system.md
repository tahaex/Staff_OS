# Architecture: Restaurant AI System
**Date**: 2026-01-06

## 1. Why this Architecture? (RAG vs Fine-Tuning)
We chose a **RAG (Retrieval Augmented Generation)** architecture.

*   **Rationale**: Instead of "retraining" the AI (Fine-Tuning) which is expensive and slow, we simply "give it the book" (RAG). When a menu items changes, we just update the text file in Qdrant. No re-training needed.
*   **Alternatives**:
    *   **Fine-Tuning**: Training a custom GPT-4. Hard to maintain, expensive, and hallucinates facts.
    *   **Hard-Coded Chatbot**: (Dialogflow, Lex). rigid, cannot answer "fuzzy" questions like "What if I drop the keys?".

## 2. High Level Overview
The Restaurant AI System is designed to assist employees (Badgeuse) and Managers (Dashboard) by leveraging internal knowledge.

### The "Brain" (RAG Pipeline)
*   **Input**: User Question via Chat UI.
*   **Processing**: n8n Workflow (Orchestrator).
*   **Memory**: Qdrant (Vector Database).
*   **Intelligence**: OpenAI GPT-4o-mini (LLM).

## 2. Component Stack

### A. Frontend (The Body)
*   **Next.js 14**: Main Application.
*   **Location**: `apps/web`
*   **Feature**: `Badgeuse/EmployeeAIChat` component.
*   **Integration**: Sends POST requests to `/api/badgeuse/chat`.

### B. Automation (The Nervous System)
*   **n8n**: Workflow Automation Tool.
*   **Role**: Receives API calls, queries Database, formats answers.
*   **Hosting**: Docker Container (`docker-host/n8n-container`).

### C. Vector Database (The Memory)
*   **Qdrant**: High-performance vector search engine.
*   **Role**: Stores "Embeddings" (Mathematical representation) of text.
*   **Hosting**: Docker Container (`docker-host/qdrant-container`).
*   **Access**: Internal Mesh / Cloudflare Tunnel.

## 3. Data Flow
1.  Employee types: *"How do I close the fryer?"*
2.  Next.js -> **POST** -> Next.js API Proxy (`/api/badgeuse/chat`).
3.  API Proxy -> **POST** -> `N8N_WEBHOOK_URL`.
4.  n8n:
    *   Generates Embedding for "How do I close the fryer?".
    *   Queries **Qdrant**: "Give me 3 paragraphs similar to this vector".
    *   Qdrant returns: *"Fryer closing procedure: 1. Turn off..."*
    *   n8n sends Prompt + Context to **OpenAI**: "Answer the user using this context."
    *   OpenAI returns: *"To close the fryer, first turn it off..."*
5.  n8n -> **JSON Reply** -> Next.js -> User UI.

## 4. Documentation Links
*   [Infrastructure Guide](../01_Infrastructure/qdrant_setup.md)
*   [Automation Workflows](../03_Automation/n8n_guide.md)
