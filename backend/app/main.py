import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database.db import initialize_database
from app.routes.prediction import router
from app.services.prediction_service import prediction_service


load_dotenv()

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


def get_allowed_origins() -> list[str]:
    raw_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    )
    origins = [
        origin.strip().rstrip("/")
        for origin in raw_origins.split(",")
        if origin.strip() and origin.strip() != "*"
    ]
    return origins


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    prediction_service.load_model()
    app.state.prediction_service = prediction_service
    logger.info("LoanWise backend started successfully.")
    yield
    logger.info("LoanWise backend shutting down.")


app = FastAPI(
    title="LoanWise API",
    description=(
        "Educational Machine Learning API for "
        "historical loan approval classification."
    ),
    version="1.0.0",
    lifespan=lifespan,
)


allowed_origins = get_allowed_origins()
logger.info("Configured CORS with %d allowed origin(s).", len(allowed_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.error(
        "Unhandled exception on %s %s: %s",
        request.method,
        request.url.path,
        type(exc).__name__,
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error."},
    )


app.include_router(router)


@app.get("/")
def home():
    return {
        "application": "LoanWise",
        "message": "Welcome to LoanWise API",
        "status": "running",
    }


@app.get("/health")
def health_check():
    model_loaded = prediction_service.model is not None
    status_code = 200 if model_loaded else 503
    return JSONResponse(
        status_code=status_code,
        content={
            "status": "healthy" if model_loaded else "unhealthy",
            "model_loaded": model_loaded,
        },
    )
