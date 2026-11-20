-- CFMS Database Schema
-- MySQL 8.0, InnoDB, utf8mb4

CREATE DATABASE IF NOT EXISTS construction_fleet_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE construction_fleet_db;

-- TABLE 1: vendor
CREATE TABLE vendor (
  VendorID INT AUTO_INCREMENT PRIMARY KEY,
  Vendor_Name VARCHAR(100) NOT NULL,
  Contact_Person VARCHAR(100),
  Contact_Phone VARCHAR(20),
  Contact_Email VARCHAR(100),
  Address TEXT,
  Tax_ID VARCHAR(50),
  Payment_Terms VARCHAR(100),
  Outstanding_Balance DECIMAL(12,2) DEFAULT 0,
  Currency CHAR(3) DEFAULT 'ETB',
  Status ENUM('Active','Inactive','Suspended') DEFAULT 'Active',
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_vendor_status (Status),
  INDEX idx_vendor_name (Vendor_Name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 2: staff
CREATE TABLE staff (
  StaffID INT AUTO_INCREMENT PRIMARY KEY,
  Employee_Number VARCHAR(20) UNIQUE NOT NULL,
  First_Name VARCHAR(50) NOT NULL,
  Last_Name VARCHAR(50) NOT NULL,
  Middle_Name VARCHAR(50),
  Role ENUM('Heavy_Operator','Light_Driver','Admin','Mechanic',
            'Site_Manager','Accountant','Supervisor') NOT NULL,
  Department VARCHAR(50),
  Phone VARCHAR(20),
  Email VARCHAR(100),
  Hire_Date DATE,
  Daily_PerDiem_Rate DECIMAL(10,2) DEFAULT 0,
  Password_Hash VARCHAR(255) NOT NULL,
  Status ENUM('Active','Inactive','On_Leave','Terminated') DEFAULT 'Active',
  Profile_Photo_Path VARCHAR(255),
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_staff_role (Role),
  INDEX idx_staff_status (Status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 3: site
CREATE TABLE site (
  SiteID INT AUTO_INCREMENT PRIMARY KEY,
  Site_Code VARCHAR(20) UNIQUE NOT NULL,
  Site_Name VARCHAR(100) NOT NULL,
  Client_Name VARCHAR(100),
  Location VARCHAR(255),
  Site_Manager_StaffID INT,
  Contract_Value DECIMAL(15,2),
  Budget_Amount DECIMAL(15,2),
  Start_Date DATE,
  End_Date DATE,
  Site_Status ENUM('Planning','Active','On_Hold','Completed','Cancelled') DEFAULT 'Planning',
  Latitude DECIMAL(9,6),
  Longitude DECIMAL(9,6),
  Site_Radius_Meters INT DEFAULT 200,
  Description TEXT,
  Currency CHAR(3) DEFAULT 'ETB',
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_site_manager FOREIGN KEY (Site_Manager_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_site_manager (Site_Manager_StaffID),
  INDEX idx_site_status (Site_Status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 4: equipment
CREATE TABLE equipment (
  EquipmentID INT AUTO_INCREMENT PRIMARY KEY,
  Equipment_Code VARCHAR(30) UNIQUE NOT NULL,
  Category ENUM('Truck','Excavator','Loader','Bulldozer','Grader',
                'Backhoe','Crane','Forklift') NOT NULL,
  Make VARCHAR(50),
  Model VARCHAR(50),
  Model_Year INT,
  Serial_Number VARCHAR(50) UNIQUE,
  License_Plate VARCHAR(20),
  Engine_Model VARCHAR(50),
  Fuel_Type ENUM('Diesel','Petrol','Electric','Hybrid'),
  Ownership_Type ENUM('Owned','Leased','Rented') DEFAULT 'Owned',
  Current_SiteID INT,
  VendorID INT,
  Status ENUM('Available','In_Use','Under_Maintenance',
              'Rented_Out','Retired','Stored') DEFAULT 'Available',
  Engine_Hours DECIMAL(10,2) DEFAULT 0,
  Odometer_Reading DECIMAL(10,2) DEFAULT 0,
  Last_Maintenance_Date DATE,
  Next_Maintenance_Due_Date DATE,
  Purchase_Date DATE,
  Purchase_Price DECIMAL(12,2),
  Insurance_Expiry_Date DATE,
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_equipment_site FOREIGN KEY (Current_SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_equipment_vendor FOREIGN KEY (VendorID)
    REFERENCES vendor(VendorID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_equipment_site (Current_SiteID),
  INDEX idx_equipment_vendor (VendorID),
  INDEX idx_equipment_status (Status),
  INDEX idx_equipment_category (Category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 5: inventory
CREATE TABLE inventory (
  PartID INT AUTO_INCREMENT PRIMARY KEY,
  Part_Number VARCHAR(50) UNIQUE NOT NULL,
  Part_Name VARCHAR(100) NOT NULL,
  Category ENUM('Filters','Lubricants','Wear_Parts','Electrical',
                'Hydraulic','Engine','Transmission','Tires',
                'Undercarriage','Cooling_System','Brakes') NOT NULL,
  Sub_Category VARCHAR(50),
  Unit_of_Measure VARCHAR(20),
  Current_Stock DECIMAL(10,2) DEFAULT 0,
  Minimum_Level DECIMAL(10,2) DEFAULT 0,
  Reorder_Quantity DECIMAL(10,2),
  Unit_Cost DECIMAL(10,2),
  Supplier_VendorID INT,
  Storage_Location VARCHAR(100),
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inventory_vendor FOREIGN KEY (Supplier_VendorID)
    REFERENCES vendor(VendorID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_inventory_vendor (Supplier_VendorID),
  INDEX idx_inventory_category (Category),
  INDEX idx_inventory_stock (Current_Stock, Minimum_Level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 6: equipment_rate
CREATE TABLE equipment_rate (
  RateID INT AUTO_INCREMENT PRIMARY KEY,
  SiteID INT NOT NULL,
  Equipment_Category ENUM('Truck','Excavator','Loader','Bulldozer',
                          'Grader','Backhoe','Crane','Forklift') NOT NULL,
  Unit_of_Measure ENUM('Hour','Day','Week','Month','Trip','Ton','M3') NOT NULL,
  Revenue_Rate DECIMAL(10,2),
  Revenue_Currency CHAR(3) DEFAULT 'ETB',
  Pay_Out_Rate DECIMAL(10,2),
  Pay_Out_Currency CHAR(3) DEFAULT 'ETB',
  Effective_From DATE NOT NULL,
  Effective_To DATE,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rate_site FOREIGN KEY (SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  UNIQUE KEY uq_rate_site_cat_from (SiteID, Equipment_Category, Effective_From),
  INDEX idx_rate_site (SiteID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 7: operator_certification
CREATE TABLE operator_certification (
  CertificationID INT AUTO_INCREMENT PRIMARY KEY,
  StaffID INT NOT NULL,
  Certification_Type ENUM('Heavy_Equipment','Light_Vehicle','Crane',
                          'Forklift','Safety','First_Aid','Other') NOT NULL,
  Certification_Number VARCHAR(50),
  Issuing_Authority VARCHAR(100),
  Issue_Date DATE,
  Expiry_Date DATE,
  Status ENUM('Valid','Expired','Suspended','Pending') DEFAULT 'Valid',
  Document_Path VARCHAR(255),
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cert_staff FOREIGN KEY (StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_cert_staff (StaffID, Expiry_Date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 8: attachment
CREATE TABLE attachment (
  AttachmentID INT AUTO_INCREMENT PRIMARY KEY,
  Attachment_Code VARCHAR(30) UNIQUE NOT NULL,
  Attachment_Name VARCHAR(100) NOT NULL,
  Attachment_Type ENUM('Bucket','Blade','Hammer','Ripper','Auger',
                       'Grapple','Thumb','Other') NOT NULL,
  Make VARCHAR(50),
  Model VARCHAR(50),
  Serial_Number VARCHAR(50),
  Current_EquipmentID INT,
  Current_Location_SiteID INT,
  Status ENUM('Available','In_Use','Under_Maintenance','Retired') DEFAULT 'Available',
  Purchase_Date DATE,
  Purchase_Price DECIMAL(12,2),
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_attachment_equipment FOREIGN KEY (Current_EquipmentID)
    REFERENCES equipment(EquipmentID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_attachment_site FOREIGN KEY (Current_Location_SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_attachment_equipment (Current_EquipmentID),
  INDEX idx_attachment_site (Current_Location_SiteID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 9: equipment_insurance
CREATE TABLE equipment_insurance (
  InsuranceID INT AUTO_INCREMENT PRIMARY KEY,
  EquipmentID INT NOT NULL,
  Policy_Number VARCHAR(50) UNIQUE NOT NULL,
  Provider VARCHAR(100),
  Insurance_Type ENUM('Comprehensive','Third_Party','Fire_Theft','Other') NOT NULL,
  Coverage_Amount DECIMAL(12,2),
  Premium_Amount DECIMAL(10,2),
  Start_Date DATE,
  Expiry_Date DATE,
  Status ENUM('Active','Expired','Cancelled') DEFAULT 'Active',
  Document_Path VARCHAR(255),
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_insurance_equipment FOREIGN KEY (EquipmentID)
    REFERENCES equipment(EquipmentID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_insurance_equipment (EquipmentID),
  INDEX idx_insurance_expiry (Expiry_Date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 10: activity_log
CREATE TABLE activity_log (
  LogID INT AUTO_INCREMENT PRIMARY KEY,
  Transaction_Number VARCHAR(30) UNIQUE NOT NULL,
  EquipmentID INT NOT NULL,
  SiteID INT NOT NULL,
  Operator_StaffID INT NOT NULL,
  Assistant_StaffID INT,
  Activity_Date DATE NOT NULL,
  Usage_Amount DECIMAL(10,2),
  Unit_of_Measure ENUM('Hour','Day','Trip','Ton','M3','KM'),
  Start_Engine_Hours DECIMAL(10,2),
  End_Engine_Hours DECIMAL(10,2),
  Start_Odometer DECIMAL(10,2),
  End_Odometer DECIMAL(10,2),
  Fuel_Consumed DECIMAL(10,2),
  Material_Type VARCHAR(100),
  Load_Quantity DECIMAL(10,2),
  Is_Verified BOOLEAN DEFAULT FALSE,
  Verified_By_StaffID INT,
  Verified_At DATETIME,
  Clock_In_Time DATETIME,
  Clock_Out_Time DATETIME,
  Selfie_Path VARCHAR(255),
  Location_Valid BOOLEAN DEFAULT FALSE,
  Remarks TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_actlog_equipment FOREIGN KEY (EquipmentID)
    REFERENCES equipment(EquipmentID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_actlog_site FOREIGN KEY (SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_actlog_operator FOREIGN KEY (Operator_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_actlog_assistant FOREIGN KEY (Assistant_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_actlog_verifier FOREIGN KEY (Verified_By_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_actlog_equip_date (EquipmentID, Activity_Date),
  INDEX idx_attlog_clock (Operator_StaffID, Clock_In_Time),
  INDEX idx_actlog_site (SiteID),
  INDEX idx_actlog_date (Activity_Date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 11: equipment_expense
CREATE TABLE equipment_expense (
  ExpenseID INT AUTO_INCREMENT PRIMARY KEY,
  Expense_Number VARCHAR(30) UNIQUE NOT NULL,
  Expense_Date DATE NOT NULL,
  EquipmentID INT NOT NULL,
  SiteID INT,
  PartID INT,
  Assigned_To_StaffID INT,
  VendorID INT,
  Expense_Category ENUM('Repair','Part_Replacement','Service',
                        'Tire','Battery','Oil_Change','Other') NOT NULL,
  Quantity INT DEFAULT 1,
  Unit_Cost DECIMAL(10,2),
  Total_Cost DECIMAL(12,2),
  Description TEXT,
  Receipt_Path VARCHAR(255),
  Status ENUM('Pending','Approved','Paid','Cancelled') DEFAULT 'Pending',
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_expense_equipment FOREIGN KEY (EquipmentID)
    REFERENCES equipment(EquipmentID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_expense_site FOREIGN KEY (SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_expense_part FOREIGN KEY (PartID)
    REFERENCES inventory(PartID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_expense_staff FOREIGN KEY (Assigned_To_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_expense_vendor FOREIGN KEY (VendorID)
    REFERENCES vendor(VendorID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_expense_equip (EquipmentID, Expense_Date),
  INDEX idx_expense_site (SiteID),
  INDEX idx_expense_status (Status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 12: fuel_purchase
CREATE TABLE fuel_purchase (
  FuelPurchaseID INT AUTO_INCREMENT PRIMARY KEY,
  Fuel_Purchase_Number VARCHAR(30) UNIQUE NOT NULL,
  Purchase_Date DATE NOT NULL,
  EquipmentID INT NOT NULL,
  SiteID INT,
  VendorID INT,
  Fuel_Type ENUM('Diesel','Petrol','Lubricant','AdBlue') NOT NULL,
  Quantity_Litres DECIMAL(10,2),
  Price_Per_Litre DECIMAL(8,2),
  Total_Cost DECIMAL(12,2),
  Odometer_At_Fill DECIMAL(10,2),
  Engine_Hours_At_Fill DECIMAL(10,2),
  Receipt_Path VARCHAR(255),
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_fuel_equipment FOREIGN KEY (EquipmentID)
    REFERENCES equipment(EquipmentID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_fuel_site FOREIGN KEY (SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_fuel_vendor FOREIGN KEY (VendorID)
    REFERENCES vendor(VendorID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_fuel_equip (EquipmentID, Purchase_Date),
  INDEX idx_fuel_site (SiteID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 13: maintenance_schedule
CREATE TABLE maintenance_schedule (
  ScheduleID INT AUTO_INCREMENT PRIMARY KEY,
  Schedule_Number VARCHAR(30) UNIQUE NOT NULL,
  EquipmentID INT NOT NULL,
  Maintenance_Type ENUM('Preventive','Predictive','Corrective',
                        'Emergency','Inspection') NOT NULL,
  Service_Type VARCHAR(50),
  Priority ENUM('Low','Medium','High','Critical') DEFAULT 'Medium',
  Status ENUM('Scheduled','In_Progress','Completed',
              'Cancelled','Overdue') DEFAULT 'Scheduled',
  Scheduled_Date DATE NOT NULL,
  Actual_Date DATE,
  Assigned_To_StaffID INT,
  Scheduled_Engine_Hours DECIMAL(10,2),
  Actual_Engine_Hours DECIMAL(10,2),
  Scheduled_Odometer INT,
  Actual_Odometer INT,
  Estimated_Cost DECIMAL(12,2),
  Actual_Cost DECIMAL(12,2),
  Follow_Up_ScheduleID INT,
  Completion_Notes TEXT,
  Parts_Used TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_maint_equipment FOREIGN KEY (EquipmentID)
    REFERENCES equipment(EquipmentID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_maint_staff FOREIGN KEY (Assigned_To_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_maint_followup FOREIGN KEY (Follow_Up_ScheduleID)
    REFERENCES maintenance_schedule(ScheduleID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_maint_status (Status, Scheduled_Date),
  INDEX idx_maint_equipment (EquipmentID),
  INDEX idx_maint_staff (Assigned_To_StaffID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 14: client_payment
CREATE TABLE client_payment (
  PaymentID INT AUTO_INCREMENT PRIMARY KEY,
  Payment_Number VARCHAR(30) UNIQUE NOT NULL,
  SiteID INT NOT NULL,
  Received_By_StaffID INT,
  Payment_Date DATE NOT NULL,
  Amount DECIMAL(12,2) NOT NULL,
  Currency CHAR(3) DEFAULT 'ETB',
  Payment_Method ENUM('Bank_Transfer','Cash','Cheque','Mobile_Money') NOT NULL,
  Invoice_Number VARCHAR(50),
  Reference_Number VARCHAR(50),
  Status ENUM('Pending','Confirmed','Bounced','Refunded') DEFAULT 'Confirmed',
  Receipt_Path VARCHAR(255),
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_clientpay_site FOREIGN KEY (SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_clientpay_staff FOREIGN KEY (Received_By_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_clientpay_site (SiteID),
  INDEX idx_clientpay_date (Payment_Date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 15: vendor_payment
CREATE TABLE vendor_payment (
  PaymentID INT AUTO_INCREMENT PRIMARY KEY,
  Payment_Number VARCHAR(30) UNIQUE NOT NULL,
  VendorID INT NOT NULL,
  Processed_By_StaffID INT,
  Payment_Date DATE NOT NULL,
  Amount DECIMAL(12,2) NOT NULL,
  Currency CHAR(3) DEFAULT 'ETB',
  Payment_Method ENUM('Bank_Transfer','Cash','Cheque','Mobile_Money') NOT NULL,
  Invoice_Number VARCHAR(50),
  Reference_Number VARCHAR(50),
  Status ENUM('Pending','Processed','Failed','Cancelled') DEFAULT 'Processed',
  Receipt_Path VARCHAR(255),
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_vendorpay_vendor FOREIGN KEY (VendorID)
    REFERENCES vendor(VendorID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_vendorpay_staff FOREIGN KEY (Processed_By_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_vendorpay_vendor (VendorID),
  INDEX idx_vendorpay_date (Payment_Date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 16: operational_fund
CREATE TABLE operational_fund (
  RequestID INT AUTO_INCREMENT PRIMARY KEY,
  Request_Number VARCHAR(30) UNIQUE NOT NULL,
  Requested_By_StaffID INT NOT NULL,
  Approved_By_StaffID INT,
  SiteID INT,
  Request_Date DATE NOT NULL,
  Purpose TEXT NOT NULL,
  Requested_Amount DECIMAL(12,2) NOT NULL,
  Approved_Amount DECIMAL(12,2),
  Currency CHAR(3) DEFAULT 'ETB',
  Status ENUM('Draft','Pending_Approval','Approved',
              'Rejected','Disbursed','Closed') DEFAULT 'Draft',
  Rejection_Reason TEXT,
  Receipt_Path VARCHAR(255),
  Disbursed_At DATETIME,
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_opfund_requester FOREIGN KEY (Requested_By_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_opfund_approver FOREIGN KEY (Approved_By_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_opfund_site FOREIGN KEY (SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_opfund_site (SiteID),
  INDEX idx_opfund_status (Status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TABLE 17: site_budget
CREATE TABLE site_budget (
  BudgetID INT AUTO_INCREMENT PRIMARY KEY,
  Budget_Number VARCHAR(30) UNIQUE NOT NULL,
  SiteID INT NOT NULL,
  Approved_By_StaffID INT,
  Budget_Category ENUM('Equipment_Rental','Fuel','Maintenance','Labor',
                       'Transport','Materials','Administrative',
                       'Contingency','Other') NOT NULL,
  Fiscal_Year INT NOT NULL,
  Allocated_Amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  Spent_To_Date DECIMAL(12,2) NOT NULL DEFAULT 0,
  Committed_Amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  Remaining_Balance DECIMAL(12,2) GENERATED ALWAYS AS
    (Allocated_Amount - Spent_To_Date - Committed_Amount) STORED,
  Variance_Threshold_Pct DECIMAL(5,2) DEFAULT 10.00,
  Currency CHAR(3) DEFAULT 'ETB',
  Notes TEXT,
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_budget_site FOREIGN KEY (SiteID)
    REFERENCES site(SiteID) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_budget_approver FOREIGN KEY (Approved_By_StaffID)
    REFERENCES staff(StaffID) ON UPDATE CASCADE ON DELETE RESTRICT,
  UNIQUE KEY uq_budget_site_cat_year (SiteID, Budget_Category, Fiscal_Year),
  INDEX idx_budget_site_cat (SiteID, Budget_Category, Fiscal_Year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SEED DATA
-- Password for all staff: cfms2026 (bcrypt cost=12)
-- ============================================================

INSERT INTO vendor (Vendor_Name, Contact_Person, Contact_Phone, Contact_Email, Address, Tax_ID, Payment_Terms, Outstanding_Balance, Status) VALUES
('Ethio Fuel Supply Co.', 'Tadesse Bekele', '+251911234567', 'tadesse@ethiofuel.et', 'Bole Road, Addis Ababa', 'TIN-001234', 'Net 30', 45000.00, 'Active'),
('Addis Parts & Lubricants', 'Hanna Girma', '+251922345678', 'hanna@addisparts.et', 'Kazanchis, Addis Ababa', 'TIN-002345', 'Net 15', 12500.00, 'Active'),
('Horizon Equipment Rental', 'Samuel Tesfaye', '+251933456789', 'samuel@horizonrent.et', 'Megenagna, Addis Ababa', 'TIN-003456', 'Net 45', 78000.00, 'Active');

INSERT INTO staff (Employee_Number, First_Name, Last_Name, Middle_Name, Role, Department, Phone, Email, Hire_Date, Daily_PerDiem_Rate, Password_Hash, Status) VALUES
('EMP-001', 'Abebe', 'Kebede', 'Tesfaye', 'Admin', 'Administration', '+251911000001', 'abebe@cfms.et', '2020-01-15', 500.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active'),
('EMP-002', 'Dawit', 'Mekonnen', NULL, 'Heavy_Operator', 'Operations', '+251911000002', 'dawit@cfms.et', '2021-03-10', 350.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active'),
('EMP-003', 'Sara', 'Hailu', 'Worku', 'Light_Driver', 'Operations', '+251911000003', 'sara@cfms.et', '2021-06-20', 300.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active'),
('EMP-004', 'Yonas', 'Tadesse', NULL, 'Mechanic', 'Maintenance', '+251911000004', 'yonas@cfms.et', '2019-08-05', 400.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active'),
('EMP-005', 'Meron', 'Assefa', 'Lemma', 'Site_Manager', 'Projects', '+251911000005', 'meron@cfms.et', '2018-11-12', 600.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active'),
('EMP-006', 'Helen', 'Desta', NULL, 'Accountant', 'Finance', '+251911000006', 'helen@cfms.et', '2020-04-01', 450.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active'),
('EMP-007', 'Biniam', 'Girma', 'Haile', 'Supervisor', 'Operations', '+251911000007', 'biniam@cfms.et', '2019-02-28', 400.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active'),
('EMP-008', 'Tigist', 'Wolde', NULL, 'Heavy_Operator', 'Operations', '+251911000008', 'tigist@cfms.et', '2022-01-10', 350.00, '$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES', 'Active');

INSERT INTO site (Site_Code, Site_Name, Client_Name, Location, Site_Manager_StaffID, Contract_Value, Budget_Amount, Start_Date, End_Date, Site_Status, Latitude, Longitude, Site_Radius_Meters, Description) VALUES
('SITE-001', 'Bole Road Expansion', 'Ethiopian Roads Authority', 'Bole, Addis Ababa', 5, 15000000.00, 12000000.00, '2025-01-01', '2026-12-31', 'Active', 9.032000, 38.746900, 200, 'Major road expansion project in Bole district'),
('SITE-002', 'Kazanchis Tower Foundation', 'ABC Construction PLC', 'Kazanchis, Addis Ababa', 5, 8500000.00, 7000000.00, '2026-03-01', '2027-06-30', 'Planning', 9.005400, 38.763600, 250, 'High-rise building foundation works'),
('SITE-003', 'Megenagna Bridge Repair', 'City Administration', 'Megenagna, Addis Ababa', 5, 3200000.00, 2800000.00, '2024-06-01', '2025-05-31', 'Completed', 8.980600, 38.757800, 150, 'Bridge structural repair - completed project');

INSERT INTO equipment (Equipment_Code, Category, Make, Model, Model_Year, Serial_Number, License_Plate, Engine_Model, Fuel_Type, Ownership_Type, Current_SiteID, VendorID, Status, Engine_Hours, Odometer_Reading, Last_Maintenance_Date, Next_Maintenance_Due_Date, Purchase_Date, Purchase_Price, Insurance_Expiry_Date) VALUES
('EQ-EXC-001', 'Excavator', 'Caterpillar', '320D', 2019, 'CAT320D-2019-001', NULL, 'C4.4', 'Diesel', 'Owned', 1, NULL, 'In_Use', 4520.50, 0, '2026-04-01', '2026-07-01', '2019-05-15', 2500000.00, '2026-12-31'),
('EQ-TRK-001', 'Truck', 'Isuzu', 'FVZ', 2020, 'ISZ-FVZ-2020-001', 'AA-3-12345', '6HK1', 'Diesel', 'Owned', 1, NULL, 'In_Use', 0, 85420.00, '2026-03-15', '2026-06-15', '2020-02-10', 1800000.00, '2026-11-30'),
('EQ-LDR-001', 'Loader', 'Komatsu', 'WA380', 2018, 'KMT-WA380-2018-001', NULL, 'SAA6D107', 'Diesel', 'Owned', 1, NULL, 'Available', 6230.00, 0, '2026-02-20', '2026-05-20', '2018-08-22', 3200000.00, '2026-10-15'),
('EQ-BLZ-001', 'Bulldozer', 'Caterpillar', 'D6T', 2017, 'CAT-D6T-2017-001', NULL, 'C9.3', 'Diesel', 'Owned', 1, NULL, 'Under_Maintenance', 8900.00, 0, '2026-01-10', '2026-04-10', '2017-03-05', 4500000.00, '2026-09-30'),
('EQ-GRD-001', 'Grader', 'Volvo', 'G940', 2021, 'VOL-G940-2021-001', NULL, 'D8', 'Diesel', 'Leased', 1, 3, 'In_Use', 2100.00, 0, '2026-05-01', '2026-08-01', NULL, NULL, '2026-12-31'),
('EQ-BHO-001', 'Backhoe', 'JCB', '3CX', 2022, 'JCB-3CX-2022-001', NULL, 'EcoMAX', 'Diesel', 'Owned', 2, NULL, 'Available', 980.00, 0, '2026-04-20', '2026-07-20', '2022-06-15', 950000.00, '2027-01-31'),
('EQ-CRN-001', 'Crane', 'Liebherr', 'LTM 1050', 2016, 'LBH-LTM1050-2016-001', NULL, 'D946', 'Diesel', 'Rented', 2, 3, 'Available', 5600.00, 0, '2026-03-01', '2026-06-01', NULL, NULL, '2026-08-31'),
('EQ-FLK-001', 'Forklift', 'Toyota', '8FG25', 2023, 'TOY-8FG25-2023-001', NULL, '4Y', 'Diesel', 'Owned', 1, NULL, 'Available', 450.00, 0, '2026-05-10', '2026-08-10', '2023-01-20', 420000.00, '2027-03-31'),
('EQ-TRK-002', 'Truck', 'Mercedes-Benz', 'Actros', 2019, 'MB-ACTROS-2019-001', 'AA-3-67890', 'OM471', 'Diesel', 'Owned', 3, NULL, 'Stored', 0, 120500.00, '2025-08-01', '2025-11-01', '2019-09-10', 2200000.00, '2025-12-31'),
('EQ-EXC-002', 'Excavator', 'Hitachi', 'ZX200', 2020, 'HIT-ZX200-2020-001', NULL, 'Isuzu 4HK1', 'Diesel', 'Owned', 1, NULL, 'In_Use', 3100.00, 0, '2026-04-15', '2026-07-15', '2020-11-05', 2100000.00, '2026-11-15');

INSERT INTO inventory (Part_Number, Part_Name, Category, Sub_Category, Unit_of_Measure, Current_Stock, Minimum_Level, Reorder_Quantity, Unit_Cost, Supplier_VendorID, Storage_Location) VALUES
('FLT-001', 'Engine Oil Filter CAT', 'Filters', 'Engine', 'Each', 25.00, 10.00, 20.00, 850.00, 2, 'Warehouse A-1'),
('FLT-002', 'Hydraulic Filter Komatsu', 'Filters', 'Hydraulic', 'Each', 8.00, 15.00, 25.00, 1200.00, 2, 'Warehouse A-2'),
('LUB-001', '15W-40 Engine Oil 20L', 'Lubricants', 'Engine Oil', 'Drum', 12.00, 5.00, 10.00, 4500.00, 2, 'Warehouse B-1'),
('LUB-002', 'Hydraulic Fluid AW46', 'Lubricants', 'Hydraulic', 'Drum', 3.00, 8.00, 15.00, 5200.00, 2, 'Warehouse B-2'),
('WRP-001', 'Track Shoe Bolt Set', 'Wear_Parts', 'Undercarriage', 'Set', 45.00, 20.00, 30.00, 350.00, 2, 'Warehouse C-1'),
('WRP-002', 'Bucket Teeth Set', 'Wear_Parts', 'Excavator', 'Set', 6.00, 10.00, 15.00, 2800.00, 2, 'Warehouse C-2'),
('ELC-001', 'Alternator 24V', 'Electrical', 'Charging', 'Each', 4.00, 3.00, 5.00, 15000.00, 2, 'Warehouse D-1'),
('HYD-001', 'Hydraulic Pump Seal Kit', 'Hydraulic', 'Seals', 'Kit', 2.00, 5.00, 10.00, 8500.00, 2, 'Warehouse D-2'),
('ENG-001', 'Fuel Injector Set', 'Engine', 'Fuel System', 'Set', 3.00, 2.00, 4.00, 22000.00, 2, 'Warehouse E-1'),
('TRN-001', 'Transmission Filter', 'Transmission', 'Filter', 'Each', 18.00, 8.00, 15.00, 950.00, 2, 'Warehouse E-2'),
('TIR-001', 'OTR Tire 23.5R25', 'Tires', 'Loader', 'Each', 2.00, 4.00, 6.00, 85000.00, 2, 'Yard-1'),
('UND-001', 'Track Roller Assembly', 'Undercarriage', 'Roller', 'Each', 1.00, 3.00, 5.00, 35000.00, 2, 'Yard-2'),
('CLG-001', 'Radiator Coolant 5L', 'Cooling_System', 'Coolant', 'Bottle', 30.00, 15.00, 25.00, 450.00, 2, 'Warehouse F-1'),
('BRK-001', 'Brake Pad Set Heavy Duty', 'Brakes', 'Pads', 'Set', 10.00, 8.00, 12.00, 3200.00, 2, 'Warehouse F-2'),
('FLT-003', 'Air Filter Primary', 'Filters', 'Air', 'Each', 5.00, 12.00, 20.00, 680.00, 2, 'Warehouse A-3');

INSERT INTO equipment_rate (SiteID, Equipment_Category, Unit_of_Measure, Revenue_Rate, Pay_Out_Rate, Effective_From, Effective_To) VALUES
(1, 'Excavator', 'Hour', 2500.00, 800.00, '2025-01-01', NULL),
(1, 'Truck', 'Trip', 3500.00, 600.00, '2025-01-01', NULL),
(1, 'Loader', 'Hour', 2000.00, 700.00, '2025-01-01', NULL),
(1, 'Bulldozer', 'Hour', 2800.00, 850.00, '2025-01-01', NULL),
(2, 'Crane', 'Day', 45000.00, 12000.00, '2026-03-01', NULL);

INSERT INTO operator_certification (StaffID, Certification_Type, Certification_Number, Issuing_Authority, Issue_Date, Expiry_Date, Status) VALUES
(2, 'Heavy_Equipment', 'HEC-2024-001', 'Ministry of Transport', '2024-01-15', '2027-01-15', 'Valid'),
(2, 'Safety', 'SAF-2025-001', 'OSHA Ethiopia', '2025-03-01', '2026-06-15', 'Valid'),
(3, 'Light_Vehicle', 'LVC-2023-002', 'Ministry of Transport', '2023-06-10', '2026-06-10', 'Valid'),
(8, 'Heavy_Equipment', 'HEC-2024-008', 'Ministry of Transport', '2024-05-20', '2026-05-20', 'Valid'),
(8, 'Crane', 'CRC-2023-003', 'Crane Operators Board', '2023-08-01', '2026-07-01', 'Valid'),
(4, 'Safety', 'SAF-2024-004', 'OSHA Ethiopia', '2024-02-15', '2027-02-15', 'Valid');

INSERT INTO attachment (Attachment_Code, Attachment_Name, Attachment_Type, Make, Model, Current_EquipmentID, Current_Location_SiteID, Status, Purchase_Date, Purchase_Price) VALUES
('ATT-BKT-001', 'Standard Digging Bucket 1.2m³', 'Bucket', 'Caterpillar', '320D-BKT', 1, 1, 'In_Use', '2019-05-15', 180000.00),
('ATT-BLD-001', 'Straight Blade 3.5m', 'Blade', 'Caterpillar', 'D6T-BLD', 4, 1, 'In_Use', '2017-03-05', 250000.00),
('ATT-HMR-001', 'Hydraulic Breaker', 'Hammer', 'Atlas Copco', 'HB2000', NULL, 1, 'Available', '2020-08-10', 320000.00);

INSERT INTO equipment_insurance (EquipmentID, Policy_Number, Provider, Insurance_Type, Coverage_Amount, Premium_Amount, Start_Date, Expiry_Date, Status) VALUES
(1, 'POL-EXC-001-2026', 'Nyala Insurance', 'Comprehensive', 3000000.00, 45000.00, '2026-01-01', '2026-12-31', 'Active'),
(2, 'POL-TRK-001-2026', 'Nyala Insurance', 'Comprehensive', 2500000.00, 38000.00, '2026-01-01', '2026-11-30', 'Active'),
(4, 'POL-BLZ-001-2026', 'United Insurance', 'Comprehensive', 5000000.00, 72000.00, '2026-01-01', '2026-09-30', 'Active'),
(5, 'POL-GRD-001-2026', 'Awash Insurance', 'Third_Party', 1500000.00, 22000.00, '2026-01-01', '2026-12-31', 'Active');

INSERT INTO activity_log (Transaction_Number, EquipmentID, SiteID, Operator_StaffID, Assistant_StaffID, Activity_Date, Usage_Amount, Unit_of_Measure, Start_Engine_Hours, End_Engine_Hours, Start_Odometer, End_Odometer, Fuel_Consumed, Material_Type, Load_Quantity, Is_Verified, Verified_By_StaffID, Verified_At, Clock_In_Time, Clock_Out_Time, Location_Valid, Remarks) VALUES
('AL-2026-0001', 1, 1, 2, 8, '2026-05-01', 8.00, 'Hour', 4480.00, 4488.00, NULL, NULL, 45.00, 'Gravel', 120.00, TRUE, 7, '2026-05-01 18:00:00', '2026-05-01 06:30:00', '2026-05-01 17:45:00', TRUE, 'Foundation excavation'),
('AL-2026-0002', 2, 1, 3, NULL, '2026-05-02', 6.00, 'Trip', NULL, NULL, 84800.00, 84980.00, 120.00, 'Gravel', 180.00, TRUE, 7, '2026-05-02 17:00:00', '2026-05-02 07:00:00', '2026-05-02 16:30:00', TRUE, 'Material hauling'),
('AL-2026-0003', 1, 1, 2, NULL, '2026-05-03', 7.50, 'Hour', 4488.00, 4495.50, NULL, NULL, 42.00, 'Soil', NULL, FALSE, NULL, NULL, '2026-05-03 06:45:00', '2026-05-03 17:00:00', TRUE, 'Trench digging'),
('AL-2026-0004', 10, 1, 8, NULL, '2026-05-04', 6.00, 'Hour', 3060.00, 3066.00, NULL, NULL, 38.00, 'Rock', 80.00, TRUE, 7, '2026-05-04 18:30:00', '2026-05-04 07:15:00', '2026-05-04 17:30:00', TRUE, 'Rock breaking'),
('AL-2026-0005', 2, 1, 3, NULL, '2026-05-05', 5.00, 'Trip', 84980.00, 85120.00, NULL, NULL, 95.00, 'Sand', 150.00, TRUE, 7, '2026-05-05 16:00:00', '2026-05-05 06:30:00', '2026-05-05 16:00:00', TRUE, 'Sand delivery'),
('AL-2026-0006', 5, 1, 2, NULL, '2026-05-06', 8.00, 'Hour', 2050.00, 2058.00, NULL, NULL, 55.00, NULL, NULL, FALSE, NULL, NULL, '2026-05-06 07:00:00', '2026-05-06 17:45:00', TRUE, 'Road grading'),
('AL-2026-0007', 1, 1, 2, 8, '2026-05-07', 9.00, 'Hour', 4495.50, 4504.50, NULL, NULL, 50.00, 'Gravel', 200.00, TRUE, 7, '2026-05-07 19:00:00', '2026-05-07 06:00:00', '2026-05-07 18:30:00', TRUE, 'Bulk excavation'),
('AL-2026-0008', 2, 1, 3, NULL, '2026-05-08', 4.00, 'Trip', 85120.00, 85250.00, NULL, NULL, 80.00, 'Cement', 100.00, FALSE, NULL, NULL, '2026-05-08 07:30:00', '2026-05-08 15:30:00', TRUE, 'Cement transport'),
('AL-2026-0009', 10, 1, 8, NULL, '2026-05-09', 7.00, 'Hour', 3066.00, 3073.00, NULL, NULL, 40.00, 'Soil', 90.00, TRUE, 7, '2026-05-09 17:00:00', '2026-05-09 06:45:00', '2026-05-09 17:00:00', TRUE, 'Site clearing'),
('AL-2026-0010', 3, 1, 2, NULL, '2026-05-10', 5.00, 'Hour', 6200.00, 6205.00, NULL, NULL, 30.00, 'Gravel', 60.00, TRUE, 7, '2026-05-10 16:30:00', '2026-05-10 08:00:00', '2026-05-10 16:00:00', TRUE, 'Loading trucks'),
('AL-2026-0011', 2, 1, 3, NULL, '2026-05-12', 7.00, 'Trip', 85250.00, 85420.00, NULL, NULL, 110.00, 'Aggregate', 210.00, TRUE, 7, '2026-05-12 18:00:00', '2026-05-12 06:00:00', '2026-05-12 17:30:00', TRUE, 'Aggregate hauling'),
('AL-2026-0012', 1, 1, 2, NULL, '2026-05-15', 8.50, 'Hour', 4504.50, 4513.00, NULL, NULL, 48.00, 'Rock', 100.00, FALSE, NULL, NULL, '2026-05-15 06:30:00', '2026-05-15 18:00:00', TRUE, 'Rock excavation'),
('AL-2026-0013', 5, 1, 2, NULL, '2026-05-18', 6.50, 'Hour', 2058.00, 2064.50, NULL, NULL, 42.00, NULL, NULL, TRUE, 7, '2026-05-18 17:00:00', '2026-05-18 07:00:00', '2026-05-18 16:30:00', TRUE, 'Surface leveling'),
('AL-2026-0014', 10, 1, 8, NULL, '2026-05-20', 8.00, 'Hour', 3073.00, 3081.00, NULL, NULL, 44.00, 'Gravel', 110.00, TRUE, 7, '2026-05-20 18:30:00', '2026-05-20 06:15:00', '2026-05-20 18:00:00', TRUE, 'Trench backfill'),
('AL-2026-0015', 2, 1, 3, NULL, '2026-05-22', 5.00, 'Trip', 85420.00, 85550.00, NULL, NULL, 85.00, 'Sand', 130.00, FALSE, NULL, NULL, '2026-05-22 07:00:00', '2026-05-22 15:00:00', TRUE, 'Sand hauling'),
('AL-2026-0016', 1, 1, 2, 8, '2026-05-25', 9.00, 'Hour', 4513.00, 4522.00, NULL, NULL, 52.00, 'Gravel', 180.00, TRUE, 7, '2026-05-25 19:00:00', '2026-05-25 06:00:00', '2026-05-25 18:30:00', TRUE, 'Final grading prep'),
('AL-2026-0017', 3, 1, 2, NULL, '2026-05-28', 4.00, 'Hour', 6205.00, 6209.00, NULL, NULL, 25.00, 'Gravel', 50.00, TRUE, 7, '2026-05-28 15:00:00', '2026-05-28 08:30:00', '2026-05-28 14:30:00', TRUE, 'Stockpile loading'),
('AL-2026-0018', 2, 1, 3, NULL, '2026-05-30', 6.00, 'Trip', 85550.00, 85680.00, NULL, NULL, 100.00, 'Aggregate', 190.00, TRUE, 7, '2026-05-30 17:30:00', '2026-05-30 06:30:00', '2026-05-30 17:00:00', TRUE, 'End of month hauling'),
('AL-2026-0019', 10, 1, 8, NULL, '2026-06-01', 7.50, 'Hour', 3081.00, 3088.50, NULL, NULL, 41.00, 'Soil', 85.00, FALSE, NULL, NULL, '2026-06-01 07:00:00', '2026-06-01 17:30:00', TRUE, 'Site preparation'),
('AL-2026-0020', 1, 1, 2, NULL, '2026-06-03', 8.00, 'Hour', 4513.00, 4521.00, NULL, NULL, 46.00, 'Gravel', 150.00, TRUE, 7, '2026-06-03 18:00:00', '2026-06-03 06:30:00', '2026-06-03 17:45:00', TRUE, 'Ongoing excavation work');

INSERT INTO equipment_expense (Expense_Number, Expense_Date, EquipmentID, SiteID, PartID, Assigned_To_StaffID, VendorID, Expense_Category, Quantity, Unit_Cost, Total_Cost, Description, Status) VALUES
('EXP-2026-0001', '2026-04-10', 4, 1, 8, 4, 2, 'Part_Replacement', 1, 8500.00, 8500.00, 'Hydraulic pump seal replacement', 'Approved'),
('EXP-2026-0002', '2026-04-15', 2, 1, 11, 4, 2, 'Tire', 2, 85000.00, 170000.00, 'Front tire replacement', 'Paid'),
('EXP-2026-0003', '2026-05-01', 1, 1, 1, 4, 2, 'Oil_Change', 2, 850.00, 1700.00, 'Scheduled oil change', 'Paid'),
('EXP-2026-0004', '2026-05-10', 10, 1, 6, 4, 2, 'Part_Replacement', 1, 2800.00, 2800.00, 'Bucket teeth replacement', 'Approved'),
('EXP-2026-0005', '2026-05-20', 5, 1, NULL, 4, 1, 'Service', 1, 15000.00, 15000.00, 'Grader blade sharpening service', 'Pending');

INSERT INTO fuel_purchase (Fuel_Purchase_Number, Purchase_Date, EquipmentID, SiteID, VendorID, Fuel_Type, Quantity_Litres, Price_Per_Litre, Total_Cost, Odometer_At_Fill, Engine_Hours_At_Fill) VALUES
('FUEL-2026-0001', '2026-05-01', 1, 1, 1, 'Diesel', 200.00, 85.50, 17100.00, NULL, 4480.00),
('FUEL-2026-0002', '2026-05-05', 2, 1, 1, 'Diesel', 350.00, 85.50, 29925.00, 84980.00, NULL),
('FUEL-2026-0003', '2026-05-10', 10, 1, 1, 'Diesel', 180.00, 85.50, 15390.00, NULL, 3060.00),
('FUEL-2026-0004', '2026-05-15', 5, 1, 1, 'Diesel', 250.00, 85.50, 21375.00, NULL, 2058.00),
('FUEL-2026-0005', '2026-05-20', 3, 1, 1, 'Diesel', 150.00, 85.50, 12825.00, NULL, 6205.00);

INSERT INTO maintenance_schedule (Schedule_Number, EquipmentID, Maintenance_Type, Service_Type, Priority, Status, Scheduled_Date, Assigned_To_StaffID, Scheduled_Engine_Hours, Estimated_Cost) VALUES
('MNT-2026-0001', 4, 'Corrective', 'Hydraulic System Repair', 'Critical', 'In_Progress', '2026-05-28', 4, 8900.00, 85000.00),
('MNT-2026-0002', 1, 'Preventive', '500-Hour Service', 'Medium', 'Scheduled', '2026-06-15', 4, 4500.00, 25000.00),
('MNT-2026-0003', 2, 'Preventive', 'Oil Change & Inspection', 'Low', 'Scheduled', '2026-06-10', 4, NULL, 8000.00),
('MNT-2026-0004', 3, 'Preventive', 'Filter Replacement', 'Medium', 'Scheduled', '2026-06-20', 4, 6250.00, 12000.00),
('MNT-2026-0005', 10, 'Inspection', 'Annual Safety Inspection', 'High', 'Scheduled', '2026-06-08', 4, 3100.00, 5000.00),
('MNT-2026-0006', 5, 'Preventive', 'Blade Adjustment', 'Low', 'Completed', '2026-05-01', 4, 2000.00, 3500.00),
('MNT-2026-0007', 8, 'Preventive', 'Forklift Annual Service', 'Medium', 'Scheduled', '2026-06-25', 4, 500.00, 6000.00),
('MNT-2026-0008', 4, 'Emergency', 'Track Tension Repair', 'Critical', 'Overdue', '2026-04-20', 4, 8800.00, 45000.00),
('MNT-2026-0009', 9, 'Preventive', 'Brake System Check', 'High', 'Overdue', '2026-04-30', 4, NULL, 15000.00),
('MNT-2026-0010', 7, 'Inspection', 'Crane Load Test', 'High', 'Scheduled', '2026-06-12', 4, 5600.00, 20000.00);

INSERT INTO client_payment (Payment_Number, SiteID, Received_By_StaffID, Payment_Date, Amount, Payment_Method, Invoice_Number, Status) VALUES
('CPAY-2026-0001', 1, 6, '2026-05-01', 2500000.00, 'Bank_Transfer', 'INV-ERA-2026-001', 'Confirmed'),
('CPAY-2026-0002', 1, 6, '2026-05-15', 1800000.00, 'Bank_Transfer', 'INV-ERA-2026-002', 'Confirmed'),
('CPAY-2026-0003', 1, 6, '2026-04-01', 2000000.00, 'Bank_Transfer', 'INV-ERA-2026-003', 'Confirmed'),
('CPAY-2026-0004', 3, 6, '2025-03-15', 800000.00, 'Cheque', 'INV-CA-2025-001', 'Confirmed'),
('CPAY-2026-0005', 3, 6, '2025-05-01', 1200000.00, 'Bank_Transfer', 'INV-CA-2025-002', 'Confirmed');

INSERT INTO vendor_payment (Payment_Number, VendorID, Processed_By_StaffID, Payment_Date, Amount, Payment_Method, Invoice_Number, Status) VALUES
('VPAY-2026-0001', 1, 6, '2026-05-05', 96615.00, 'Bank_Transfer', 'EFS-INV-2026-042', 'Processed'),
('VPAY-2026-0002', 2, 6, '2026-05-10', 45000.00, 'Bank_Transfer', 'APL-INV-2026-018', 'Processed'),
('VPAY-2026-0003', 3, 6, '2026-05-20', 120000.00, 'Bank_Transfer', 'HER-INV-2026-007', 'Processed');

INSERT INTO operational_fund (Request_Number, Requested_By_StaffID, Approved_By_StaffID, SiteID, Request_Date, Purpose, Requested_Amount, Approved_Amount, Status) VALUES
('OFUND-2026-0001', 5, NULL, 1, '2026-05-25', 'Emergency site supplies and safety equipment', 50000.00, NULL, 'Pending_Approval'),
('OFUND-2026-0002', 5, 6, 1, '2026-05-10', 'Weekly operational petty cash for site office', 25000.00, 25000.00, 'Approved');

INSERT INTO site_budget (Budget_Number, SiteID, Approved_By_StaffID, Budget_Category, Fiscal_Year, Allocated_Amount, Spent_To_Date, Committed_Amount) VALUES
('BUD-2026-001', 1, 6, 'Fuel', 2026, 1500000.00, 96615.00, 50000.00),
('BUD-2026-002', 1, 6, 'Maintenance', 2026, 800000.00, 203000.00, 85000.00),
('BUD-2026-003', 1, 6, 'Labor', 2026, 2000000.00, 450000.00, 100000.00);
