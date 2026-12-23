# MeduVerse

MeduVerse is a 2026 state-of-the-art, gamified medical education platform featuring AI tutoring, 3D anatomy exploration, virtual patient case simulators, and a drug interaction lab.

## Architecture

- **Backend:** FastAPI (Python 3.11) providing asynchronous REST APIs. Uses a custom circuit-breaker `LLMRouter` (supporting Google Gemini, OpenRouter, and Ollama) for tutoring, drug interaction analysis, and case generation, and connects to Firebase/Firestore (with zero-dependency mock mode fallback).
- **Frontend:** React + Vite, built with Material UI (MUI) and Framer Motion for responsive interactive UI.
- **Containerization:** Production multi-stage Docker builds with Nginx SPA serving & non-root FastAPI backend.

---

## Quick Start with Docker (Recommended)

Ensure Docker Desktop is running, then launch the entire stack:

```bash
docker-compose up --build
```

- **Frontend Application:** Access at [http://localhost](http://localhost) (Port 80)
- **Backend API & Swagger Docs:** Access at [http://localhost:8000/docs](http://localhost:8000/docs) (Port 8000)

---

## Local Development (Without Docker)

### Prerequisites
- **Node.js**: v18+
- **Python**: 3.10+

### 1. Automated Script (Windows)
Run the automated runner to launch both servers:
```cmd
.\start_servers.bat
```

### 2. Manual Start

#### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

#### Frontend
```powershell
cd frontend
npm install
npm run dev
```

---

## Environment Variables

Create `.env` in `backend/` (or specify in environment):
```env
APP_ENV=development
GEMINI_API_KEY=your_gemini_api_key_here
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:80,http://localhost
```

---

## 3D Anatomy Assets

To use 3D models in the Anatomy Explorer:
1. Obtain GLTF/GLB models for organ systems.
2. Place model files into `frontend/public/models/anatomy/`.

---

## License & Contribution
Educational Platform for Medical Knowledge. Built with 2026 Software & AI Best Practices.
