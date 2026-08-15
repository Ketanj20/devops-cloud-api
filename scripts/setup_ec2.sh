#!/bin/bash
# ==============================================================================
# AWS EC2 (Ubuntu 22.04 / 24.04 LTS) One-Click Docker Setup Script
# ==============================================================================
set -e

echo "🔄 Updating system packages..."
sudo apt-get update -y && sudo apt-get upgrade -y

echo "📦 Installing prerequisites..."
sudo apt-get install -y ca-certificates curl gnupg lsb-release ufw

echo "🔑 Adding Docker GPG key..."
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

echo "📁 Setting up Docker repository..."
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

echo "🐳 Installing Docker Engine and Docker Compose Plugin..."
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

echo "👤 Adding current user ($USER) to docker group..."
sudo usermod -aG docker "$USER"
sudo systemctl enable docker
sudo systemctl start docker

echo "🛡️ Configuring Firewall (UFW)..."
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'
sudo ufw --force enable

echo "============================================================"
echo "✅ EC2 Environment Setup Complete!"
echo "⚠️ Please log out and log back in or run: 'newgrp docker'"
echo "============================================================"
