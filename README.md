# Student Daily Life Assistant (AI-Powered Academic & Syllabus Manager)

An AI-powered comprehensive web application designed specifically for engineering (B.Tech) students to manage coursework, automatically analyze syllabus PDFs/images using Google Gemini AI, generate deep structured study notes, build dynamic preparation schedules tailored to exam dates, and track study velocity.

## 🚀 Features

1. **Syllabus Analysis & AI Notes Generation (`ContentAgent`)**:
   - Drag-and-drop syllabus uploader supporting PDF and images.
   - Extracts structured modules, units, and topics using Google Gemini / OCR.
   - Generates comprehensive B.Tech study notes including theory, mathematical formulations, code snippets/diagrams, and common exam Q&A.

2. **Dynamic Study Scheduling (`SchedulingAgent`)**:
   - Takes your target exam date and automatically distributes topics into daily preparation milestones.
   - Adjusts workload based on topic difficulty (`Easy`, `Medium`, `Hard`) and estimated study hours.
   - Reserves buffer days before exams for thorough revision.

3. **Intelligent Progress Tracking & Rebalancing (`TrackingAgent`)**:
   - Interactive dashboard showing your daily roadmap.
   - Mark topics as `Completed` or `Needs Review`.
   - Dynamic schedule rebalancer that automatically recalculates and shifts future study milestones if you fall behind or want to readjust your study pace.

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Lucide React, Framer Motion
- **Backend**: Python, FastAPI, SQLAlchemy, Pydantic, Uvicorn
- **Database**: SQLite by default (zero-setup), fully compatible with PostgreSQL / MySQL via SQLAlchemy
- **AI Integration**: Google Gemini API via `google-genai` / LangChain (`gemini-2.5-pro`) with intelligent simulation fallback when offline.

---

## 🏃 Getting Started

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\activate
# Install dependencies:
pip install -r requirements.txt

# Run database pre-seeding (adds sample subjects & topics):
python seed.py

# Start FastAPI server:
uvicorn main:app --reload --port 8000
```
The API documentation (Swagger UI) will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev -- --port 5173
```
Open `http://localhost:5173` in your browser to access the application.

---

## 🔑 Environment Variables (`.env`)

Edit the `.env` file in the root directory to add your Gemini API key or switch database providers:

```ini
DATABASE_URL=sqlite:///./student_assistant.db
# Or PostgreSQL: postgresql+psycopg2://user:pass@localhost:5432/db
GEMINI_API_KEY=your_gemini_api_key_here
SIMULATION_MODE=false
```
