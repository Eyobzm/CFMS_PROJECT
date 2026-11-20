from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import INVENTORY_LOADS
from models import Inventory
from schemas import InventoryCreate, InventoryResponse, InventoryUpdate, PaginatedResponse

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.get("", response_model=PaginatedResponse[InventoryResponse])
async def list_inventory(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[str] = None,
    low_stock: Optional[bool] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(Inventory).options(selectinload(Inventory.supplier)).order_by(Inventory.PartID.desc())
    if search:
        stmt = stmt.where(
            or_(Inventory.Part_Name.like(f"%{search}%"), Inventory.Part_Number.like(f"%{search}%"))
        )
    if category:
        stmt = stmt.where(Inventory.Category == category)
    if low_stock:
        stmt = stmt.where(Inventory.Current_Stock < Inventory.Minimum_Level)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{part_id}", response_model=InventoryResponse)
async def get_inventory(part_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = select(Inventory).options(selectinload(Inventory.supplier)).where(Inventory.PartID == part_id)
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="inventory not found")
    return obj


@router.post("", response_model=InventoryResponse, status_code=201)
async def create_inventory(payload: InventoryCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    return await create_record(db, Inventory, payload.model_dump(), load_options=INVENTORY_LOADS)


@router.patch("/{part_id}", response_model=InventoryResponse)
async def update_inventory(
    part_id: int, payload: InventoryUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, Inventory, "PartID", part_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=INVENTORY_LOADS)


@router.delete("/{part_id}", status_code=204)
async def delete_inventory(part_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, Inventory, "PartID", part_id)
    await delete_record(db, obj)
