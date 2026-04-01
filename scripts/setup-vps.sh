#!/bin/bash
set -e

echo "=== EasyHS Field Service VPS Setup ==="

# Update system
apt-get update && apt-get upgrade -y

# Install Docker
if ! command -v docker &> /dev/null; then
  curl -fsSL https://get.docker.com | sh
  usermod -aG docker $USER
fi

# Install Docker Compose
if ! command -v docker-compose &> /dev/null; then
  curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  chmod +x /usr/local/bin/docker-compose
fi

# Install Certbot
apt-get install -y certbot

# Create app directory
mkdir -p /opt/field-service
echo "VPS setup complete. Copy files to /opt/field-service and run deploy.sh"
