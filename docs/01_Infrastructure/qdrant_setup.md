# Systems Guide: Qdrant Vector Database
**Version**: 1.0 (Verified)
**Date**: 2026-01-06

## 1. Executive Summary: Why Qdrant?
We chose **Qdrant** as the Vector Memory for the Restaurant AI.

*   **Role**: Stores embeddings of internal documents (Recipes, Shift Procedures, Hygiene Manuals). Allows the AI to "search" for answers rather than hallucinating.
*   **Decision Matrix**:
    | Feature | Qdrant (Winner) | Pinecone (Runner Up) | Milvus |
    | :--- | :--- | :--- | :--- |
    | **Deployment** | Self-Hosted (LXC/Docker) | Cloud SaaS | Multi-Node K8s |
    | **Cost** | Free ($0) | $70+/mo for scale | Free |
    | **Privacy** | Data stays on-premise | Data leaves EU | On-premise |
    | **Speed** | Rust (Extremely Fast) | Fast | Fast |

**Conclusion**: Qdrant provides the best balance of Performance vs. Cost for a single-server Homelab environment.

---

## 2. Infrastructure Specification
*   **Host**: Proxmox Node (`proxmox-node`)
*   **Container ID**: `110` (or similar)
*   **Type**: LXC Container (Privileged)
*   **OS**: Debian 12 / Ubuntu 22.04
*   **Resources**:
    *   CPU: 2 Cores
    *   RAM: 2GB
    *   Disk: 8GB
*   **Network**: Unprivileged Port Start unlocked via Host Config.

---

## 3. Installation Guide (The "Verified" Way)

### Step A: Create Container
1.  **Create CT** in Proxmox.
2.  **Uncheck** "Unprivileged Container" (Make it **Privileged**).
    *   *Note: Using Unprivileged is possible but requires complex UID mapping. Privileged is verified working.*
3.  **Finish** Wizard.
4.  **Options -> Features**: Enable **Nesting**.

### Step B: The "Nuclear Fix" (AppArmor)
Crucial step for Proxmox 6/7/8 running Docker in LXC. Without this, you will see `permission denied` errors.

1.  Open **Proxmox Host Shell** (Server shell, not container).
2.  Run:
    ```bash
    # Replace 110 with your container ID
    echo "lxc.apparmor.profile: unconfined" >> /etc/pve/lxc/100.conf
    ```
3.  **Restart Container 110**.

### Step C: Deploy Qdrant
Inside the Container Console:

```bash
# 1. Install Docker
curl -fsSL https://get.docker.com | sh

# 2. Setup Folder
mkdir -p /opt/qdrant && cd /opt/qdrant

# 3. Create Config
cat > docker-compose.yml <<EOF
version: '3.8'
services:
  qdrant:
    image: qdrant/qdrant:latest
    container_name: qdrant
    restart: always
    ports:
      - "6333:6333"
    volumes:
      - ./storage:/qdrant/storage
EOF

# 4. Start
docker compose up -d
```

---

## 4. Troubleshooting Board

### Error: `net.ipv4.ip_unprivileged_port_start: permission denied`
*   **Cause**: AppArmor is blocking Docker, or "Unprivileged" mode is on permissions.
*   **Solution**: Apply "Step B" (AppArmor unconfined) and restart.

### Error: `cgroups: cannot find cgroup mount destination`
*   **Cause**: "Nesting" feature is disabled.
*   **Solution**: Go to Proxmox UI -> Options -> Features -> Check "Nesting".

### Error: "Cloudflare Tunnel not connecting"
*   **Cause**: Wrong IP/Port.
*   **Fix**: Ensure `docker ps` shows `0.0.0.0:6333->6333/tcp`. Check via `curl http://localhost:6333` inside the container.
