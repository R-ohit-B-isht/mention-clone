#!/bin/bash


set -e

echo "🎨 Starting Mentions.so Clone Frontend Server..."

if [ ! -d "mentions-frontend" ]; then
    echo "❌ Error: mentions-frontend directory not found"
    echo "Please run this script from the mentions-so-clone project root directory"
    exit 1
fi

cd mentions-frontend

if [ ! -d "node_modules" ]; then
    echo "❌ Error: node_modules not found"
    echo "Please run ./setup.sh first to set up the project"
    exit 1
fi

echo "🚀 Starting React development server on http://localhost:5173"
echo "🛑 Press Ctrl+C to stop the server"
echo ""

npm run dev
