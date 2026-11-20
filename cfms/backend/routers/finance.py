from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user, require_role
from crud_helpers import create_record, delete_record, get_by_id, paginate, update_record
from database import get_db
from eager_loads import (
    CLIENT_PAYMENT_LOADS,
    EXPENSE_LOADS,
    SITE_BUDGET_LOADS,
    VENDOR_PAYMENT_LOADS,
)
from models import ClientPayment, EquipmentExpense, OperationalFund, SiteBudget, VendorPayment
from schemas import (
    ClientPaymentCreate,
    ClientPaymentResponse,
    ClientPaymentUpdate,
    ExpenseCreate,
    ExpenseResponse,
    ExpenseUpdate,
    FundApprovalRequest,
    OperationalFundCreate,
    OperationalFundResponse,
    OperationalFundUpdate,
    PaginatedResponse,
    SiteBudgetCreate,
    SiteBudgetResponse,
    SiteBudgetUpdate,
    VendorPaymentCreate,
    VendorPaymentResponse,
    VendorPaymentUpdate,
)

router = APIRouter(prefix="/finance", tags=["Finance"])


# --- Client Payments ---
@router.get("/client-payments", response_model=PaginatedResponse[ClientPaymentResponse])
async def list_client_payments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    site_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(ClientPayment).options(selectinload(ClientPayment.site)).order_by(ClientPayment.Payment_Date.desc())
    if site_id:
        stmt = stmt.where(ClientPayment.SiteID == site_id)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.post("/client-payments", response_model=ClientPaymentResponse, status_code=201)
async def create_client_payment(
    payload: ClientPaymentCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, ClientPayment, payload.model_dump(), load_options=CLIENT_PAYMENT_LOADS)


@router.patch("/client-payments/{payment_id}", response_model=ClientPaymentResponse)
async def update_client_payment(
    payment_id: int, payload: ClientPaymentUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, ClientPayment, "PaymentID", payment_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=CLIENT_PAYMENT_LOADS)


@router.delete("/client-payments/{payment_id}", status_code=204)
async def delete_client_payment(
    payment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, ClientPayment, "PaymentID", payment_id)
    await delete_record(db, obj)


# --- Vendor Payments ---
@router.get("/vendor-payments", response_model=PaginatedResponse[VendorPaymentResponse])
async def list_vendor_payments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    vendor_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(VendorPayment).options(selectinload(VendorPayment.vendor)).order_by(VendorPayment.Payment_Date.desc())
    if vendor_id:
        stmt = stmt.where(VendorPayment.VendorID == vendor_id)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.post("/vendor-payments", response_model=VendorPaymentResponse, status_code=201)
async def create_vendor_payment(
    payload: VendorPaymentCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, VendorPayment, payload.model_dump(), load_options=VENDOR_PAYMENT_LOADS)


@router.patch("/vendor-payments/{payment_id}", response_model=VendorPaymentResponse)
async def update_vendor_payment(
    payment_id: int, payload: VendorPaymentUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, VendorPayment, "PaymentID", payment_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=VENDOR_PAYMENT_LOADS)


@router.delete("/vendor-payments/{payment_id}", status_code=204)
async def delete_vendor_payment(
    payment_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, VendorPayment, "PaymentID", payment_id)
    await delete_record(db, obj)


# --- Operational Funds ---
@router.get("/operational-funds", response_model=PaginatedResponse[OperationalFundResponse])
async def list_operational_funds(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(OperationalFund).order_by(OperationalFund.Request_Date.desc())
    if status:
        stmt = stmt.where(OperationalFund.Status == status)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.post("/operational-funds", response_model=OperationalFundResponse, status_code=201)
async def create_operational_fund(
    payload: OperationalFundCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, OperationalFund, payload.model_dump())


@router.patch("/operational-funds/{request_id}", response_model=OperationalFundResponse)
async def update_operational_fund(
    request_id: int, payload: OperationalFundUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, OperationalFund, "RequestID", request_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True))


@router.post("/operational-funds/{request_id}/approve", response_model=OperationalFundResponse)
async def approve_fund(
    request_id: int,
    payload: FundApprovalRequest,
    db: AsyncSession = Depends(get_db),
    user=Depends(require_role("Admin", "Accountant")),
):
    obj = await get_by_id(db, OperationalFund, "RequestID", request_id)
    if obj.Status != "Pending_Approval":
        raise HTTPException(status_code=400, detail="Request is not pending approval")
    obj.Status = "Approved"
    obj.Approved_By_StaffID = user.StaffID
    obj.Approved_Amount = payload.approved_amount or obj.Requested_Amount
    await db.flush()
    await db.refresh(obj)
    return obj


