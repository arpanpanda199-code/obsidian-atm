
import os
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import engine, Base, get_db
import models

from auth import router as auth_router
from accounts import router as accounts_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create database tables if they don't exist
    Base.metadata.create_all(bind=engine)
    print("ATM V3 DATABASE INITIALIZED!")

    yield

    print("ATM V3 APPLICATION SHUTDOWN!")


app = FastAPI(
    title="ATM V3 Banking System",
    description="A secure banking management API",
    version="3.0.0",
    lifespan=lifespan
)


# Allow the frontend to call the API from other origins
frontend_origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in frontend_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(auth_router)
app.include_router(accounts_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to ATM V3 Banking System",
        "status": "Running",
        "version": "3.0.0"
    }


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        return JSONResponse(
            status_code=503,
            content={"status": "unhealthy", "database": "unreachable"}
        )

    return {
        "status": "healthy",
        "database": "connected"
    }
