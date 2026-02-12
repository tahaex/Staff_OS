# Project Documentation Index

Welcome to the **Restaurant Luxe** technical documentation.

## 📂 01. Infrastructure
Hardware, Virtualization (Proxmox), and Database setup.
*   [Qdrant Setup (Vector DB)](./01_Infrastructure/qdrant_setup.md) - **Critical**: Contains the AppArmor fix for Docker.

## 📂 02. Architecture
High-level overview of systems and how they connect.
*   [AI System Overview](./01_Architecture/ai_system.md) - Explains the RAG Pipeline (Next.js -> n8n -> Qdrant).

## 📂 03. Automation
n8n Workflows and Agents.
*   [n8n Guide](./03_Automation/n8n_guide.md) - Webhook configuration and troubleshooting.

## 📂 Scripts
Helper scripts for deployment.
*   [install_qdrant.sh](./scripts/install_qdrant.sh) - Automated installer for LXC.
