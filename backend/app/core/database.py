from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from typing import AsyncGenerator

# Use SQLite for local dev to avoid requiring native Docker/PostgreSQL installations on Windows
# In production environment, this is replaced by the DATABASE_URL env var: postgresql+asyncpg://...
DATABASE_URL = "sqlite+aiosqlite:///./neuroproctor.db"

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

Base = declarative_base()

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency to get async DB session."""
    async with AsyncSessionLocal() as session:
        yield session

async def init_db():
    """Create tables (for dev only; use Alembic in prod)"""
    from app.models.domain import UserDO
    from app.services.auth_service import get_password_hash
    from sqlalchemy import select
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    async with AsyncSessionLocal() as session:
        # Check if users exist
        result = await session.execute(select(UserDO).limit(1))
        if not result.scalars().first():
            # Seed users
            users_to_seed = [
                UserDO(id="u1", email="candidate@demo.com", hashed_password=get_password_hash("demo123"), full_name="Demo Candidate", role="candidate"),
                UserDO(id="u2", email="evaluator@demo.com", hashed_password=get_password_hash("demo123"), full_name="Dr. Sarah Evaluator", role="evaluator"),
                UserDO(id="u3", email="admin@demo.com", hashed_password=get_password_hash("demo123"), full_name="Platform Admin", role="admin"),
            ]
            session.add_all(users_to_seed)
            await session.commit()
            print("🌱 DB Seeded with initial users.")
