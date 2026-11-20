from datetime import date, datetime
from decimal import Decimal
from typing import Generic, List, Optional, TypeVar

from pydantic import BaseModel, ConfigDict, EmailStr, Field

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    pages: int


# --- Auth ---
class LoginRequest(BaseModel):
    employee_number: str
    password: str


class UserInfo(BaseModel):
    id: int
    name: str
    role: str
    employee_number: str
    profile_photo_path: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserInfo


# --- Vendor ---
class VendorBase(BaseModel):
    Vendor_Name: str
    Contact_Person: Optional[str] = None
    Contact_Phone: Optional[str] = None
    Contact_Email: Optional[str] = None
    Address: Optional[str] = None
    Tax_ID: Optional[str] = None
    Payment_Terms: Optional[str] = None
    Outstanding_Balance: Optional[Decimal] = 0
    Currency: str = "ETB"
    Status: str = "Active"
    Notes: Optional[str] = None


class VendorCreate(VendorBase):
    pass


class VendorUpdate(BaseModel):
    Vendor_Name: Optional[str] = None
    Contact_Person: Optional[str] = None
    Contact_Phone: Optional[str] = None
    Contact_Email: Optional[str] = None
    Address: Optional[str] = None
    Tax_ID: Optional[str] = None
    Payment_Terms: Optional[str] = None
    Outstanding_Balance: Optional[Decimal] = None
    Currency: Optional[str] = None
    Status: Optional[str] = None
    Notes: Optional[str] = None


class VendorResponse(VendorBase):
    VendorID: int
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Staff ---
class StaffBase(BaseModel):
    Employee_Number: str
    First_Name: str
    Last_Name: str
    Middle_Name: Optional[str] = None
    Role: str
    Department: Optional[str] = None
    Phone: Optional[str] = None
    Email: Optional[str] = None
    Hire_Date: Optional[date] = None
    Daily_PerDiem_Rate: Optional[Decimal] = 0
    Status: str = "Active"
    Profile_Photo_Path: Optional[str] = None


class StaffCreate(StaffBase):
    password: str = Field(min_length=6)


class StaffUpdate(BaseModel):
    Employee_Number: Optional[str] = None
    First_Name: Optional[str] = None
    Last_Name: Optional[str] = None
    Middle_Name: Optional[str] = None
    Role: Optional[str] = None
    Department: Optional[str] = None
    Phone: Optional[str] = None
    Email: Optional[str] = None
    Hire_Date: Optional[date] = None
    Daily_PerDiem_Rate: Optional[Decimal] = None
    Status: Optional[str] = None
    Profile_Photo_Path: Optional[str] = None
    password: Optional[str] = None


class StaffBrief(BaseModel):
    StaffID: int
    Employee_Number: str
    First_Name: str
    Last_Name: str
    Role: str
    model_config = ConfigDict(from_attributes=True)


class StaffResponse(StaffBase):
    StaffID: int
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class StaffDetailResponse(StaffResponse):
    certifications: List["CertificationResponse"] = []


# --- Site ---
class SiteBase(BaseModel):
    Site_Code: str
    Site_Name: str
    Client_Name: Optional[str] = None
    Location: Optional[str] = None
    Site_Manager_StaffID: Optional[int] = None
    Contract_Value: Optional[Decimal] = None
    Budget_Amount: Optional[Decimal] = None
    Start_Date: Optional[date] = None
    End_Date: Optional[date] = None
    Site_Status: str = "Planning"
    Latitude: Optional[Decimal] = None
    Longitude: Optional[Decimal] = None
    Site_Radius_Meters: int = 200
    Description: Optional[str] = None
    Currency: str = "ETB"


class SiteCreate(SiteBase):
    pass


class SiteUpdate(BaseModel):
    Site_Code: Optional[str] = None
    Site_Name: Optional[str] = None
    Client_Name: Optional[str] = None
    Location: Optional[str] = None
    Site_Manager_StaffID: Optional[int] = None
    Contract_Value: Optional[Decimal] = None
    Budget_Amount: Optional[Decimal] = None
    Start_Date: Optional[date] = None
    End_Date: Optional[date] = None
    Site_Status: Optional[str] = None
    Latitude: Optional[Decimal] = None
    Longitude: Optional[Decimal] = None
    Site_Radius_Meters: Optional[int] = None
    Description: Optional[str] = None
    Currency: Optional[str] = None


