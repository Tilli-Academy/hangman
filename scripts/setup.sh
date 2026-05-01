#!/bin/bash

# Setup script for Hangman Game
# Automates initial project setup

set -e  # Exit on error

echo "============================================"
echo "   Hangman Game - Setup Script"
echo "============================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Error: Docker is not installed"
    echo "Please install Docker from https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Error: Docker Compose is not installed"
    echo "Please install Docker Compose from https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Create environment files if they don't exist
echo "Setting up environment files..."

if [ ! -f backend/.env ]; then
    echo "Creating backend/.env from backend/.env.example..."
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env"
else
    echo "⚠️  backend/.env already exists, skipping..."
fi

if [ ! -f frontend/.env ]; then
    echo "Creating frontend/.env from frontend/.env.example..."
    cp frontend/.env.example frontend/.env
    echo "✅ Created frontend/.env"
else
    echo "⚠️  frontend/.env already exists, skipping..."
fi

echo ""
echo "Starting services with Docker Compose..."
docker-compose up -d

echo ""
echo "Waiting for services to be ready..."
sleep 10

echo ""
echo "Running database migrations..."
docker-compose exec -T backend alembic upgrade head

echo ""
echo "Seeding database with words and test users..."
docker-compose exec -T backend python /app/../scripts/seed_db.py

echo ""
echo "============================================"
echo "   Setup Complete! 🎉"
echo "============================================"
echo ""
echo "Access the application:"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:8000"
echo "  API Docs:  http://localhost:8000/docs"
echo ""
echo "Test users (after seeding):"
echo "  Username: testuser  | Password: Test1234"
echo "  Username: demo      | Password: Demo1234"
echo "  Username: player1   | Password: Player1234"
echo ""
echo "Useful commands:"
echo "  make logs         # View logs"
echo "  make dev-down     # Stop services"
echo "  make test         # Run tests"
echo ""
