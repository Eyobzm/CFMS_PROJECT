from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import EQUIPMENT_LOADS
from models import Equipment, EquipmentExpense, EquipmentInsurance, FuelPurchase, MaintenanceSchedule
from schemas import (
    EquipmentCreate,
    EquipmentResponse,
    EquipmentUpdate,
    ExpenseResponse,
    FuelResponse,
    InsuranceResponse,
    MaintenanceResponse,
    PaginatedResponse,
)

router = APIRouter(prefix="/equipment", tags=["Equipment"])


@router.get("", response_model=PaginatedResponse[EquipmentResponse])
async def list_equipment(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    category: Optional[str] = None,
    site_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(Equipment)
        .options(selectinload(Equipment.current_site), selectinload(Equipment.vendor))
        .order_by(Equipment.EquipmentID.desc())
    )
    if search:
        stmt = stmt.where(
            or_(
                Equipment.Equipment_Code.like(f"%{search}%"),
                Equipment.Make.like(f"%{search}%"),
                Equipment.Model.like(f"%{search}%"),
            )
        )
    if status:
        stmt = stmt.where(Equipment.Status == status)
    if category:
        stmt = stmt.where(Equipment.Category == category)
    if site_id:
        stmt = stmt.where(Equipment.Current_SiteID == site_id)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{equipment_id}", response_model=EquipmentResponse)
async def get_equipment(equipment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(Equipment)
        .options(selectinload(Equipment.current_site), selectinload(Equipment.vendor))
        .where(Equipment.EquipmentID == equipment_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="equipment not found")
    return obj


@router.get("/{equipment_id}/maintenance", response_model=list[MaintenanceResponse])
async def equipment_maintenance(equipment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(MaintenanceSchedule)
        .options(selectinload(MaintenanceSchedule.equipment), selectinload(MaintenanceSchedule.assigned_staff))
        .where(MaintenanceSchedule.EquipmentID == equipment_id)
        .order_by(MaintenanceSchedule.Scheduled_Date.desc())
    )
    return (await db.execute(stmt)).scalars().all()


@router.get("/{equipment_id}/fuel", response_model=list[FuelResponse])
async def equipment_fuel(equipment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(FuelPurchase)
        .options(selectinload(FuelPurchase.equipment))
        .where(FuelPurchase.EquipmentID == equipment_id)
        .order_by(FuelPurchase.Purchase_Date.desc())
    )
    return (await db.execute(stmt)).scalars().all()


@router.get("/{equipment_id}/expenses", response_model=list[ExpenseResponse])
async def equipment_expenses(equipment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(EquipmentExpense)
        .options(selectinload(EquipmentExpense.equipment))
        .where(EquipmentExpense.EquipmentID == equipment_id)
        .order_by(EquipmentExpense.Expense_Date.desc())
    )
    return (await db.execute(stmt)).scalars().all()


@router.get("/{equipment_id}/insurance", response_model=list[InsuranceResponse])
async def equipment_insurance(equipment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(EquipmentInsurance)
        .options(selectinload(EquipmentInsurance.equipment))
        .where(EquipmentInsurance.EquipmentID == equipment_id)
        .order_by(EquipmentInsurance.Expiry_Date.desc())
    )
    return (await db.execute(stmt)).scalars().all()


@router.post("", response_model=EquipmentResponse, status_code=201)
async def create_equipment(payload: EquipmentCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    return await create_record(db, Equipment, payload.model_dump(), load_options=EQUIPMENT_LOADS)


@router.patch("/{equipment_id}", response_model=EquipmentResponse)
async def update_equipment(
    equipment_id: int, payload: EquipmentUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, Equipment, "EquipmentID", equipment_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=EQUIPMENT_LOADS)


@router.delete("/{equipment_id}", status_code=204)
async def delete_equipment(equipment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, Equipment, "EquipmentID", equipment_id)
    obj.Status = "Retired"
    await db.flush()
