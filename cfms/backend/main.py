import logging
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.exc import OperationalError, SQLAlchemyError

from database import Base, USE_SQLITE, engine
from seed import seed_if_empty
from routers import (
    activity_log,
    attachments,
    attendance,
    auth,
    certifications,
    dashboard,
    equipment,
    equipment_rates,
    finance,
    fuel,
    inquiries_admin,
    insurance,
    inventory,
    maintenance,
    public,
    sites,
    staff,
    vendors,
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AME Machinery — Fleet Management API",
    description="Abraham Mulugeta Excavation and Machinery Rent — Construction Fleet Management System",
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "https://cfms-project-final.vercel.app",
]
_extra_origins = os.getenv("ALLOWED_ORIGINS", "")
if _extra_origins:
    ALLOWED_ORIGINS.extend(o.strip() for o in _extra_origins.split(",") if o.strip())

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


def _cors_headers(request: Request) -> dict:
    origin = request.headers.get("origin", "")
    if origin in ALLOWED_ORIGINS:
        return {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
        }
    return {}

API_PREFIX = "/api/v1"

routers = [
    public.router,
    auth.router,
    inquiries_admin.router,
    dashboard.router,
    equipment.router,
    sites.router,
    staff.router,
    maintenance.router,
    activity_log.router,
    fuel.router,
    inventory.router,
    finance.router,
    vendors.router,
    attachments.router,
    insurance.router,
    certifications.router,
    equipment_rates.router,
    attendance.router,
]

for r in routers:
    app.include_router(r, prefix=API_PREFIX)


@app.exception_handler(OperationalError)
async def database_exception_handler(request: Request, exc: OperationalError):
    logger.error("Database error on %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=503,
        content={
            "detail": (
                "Database connection failed. For local dev set USE_SQLITE=true in .env, "
                "or ensure MySQL is running and DATABASE_URL is correct."
            )
        },
        headers=_cors_headers(request),
    )


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.error("SQLAlchemy error on %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "A database error occurred"},
        headers=_cors_headers(request),
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled error on %s: %s", request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
        headers=_cors_headers(request),
    )


@app.on_event("startup")
async def startup():
    from database import DATABASE_URL

    os.makedirs(os.getenv("UPLOAD_DIR", "./uploads"), exist_ok=True)
    mode = "SQLite" if USE_SQLITE else "MySQL"
    logger.info("Database mode: %s", mode)
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        if USE_SQLITE:
            seeded = await seed_if_empty()
            if seeded:
                logger.info("SQLite database created and seeded (login: EMP-001 / cfms2026)")
            else:
                logger.info("SQLite database ready")
        else:
            logger.info("MySQL connected — tables synced. Import database/schema.sql if empty.")
        logger.info("DATABASE_URL host: %s", DATABASE_URL.split("@")[-1] if "@" in DATABASE_URL else "local file")
    except Exception as e:
        logger.error("Database connection failed: %s", e)


@app.get("/")
async def root():
    return {"message": "AME Machinery API", "docs": "/docs", "version": "1.1.0"}


@app.get("/health")
async def health():
    db_status = "ok"
    db_error = None
    try:
        async with engine.begin() as conn:
            await conn.execute(text("SELECT 1"))
    except Exception as e:
        db_status = "error"
        db_error = str(e)
    return {
        "status": "ok" if db_status == "ok" else "degraded",
        "database": db_status,
        "database_error": db_error,
    }


_upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
os.makedirs(_upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=_upload_dir), name="uploads")
