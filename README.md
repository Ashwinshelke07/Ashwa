# Ashwa Assistant

A personal AI productivity and strategy assistant — your own Jarvis-style AI.

## Features

- **Task Management** — Create, track, and complete tasks with priorities and deadlines
- **AI Chat** — Two personality modes: Hero Mode (motivational) & Strategist Mode (tactical)
- **Hourly Reminders** — Smart notifications to keep you focused
- **Daily Briefings** — Morning strategy and evening reflection
- **Memory System** — RAG-powered AI memory using vector database
- **Goal Tracking** — Track goals, habits, strengths, and weaknesses

## Tech Stack

| Layer       | Technology               |
| ----------- | ------------------------ |
| Frontend    | Next.js, React, TailwindCSS |
| Backend     | Python FastAPI           |
| Database    | PostgreSQL               |
| Vector DB   | ChromaDB                 |
| AI          | LangChain + OpenAI / Llama3 |
| Scheduler   | APScheduler              |

## Getting Started

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

## Project Structure

```
ASHWA/
├── frontend/          # Next.js + TailwindCSS
├── backend/           # FastAPI + SQLAlchemy
│   ├── app/
│   │   ├── core/      # Config, security
│   │   ├── models/    # DB models
│   │   ├── routes/    # API endpoints
│   │   ├── schemas/   # Pydantic schemas
│   │   └── services/  # Business logic
│   ├── main.py
│   └── requirements.txt
└── README.md
```
