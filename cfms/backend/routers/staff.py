import os
import shutil
from typing import Optional

from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user, hash_password
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from models import Staff
from schemas import PaginatedResponse, StaffCreate, StaffDetailResponse, StaffResponse, StaffUpdate

router = APIRouter(prefix="/staff", tags=["Staff"])


@router.get("", response_model=PaginatedResponse[StaffResponse])
async def list_staff(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    role: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(Staff).order_by(Staff.StaffID.desc())
    if search:
        stmt = stmt.where(
            or_(
                Staff.First_Name.like(f"%{search}%"),
                Staff.Last_Name.like(f"%{search}%"),
                Staff.Employee_Number.like(f"%{search}%"),
            )
        )
    if role:
        stmt = stmt.where(Staff.Role == role)
    if status:
        stmt = stmt.where(Staff.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{staff_id}", response_model=StaffDetailResponse)
async def get_staff(staff_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(Staff)
        .options(selectinload(Staff.certifications))
        .where(Staff.StaffID == staff_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="staff not found")
    return obj


@router.post("", response_model=StaffResponse, status_code=201)
async def create_staff(payload: StaffCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    data = payload.model_dump(exclude={"password"})
    data["Password_Hash"] = hash_password(payload.password)
    return await create_record(db, Staff, data)


@router.patch("/{staff_id}", response_model=StaffResponse)
async def update_staff(
    staff_id: int, payload: StaffUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, Staff, "StaffID", staff_id)
    data = payload.model_dump(exclude_unset=True, exclude={"password"})
    if payload.password:
        data["Password_Hash"] = hash_password(payload.password)
    return await update_record(db, obj, data)


@router.delete("/{staff_id}", status_code=204)
async def delete_staff(staff_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, Staff, "StaffID", staff_id)
    obj.Status = "Inactive"
    await db.flush()


@router.post("/{staff_id}/photo", response_model=StaffResponse)
async def upload_staff_photo(
    staff_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    obj = await get_by_id(db, Staff, "StaffID", staff_id)
    if not file.content_type or not file.content_type.startswith("image/"):
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="File must be an image (jpg, png, webp)")

    upload_root = os.getenv("UPLOAD_DIR", "./uploads")
    staff_dir = os.path.join(upload_root, "staff")
    os.makedirs(staff_dir, exist_ok=True)

    ext = ".jpg"
    if file.filename and "." in file.filename:
        ext = "." + file.filename.rsplit(".", 1)[-1].lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        ext = ".jpg"

    filename = f"{obj.Employee_Number}{ext}"
    dest = os.path.join(staff_dir, filename)
    with open(dest, "wb") as out:
        shutil.copyfileobj(file.file, out)

    obj.Profile_Photo_Path = f"staff/{filename}"
    await db.flush()
    return await get_by_id(db, Staff, "StaffID", staff_id)
