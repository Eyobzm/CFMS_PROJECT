from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth_utils import get_current_user, require_role
from crud_helpers import get_by_id, paginate, update_record
from database import get_db
from models import ContactMessage, CustomerInquiry, Staff
from schemas import (
    ContactMessageResponse,
    ContactMessageUpdate,
    CustomerInquiryResponse,
    CustomerInquiryUpdate,
    PaginatedResponse,
)

router = APIRouter(prefix="/inquiries", tags=["Inquiries Admin"])


@router.get("/messages", response_model=PaginatedResponse[ContactMessageResponse])
async def list_contact_messages(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user: Staff = Depends(require_role("Admin", "Site_Manager", "Accountant")),
):
    stmt = select(ContactMessage).order_by(ContactMessage.Created_At.desc())
    if status:
        stmt = stmt.where(ContactMessage.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.patch("/messages/{message_id}", response_model=ContactMessageResponse)
async def update_contact_message(
    message_id: int,
    payload: ContactMessageUpdate,
    db: AsyncSession = Depends(get_db),
    _user: Staff = Depends(require_role("Admin", "Site_Manager")),
):
    obj = await get_by_id(db, ContactMessage, ContactMessage.MessageID, message_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True))


@router.get("/customers", response_model=PaginatedResponse[CustomerInquiryResponse])
async def list_customer_inquiries(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user: Staff = Depends(require_role("Admin", "Site_Manager", "Accountant")),
):
    stmt = select(CustomerInquiry).order_by(CustomerInquiry.Created_At.desc())
    if status:
        stmt = stmt.where(CustomerInquiry.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.patch("/customers/{inquiry_id}", response_model=CustomerInquiryResponse)
async def update_customer_inquiry(
    inquiry_id: int,
    payload: CustomerInquiryUpdate,
    db: AsyncSession = Depends(get_db),
    _user: Staff = Depends(require_role("Admin", "Site_Manager")),
):
    obj = await get_by_id(db, CustomerInquiry, CustomerInquiry.InquiryID, inquiry_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True))
