#!/bin/bash

set -e

echo "🧹 Cleaning up Mentions.so Clone Project..."
echo "=========================================="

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

if [ ! -f "setup.sh" ] || [ ! -d "mentions-backend" ] || [ ! -d "mentions-frontend" ]; then
    print_error "Please run this script from the mentions-so-clone project root directory"
    exit 1
fi

print_status "Starting cleanup process..."

safe_remove() {
    if [ -e "$1" ]; then
        print_status "Removing $1..."
        rm -rf "$1"
        print_success "Removed $1"
    else
        print_warning "$1 not found, skipping"
    fi
}

print_status "Cleaning frontend artifacts..."
safe_remove "mentions-frontend/node_modules"
safe_remove "mentions-frontend/dist"
safe_remove "mentions-frontend/.vite"
safe_remove "mentions-frontend/.cache"
safe_remove "mentions-frontend/.parcel-cache"
safe_remove "mentions-frontend/.next"
safe_remove "mentions-frontend/.nuxt"
safe_remove "mentions-frontend/.temp"
safe_remove "mentions-frontend/.tmp"

print_status "Cleaning backend artifacts..."
safe_remove "mentions-backend/venv"
safe_remove "mentions-backend/env"
safe_remove "mentions-backend/.venv"
safe_remove "mentions-backend/build"
safe_remove "mentions-backend/dist"
safe_remove "mentions-backend/*.egg-info"

print_status "Cleaning Python cache files..."
find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
find . -name "*.pyc" -delete 2>/dev/null || true
find . -name "*.pyo" -delete 2>/dev/null || true
find . -name "*.pyd" -delete 2>/dev/null || true
find . -name "*.so" -delete 2>/dev/null || true
print_success "Python cache files removed"

print_status "Cleaning log files..."
find . -name "*.log" -delete 2>/dev/null || true
find . -name "npm-debug.log*" -delete 2>/dev/null || true
find . -name "yarn-debug.log*" -delete 2>/dev/null || true
find . -name "yarn-error.log*" -delete 2>/dev/null || true
find . -name "pnpm-debug.log*" -delete 2>/dev/null || true
print_success "Log files removed"

print_status "Cleaning temporary files..."
find . -name ".DS_Store" -delete 2>/dev/null || true
find . -name "Thumbs.db" -delete 2>/dev/null || true
find . -name "*.tmp" -delete 2>/dev/null || true
find . -name "*.temp" -delete 2>/dev/null || true
find . -name "*.swp" -delete 2>/dev/null || true
find . -name "*.swo" -delete 2>/dev/null || true
find . -name "*~" -delete 2>/dev/null || true
print_success "Temporary files removed"

print_status "Cleaning test and coverage artifacts..."
safe_remove "coverage"
safe_remove ".coverage"
safe_remove "htmlcov"
safe_remove ".pytest_cache"
safe_remove ".nyc_output"
safe_remove ".eslintcache"

print_status "Cleaning IDE artifacts..."
safe_remove ".vscode"
safe_remove ".idea"
safe_remove "*.sublime-project"
safe_remove "*.sublime-workspace"

print_status "Cleaning project-specific artifacts..."
safe_remove "full_outputs"
find . -name "*.patch" -delete 2>/dev/null || true
find . -name "debug_*.py" -delete 2>/dev/null || true
find . -name "test_*.py" -delete 2>/dev/null || true
find . -name "*-checklist*.md" -delete 2>/dev/null || true
find . -name "implementation-status*.md" -delete 2>/dev/null || true
find . -name "ui-visual-qa*.md" -delete 2>/dev/null || true
find . -name "user-flows*.md" -delete 2>/dev/null || true
find . -name "comprehensive-testing*.md" -delete 2>/dev/null || true
print_success "Project-specific artifacts removed"

echo ""
print_success "Cleanup completed successfully!"
echo ""
echo "📊 Project size after cleanup:"
du -sh .
echo ""
echo "📁 Remaining structure:"
echo "├── mentions-backend/     (FastAPI backend source)"
echo "├── mentions-frontend/    (React frontend source)"
echo "├── setup.sh             (Setup script)"
echo "├── start-*.sh           (Startup scripts)"
echo "├── README.md            (Documentation)"
echo "├── .gitignore           (Git ignore rules)"
echo "└── cleanup.sh           (This cleanup script)"
echo ""
print_success "Project is now clean and ready for transfer! 🚀"
