#!/bin/bash


set -e

echo "🚀 Starting Mentions.so Clone - Full Stack Application"
echo "====================================================="

cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    echo "✅ Servers stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

if [ ! -d "mentions-backend" ] || [ ! -d "mentions-frontend" ]; then
    echo "❌ Error: Project directories not found"
    echo "Please run this script from the mentions-so-clone project root directory"
    exit 1
fi

echo "🔧 Starting backend server..."
cd mentions-backend
source venv/bin/activate
if [ -f ".env" ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
cd ..

sleep 3

echo "🎨 Starting frontend server..."
cd mentions-frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "🎉 Both servers are starting up!"
echo "================================"
echo "🔧 Backend: http://localhost:8000"
echo "📚 API Docs: http://localhost:8000/docs"
echo "🎨 Frontend: http://localhost:5173"
echo ""
echo "🛑 Press Ctrl+C to stop both servers"
echo ""

wait $BACKEND_PID $FRONTEND_PID
