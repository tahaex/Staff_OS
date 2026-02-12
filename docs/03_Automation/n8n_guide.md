# Automation: n8n Workflows
**System**: Employee AI Chat
**Date**: 2026-01-06

## 1. Why n8n?
We chose **n8n** as the Automation Orchestrator.

*   **Rationale**: The only "Fair-Code" automation tool that rivals Zapier in power but is self-hostable. It allows complex logic (Javascript functions) which is required for our AI RAG pipeline.
*   **Role**: "The Glue". Connects the Chat UI (Next.js) to the Brain (OpenAI/Qdrant).

### Alternatives Considered
*   **Zapier**: The industry standard, but very expensive ($$ / task) and Cloud-only. Privacy risk for internal data.
*   **Make (Integromat)**: Powerful visual editor, but also Cloud-only and complex pricing.
*   **LangFlow / Flowise**: Specialized for AI, but n8n is better for general automation (sending emails, database updates) alongside AI.

## 2. Workflow: Employee Chat (RAG)
This workflow handles the real-time conversation with the employee.

*   **Trigger**: Webhook (POST).
*   **Logic**: LangChain Agent with Vector Store Tool.
*   **Memory**: Window Buffer (Remembers last 5 interactions).

### Configuration
*   **Webhook URL**: `url://your_n8n_domain_name/webhook/badgeuse-chat` (Proxy via Next.js).
*   **Env Variable**: `N8N_EMPLOYEE_CHAT_WEBHOOK` in Next.js `.env`.

### Node Breakdown
1.  **Webhook**: Entry point.
2.  **AI Agent**: Brain of the operation.
3.  **Vector Store Tool**: Tool making the connection to Qdrant.
4.  **Qdrant Node**: Points to `http://localhost:6333` (Internal IP).

## 2. Workflow: Ingestion (Document Loader)
*To be created.*
This workflow will be responsible for reading PDFs from Nextcloud and inserting them into Qdrant.

## 3. Troubleshooting
*   **"Error: Connection Refused"**: Check if Qdrant container is running. Check if n8n can reach the Qdrant IP.
*   **"I don't know"**: The AI says this if Qdrant returns no relevant documents. Check your Ingestion workflow and ensure documents are indexed.
