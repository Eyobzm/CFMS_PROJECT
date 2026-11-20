from typing import Any, Optional, Type

from fastapi import HTTPException
from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession


async def paginate(
    db: AsyncSession,
    stmt: Select,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    page = max(1, page)
    page_size = min(max(1, page_size), 100)
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = (await db.execute(count_stmt)).scalar() or 0
    offset = (page - 1) * page_size
    result = await db.execute(stmt.offset(offset).limit(page_size))
    items = result.scalars().all()
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": (total + page_size - 1) // page_size if total else 0,
    }


def _primary_key_name(model: Type) -> Optional[str]:
    cols = list(model.__table__.primary_key.columns)
    return cols[0].name if len(cols) == 1 else None


async def _fetch_with_options(
    db: AsyncSession,
    model: Type,
    pk_name: str,
    pk_value: Any,
    load_options: Optional[list] = None,
):
    stmt = select(model).where(getattr(model, pk_name) == pk_value)
    if load_options:
        for opt in load_options:
            stmt = stmt.options(opt)
    return (await db.execute(stmt)).scalar_one()


async def get_by_id(
    db: AsyncSession,
    model: Type,
    pk_name: str,
    pk_value: int,
    options: Optional[list] = None,
):
    stmt = select(model).where(getattr(model, pk_name) == pk_value)
    if options:
        for opt in options:
            stmt = stmt.options(opt)
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status_code=404, detail=f"{model.__tablename__} not found")
    return obj


async def create_record(
    db: AsyncSession,
    model: Type,
    data: dict,
    load_options: Optional[list] = None,
):
    obj = model(**data)
    db.add(obj)
    await db.flush()
    pk_name = _primary_key_name(model)
    if pk_name:
        pk_value = getattr(obj, pk_name)
        return await _fetch_with_options(db, model, pk_name, pk_value, load_options)
    await db.refresh(obj)
    return obj


async def update_record(
    db: AsyncSession,
    obj: Any,
    data: dict,
    load_options: Optional[list] = None,
):
    for key, value in data.items():
        if value is not None:
            setattr(obj, key, value)
    await db.flush()
    pk_name = _primary_key_name(type(obj))
    if pk_name:
        return await _fetch_with_options(
            db, type(obj), pk_name, getattr(obj, pk_name), load_options
        )
    await db.refresh(obj)
    return obj


async def delete_record(db: AsyncSession, obj: Any):
    await db.delete(obj)
    await db.flush()
