from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import SITE_LOADS
from models import Site
from schemas import PaginatedResponse, SiteCreate, SiteResponse, SiteUpdate

router = APIRouter(prefix="/sites", tags=["Sites"])


@router.get("", response_model=PaginatedResponse[SiteResponse])
async def list_sites(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(Site).options(selectinload(Site.site_manager)).order_by(Site.SiteID.desc())
    if search:
        stmt = stmt.where(
            or_(Site.Site_Name.like(f"%{search}%"), Site.Site_Code.like(f"%{search}%"))
        )
    if status:
        stmt = stmt.where(Site.Site_Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{site_id}", response_model=SiteResponse)
async def get_site(site_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = select(Site).options(selectinload(Site.site_manager)).where(Site.SiteID == site_id)
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="site not found")
    return obj


@router.post("", response_model=SiteResponse, status_code=201)
async def create_site(payload: SiteCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    return await create_record(db, Site, payload.model_dump(), load_options=SITE_LOADS)


@router.patch("/{site_id}", response_model=SiteResponse)
async def update_site(
    site_id: int, payload: SiteUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, Site, "SiteID", site_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=SITE_LOADS)


@router.delete("/{site_id}", status_code=204)
async def delete_site(site_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, Site, "SiteID", site_id)
    obj.Site_Status = "Cancelled"
    await db.flush()
