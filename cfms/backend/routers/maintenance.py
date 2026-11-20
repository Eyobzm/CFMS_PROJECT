from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import MAINTENANCE_LOADS
from models import MaintenanceSchedule
from schemas import MaintenanceCreate, MaintenanceResponse, MaintenanceUpdate, PaginatedResponse

router = APIRouter(prefix="/maintenance", tags=["Maintenance"])


@router.get("", response_model=PaginatedResponse[MaintenanceResponse])
async def list_maintenance(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    priority: Optional[str] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    equipment_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(MaintenanceSchedule)
        .options(
            selectinload(MaintenanceSchedule.equipment),
            selectinload(MaintenanceSchedule.assigned_staff),
        )
        .order_by(MaintenanceSchedule.Scheduled_Date.desc())
    )
    if status:
        stmt = stmt.where(MaintenanceSchedule.Status == status)
    if priority:
        stmt = stmt.where(MaintenanceSchedule.Priority == priority)
    if date_from:
        stmt = stmt.where(MaintenanceSchedule.Scheduled_Date >= date_from)
    if date_to:
        stmt = stmt.where(MaintenanceSchedule.Scheduled_Date <= date_to)
    if equipment_id:
        stmt = stmt.where(MaintenanceSchedule.EquipmentID == equipment_id)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{schedule_id}", response_model=MaintenanceResponse)
async def get_maintenance(schedule_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(MaintenanceSchedule)
        .options(
            selectinload(MaintenanceSchedule.equipment),
            selectinload(MaintenanceSchedule.assigned_staff),
        )
        .where(MaintenanceSchedule.ScheduleID == schedule_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="maintenance_schedule not found")
    return obj


@router.post("", response_model=MaintenanceResponse, status_code=201)
async def create_maintenance(
    payload: MaintenanceCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, MaintenanceSchedule, payload.model_dump(), load_options=MAINTENANCE_LOADS)


@router.patch("/{schedule_id}", response_model=MaintenanceResponse)
async def update_maintenance(
    schedule_id: int, payload: MaintenanceUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, MaintenanceSchedule, "ScheduleID", schedule_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=MAINTENANCE_LOADS)


@router.delete("/{schedule_id}", status_code=204)
async def delete_maintenance(schedule_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, MaintenanceSchedule, "ScheduleID", schedule_id)
    obj.Status = "Cancelled"
    await db.flush()
