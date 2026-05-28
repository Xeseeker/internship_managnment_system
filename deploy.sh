#!/bin/bash

# Deploy script for docker-compose deployment
# This script builds and deploys the entire stack

set -e

echo "🚀 Starting deployment..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found"
    echo "Please create .env file using .env.example as template"
    exit 1
fi

# Load environment variables
export $(cat .env | grep -v '#' | xargs)

echo "📦 Building Docker images..."
docker-compose build

echo "🗄️ Starting services..."
docker-compose up -d

echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 10

echo "🔄 Running database migrations..."
docker-compose exec -T backend npx prisma migrate deploy

echo "✅ Deployment complete!"
echo ""
echo "📊 Services running:"
echo "   Backend:   http://localhost:3001"
echo "   Frontend:  http://localhost"
echo "   Database:  localhost:5432"
echo ""
echo "View logs with: docker-compose logs -f"
echo "Stop services with: docker-compose down"
