#!/bin/bash
set -e

APP_DIR="/opt/field-service"
cd "$APP_DIR"

echo "=== Deploying EasyHS Field Service ==="

# Pull latest code (if using git)
# git pull origin main

# Get SSL certificate (first time only)
if [ ! -f /etc/letsencrypt/live/easyhs.us/fullchain.pem ]; then
  echo "Getting SSL certificate..."
  # Temporarily start nginx in HTTP-only mode for certbot
  docker-compose up -d db minio redis
  certbot certonly --standalone -d easyhs.us -d www.easyhs.us --non-interactive --agree-tos -m admin@easyhs.us
fi

# Build and start services
echo "Building app..."
docker-compose build app

echo "Starting services..."
docker-compose up -d

# Wait for DB to be ready
echo "Waiting for database..."
sleep 10

# Run migrations
echo "Running migrations..."
docker-compose exec app npx prisma migrate deploy

# Run seed (first deploy only)
if [ "$1" == "--seed" ]; then
  echo "Seeding database..."
  docker-compose exec app npx ts-node prisma/seed.ts
fi

echo "=== Deploy complete! ==="
echo "App running at https://easyhs.us"
echo ""
echo "Default credentials:"
echo "  Admin:      admin@easyhs.us    / Admin1234!"
echo "  Dispatcher: dispatch@easyhs.us / Dispatch1234!"
echo "  Inspector:  inspector@easyhs.us / Inspector1234!"
