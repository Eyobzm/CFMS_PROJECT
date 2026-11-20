from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import ACTIVITY_LOG_LOADS
from models import ActivityLog, OperatorCertification
from schemas import ActivityLogCreate, ActivityLogResponse, ActivityLogUpdate, PaginatedResponse

router = APIRouter(prefix="/activity-log", tags=["Activity Log"])


@router.get("", response_model=PaginatedResponse[ActivityLogResponse])
async def list_activity_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    site_id: Optional[int] = None,
    equipment_id: Optional[int] = None,
    operator_id: Optional[int] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(ActivityLog)
        .options(
            selectinload(ActivityLog.equipment),
            selectinload(ActivityLog.site),
            selectinload(ActivityLog.operator),
        )
        .order_by(ActivityLog.Activity_Date.desc(), ActivityLog.LogID.desc())
    )
    if site_id:
        stmt = stmt.where(ActivityLog.SiteID == site_id)
    if equipment_id:
        stmt = stmt.where(ActivityLog.EquipmentID == equipment_id)
    if operator_id:
        stmt = stmt.where(ActivityLog.Operator_StaffID == operator_id)
    if date_from:
        stmt = stmt.where(ActivityLog.Activity_Date >= date_from)
    if date_to:
        stmt = stmt.where(ActivityLog.Activity_Date <= date_to)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{log_id}", response_model=ActivityLogResponse)
async def get_activity_log(log_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(ActivityLog)
        .options(
            selectinload(ActivityLog.equipment),
            selectinload(ActivityLog.site),
            selectinload(ActivityLog.operator),
        )
        .where(ActivityLog.LogID == log_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status_code=404, detail="activity_log not found")
    return obj


@router.post("", response_model=ActivityLogResponse, status_code=201)
async def create_activity_log(
    payload: ActivityLogCreate, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)
):
    bypass_roles = {"Admin", "Site_Manager", "Supervisor"}
    if user.Role not in bypass_roles:
        cert_stmt = select(OperatorCertification).where(
            OperatorCertification.StaffID == payload.Operator_StaffID,
            OperatorCertification.Status == "Valid",
            OperatorCertification.Certification_Type.in_(["Heavy_Equipment", "Light_Vehicle", "Crane", "Forklift"]),
        )
        certs = (await db.execute(cert_stmt)).scalars().all()
        if not certs:
            raise HTTPException(
                status_code=400,
                detail="Operator does not have a valid equipment certification. Add a certification in Staff → Certifications or choose a certified operator.",
            )
    return await create_record(db, ActivityLog, payload.model_dump(), load_options=ACTIVITY_LOG_LOADS)


@router.patch("/{log_id}", response_model=ActivityLogResponse)
async def update_activity_log(
    log_id: int, payload: ActivityLogUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, ActivityLog, "LogID", log_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=ACTIVITY_LOG_LOADS)


@router.delete("/{log_id}", status_code=204)
async def delete_activity_log(log_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, ActivityLog, "LogID", log_id)
    await delete_record(db, obj)
