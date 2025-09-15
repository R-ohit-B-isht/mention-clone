#!/bin/bash


set -e  # Exit on any error

echo "🚀 Setting up Mentions.so Clone Application..."
echo "================================================"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

if [ ! -f "setup.sh" ]; then
    print_error "Please run this script from the mentions-so-clone project root directory"
    exit 1
fi

command_exists() {
    command -v "$1" >/dev/null 2>&1
}

print_status "Checking prerequisites..."

if ! command_exists python3; then
    print_error "Python 3 is required but not installed"
    exit 1
fi

if ! command_exists node; then
    print_error "Node.js is required but not installed"
    exit 1
fi

if ! command_exists npm; then
    print_error "npm is required but not installed"
    exit 1
fi

print_success "All prerequisites found"

print_status "Setting up backend..."

cd mentions-backend

if [ ! -d "venv" ]; then
    print_status "Creating Python virtual environment..."
    python3 -m venv venv
    print_success "Virtual environment created"
else
    print_status "Virtual environment already exists"
fi

print_status "Installing backend dependencies..."
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
print_success "Backend dependencies installed"

cd ..

print_status "Setting up frontend..."

cd mentions-frontend

print_status "Installing frontend dependencies..."
npm install
print_success "Frontend dependencies installed"


print_success "Setup completed successfully!"
echo ""
echo "🎉 Your Mentions.so Clone is ready to use!"
echo "=========================================="
echo ""
echo "To start the application:"
echo ""
echo "1. Start the backend server:"
echo "   cd mentions-backend"
echo "   source venv/bin/activate"
echo "   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
echo ""
echo "2. In a new terminal, start the frontend server:"
echo "   cd mentions-frontend"
echo "   npm run dev"
echo ""
echo "3. Open your browser and navigate to:"
echo "   Frontend: http://localhost:5173"
echo "   Backend API: http://localhost:8000"
echo "   API Documentation: http://localhost:8000/docs"
echo ""
echo "Or use the convenience scripts:"
echo "   ./start-backend.sh    # Start backend server"
echo "   ./start-frontend.sh   # Start frontend server"
echo "   ./start-both.sh       # Start both servers"
echo ""
print_success "Happy coding! 🚀"
