from datetime import date
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import FUEL_LOADS
from models import FuelPurchase
from schemas import FuelCreate, FuelResponse, FuelUpdate, PaginatedResponse

router = APIRouter(prefix="/fuel", tags=["Fuel"])


@router.get("", response_model=PaginatedResponse[FuelResponse])
async def list_fuel(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    equipment_id: Optional[int] = None,
    site_id: Optional[int] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(FuelPurchase)
        .options(selectinload(FuelPurchase.equipment))
        .order_by(FuelPurchase.Purchase_Date.desc())
    )
    if equipment_id:
        stmt = stmt.where(FuelPurchase.EquipmentID == equipment_id)
    if site_id:
        stmt = stmt.where(FuelPurchase.SiteID == site_id)
    if date_from:
        stmt = stmt.where(FuelPurchase.Purchase_Date >= date_from)
    if date_to:
        stmt = stmt.where(FuelPurchase.Purchase_Date <= date_to)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.get("/{fuel_id}", response_model=FuelResponse)
async def get_fuel(fuel_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    stmt = (
        select(FuelPurchase)
        .options(selectinload(FuelPurchase.equipment))
        .where(FuelPurchase.FuelPurchaseID == fuel_id)
    )
    result = await db.execute(stmt)
    obj = result.scalar_one_or_none()
    if not obj:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="fuel_purchase not found")
    return obj


@router.post("", response_model=FuelResponse, status_code=201)
async def create_fuel(payload: FuelCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    data = payload.model_dump()
    if not data.get("Fuel_Purchase_Number"):
        data["Fuel_Purchase_Number"] = f"FUEL-{date.today().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"
    if data.get("Total_Cost") is None and data.get("Quantity_Litres") and data.get("Price_Per_Litre"):
        data["Total_Cost"] = data["Quantity_Litres"] * data["Price_Per_Litre"]
    return await create_record(db, FuelPurchase, data, load_options=FUEL_LOADS)


@router.patch("/{fuel_id}", response_model=FuelResponse)
async def update_fuel(
    fuel_id: int, payload: FuelUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, FuelPurchase, "FuelPurchaseID", fuel_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=FUEL_LOADS)


@router.delete("/{fuel_id}", status_code=204)
async def delete_fuel(fuel_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, FuelPurchase, "FuelPurchaseID", fuel_id)
    await delete_record(db, obj)
