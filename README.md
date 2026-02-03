# Mentions.so Clone

A comprehensive AI brand monitoring platform that tracks how brands are mentioned across major AI models like ChatGPT, Claude, Gemini, Perplexity, etc.

## 🚀 Quick Start

### Automated Setup (Recommended)

Run the setup script to automatically install all dependencies and configure the environment:

```bash
chmod +x setup.sh
./setup.sh
```

### Manual Setup

If you prefer to set up manually, follow the detailed instructions below.

## 📋 Prerequisites

- **Python 3.8+** - Backend runtime
- **Node.js 16+** - Frontend runtime
- **npm** - Package manager
- **Git** - Version control

## 🛠️ Installation

### 1. Clone and Navigate

```bash
git clone <repository-url>
cd mentions-so-clone
```

### 2. Backend Setup

```bash
cd mentions-backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd mentions-frontend

# Install dependencies
npm install
```

### 4. Environment Configuration

The setup script automatically creates `.env` files, but you can also create them manually:


## 🚀 Running the Application

### Option 1: Use Convenience Scripts

```bash
# Start both servers simultaneously
./start-both.sh

# Or start them individually
./start-backend.sh    # Backend only
./start-frontend.sh   # Frontend only
```

### Option 2: Manual Start

**Backend Server:**
```bash
cd mentions-backend
source venv/bin/activate
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Frontend Server (in a new terminal):**
```bash
cd mentions-frontend
npm run dev
```

## 🌐 Access Points

- **Frontend Application**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **API Redoc**: http://localhost:8000/redoc

## 🏗️ Project Structure

```
mentions-so-clone/
├── setup.sh                 # Global setup script
├── start-backend.sh         # Backend startup script
├── start-frontend.sh        # Frontend startup script
├── start-both.sh           # Start both servers
├── mentions-backend/       # FastAPI backend
│   ├── app/
│   │   ├── main.py        # FastAPI application
│   │   ├── api/           # API routes
│   │   └── domains/       # Domain logic
│   ├── requirements.txt   # Python dependencies
│   ├── .env              # Backend environment variables
│   └── venv/             # Python virtual environment
├── mentions-frontend/      # React frontend
│   ├── src/
│   │   ├── App.tsx       # Main application component
│   │   ├── components/   # React components
│   │   └── services/     # API services
│   ├── package.json      # Node.js dependencies
│   └── .env             # Frontend environment variables
└── README.md            # This file
```

## ✨ Features

### Core Features
- **Multi-LLM Support**: Track mentions across ChatGPT, Claude, Gemini, Perplexity
- **Real-time Monitoring**: Live brand mention tracking
- **Analytics Dashboard**: Comprehensive metrics and visualizations
- **Competitor Intelligence**: Monitor competitor mentions
- **Sentiment Analysis**: Positive, neutral, negative sentiment tracking
- **Custom Prompts**: Create and manage monitoring prompts

### Technical Features
- **Real AI Integration**: No mock data - actual OpenAI API calls
- **MongoDB Persistence**: Scalable data storage
- **WCAG Compliant**: Accessible dark theme UI
- **Responsive Design**: Works on all devices
- **WebSocket Support**: Real-time updates
- **Export Functionality**: Data export capabilities

## 🔧 Tech Stack

- **Backend**: FastAPI, Python 3.8+, MongoDB Atlas
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **UI Components**: Shadcn/ui, Framer Motion, Lucide Icons
- **Charts**: Recharts for data visualization
- **AI Integration**: OpenAI API (with support for Anthropic, Google, Perplexity)

## 🧪 Development

### Backend Development

```bash
cd mentions-backend
source venv/bin/activate

# Run with auto-reload
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Run tests (if available)
pytest

# Check code style
black app/
flake8 app/
```

### Frontend Development

```bash
cd mentions-frontend

# Development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🚀 Deployment

The application is configured for deployment on various platforms:

- **Backend**: Fly.io (FastAPI deployment ready)
- **Frontend**: Vercel, Netlify, or any static hosting
- **Database**: MongoDB Atlas (cloud-hosted)

## 🔒 Security

- Environment variables for sensitive data
- No hardcoded API keys or credentials
- Secure MongoDB connection with authentication
- CORS properly configured for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

**Backend won't start:**
- Ensure Python 3.8+ is installed
- Check that virtual environment is activated
- Verify all dependencies are installed: `pip install -r requirements.txt`

**Frontend won't start:**
- Ensure Node.js 16+ is installed
- Delete `node_modules` and run `npm install` again
- Check that backend is running on port 8000

**API calls failing:**
- Verify backend server is running on http://localhost:8000
- Check environment variables are properly set
- Ensure MongoDB connection is working

**Environment setup issues:**
- Run `./setup.sh` to automatically configure everything
- Check that `.env` files exist in both backend and frontend directories
- Verify API keys and database credentials are correct

### Getting Help

If you encounter issues:
1. Check the console logs for error messages
2. Verify all prerequisites are installed
3. Ensure environment variables are properly configured
4. Try running the setup script again: `./setup.sh`

## 🎯 Next Steps

After setup, you can:
1. Create your first brand for monitoring
2. Run AI queries to test the integration
3. Explore the analytics dashboard
4. Set up competitor tracking
5. Configure custom monitoring prompts

Happy monitoring! 🚀

---
*Last updated: February 2026*
