import base64
import math
import os
import uuid
from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from database import get_db
from models import ActivityLog, Equipment, Site, Staff
from schemas import AttendanceRecord, ClockInRequest, ClockOutRequest

router = APIRouter(prefix="/attendance", tags=["Attendance"])


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


async def _get_staff(db: AsyncSession, employee_number: str) -> Staff:
    result = await db.execute(select(Staff).where(Staff.Employee_Number == employee_number))
    staff = result.scalar_one_or_none()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    if staff.Status != "Active":
        raise HTTPException(status_code=400, detail="Staff is not active")
    return staff


async def _get_site(db: AsyncSession, site_id: int) -> Site:
    result = await db.execute(select(Site).where(Site.SiteID == site_id))
    site = result.scalar_one_or_none()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    if site.Latitude is None or site.Longitude is None:
        raise HTTPException(status_code=400, detail="Site has no GPS coordinates configured")
    return site


def _save_selfie(selfie_base64: str) -> str:
    upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
    os.makedirs(upload_dir, exist_ok=True)
    if "," in selfie_base64:
        selfie_base64 = selfie_base64.split(",", 1)[1]
    data = base64.b64decode(selfie_base64)
    filename = f"selfie_{uuid.uuid4().hex}.jpg"
    path = os.path.join(upload_dir, filename)
    with open(path, "wb") as f:
        f.write(data)
    return path


@router.post("/clock-in")
async def clock_in(payload: ClockInRequest, db: AsyncSession = Depends(get_db)):
    staff = await _get_staff(db, payload.employee_number)
    site = await _get_site(db, payload.site_id)

    distance = haversine_distance(
        payload.latitude,
        payload.longitude,
        float(site.Latitude),
        float(site.Longitude),
    )
    radius = site.Site_Radius_Meters or 200
    location_valid = distance <= radius

    if not location_valid:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Not at site",
                "distance_meters": round(distance, 2),
                "allowed_radius_meters": radius,
                "site_name": site.Site_Name,
            },
        )

    selfie_path = None
    if payload.selfie_base64:
        selfie_path = _save_selfie(payload.selfie_base64)

    today = date.today()
    existing = await db.execute(
        select(ActivityLog).where(
            and_(
                ActivityLog.Operator_StaffID == staff.StaffID,
                ActivityLog.SiteID == site.SiteID,
                ActivityLog.Activity_Date == today,
                ActivityLog.Clock_In_Time.isnot(None),
                ActivityLog.Clock_Out_Time.is_(None),
            )
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Already clocked in today")

    equip_result = await db.execute(
        select(Equipment.EquipmentID)
        .where(Equipment.Current_SiteID == site.SiteID)
        .limit(1)
    )
    equipment_id = equip_result.scalar_one_or_none() or 1

    txn = f"ATT-{today.strftime('%Y%m%d')}-{staff.StaffID:04d}"
    log = ActivityLog(
        Transaction_Number=txn,
        EquipmentID=equipment_id,
        SiteID=site.SiteID,
        Operator_StaffID=staff.StaffID,
        Activity_Date=today,
        Clock_In_Time=datetime.now(),
        Selfie_Path=selfie_path,
        Location_Valid=True,
        Remarks="Attendance clock-in",
    )
    db.add(log)
    await db.flush()

    return {
        "success": True,
        "message": "Clocked in successfully",
        "distance_meters": round(distance, 2),
        "log_id": log.LogID,
        "clock_in_time": log.Clock_In_Time,
    }


@router.post("/clock-out")
async def clock_out(payload: ClockOutRequest, db: AsyncSession = Depends(get_db)):
    staff = await _get_staff(db, payload.employee_number)
    site = await _get_site(db, payload.site_id)
    today = date.today()

    result = await db.execute(
        select(ActivityLog).where(
            and_(
                ActivityLog.Operator_StaffID == staff.StaffID,
                ActivityLog.SiteID == site.SiteID,
                ActivityLog.Activity_Date == today,
                ActivityLog.Clock_In_Time.isnot(None),
                ActivityLog.Clock_Out_Time.is_(None),
            )
        )
    )
    log = result.scalar_one_or_none()
    if not log:
        raise HTTPException(status_code=400, detail="No active clock-in found for today")

    log.Clock_Out_Time = datetime.now()
    await db.flush()

    return {
        "success": True,
        "message": "Clocked out successfully",
        "log_id": log.LogID,
        "clock_out_time": log.Clock_Out_Time,
    }


@router.get("/today/{site_id}", response_model=list[AttendanceRecord])
async def today_attendance(site_id: int, db: AsyncSession = Depends(get_db)):
    today = date.today()
    stmt = (
        select(ActivityLog)
        .options(selectinload(ActivityLog.operator))
        .where(
            ActivityLog.SiteID == site_id,
            ActivityLog.Activity_Date == today,
            ActivityLog.Clock_In_Time.isnot(None),
        )
        .order_by(ActivityLog.Clock_In_Time.desc())
    )
    logs = (await db.execute(stmt)).scalars().all()
    records = []
    for log in logs:
        op = log.operator
        records.append(
            AttendanceRecord(
                log_id=log.LogID,
                staff_id=op.StaffID,
                employee_number=op.Employee_Number,
                staff_name=f"{op.First_Name} {op.Last_Name}",
                role=op.Role,
                clock_in_time=log.Clock_In_Time,
                clock_out_time=log.Clock_Out_Time,
                location_valid=log.Location_Valid,
            )
        )
    return records
