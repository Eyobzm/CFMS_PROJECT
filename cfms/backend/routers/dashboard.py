from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth_utils import get_current_user
from database import get_db
from models import (
    ActivityLog,
    Equipment,
    EquipmentExpense,
    FuelPurchase,
    Inventory,
    MaintenanceSchedule,
    OperationalFund,
    OperatorCertification,
    Site,
)
from schemas import DashboardCharts, DashboardSummary, FuelMonthlyChart

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummary)
async def get_summary(
    db: AsyncSession = Depends(get_db),
    _user=Depends(get_current_user),
):
    total_equipment = (await db.execute(select(func.count(Equipment.EquipmentID)))).scalar() or 0
    active_sites = (
        await db.execute(select(func.count(Site.SiteID)).where(Site.Site_Status == "Active"))
    ).scalar() or 0

    status_rows = await db.execute(
        select(Equipment.Status, func.count(Equipment.EquipmentID)).group_by(Equipment.Status)
    )
    equipment_by_status = {row[0]: row[1] for row in status_rows.all()}
    for s in ["Available", "In_Use", "Under_Maintenance", "Rented_Out", "Retired", "Stored"]:
        equipment_by_status.setdefault(s, 0)

    pending_maintenance = (
        await db.execute(
            select(func.count(MaintenanceSchedule.ScheduleID)).where(
                MaintenanceSchedule.Status.in_(["Scheduled", "In_Progress"])
            )
        )
    ).scalar() or 0

    overdue_maintenance = (
        await db.execute(
            select(func.count(MaintenanceSchedule.ScheduleID)).where(
                MaintenanceSchedule.Status == "Overdue"
            )
        )
    ).scalar() or 0

    today = date.today()
    expiring_cutoff = today + timedelta(days=30)
    certifications_expiring_30d = (
        await db.execute(
            select(func.count(OperatorCertification.CertificationID)).where(
                OperatorCertification.Expiry_Date.between(today, expiring_cutoff),
                OperatorCertification.Status == "Valid",
            )
        )
    ).scalar() or 0

    month_start = today.replace(day=1)
    fuel_cost = (
        await db.execute(
            select(func.coalesce(func.sum(FuelPurchase.Total_Cost), 0)).where(
                FuelPurchase.Purchase_Date >= month_start
            )
        )
    ).scalar() or 0

    expense_cost = (
        await db.execute(
            select(func.coalesce(func.sum(EquipmentExpense.Total_Cost), 0)).where(
                EquipmentExpense.Expense_Date >= month_start
            )
        )
    ).scalar() or 0

    low_stock_parts = (
        await db.execute(
            select(func.count(Inventory.PartID)).where(
                Inventory.Current_Stock < Inventory.Minimum_Level
            )
        )
    ).scalar() or 0

    pending_fund_requests = (
        await db.execute(
            select(func.count(OperationalFund.RequestID)).where(
                OperationalFund.Status == "Pending_Approval"
            )
        )
    ).scalar() or 0

    return DashboardSummary(
        total_equipment=total_equipment,
        active_sites=active_sites,
        equipment_by_status=equipment_by_status,
        pending_maintenance=pending_maintenance,
        overdue_maintenance=overdue_maintenance,
        certifications_expiring_30d=certifications_expiring_30d,
        fuel_cost_current_month=float(fuel_cost),
        equipment_expense_current_month=float(expense_cost),
        low_stock_parts=low_stock_parts,
        pending_fund_requests=pending_fund_requests,
    )


@router.get("/charts", response_model=DashboardCharts)
async def get_charts(db: AsyncSession = Depends(get_db), _user=Depends(get_current_user)):
    today = date.today()
    fuel_monthly = []
    for i in range(5, -1, -1):
        m = today.month - i
        y = today.year
        while m <= 0:
            m += 12
            y -= 1
        month_start = date(y, m, 1)
        if m == 12:
            month_end = date(y + 1, 1, 1)
        else:
            month_end = date(y, m + 1, 1)
        total = (
            await db.execute(
                select(func.coalesce(func.sum(FuelPurchase.Total_Cost), 0)).where(
                    FuelPurchase.Purchase_Date >= month_start,
                    FuelPurchase.Purchase_Date < month_end,
                )
            )
        ).scalar() or 0
        fuel_monthly.append(FuelMonthlyChart(month=month_start.strftime("%b %Y"), total=float(total)))

    recent_stmt = (
        select(ActivityLog)
        .options(
            selectinload(ActivityLog.equipment),
            selectinload(ActivityLog.site),
            selectinload(ActivityLog.operator),
        )
        .order_by(ActivityLog.Activity_Date.desc(), ActivityLog.LogID.desc())
        .limit(5)
    )
    recent_logs = (await db.execute(recent_stmt)).scalars().all()

    upcoming_stmt = (
        select(MaintenanceSchedule)
        .options(
            selectinload(MaintenanceSchedule.equipment),
            selectinload(MaintenanceSchedule.assigned_staff),
        )
        .where(
            MaintenanceSchedule.Scheduled_Date.between(today, today + timedelta(days=7)),
            MaintenanceSchedule.Status.in_(["Scheduled", "In_Progress", "Overdue"]),
        )
        .order_by(MaintenanceSchedule.Scheduled_Date)
        .limit(10)
    )
    upcoming = (await db.execute(upcoming_stmt)).scalars().all()

    return DashboardCharts(
        fuel_monthly=fuel_monthly,
        recent_activity_logs=recent_logs,
        upcoming_maintenance=upcoming,
    )