@router.post("/operational-funds/{request_id}/reject", response_model=OperationalFundResponse)
async def reject_fund(
    request_id: int,
    payload: FundApprovalRequest,
    db: AsyncSession = Depends(get_db),
    user=Depends(require_role("Admin", "Accountant")),
):
    obj = await get_by_id(db, OperationalFund, "RequestID", request_id)
    if obj.Status != "Pending_Approval":
        raise HTTPException(status_code=400, detail="Request is not pending approval")
    obj.Status = "Rejected"
    obj.Approved_By_StaffID = user.StaffID
    obj.Rejection_Reason = payload.rejection_reason
    await db.flush()
    await db.refresh(obj)
    return obj


@router.post("/operational-funds/{request_id}/disburse", response_model=OperationalFundResponse)
async def disburse_fund(
    request_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(require_role("Admin", "Accountant")),
):
    obj = await get_by_id(db, OperationalFund, "RequestID", request_id)
    if obj.Status != "Approved":
        raise HTTPException(status_code=400, detail="Request must be approved first")
    obj.Status = "Disbursed"
    obj.Disbursed_At = datetime.now()
    await db.flush()
    await db.refresh(obj)
    return obj


@router.delete("/operational-funds/{request_id}", status_code=204)
async def delete_operational_fund(
    request_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, OperationalFund, "RequestID", request_id)
    await delete_record(db, obj)


# --- Site Budgets ---
@router.get("/site-budgets", response_model=PaginatedResponse[SiteBudgetResponse])
async def list_site_budgets(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    site_id: Optional[int] = None,
    fiscal_year: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = select(SiteBudget).options(selectinload(SiteBudget.site)).order_by(SiteBudget.BudgetID.desc())
    if site_id:
        stmt = stmt.where(SiteBudget.SiteID == site_id)
    if fiscal_year:
        stmt = stmt.where(SiteBudget.Fiscal_Year == fiscal_year)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.post("/site-budgets", response_model=SiteBudgetResponse, status_code=201)
async def create_site_budget(
    payload: SiteBudgetCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    return await create_record(db, SiteBudget, payload.model_dump(), load_options=SITE_BUDGET_LOADS)


@router.patch("/site-budgets/{budget_id}", response_model=SiteBudgetResponse)
async def update_site_budget(
    budget_id: int, payload: SiteBudgetUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, SiteBudget, "BudgetID", budget_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=SITE_BUDGET_LOADS)


@router.delete("/site-budgets/{budget_id}", status_code=204)
async def delete_site_budget(
    budget_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, SiteBudget, "BudgetID", budget_id)
    await delete_record(db, obj)


# --- Equipment Expenses ---
@router.get("/expenses", response_model=PaginatedResponse[ExpenseResponse])
async def list_expenses(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    equipment_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    stmt = (
        select(EquipmentExpense)
        .options(selectinload(EquipmentExpense.equipment))
        .order_by(EquipmentExpense.Expense_Date.desc())
    )
    if equipment_id:
        stmt = stmt.where(EquipmentExpense.EquipmentID == equipment_id)
    result = await paginate(db, stmt, page, page_size)
    return PaginatedResponse(**result)


@router.post("/expenses", response_model=ExpenseResponse, status_code=201)
async def create_expense(payload: ExpenseCreate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    data = payload.model_dump()
    if data.get("Total_Cost") is None and data.get("Unit_Cost"):
        data["Total_Cost"] = data["Unit_Cost"] * data.get("Quantity", 1)
    return await create_record(db, EquipmentExpense, data, load_options=EXPENSE_LOADS)


@router.patch("/expenses/{expense_id}", response_model=ExpenseResponse)
async def update_expense(
    expense_id: int, payload: ExpenseUpdate, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)
):
    obj = await get_by_id(db, EquipmentExpense, "ExpenseID", expense_id)
    return await update_record(db, obj, payload.model_dump(exclude_unset=True), load_options=EXPENSE_LOADS)


@router.delete("/expenses/{expense_id}", status_code=204)
async def delete_expense(expense_id: int, db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    obj = await get_by_id(db, EquipmentExpense, "ExpenseID", expense_id)
    await delete_record(db, obj)
