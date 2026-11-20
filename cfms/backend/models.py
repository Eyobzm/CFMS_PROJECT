from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base

# Enums matching MySQL schema
VendorStatus = Enum("Active", "Inactive", "Suspended", name="vendor_status")
StaffRole = Enum(
    "Heavy_Operator", "Light_Driver", "Admin", "Mechanic",
    "Site_Manager", "Accountant", "Supervisor", name="staff_role",
)
StaffStatus = Enum("Active", "Inactive", "On_Leave", "Terminated", name="staff_status")
SiteStatus = Enum("Planning", "Active", "On_Hold", "Completed", "Cancelled", name="site_status")
EquipmentCategory = Enum(
    "Truck", "Excavator", "Loader", "Bulldozer", "Grader",
    "Backhoe", "Crane", "Forklift", name="equipment_category",
)
FuelType = Enum("Diesel", "Petrol", "Electric", "Hybrid", name="fuel_type")
OwnershipType = Enum("Owned", "Leased", "Rented", name="ownership_type")
EquipmentStatus = Enum(
    "Available", "In_Use", "Under_Maintenance", "Rented_Out", "Retired", "Stored",
    name="equipment_status",
)
InventoryCategory = Enum(
    "Filters", "Lubricants", "Wear_Parts", "Electrical", "Hydraulic", "Engine",
    "Transmission", "Tires", "Undercarriage", "Cooling_System", "Brakes",
    name="inventory_category",
)
RateUnit = Enum("Hour", "Day", "Week", "Month", "Trip", "Ton", "M3", name="rate_unit")
CertType = Enum(
    "Heavy_Equipment", "Light_Vehicle", "Crane", "Forklift",
    "Safety", "First_Aid", "Other", name="cert_type",
)
CertStatus = Enum("Valid", "Expired", "Suspended", "Pending", name="cert_status")
AttachmentType = Enum(
    "Bucket", "Blade", "Hammer", "Ripper", "Auger", "Grapple", "Thumb", "Other",
    name="attachment_type",
)
AttachmentStatus = Enum("Available", "In_Use", "Under_Maintenance", "Retired", name="attachment_status")
InsuranceType = Enum("Comprehensive", "Third_Party", "Fire_Theft", "Other", name="insurance_type")
InsuranceStatus = Enum("Active", "Expired", "Cancelled", name="insurance_status")
ActivityUnit = Enum("Hour", "Day", "Trip", "Ton", "M3", "KM", name="activity_unit")
ExpenseCategory = Enum(
    "Repair", "Part_Replacement", "Service", "Tire", "Battery", "Oil_Change", "Other",
    name="expense_category",
)
ExpenseStatus = Enum("Pending", "Approved", "Paid", "Cancelled", name="expense_status")
FuelPurchaseType = Enum("Diesel", "Petrol", "Lubricant", "AdBlue", name="fuel_purchase_type")
MaintenanceType = Enum(
    "Preventive", "Predictive", "Corrective", "Emergency", "Inspection",
    name="maintenance_type",
)
Priority = Enum("Low", "Medium", "High", "Critical", name="priority")
MaintenanceStatus = Enum(
    "Scheduled", "In_Progress", "Completed", "Cancelled", "Overdue",
    name="maintenance_status",
)
PaymentMethod = Enum("Bank_Transfer", "Cash", "Cheque", "Mobile_Money", name="payment_method")
ClientPaymentStatus = Enum("Pending", "Confirmed", "Bounced", "Refunded", name="client_payment_status")
VendorPaymentStatus = Enum("Pending", "Processed", "Failed", "Cancelled", name="vendor_payment_status")
FundStatus = Enum(
    "Draft", "Pending_Approval", "Approved", "Rejected", "Disbursed", "Closed",
    name="fund_status",
)
BudgetCategory = Enum(
    "Equipment_Rental", "Fuel", "Maintenance", "Labor", "Transport", "Materials",
    "Administrative", "Contingency", "Other", name="budget_category",
)


