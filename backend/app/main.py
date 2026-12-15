
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import router

# Initialize FastAPI
app = FastAPI(
    title="Chat with SQL Database",
    description="AI-powered SQL Assistant using LangChain and Groq",
    version="1.0.0"
)

# Allow React frontend to communicate with backend
frontend_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(
    router,
    prefix="/api",
    tags=["SQL Assistant"]
)


@app.get("/")
def home():
    return {
        "message": "Chat with SQL Database API is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
