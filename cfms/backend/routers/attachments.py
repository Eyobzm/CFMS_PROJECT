from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import ATTACHMENT_LOADS
from models import Attachment
from schemas import AttachmentCreate, AttachmentResponse, AttachmentUpdate, PaginatedResponse

router = APIRouter(prefix="/attachments", tags=["Attachments"])


@router.get("", response_model=PaginatedResponse[AttachmentResponse])
async def list_attachments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(Attachment)
        .options(selectinload(Attachment.current_equipment))
        .order_by(Attachment.AttachmentID.desc())
    )
    if search:
        stmt = stmt.where(
            or_(Attachment.Attachment_Name.like(f"%{search}%"), Attachment.Attachment_Code.like(f"%{search}%"))
        )
    if status:
        stmt = stmt.where(Attachment.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{attachment_id}", response_model=AttachmentResponse)
async def get_attachment(attachment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(Attachment)
        .options(selectinload(Attachment.current_equipment))
        .where(Attachment.AttachmentID == attachment_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="attachment not found")
    return obj


@router.post("", response_model=AttachmentResponse, status_code=201)
async def create_attachment(
    payload: AttachmentCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, Attachment, payload.model_dump(), load_options=ATTACHMENT_LOADS)


@router.patch("/{attachment_id}", response_model=AttachmentResponse)
async def update_attachment(
    attachment_id: int, payload: AttachmentUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, Attachment, "AttachmentID", attachment_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=ATTACHMENT_LOADS)


@router.delete("/{attachment_id}", status_code=204)
async def delete_attachment(
    attachment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, Attachment, "AttachmentID", attachment_id)
    await delete_record(db, obj)
