#!/bin/bash


set -e

echo "🔧 Starting Mentions.so Clone Backend Server..."

if [ ! -d "mentions-backend" ]; then
    echo "❌ Error: mentions-backend directory not found"
    echo "Please run this script from the mentions-so-clone project root directory"
    exit 1
fi

cd mentions-backend

if [ ! -d "venv" ]; then
    echo "❌ Error: Virtual environment not found"
    echo "Please run ./setup.sh first to set up the project"
    exit 1
fi

echo "🔄 Activating virtual environment..."
source venv/bin/activate

if [ -f ".env" ]; then
    echo "🔄 Loading environment variables..."
    export $(cat .env | grep -v '^#' | xargs)
fi

echo "🚀 Starting FastAPI server on http://localhost:8000"
echo "📚 API Documentation available at http://localhost:8000/docs"
echo "🛑 Press Ctrl+C to stop the server"
echo ""

python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
