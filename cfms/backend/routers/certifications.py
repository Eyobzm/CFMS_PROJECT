from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import CERT_LOADS
from models import OperatorCertification
from schemas import CertificationCreate, CertificationResponse, CertificationUpdate, PaginatedResponse

router = APIRouter(prefix="/certifications", tags=["Certifications"])


@router.get("", response_model=PaginatedResponse[CertificationResponse])
async def list_certifications(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    staff_id: Optional[int] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(OperatorCertification)
        .options(selectinload(OperatorCertification.staff))
        .order_by(OperatorCertification.Expiry_Date.desc())
    )
    if staff_id:
        stmt = stmt.where(OperatorCertification.StaffID == staff_id)
    if status:
        stmt = stmt.where(OperatorCertification.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{cert_id}", response_model=CertificationResponse)
async def get_certification(cert_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(OperatorCertification)
        .options(selectinload(OperatorCertification.staff))
        .where(OperatorCertification.CertificationID == cert_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="operator_certification not found")
    return obj


@router.post("", response_model=CertificationResponse, status_code=201)
async def create_certification(
    payload: CertificationCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, OperatorCertification, payload.model_dump(), load_options=CERT_LOADS)


@router.patch("/{cert_id}", response_model=CertificationResponse)
async def update_certification(
    cert_id: int, payload: CertificationUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, OperatorCertification, "CertificationID", cert_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=CERT_LOADS)


@router.delete("/{cert_id}", status_code=204)
async def delete_certification(cert_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, OperatorCertification, "CertificationID", cert_id)
    await delete_record(db, obj)
