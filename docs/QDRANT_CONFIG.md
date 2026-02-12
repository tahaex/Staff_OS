# Qdrant Configuration Guide

> Restaurant Luxe - Vector Database Memory Configuration

## 1. Why Qdrant?
We chose **Qdrant** as the Vector Memory.

*   **Rationale**: It is the highest-performance open-source vector engine written in Rust. Crucially, it runs as a single Docker container, making it perfect for a Homelab without Kubernetes.
*   **Role**: "Long Term Memory". It stores the restaurant's knowledge (PDFs, Recipes) as mathematical vectors.

### Alternatives Considered
*   **Pinecone**: The most popular SaaS. Good, but data leaves your premise and it costs money for production scale.
*   **Milvus**: Excellent but requires a complex distributed microservices setup (Overkill).
*   **ChromaDB**: Simple (Python-based), but less performant/scalable than Qdrant (Rust-based) for production.

## Access URLs

| Service | Access Type | URL |
|---------|-------------|-----|
| **Qdrant API** | Internal (Docker) | `http://localhost:6333` |
| **Qdrant Dashboard** | Public (Tunnel) | `url://your_qdrant_domain_name/dashboard` |
| **GRPC** | Internal High-Perf | `http://YOUR_SERVER_IP:6334` |

---

## Technical Integration

### The Host Hack (AppArmor)
> **Command**: `echo "lxc.apparmor.profile: unconfined" >> /etc/pve/lxc/100.conf`

**Why was this required?**
1.  **The Context**: You are running Docker *inside* an LXC Container. This is "Nesting" (a box inside a box).
2.  **The Blocker**: The Linux Kernel has a security module called **AppArmor**. By default, Proxmox applies a strict AppArmor profile to all LXC containers to prevent them from accessing potentially dangerous Kernel features.
3.  **The Conflict**: Docker needs to create **Bridges** and **Overlay Networks** (virtual cables). To do this, it calls specific kernel functions (`mount`, `pivot_root`, `cap_net_admin`). The default Proxmox AppArmor profile blocks these calls for security.
4.  **The Fix**: `lxc.apparmor.profile: unconfined` completely removes the AppArmor shield for *this specific container*. It tells Proxmox "Trust any system call coming from Container 100". This allows Docker to build its networks freely.

---

## Data Collections

| Collection Name | Dimension | Metric | Purpose |
|-----------------|-----------|--------|---------|
| `restaurant_docs` | 1536 (OpenAI spec) | Cosine | PDF Manuals, Recipes, Procedures |
| `employee_logs` | 1536 | Cosine | Chat history for short-term memory |

---

## Authentication
Currently configured with **No Authentication** (Internal Network Trust).

To enable API Key:
1.  Edit `docker-compose.yml`:
    ```yaml
    environment:
      - QDRANT__SERVICE__API_KEY=your_secret_key_here
    ```
2.  Restart container.

---

## API Examples

### Connectivity Check
```bash
curl http://localhost:6333/collections
```

### Create Collection (Manual)
```bash
curl -X PUT http://localhost:6333/collections/restaurant_docs \
  -H 'Content-Type: application/json' \
  -d '{
    "vectors": {
      "size": 1536,
      "distance": "Cosine"
    }
  }'
```

---

## Infrastructure Notes
1.  **Storage**: Mapped to `./storage` on the LXC host disk. Backups of the LXC will include the Vector Data.
2.  **Memory**: Qdrant keeps hot vectors in RAM. Monitor usage if dataset grows > 1M vectors.
