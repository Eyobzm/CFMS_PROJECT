from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import RATE_LOADS
from models import EquipmentRate
from schemas import EquipmentRateCreate, EquipmentRateResponse, EquipmentRateUpdate, PaginatedResponse

router = APIRouter(prefix="/equipment-rates", tags=["Equipment Rates"])


@router.get("", response_model=PaginatedResponse[EquipmentRateResponse])
async def list_equipment_rates(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    site_id: Optional[int] = None,
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(EquipmentRate).options(selectinload(EquipmentRate.site)).order_by(EquipmentRate.RateID.desc())
    if site_id:
        stmt = stmt.where(EquipmentRate.SiteID == site_id)
    if category:
        stmt = stmt.where(EquipmentRate.Equipment_Category == category)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{rate_id}", response_model=EquipmentRateResponse)
async def get_equipment_rate(rate_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = select(EquipmentRate).options(selectinload(EquipmentRate.site)).where(EquipmentRate.RateID == rate_id)
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="equipment_rate not found")
    return obj


@router.post("", response_model=EquipmentRateResponse, status_code=201)
async def create_equipment_rate(
    payload: EquipmentRateCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, EquipmentRate, payload.model_dump(), load_options=RATE_LOADS)


@router.patch("/{rate_id}", response_model=EquipmentRateResponse)
async def update_equipment_rate(
    rate_id: int, payload: EquipmentRateUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, EquipmentRate, "RateID", rate_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=RATE_LOADS)


@router.delete("/{rate_id}", status_code=204)
async def delete_equipment_rate(rate_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, EquipmentRate, "RateID", rate_id)
    await delete_record(db, obj)
