from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from crud_helpers import create_record, get_by_id, paginate, update_record
from database import get_db
from models import ContactMessage, CustomerInquiry, Equipment, Site
from schemas import (
    ContactMessageCreate,
    ContactMessageResponse,
    ContactMessageUpdate,
    CustomerInquiryCreate,
    CustomerInquiryResponse,
    CustomerInquiryUpdate,
    MachineryPublicItem,
    PaginatedResponse,
    PublicStatsResponse,
)

router = APIRouter(prefix="/public", tags=["Public"])


def _equipment_description(eq: Equipment) -> str:
    parts = [p for p in [eq.Make, eq.Model, str(eq.Model_Year) if eq.Model_Year else None] if p]
    base = " ".join(parts) if parts else eq.Category.replace("_", " ")
    if eq.Notes:
        return eq.Notes[:200]
    return f"Professional {eq.Category.lower().replace('_', ' ')} — {base}. Maintained fleet ready for deployment."


@router.get("/stats", response_model=PublicStatsResponse)
async def public_stats(db: AsyncSession = Depends(get_db)):
    total = (await db.execute(select(func.count(Equipment.EquipmentID)))).scalar() or 0
    available = (
        await db.execute(
            select(func.count(Equipment.EquipmentID)).where(
                Equipment.Status.in_(["Available", "Stored"])
            )
        )
    ).scalar() or 0
    sites = (
        await db.execute(select(func.count(Site.SiteID)).where(Site.Site_Status == "Active"))
    ).scalar() or 0
    return PublicStatsResponse(
        total_machinery=total,
        available_machinery=available,
        active_sites=sites,
    )


@router.get("/machinery", response_model=PaginatedResponse[MachineryPublicItem])
async def public_machinery_catalog(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=48),
    category: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Equipment)
        .where(Equipment.Status != "Retired")
        .order_by(Equipment.Category, Equipment.Equipment_Code)
    )
    if category:
        stmt = stmt.where(Equipment.Category == category)
    if status:
        stmt = stmt.where(Equipment.Status == status)
    result = await paginate(db, stmt, page, page_size)
    items = []
    for eq in result["items"]:
        items.append(
            MachineryPublicItem(
                EquipmentID=eq.EquipmentID,
                Equipment_Code=eq.Equipment_Code,
                Category=eq.Category,
                Make=eq.Make,
                Model=eq.Model,
                Model_Year=eq.Model_Year,
                Status=eq.Status,
                Description=_equipment_description(eq),
                Ownership_Type=eq.Ownership_Type,
            )
        )
    return PaginatedResponse(
        items=items,
        total=result["total"],
        page=result["page"],
        page_size=result["page_size"],
        pages=result["pages"],
    )


@router.get("/machinery/{equipment_id}", response_model=MachineryPublicItem)
async def public_machinery_detail(equipment_id: int, db: AsyncSession = Depends(get_db)):
    eq = await get_by_id(db, Equipment, "EquipmentID", equipment_id)
    if not eq or eq.Status == "Retired":
        raise HTTPException(status_code=404, detail="Machinery not found")
    return MachineryPublicItem(
        EquipmentID=eq.EquipmentID,
        Equipment_Code=eq.Equipment_Code,
        Category=eq.Category,
        Make=eq.Make,
        Model=eq.Model,
        Model_Year=eq.Model_Year,
        Status=eq.Status,
        Description=_equipment_description(eq),
        Ownership_Type=eq.Ownership_Type,
    )


@router.post("/contact", response_model=ContactMessageResponse, status_code=201)
async def submit_contact(payload: ContactMessageCreate, db: AsyncSession = Depends(get_db)):
    obj = await create_record(
        db,
        ContactMessage,
        {
            "Full_Name": payload.full_name,
            "Email": payload.email,
            "Subject": payload.subject,
            "Message": payload.message,
            "Status": "New",
        },
    )
    return obj


@router.post("/inquiries", response_model=CustomerInquiryResponse, status_code=201)
async def submit_inquiry(payload: CustomerInquiryCreate, db: AsyncSession = Depends(get_db)):
    obj = await create_record(
        db,
        CustomerInquiry,
        {
            "Full_Name": payload.full_name,
            "Email": payload.email,
            "Phone": payload.phone,
            "Machine_Type": payload.machine_type,
            "Message": payload.message,
            "Status": "New",
        },
    )
    return obj