class Vendor(Base):
    __tablename__ = "vendor"

    VendorID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Vendor_Name: Mapped[str] = mapped_column(String(100), nullable=False)
    Contact_Person: Mapped[Optional[str]] = mapped_column(String(100))
    Contact_Phone: Mapped[Optional[str]] = mapped_column(String(20))
    Contact_Email: Mapped[Optional[str]] = mapped_column(String(100))
    Address: Mapped[Optional[str]] = mapped_column(Text)
    Tax_ID: Mapped[Optional[str]] = mapped_column(String(50))
    Payment_Terms: Mapped[Optional[str]] = mapped_column(String(100))
    Outstanding_Balance: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Status: Mapped[str] = mapped_column(VendorStatus, default="Active")
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    equipment: Mapped[list["Equipment"]] = relationship(back_populates="vendor")
    inventory_parts: Mapped[list["Inventory"]] = relationship(back_populates="supplier")
    expenses: Mapped[list["EquipmentExpense"]] = relationship(back_populates="vendor")
    fuel_purchases: Mapped[list["FuelPurchase"]] = relationship(back_populates="vendor")
    payments: Mapped[list["VendorPayment"]] = relationship(back_populates="vendor")


class Staff(Base):
    __tablename__ = "staff"

    StaffID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Employee_Number: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    First_Name: Mapped[str] = mapped_column(String(50), nullable=False)
    Last_Name: Mapped[str] = mapped_column(String(50), nullable=False)
    Middle_Name: Mapped[Optional[str]] = mapped_column(String(50))
    Role: Mapped[str] = mapped_column(StaffRole, nullable=False)
    Department: Mapped[Optional[str]] = mapped_column(String(50))
    Phone: Mapped[Optional[str]] = mapped_column(String(20))
    Email: Mapped[Optional[str]] = mapped_column(String(100))
    Hire_Date: Mapped[Optional[date]] = mapped_column(Date)
    Daily_PerDiem_Rate: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    Password_Hash: Mapped[str] = mapped_column(String(255), nullable=False)
    Status: Mapped[str] = mapped_column(StaffStatus, default="Active")
    Profile_Photo_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    managed_sites: Mapped[list["Site"]] = relationship(back_populates="site_manager")
    certifications: Mapped[list["OperatorCertification"]] = relationship(back_populates="staff")
    activity_logs_operated: Mapped[list["ActivityLog"]] = relationship(
        back_populates="operator", foreign_keys="ActivityLog.Operator_StaffID"
    )
    maintenance_assigned: Mapped[list["MaintenanceSchedule"]] = relationship(back_populates="assigned_staff")


class Site(Base):
    __tablename__ = "site"

    SiteID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Site_Code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    Site_Name: Mapped[str] = mapped_column(String(100), nullable=False)
    Client_Name: Mapped[Optional[str]] = mapped_column(String(100))
    Location: Mapped[Optional[str]] = mapped_column(String(255))
    Site_Manager_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Contract_Value: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2))
    Budget_Amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2))
    Start_Date: Mapped[Optional[date]] = mapped_column(Date)
    End_Date: Mapped[Optional[date]] = mapped_column(Date)
    Site_Status: Mapped[str] = mapped_column(SiteStatus, default="Planning")
    Latitude: Mapped[Optional[Decimal]] = mapped_column(Numeric(9, 6))
    Longitude: Mapped[Optional[Decimal]] = mapped_column(Numeric(9, 6))
    Site_Radius_Meters: Mapped[int] = mapped_column(Integer, default=200)
    Description: Mapped[Optional[str]] = mapped_column(Text)
    Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    site_manager: Mapped[Optional["Staff"]] = relationship(back_populates="managed_sites")
    equipment: Mapped[list["Equipment"]] = relationship(back_populates="current_site")
    activity_logs: Mapped[list["ActivityLog"]] = relationship(back_populates="site")
    equipment_rates: Mapped[list["EquipmentRate"]] = relationship(back_populates="site")
    budgets: Mapped[list["SiteBudget"]] = relationship(back_populates="site")
    client_payments: Mapped[list["ClientPayment"]] = relationship(back_populates="site")


