# n8n Configuration Guide

> Restaurant Luxe - Automation Orchestrator

## 1. Why n8n?
We chose **n8n** as the Automation Hub.

*   **Rationale**: It is the only "Fair-Code" platform that offers the visual simplicity of Zapier but the infinite flexibility of Javascript code. Crucially, it is self-hosted, keeping our internal data off third-party clouds.
*   **Role**: Connects all disparate systems (Next.js, Qdrant, Directus, OpenAI). It is the "Nervous System".

### Alternatives Considered
*   **Zapier**: Industry standard. Rejected due to high cost ($$) and data privacy concerns (Cloud-only).
*   **Make.com**: Good UI, but also Cloud-only and usage-based pricing hinders scaling.
*   **Custom Python Scripts**: Hard to maintain and visualize. n8n provides a visual map of logic.

---

## Access URLs

| Service | Access Type | URL |
|---------|-------------|-----|
| **Editor UI** | Public (Tunnel) | `url://your_n8n_domain_name` |
| **Webhook Base** | Public | `url://your_n8n_domain_name/webhook/...` |
| **Internal API** | Internal (Docker) | `http://YOUR_SERVER_IP:5678` |

---

## Key Workflows

| ID | Name | Trigger | Actions |
|----|------|---------|---------|
| `chat-v1` | **Employee AI Chat** | `POST /webhook/badgeuse-chat` | Query Qdrant -> OpenAI -> Reply JSON |
| `ingest-v1` | **Doc Ingestion** | Manual / Watch Folder | Read PDF -> Chunk -> Embed -> Insert Qdrant |

---

## Environment Variables
Crucial variables configured in n8n Credentials.

*   `OPENAI_API_KEY`: For GPT-4o-mini.
*   `QDRANT_API_URL`: `http://localhost:6333`
*   `DIRECTUS_TOKEN`: For accessing employee data.

---

## Infrastructure
*   **Hostname**: `docker-host` (LXC Container)
*   **Docker Image**: `n8nio/n8n:latest`
*   **Volume**: `./n8n_data:/home/node/.n8n`
