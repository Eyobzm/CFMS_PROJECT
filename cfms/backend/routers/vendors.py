from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from models import Vendor
from schemas import PaginatedResponse, VendorCreate, VendorResponse, VendorUpdate

router = APIRouter(prefix="/vendors", tags=["Vendors"])


@router.get("", response_model=PaginatedResponse[VendorResponse])
async def list_vendors(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(Vendor).order_by(Vendor.VendorID.desc())
    if search:
        stmt = stmt.where(
            or_(Vendor.Vendor_Name.like(f"%{search}%"), Vendor.Contact_Person.like(f"%{search}%"))
        )
    if status:
        stmt = stmt.where(Vendor.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(
        items=result["items"],
        total=result["total"],
        page=result["page"],
        page_size=result["page_size"],
        pages=result["pages"],
    )


@router.get("/{vendor_id}", response_model=VendorResponse)
async def get_vendor(vendor_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    return await get_by_id(db, Vendor, "VendorID", vendor_id)


@router.post("", response_model=VendorResponse, status_code=201)
async def create_vendor(payload: VendorCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    return await create_record(db, Vendor, payload.model_dump())


@router.patch("/{vendor_id}", response_model=VendorResponse)
async def update_vendor(
    vendor_id: int, payload: VendorUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, Vendor, "VendorID", vendor_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True))


@router.delete("/{vendor_id}", status_code=204)
async def delete_vendor(vendor_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, Vendor, "VendorID", vendor_id)
    await delete_record(db, obj)
