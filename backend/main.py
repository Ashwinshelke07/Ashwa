from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import engine, Base
from app.models import User, Task, ChatMessage  # noqa: F401 — ensures tables are registered
from app.routes.auth import router as auth_router
from app.routes.tasks import router as tasks_router
from app.routes.chat import router as chat_router

app = FastAPI(
    title="Ashwa Assistant API",
    description="Personal AI productivity and strategy assistant",
    version="0.1.0",
)

# CORS — allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(tasks_router)
app.include_router(chat_router)


@app.on_event("startup")
def on_startup():
    """Create all database tables on startup."""
    Base.metadata.create_all(bind=engine)


@app.get("/api/health")
def health_check():
    """Health check endpoint to verify the API is running."""
    return {"status": "ok", "message": "Ashwa Assistant API is running"}