class Equipment(Base):
    __tablename__ = "equipment"

    EquipmentID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Equipment_Code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    Category: Mapped[str] = mapped_column(EquipmentCategory, nullable=False)
    Make: Mapped[Optional[str]] = mapped_column(String(50))
    Model: Mapped[Optional[str]] = mapped_column(String(50))
    Model_Year: Mapped[Optional[int]] = mapped_column(Integer)
    Serial_Number: Mapped[Optional[str]] = mapped_column(String(50), unique=True)
    License_Plate: Mapped[Optional[str]] = mapped_column(String(20))
    Engine_Model: Mapped[Optional[str]] = mapped_column(String(50))
    Fuel_Type: Mapped[Optional[str]] = mapped_column(FuelType)
    Ownership_Type: Mapped[str] = mapped_column(OwnershipType, default="Owned")
    Current_SiteID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    VendorID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("vendor.VendorID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Status: Mapped[str] = mapped_column(EquipmentStatus, default="Available")
    Engine_Hours: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    Odometer_Reading: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    Last_Maintenance_Date: Mapped[Optional[date]] = mapped_column(Date)
    Next_Maintenance_Due_Date: Mapped[Optional[date]] = mapped_column(Date)
    Purchase_Date: Mapped[Optional[date]] = mapped_column(Date)
    Purchase_Price: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Insurance_Expiry_Date: Mapped[Optional[date]] = mapped_column(Date)
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    current_site: Mapped[Optional["Site"]] = relationship(back_populates="equipment")
    vendor: Mapped[Optional["Vendor"]] = relationship(back_populates="equipment")
    attachments: Mapped[list["Attachment"]] = relationship(back_populates="current_equipment")
    insurance_policies: Mapped[list["EquipmentInsurance"]] = relationship(back_populates="equipment")
    activity_logs: Mapped[list["ActivityLog"]] = relationship(back_populates="equipment")
    expenses: Mapped[list["EquipmentExpense"]] = relationship(back_populates="equipment")
    fuel_purchases: Mapped[list["FuelPurchase"]] = relationship(back_populates="equipment")
    maintenance_schedules: Mapped[list["MaintenanceSchedule"]] = relationship(back_populates="equipment")


class Inventory(Base):
    __tablename__ = "inventory"

    PartID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Part_Number: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    Part_Name: Mapped[str] = mapped_column(String(100), nullable=False)
    Category: Mapped[str] = mapped_column(InventoryCategory, nullable=False)
    Sub_Category: Mapped[Optional[str]] = mapped_column(String(50))
    Unit_of_Measure: Mapped[Optional[str]] = mapped_column(String(20))
    Current_Stock: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    Minimum_Level: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    Reorder_Quantity: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Unit_Cost: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Supplier_VendorID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("vendor.VendorID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Storage_Location: Mapped[Optional[str]] = mapped_column(String(100))
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    supplier: Mapped[Optional["Vendor"]] = relationship(back_populates="inventory_parts")
    expenses: Mapped[list["EquipmentExpense"]] = relationship(back_populates="part")


class EquipmentRate(Base):
    __tablename__ = "equipment_rate"
    __table_args__ = (
        UniqueConstraint("SiteID", "Equipment_Category", "Effective_From", name="uq_rate_site_cat_from"),
    )

    RateID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    SiteID: Mapped[int] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Equipment_Category: Mapped[str] = mapped_column(EquipmentCategory, nullable=False)
    Unit_of_Measure: Mapped[str] = mapped_column(RateUnit, nullable=False)
    Revenue_Rate: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Revenue_Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Pay_Out_Rate: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Pay_Out_Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Effective_From: Mapped[date] = mapped_column(Date, nullable=False)
    Effective_To: Mapped[Optional[date]] = mapped_column(Date)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    site: Mapped["Site"] = relationship(back_populates="equipment_rates")


class OperatorCertification(Base):
    __tablename__ = "operator_certification"

    CertificationID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    StaffID: Mapped[int] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Certification_Type: Mapped[str] = mapped_column(CertType, nullable=False)
    Certification_Number: Mapped[Optional[str]] = mapped_column(String(50))
    Issuing_Authority: Mapped[Optional[str]] = mapped_column(String(100))
    Issue_Date: Mapped[Optional[date]] = mapped_column(Date)
    Expiry_Date: Mapped[Optional[date]] = mapped_column(Date)
    Status: Mapped[str] = mapped_column(CertStatus, default="Valid")
    Document_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    staff: Mapped["Staff"] = relationship(back_populates="certifications")


class Attachment(Base):
    __tablename__ = "attachment"

    AttachmentID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Attachment_Code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    Attachment_Name: Mapped[str] = mapped_column(String(100), nullable=False)
    Attachment_Type: Mapped[str] = mapped_column(AttachmentType, nullable=False)
    Make: Mapped[Optional[str]] = mapped_column(String(50))
    Model: Mapped[Optional[str]] = mapped_column(String(50))
    Serial_Number: Mapped[Optional[str]] = mapped_column(String(50))
    Current_EquipmentID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("equipment.EquipmentID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Current_Location_SiteID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Status: Mapped[str] = mapped_column(AttachmentStatus, default="Available")
    Purchase_Date: Mapped[Optional[date]] = mapped_column(Date)
    Purchase_Price: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    current_equipment: Mapped[Optional["Equipment"]] = relationship(back_populates="attachments")
    current_location_site: Mapped[Optional["Site"]] = relationship()


class EquipmentInsurance(Base):
    __tablename__ = "equipment_insurance"

    InsuranceID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    EquipmentID: Mapped[int] = mapped_column(
        Integer, ForeignKey("equipment.EquipmentID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Policy_Number: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    Provider: Mapped[Optional[str]] = mapped_column(String(100))
    Insurance_Type: Mapped[str] = mapped_column(InsuranceType, nullable=False)
    Coverage_Amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Premium_Amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Start_Date: Mapped[Optional[date]] = mapped_column(Date)
    Expiry_Date: Mapped[Optional[date]] = mapped_column(Date)
    Status: Mapped[str] = mapped_column(InsuranceStatus, default="Active")
    Document_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    equipment: Mapped["Equipment"] = relationship(back_populates="insurance_policies")


class ActivityLog(Base):
    __tablename__ = "activity_log"

    LogID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Transaction_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    EquipmentID: Mapped[int] = mapped_column(
        Integer, ForeignKey("equipment.EquipmentID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    SiteID: Mapped[int] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Operator_StaffID: Mapped[int] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Assistant_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Activity_Date: Mapped[date] = mapped_column(Date, nullable=False)
    Usage_Amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Unit_of_Measure: Mapped[Optional[str]] = mapped_column(ActivityUnit)
    Start_Engine_Hours: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    End_Engine_Hours: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Start_Odometer: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    End_Odometer: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Fuel_Consumed: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Material_Type: Mapped[Optional[str]] = mapped_column(String(100))
    Load_Quantity: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Is_Verified: Mapped[bool] = mapped_column(Boolean, default=False)
    Verified_By_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Verified_At: Mapped[Optional[datetime]] = mapped_column(DateTime)
    Clock_In_Time: Mapped[Optional[datetime]] = mapped_column(DateTime)
    Clock_Out_Time: Mapped[Optional[datetime]] = mapped_column(DateTime)
    Selfie_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Location_Valid: Mapped[bool] = mapped_column(Boolean, default=False)
    Remarks: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    equipment: Mapped["Equipment"] = relationship(back_populates="activity_logs")
    site: Mapped["Site"] = relationship(back_populates="activity_logs")
    operator: Mapped["Staff"] = relationship(
        back_populates="activity_logs_operated", foreign_keys=[Operator_StaffID]
    )


class EquipmentExpense(Base):
    __tablename__ = "equipment_expense"

    ExpenseID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Expense_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    Expense_Date: Mapped[date] = mapped_column(Date, nullable=False)
    EquipmentID: Mapped[int] = mapped_column(
        Integer, ForeignKey("equipment.EquipmentID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    SiteID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    PartID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("inventory.PartID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Assigned_To_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    VendorID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("vendor.VendorID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Expense_Category: Mapped[str] = mapped_column(ExpenseCategory, nullable=False)
    Quantity: Mapped[int] = mapped_column(Integer, default=1)
    Unit_Cost: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Total_Cost: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Description: Mapped[Optional[str]] = mapped_column(Text)
    Receipt_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Status: Mapped[str] = mapped_column(ExpenseStatus, default="Pending")
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    equipment: Mapped["Equipment"] = relationship(back_populates="expenses")
    site: Mapped[Optional["Site"]] = relationship()
    part: Mapped[Optional["Inventory"]] = relationship(back_populates="expenses")
    vendor: Mapped[Optional["Vendor"]] = relationship(back_populates="expenses")


class FuelPurchase(Base):
    __tablename__ = "fuel_purchase"

    FuelPurchaseID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Fuel_Purchase_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    Purchase_Date: Mapped[date] = mapped_column(Date, nullable=False)
    EquipmentID: Mapped[int] = mapped_column(
        Integer, ForeignKey("equipment.EquipmentID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    SiteID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    VendorID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("vendor.VendorID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Fuel_Type: Mapped[str] = mapped_column(FuelPurchaseType, nullable=False)
    Quantity_Litres: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Price_Per_Litre: Mapped[Optional[Decimal]] = mapped_column(Numeric(8, 2))
    Total_Cost: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Odometer_At_Fill: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Engine_Hours_At_Fill: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Receipt_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    equipment: Mapped["Equipment"] = relationship(back_populates="fuel_purchases")
    site: Mapped[Optional["Site"]] = relationship()
    vendor: Mapped[Optional["Vendor"]] = relationship(back_populates="fuel_purchases")


class MaintenanceSchedule(Base):
    __tablename__ = "maintenance_schedule"

    ScheduleID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Schedule_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    EquipmentID: Mapped[int] = mapped_column(
        Integer, ForeignKey("equipment.EquipmentID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Maintenance_Type: Mapped[str] = mapped_column(MaintenanceType, nullable=False)
    Service_Type: Mapped[Optional[str]] = mapped_column(String(50))
    Priority: Mapped[str] = mapped_column(Priority, default="Medium")
    Status: Mapped[str] = mapped_column(MaintenanceStatus, default="Scheduled")
    Scheduled_Date: Mapped[date] = mapped_column(Date, nullable=False)
    Actual_Date: Mapped[Optional[date]] = mapped_column(Date)
    Assigned_To_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Scheduled_Engine_Hours: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Actual_Engine_Hours: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    Scheduled_Odometer: Mapped[Optional[int]] = mapped_column(Integer)
    Actual_Odometer: Mapped[Optional[int]] = mapped_column(Integer)
    Estimated_Cost: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Actual_Cost: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Follow_Up_ScheduleID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("maintenance_schedule.ScheduleID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Completion_Notes: Mapped[Optional[str]] = mapped_column(Text)
    Parts_Used: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    equipment: Mapped["Equipment"] = relationship(back_populates="maintenance_schedules")
    assigned_staff: Mapped[Optional["Staff"]] = relationship(back_populates="maintenance_assigned")


class ClientPayment(Base):
    __tablename__ = "client_payment"

    PaymentID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Payment_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    SiteID: Mapped[int] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Received_By_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Payment_Date: Mapped[date] = mapped_column(Date, nullable=False)
    Amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Payment_Method: Mapped[str] = mapped_column(PaymentMethod, nullable=False)
    Invoice_Number: Mapped[Optional[str]] = mapped_column(String(50))
    Reference_Number: Mapped[Optional[str]] = mapped_column(String(50))
    Status: Mapped[str] = mapped_column(ClientPaymentStatus, default="Confirmed")
    Receipt_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    site: Mapped["Site"] = relationship(back_populates="client_payments")


class VendorPayment(Base):
    __tablename__ = "vendor_payment"

    PaymentID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Payment_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    VendorID: Mapped[int] = mapped_column(
        Integer, ForeignKey("vendor.VendorID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Processed_By_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Payment_Date: Mapped[date] = mapped_column(Date, nullable=False)
    Amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Payment_Method: Mapped[str] = mapped_column(PaymentMethod, nullable=False)
    Invoice_Number: Mapped[Optional[str]] = mapped_column(String(50))
    Reference_Number: Mapped[Optional[str]] = mapped_column(String(50))
    Status: Mapped[str] = mapped_column(VendorPaymentStatus, default="Processed")
    Receipt_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    vendor: Mapped["Vendor"] = relationship(back_populates="payments")


class OperationalFund(Base):
    __tablename__ = "operational_fund"

    RequestID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Request_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    Requested_By_StaffID: Mapped[int] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Approved_By_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    SiteID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Request_Date: Mapped[date] = mapped_column(Date, nullable=False)
    Purpose: Mapped[str] = mapped_column(Text, nullable=False)
    Requested_Amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    Approved_Amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Status: Mapped[str] = mapped_column(FundStatus, default="Draft")
    Rejection_Reason: Mapped[Optional[str]] = mapped_column(Text)
    Receipt_Path: Mapped[Optional[str]] = mapped_column(String(255))
    Disbursed_At: Mapped[Optional[datetime]] = mapped_column(DateTime)
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class SiteBudget(Base):
    __tablename__ = "site_budget"
    __table_args__ = (
        UniqueConstraint("SiteID", "Budget_Category", "Fiscal_Year", name="uq_budget_site_cat_year"),
    )

    BudgetID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Budget_Number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    SiteID: Mapped[int] = mapped_column(
        Integer, ForeignKey("site.SiteID", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False
    )
    Approved_By_StaffID: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("staff.StaffID", onupdate="CASCADE", ondelete="RESTRICT")
    )
    Budget_Category: Mapped[str] = mapped_column(BudgetCategory, nullable=False)
    Fiscal_Year: Mapped[int] = mapped_column(Integer, nullable=False)
    Allocated_Amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    Spent_To_Date: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    Committed_Amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    Remaining_Balance: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    Variance_Threshold_Pct: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=10)
    Currency: Mapped[str] = mapped_column(String(3), default="ETB")
    Notes: Mapped[Optional[str]] = mapped_column(Text)
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    site: Mapped["Site"] = relationship(back_populates="budgets")


InquiryStatus = Enum("New", "Contacted", "Quoted", "Closed", name="inquiry_status")
ContactStatus = Enum("New", "Read", "Replied", "Archived", name="contact_status")


class CustomerInquiry(Base):
    __tablename__ = "customer_inquiry"

    InquiryID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Full_Name: Mapped[str] = mapped_column(String(100), nullable=False)
    Email: Mapped[str] = mapped_column(String(100), nullable=False)
    Phone: Mapped[Optional[str]] = mapped_column(String(20))
    Machine_Type: Mapped[str] = mapped_column(String(100), nullable=False)
    Message: Mapped[Optional[str]] = mapped_column(Text)
    Status: Mapped[str] = mapped_column(InquiryStatus, default="New")
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    Updated_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class ContactMessage(Base):
    __tablename__ = "contact_message"

    MessageID: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    Full_Name: Mapped[str] = mapped_column(String(100), nullable=False)
    Email: Mapped[str] = mapped_column(String(100), nullable=False)
    Subject: Mapped[str] = mapped_column(String(200), nullable=False)
    Message: Mapped[str] = mapped_column(Text, nullable=False)
    Status: Mapped[str] = mapped_column(ContactStatus, default="New")
    Created_At: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
