from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import INSURANCE_LOADS
from models import EquipmentInsurance
from schemas import InsuranceCreate, InsuranceResponse, InsuranceUpdate, PaginatedResponse

router = APIRouter(prefix="/insurance", tags=["Insurance"])


@router.get("", response_model=PaginatedResponse[InsuranceResponse])
async def list_insurance(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    equipment_id: Optional[int] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(EquipmentInsurance)
        .options(selectinload(EquipmentInsurance.equipment))
        .order_by(EquipmentInsurance.Expiry_Date.desc())
    )
    if equipment_id:
        stmt = stmt.where(EquipmentInsurance.EquipmentID == equipment_id)
    if status:
        stmt = stmt.where(EquipmentInsurance.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{insurance_id}", response_model=InsuranceResponse)
async def get_insurance(insurance_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(EquipmentInsurance)
        .options(selectinload(EquipmentInsurance.equipment))
        .where(EquipmentInsurance.InsuranceID == insurance_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="equipment_insurance not found")
    return obj


@router.post("", response_model=InsuranceResponse, status_code=201)
async def create_insurance(
    payload: InsuranceCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, EquipmentInsurance, payload.model_dump(), load_options=INSURANCE_LOADS)


@router.patch("/{insurance_id}", response_model=InsuranceResponse)
async def update_insurance(
    insurance_id: int, payload: InsuranceUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, EquipmentInsurance, "InsuranceID", insurance_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=INSURANCE_LOADS)


@router.delete("/{insurance_id}", status_code=204)
async def delete_insurance(
    insurance_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, EquipmentInsurance, "InsuranceID", insurance_id)
    await delete_record(db, obj)
