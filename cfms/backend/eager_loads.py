"""Eager-load options for create/update responses (fixes MissingGreenlet errors)."""
from sqlalchemy.orm import selectinload

from models import (
    ActivityLog,
    Attachment,
    ClientPayment,
    Equipment,
    EquipmentExpense,
    EquipmentInsurance,
    EquipmentRate,
    FuelPurchase,
    Inventory,
    MaintenanceSchedule,
    OperatorCertification,
    Site,
    SiteBudget,
    VendorPayment,
)


FUEL_LOADS = [selectinload(FuelPurchase.equipment)]
SITE_LOADS = [selectinload(Site.site_manager)]
EQUIPMENT_LOADS = [selectinload(Equipment.current_site), selectinload(Equipment.vendor)]
ACTIVITY_LOG_LOADS = [
    selectinload(ActivityLog.equipment),
    selectinload(ActivityLog.site),
    selectinload(ActivityLog.operator),
]
MAINTENANCE_LOADS = [
    selectinload(MaintenanceSchedule.equipment),
    selectinload(MaintenanceSchedule.assigned_staff),
]
INVENTORY_LOADS = [selectinload(Inventory.supplier)]
EXPENSE_LOADS = [selectinload(EquipmentExpense.equipment)]
INSURANCE_LOADS = [selectinload(EquipmentInsurance.equipment)]
RATE_LOADS = [selectinload(EquipmentRate.site)]
CERT_LOADS = [selectinload(OperatorCertification.staff)]
ATTACHMENT_LOADS = [selectinload(Attachment.current_equipment)]
CLIENT_PAYMENT_LOADS = [selectinload(ClientPayment.site)]
VENDOR_PAYMENT_LOADS = [selectinload(VendorPayment.vendor)]
SITE_BUDGET_LOADS = [selectinload(SiteBudget.site)]