class SiteBrief(BaseModel):
    SiteID: int
    Site_Code: str
    Site_Name: str
    model_config = ConfigDict(from_attributes=True)


class SiteResponse(SiteBase):
    SiteID: int
    site_manager: Optional[StaffBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Equipment ---
class EquipmentBase(BaseModel):
    Equipment_Code: str
    Category: str
    Make: Optional[str] = None
    Model: Optional[str] = None
    Model_Year: Optional[int] = None
    Serial_Number: Optional[str] = None
    License_Plate: Optional[str] = None
    Engine_Model: Optional[str] = None
    Fuel_Type: Optional[str] = None
    Ownership_Type: str = "Owned"
    Current_SiteID: Optional[int] = None
    VendorID: Optional[int] = None
    Status: str = "Available"
    Engine_Hours: Optional[Decimal] = 0
    Odometer_Reading: Optional[Decimal] = 0
    Last_Maintenance_Date: Optional[date] = None
    Next_Maintenance_Due_Date: Optional[date] = None
    Purchase_Date: Optional[date] = None
    Purchase_Price: Optional[Decimal] = None
    Insurance_Expiry_Date: Optional[date] = None
    Notes: Optional[str] = None


class EquipmentCreate(EquipmentBase):
    pass


class EquipmentUpdate(BaseModel):
    Equipment_Code: Optional[str] = None
    Category: Optional[str] = None
    Make: Optional[str] = None
    Model: Optional[str] = None
    Model_Year: Optional[int] = None
    Serial_Number: Optional[str] = None
    License_Plate: Optional[str] = None
    Engine_Model: Optional[str] = None
    Fuel_Type: Optional[str] = None
    Ownership_Type: Optional[str] = None
    Current_SiteID: Optional[int] = None
    VendorID: Optional[int] = None
    Status: Optional[str] = None
    Engine_Hours: Optional[Decimal] = None
    Odometer_Reading: Optional[Decimal] = None
    Last_Maintenance_Date: Optional[date] = None
    Next_Maintenance_Due_Date: Optional[date] = None
    Purchase_Date: Optional[date] = None
    Purchase_Price: Optional[Decimal] = None
    Insurance_Expiry_Date: Optional[date] = None
    Notes: Optional[str] = None


class EquipmentBrief(BaseModel):
    EquipmentID: int
    Equipment_Code: str
    Category: str
    Make: Optional[str] = None
    Model: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


class EquipmentResponse(EquipmentBase):
    EquipmentID: int
    current_site: Optional[SiteBrief] = None
    vendor: Optional[VendorResponse] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Inventory ---
class InventoryBase(BaseModel):
    Part_Number: str
    Part_Name: str
    Category: str
    Sub_Category: Optional[str] = None
    Unit_of_Measure: Optional[str] = None
    Current_Stock: Optional[Decimal] = 0
    Minimum_Level: Optional[Decimal] = 0
    Reorder_Quantity: Optional[Decimal] = None
    Unit_Cost: Optional[Decimal] = None
    Supplier_VendorID: Optional[int] = None
    Storage_Location: Optional[str] = None
    Notes: Optional[str] = None


class InventoryCreate(InventoryBase):
    pass


class InventoryUpdate(BaseModel):
    Part_Number: Optional[str] = None
    Part_Name: Optional[str] = None
    Category: Optional[str] = None
    Sub_Category: Optional[str] = None
    Unit_of_Measure: Optional[str] = None
    Current_Stock: Optional[Decimal] = None
    Minimum_Level: Optional[Decimal] = None
    Reorder_Quantity: Optional[Decimal] = None
    Unit_Cost: Optional[Decimal] = None
    Supplier_VendorID: Optional[int] = None
    Storage_Location: Optional[str] = None
    Notes: Optional[str] = None


class InventoryResponse(InventoryBase):
    PartID: int
    supplier: Optional[VendorResponse] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Equipment Rate ---
class EquipmentRateBase(BaseModel):
    SiteID: int
    Equipment_Category: str
    Unit_of_Measure: str
    Revenue_Rate: Optional[Decimal] = None
    Revenue_Currency: str = "ETB"
    Pay_Out_Rate: Optional[Decimal] = None
    Pay_Out_Currency: str = "ETB"
    Effective_From: date
    Effective_To: Optional[date] = None


class EquipmentRateCreate(EquipmentRateBase):
    pass


class EquipmentRateUpdate(BaseModel):
    SiteID: Optional[int] = None
    Equipment_Category: Optional[str] = None
    Unit_of_Measure: Optional[str] = None
    Revenue_Rate: Optional[Decimal] = None
    Revenue_Currency: Optional[str] = None
    Pay_Out_Rate: Optional[Decimal] = None
    Pay_Out_Currency: Optional[str] = None
    Effective_From: Optional[date] = None
    Effective_To: Optional[date] = None


class EquipmentRateResponse(EquipmentRateBase):
    RateID: int
    site: Optional[SiteBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Certification ---
class CertificationBase(BaseModel):
    StaffID: int
    Certification_Type: str
    Certification_Number: Optional[str] = None
    Issuing_Authority: Optional[str] = None
    Issue_Date: Optional[date] = None
    Expiry_Date: Optional[date] = None
    Status: str = "Valid"
    Document_Path: Optional[str] = None
    Notes: Optional[str] = None


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    StaffID: Optional[int] = None
    Certification_Type: Optional[str] = None
    Certification_Number: Optional[str] = None
    Issuing_Authority: Optional[str] = None
    Issue_Date: Optional[date] = None
    Expiry_Date: Optional[date] = None
    Status: Optional[str] = None
    Document_Path: Optional[str] = None
    Notes: Optional[str] = None


class CertificationResponse(CertificationBase):
    CertificationID: int
    staff: Optional[StaffBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Attachment ---
class AttachmentBase(BaseModel):
    Attachment_Code: str
    Attachment_Name: str
    Attachment_Type: str
    Make: Optional[str] = None
    Model: Optional[str] = None
    Serial_Number: Optional[str] = None
    Current_EquipmentID: Optional[int] = None
    Current_Location_SiteID: Optional[int] = None
    Status: str = "Available"
    Purchase_Date: Optional[date] = None
    Purchase_Price: Optional[Decimal] = None
    Notes: Optional[str] = None


class AttachmentCreate(AttachmentBase):
    pass


class AttachmentUpdate(BaseModel):
    Attachment_Code: Optional[str] = None
    Attachment_Name: Optional[str] = None
    Attachment_Type: Optional[str] = None
    Make: Optional[str] = None
    Model: Optional[str] = None
    Serial_Number: Optional[str] = None
    Current_EquipmentID: Optional[int] = None
    Current_Location_SiteID: Optional[int] = None
    Status: Optional[str] = None
    Purchase_Date: Optional[date] = None
    Purchase_Price: Optional[Decimal] = None
    Notes: Optional[str] = None


class AttachmentResponse(AttachmentBase):
    AttachmentID: int
    current_equipment: Optional[EquipmentBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Insurance ---
class InsuranceBase(BaseModel):
    EquipmentID: int
    Policy_Number: str
    Provider: Optional[str] = None
    Insurance_Type: str
    Coverage_Amount: Optional[Decimal] = None
    Premium_Amount: Optional[Decimal] = None
    Start_Date: Optional[date] = None
    Expiry_Date: Optional[date] = None
    Status: str = "Active"
    Document_Path: Optional[str] = None
    Notes: Optional[str] = None


class InsuranceCreate(InsuranceBase):
    pass


class InsuranceUpdate(BaseModel):
    EquipmentID: Optional[int] = None
    Policy_Number: Optional[str] = None
    Provider: Optional[str] = None
    Insurance_Type: Optional[str] = None
    Coverage_Amount: Optional[Decimal] = None
    Premium_Amount: Optional[Decimal] = None
    Start_Date: Optional[date] = None
    Expiry_Date: Optional[date] = None
    Status: Optional[str] = None
    Document_Path: Optional[str] = None
    Notes: Optional[str] = None


class InsuranceResponse(InsuranceBase):
    InsuranceID: int
    equipment: Optional[EquipmentBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Activity Log ---
class ActivityLogBase(BaseModel):
    Transaction_Number: str
    EquipmentID: int
    SiteID: int
    Operator_StaffID: int
    Assistant_StaffID: Optional[int] = None
    Activity_Date: date
    Usage_Amount: Optional[Decimal] = None
    Unit_of_Measure: Optional[str] = None
    Start_Engine_Hours: Optional[Decimal] = None
    End_Engine_Hours: Optional[Decimal] = None
    Start_Odometer: Optional[Decimal] = None
    End_Odometer: Optional[Decimal] = None
    Fuel_Consumed: Optional[Decimal] = None
    Material_Type: Optional[str] = None
    Load_Quantity: Optional[Decimal] = None
    Is_Verified: bool = False
    Verified_By_StaffID: Optional[int] = None
    Verified_At: Optional[datetime] = None
    Clock_In_Time: Optional[datetime] = None
    Clock_Out_Time: Optional[datetime] = None
    Selfie_Path: Optional[str] = None
    Location_Valid: bool = False
    Remarks: Optional[str] = None


class ActivityLogCreate(ActivityLogBase):
    pass


class ActivityLogUpdate(BaseModel):
    Transaction_Number: Optional[str] = None
    EquipmentID: Optional[int] = None
    SiteID: Optional[int] = None
    Operator_StaffID: Optional[int] = None
    Assistant_StaffID: Optional[int] = None
    Activity_Date: Optional[date] = None
    Usage_Amount: Optional[Decimal] = None
    Unit_of_Measure: Optional[str] = None
    Start_Engine_Hours: Optional[Decimal] = None
    End_Engine_Hours: Optional[Decimal] = None
    Start_Odometer: Optional[Decimal] = None
    End_Odometer: Optional[Decimal] = None
    Fuel_Consumed: Optional[Decimal] = None
    Material_Type: Optional[str] = None
    Load_Quantity: Optional[Decimal] = None
    Is_Verified: Optional[bool] = None
    Verified_By_StaffID: Optional[int] = None
    Verified_At: Optional[datetime] = None
    Clock_In_Time: Optional[datetime] = None
    Clock_Out_Time: Optional[datetime] = None
    Selfie_Path: Optional[str] = None
    Location_Valid: Optional[bool] = None
    Remarks: Optional[str] = None


class ActivityLogResponse(ActivityLogBase):
    LogID: int
    equipment: Optional[EquipmentBrief] = None
    site: Optional[SiteBrief] = None
    operator: Optional[StaffBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Equipment Expense ---
class ExpenseBase(BaseModel):
    Expense_Number: str
    Expense_Date: date
    EquipmentID: int
    SiteID: Optional[int] = None
    PartID: Optional[int] = None
    Assigned_To_StaffID: Optional[int] = None
    VendorID: Optional[int] = None
    Expense_Category: str
    Quantity: int = 1
    Unit_Cost: Optional[Decimal] = None
    Total_Cost: Optional[Decimal] = None
    Description: Optional[str] = None
    Receipt_Path: Optional[str] = None
    Status: str = "Pending"


class ExpenseCreate(ExpenseBase):
    pass


class ExpenseUpdate(BaseModel):
    Expense_Number: Optional[str] = None
    Expense_Date: Optional[date] = None
    EquipmentID: Optional[int] = None
    SiteID: Optional[int] = None
    PartID: Optional[int] = None
    Assigned_To_StaffID: Optional[int] = None
    VendorID: Optional[int] = None
    Expense_Category: Optional[str] = None
    Quantity: Optional[int] = None
    Unit_Cost: Optional[Decimal] = None
    Total_Cost: Optional[Decimal] = None
    Description: Optional[str] = None
    Receipt_Path: Optional[str] = None
    Status: Optional[str] = None


class ExpenseResponse(ExpenseBase):
    ExpenseID: int
    equipment: Optional[EquipmentBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Fuel ---
class FuelBase(BaseModel):
    Fuel_Purchase_Number: str
    Purchase_Date: date
    EquipmentID: int
    SiteID: Optional[int] = None
    VendorID: Optional[int] = None
    Fuel_Type: str
    Quantity_Litres: Optional[Decimal] = None
    Price_Per_Litre: Optional[Decimal] = None
    Total_Cost: Optional[Decimal] = None
    Odometer_At_Fill: Optional[Decimal] = None
    Engine_Hours_At_Fill: Optional[Decimal] = None
    Receipt_Path: Optional[str] = None
    Notes: Optional[str] = None


class FuelCreate(BaseModel):
    Fuel_Purchase_Number: Optional[str] = None
    Purchase_Date: date
    EquipmentID: int
    SiteID: Optional[int] = None
    VendorID: Optional[int] = None
    Fuel_Type: str
    Quantity_Litres: Optional[Decimal] = None
    Price_Per_Litre: Optional[Decimal] = None
    Total_Cost: Optional[Decimal] = None
    Odometer_At_Fill: Optional[Decimal] = None
    Engine_Hours_At_Fill: Optional[Decimal] = None
    Receipt_Path: Optional[str] = None
    Notes: Optional[str] = None


class FuelUpdate(BaseModel):
    Fuel_Purchase_Number: Optional[str] = None
    Purchase_Date: Optional[date] = None
    EquipmentID: Optional[int] = None
    SiteID: Optional[int] = None
    VendorID: Optional[int] = None
    Fuel_Type: Optional[str] = None
    Quantity_Litres: Optional[Decimal] = None
    Price_Per_Litre: Optional[Decimal] = None
    Total_Cost: Optional[Decimal] = None
    Odometer_At_Fill: Optional[Decimal] = None
    Engine_Hours_At_Fill: Optional[Decimal] = None
    Receipt_Path: Optional[str] = None
    Notes: Optional[str] = None


class FuelResponse(FuelBase):
    FuelPurchaseID: int
    equipment: Optional[EquipmentBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Maintenance ---
class MaintenanceBase(BaseModel):
    Schedule_Number: str
    EquipmentID: int
    Maintenance_Type: str
    Service_Type: Optional[str] = None
    Priority: str = "Medium"
    Status: str = "Scheduled"
    Scheduled_Date: date
    Actual_Date: Optional[date] = None
    Assigned_To_StaffID: Optional[int] = None
    Scheduled_Engine_Hours: Optional[Decimal] = None
    Actual_Engine_Hours: Optional[Decimal] = None
    Scheduled_Odometer: Optional[int] = None
    Actual_Odometer: Optional[int] = None
    Estimated_Cost: Optional[Decimal] = None
    Actual_Cost: Optional[Decimal] = None
    Follow_Up_ScheduleID: Optional[int] = None
    Completion_Notes: Optional[str] = None
    Parts_Used: Optional[str] = None


class MaintenanceCreate(MaintenanceBase):
    pass


class MaintenanceUpdate(BaseModel):
    Schedule_Number: Optional[str] = None
    EquipmentID: Optional[int] = None
    Maintenance_Type: Optional[str] = None
    Service_Type: Optional[str] = None
    Priority: Optional[str] = None
    Status: Optional[str] = None
    Scheduled_Date: Optional[date] = None
    Actual_Date: Optional[date] = None
    Assigned_To_StaffID: Optional[int] = None
    Scheduled_Engine_Hours: Optional[Decimal] = None
    Actual_Engine_Hours: Optional[Decimal] = None
    Scheduled_Odometer: Optional[int] = None
    Actual_Odometer: Optional[int] = None
    Estimated_Cost: Optional[Decimal] = None
    Actual_Cost: Optional[Decimal] = None
    Follow_Up_ScheduleID: Optional[int] = None
    Completion_Notes: Optional[str] = None
    Parts_Used: Optional[str] = None


class MaintenanceResponse(MaintenanceBase):
    ScheduleID: int
    equipment: Optional[EquipmentBrief] = None
    assigned_staff: Optional[StaffBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Client Payment ---
class ClientPaymentBase(BaseModel):
    Payment_Number: str
    SiteID: int
    Received_By_StaffID: Optional[int] = None
    Payment_Date: date
    Amount: Decimal
    Currency: str = "ETB"
    Payment_Method: str
    Invoice_Number: Optional[str] = None
    Reference_Number: Optional[str] = None
    Status: str = "Confirmed"
    Receipt_Path: Optional[str] = None
    Notes: Optional[str] = None


class ClientPaymentCreate(ClientPaymentBase):
    pass


class ClientPaymentUpdate(BaseModel):
    Payment_Number: Optional[str] = None
    SiteID: Optional[int] = None
    Received_By_StaffID: Optional[int] = None
    Payment_Date: Optional[date] = None
    Amount: Optional[Decimal] = None
    Currency: Optional[str] = None
    Payment_Method: Optional[str] = None
    Invoice_Number: Optional[str] = None
    Reference_Number: Optional[str] = None
    Status: Optional[str] = None
    Receipt_Path: Optional[str] = None
    Notes: Optional[str] = None


class ClientPaymentResponse(ClientPaymentBase):
    PaymentID: int
    site: Optional[SiteBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Vendor Payment ---
class VendorPaymentBase(BaseModel):
    Payment_Number: str
    VendorID: int
    Processed_By_StaffID: Optional[int] = None
    Payment_Date: date
    Amount: Decimal
    Currency: str = "ETB"
    Payment_Method: str
    Invoice_Number: Optional[str] = None
    Reference_Number: Optional[str] = None
    Status: str = "Processed"
    Receipt_Path: Optional[str] = None
    Notes: Optional[str] = None


class VendorPaymentCreate(VendorPaymentBase):
    pass


class VendorPaymentUpdate(BaseModel):
    Payment_Number: Optional[str] = None
    VendorID: Optional[int] = None
    Processed_By_StaffID: Optional[int] = None
    Payment_Date: Optional[date] = None
    Amount: Optional[Decimal] = None
    Currency: Optional[str] = None
    Payment_Method: Optional[str] = None
    Invoice_Number: Optional[str] = None
    Reference_Number: Optional[str] = None
    Status: Optional[str] = None
    Receipt_Path: Optional[str] = None
    Notes: Optional[str] = None


class VendorPaymentResponse(VendorPaymentBase):
    PaymentID: int
    vendor: Optional[VendorResponse] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Operational Fund ---
class OperationalFundBase(BaseModel):
    Request_Number: str
    Requested_By_StaffID: int
    Approved_By_StaffID: Optional[int] = None
    SiteID: Optional[int] = None
    Request_Date: date
    Purpose: str
    Requested_Amount: Decimal
    Approved_Amount: Optional[Decimal] = None
    Currency: str = "ETB"
    Status: str = "Draft"
    Rejection_Reason: Optional[str] = None
    Receipt_Path: Optional[str] = None
    Disbursed_At: Optional[datetime] = None
    Notes: Optional[str] = None


class OperationalFundCreate(OperationalFundBase):
    pass


class OperationalFundUpdate(BaseModel):
    Request_Number: Optional[str] = None
    Requested_By_StaffID: Optional[int] = None
    Approved_By_StaffID: Optional[int] = None
    SiteID: Optional[int] = None
    Request_Date: Optional[date] = None
    Purpose: Optional[str] = None
    Requested_Amount: Optional[Decimal] = None
    Approved_Amount: Optional[Decimal] = None
    Currency: Optional[str] = None
    Status: Optional[str] = None
    Rejection_Reason: Optional[str] = None
    Receipt_Path: Optional[str] = None
    Disbursed_At: Optional[datetime] = None
    Notes: Optional[str] = None


class OperationalFundResponse(OperationalFundBase):
    RequestID: int
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class FundApprovalRequest(BaseModel):
    approved_amount: Optional[Decimal] = None
    rejection_reason: Optional[str] = None


# --- Site Budget ---
class SiteBudgetBase(BaseModel):
    Budget_Number: str
    SiteID: int
    Approved_By_StaffID: Optional[int] = None
    Budget_Category: str
    Fiscal_Year: int
    Allocated_Amount: Decimal = 0
    Spent_To_Date: Decimal = 0
    Committed_Amount: Decimal = 0
    Variance_Threshold_Pct: Decimal = 10
    Currency: str = "ETB"
    Notes: Optional[str] = None


class SiteBudgetCreate(SiteBudgetBase):
    pass


class SiteBudgetUpdate(BaseModel):
    Budget_Number: Optional[str] = None
    SiteID: Optional[int] = None
    Approved_By_StaffID: Optional[int] = None
    Budget_Category: Optional[str] = None
    Fiscal_Year: Optional[int] = None
    Allocated_Amount: Optional[Decimal] = None
    Spent_To_Date: Optional[Decimal] = None
    Committed_Amount: Optional[Decimal] = None
    Variance_Threshold_Pct: Optional[Decimal] = None
    Currency: Optional[str] = None
    Notes: Optional[str] = None


class SiteBudgetResponse(SiteBudgetBase):
    BudgetID: int
    Remaining_Balance: Optional[Decimal] = None
    site: Optional[SiteBrief] = None
    Created_At: Optional[datetime] = None
    Updated_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# --- Dashboard ---
class DashboardSummary(BaseModel):
    total_equipment: int
    active_sites: int
    equipment_by_status: dict
    pending_maintenance: int
    overdue_maintenance: int
    certifications_expiring_30d: int
    fuel_cost_current_month: float
    equipment_expense_current_month: float
    low_stock_parts: int
    pending_fund_requests: int


class FuelMonthlyChart(BaseModel):
    month: str
    total: float


class DashboardCharts(BaseModel):
    fuel_monthly: List[FuelMonthlyChart]
    recent_activity_logs: List[ActivityLogResponse]
    upcoming_maintenance: List[MaintenanceResponse]


# --- Attendance ---
class ClockInRequest(BaseModel):
    employee_number: str
    site_id: int
    latitude: float
    longitude: float
    selfie_base64: Optional[str] = None


class ClockOutRequest(BaseModel):
    employee_number: str
    site_id: int
    latitude: float
    longitude: float


class AttendanceRecord(BaseModel):
    log_id: int
    staff_id: int
    employee_number: str
    staff_name: str
    role: str
    clock_in_time: Optional[datetime]
    clock_out_time: Optional[datetime]
    location_valid: bool


# --- Public / Marketing ---
class MachineryPublicItem(BaseModel):
    EquipmentID: int
    Equipment_Code: str
    Category: str
    Make: Optional[str] = None
    Model: Optional[str] = None
    Model_Year: Optional[int] = None
    Status: str
    Description: Optional[str] = None
    Ownership_Type: str = "Owned"
    model_config = ConfigDict(from_attributes=True)


class ContactMessageCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=10, max_length=5000)


class CustomerInquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=20)
    machine_type: str = Field(min_length=2, max_length=100)
    message: Optional[str] = Field(default=None, max_length=5000)


class ContactMessageResponse(BaseModel):
    MessageID: int
    Full_Name: str
    Email: str
    Subject: str
    Message: str
    Status: str
    Created_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class CustomerInquiryResponse(BaseModel):
    InquiryID: int
    Full_Name: str
    Email: str
    Phone: Optional[str] = None
    Machine_Type: str
    Message: Optional[str] = None
    Status: str
    Created_At: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class ContactMessageUpdate(BaseModel):
    Status: Optional[str] = None


class CustomerInquiryUpdate(BaseModel):
    Status: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    employee_number: str
    email: EmailStr


class PublicStatsResponse(BaseModel):
    total_machinery: int
    available_machinery: int
    active_sites: int
    years_experience: int = 15


StaffDetailResponse.model_rebuild()
