#!/bin/bash
set -e

# ==========================================
# Qdrant + Docker Installer for LXC
# ==========================================
# USAGE: bash install_qdrant.sh
# NOTE: Ensure 'Nesting' is enabled in Proxmox Features first!

echo "🚀 Starting Installation..."

# 1. Install Dependencies
echo "📦 Updating system..."
apt-get update && apt-get upgrade -y
apt-get install -y ca-certificates curl gnupg lsb-release

# 2. Install Docker
if ! command -v docker &> /dev/null; then
    echo "🐳 Installing Docker..."
    curl -fsSL https://get.docker.com | sh
else
    echo "✅ Docker is already installed."
fi

# 3. Create Project Directory
echo "Mw Creating /opt/qdrant directory..."
mkdir -p /opt/qdrant
cd /opt/qdrant

# 4. Create Docker Compose File
echo "📝 Generating docker-compose.yml..."
cat > docker-compose.yml <<EOF
version: '3.8'
services:
  qdrant:
    image: qdrant/qdrant:latest
    container_name: qdrant
    restart: always
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - ./storage:/qdrant/storage
EOF

# 5. Start Qdrant
echo "🚀 Starting Qdrant..."
docker compose up -d

echo "=========================================="
echo "✅ Installation Complete!"
echo "👉 Verify with: docker ps"
echo "=========================================="
