import os
from dotenv import load_dotenv
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

load_dotenv()

_env_use_sqlite = os.getenv("USE_SQLITE", "").lower() in ("1", "true", "yes")
_env_database_url = os.getenv("DATABASE_URL", "").strip()

# SQLite when USE_SQLITE=true OR when DATABASE_URL is a sqlite URL (Render safety)
if _env_use_sqlite or _env_database_url.startswith("sqlite"):
    USE_SQLITE = True
    DATABASE_URL = _env_database_url or "sqlite+aiosqlite:///./cfms.db"
else:
    USE_SQLITE = False
    DATABASE_URL = _env_database_url or (
        "mysql+aiomysql://root:password@localhost:3306/construction_fleet_db"
    )

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_async_engine(DATABASE_URL, echo=False, pool_pre_ping=True, connect_args=connect_args)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
