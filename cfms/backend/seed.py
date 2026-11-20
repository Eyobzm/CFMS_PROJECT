"""Seed database when empty (SQLite dev mode or fresh MySQL install)."""
from datetime import date
from decimal import Decimal

from sqlalchemy import func, select

from database import AsyncSessionLocal
from models import (
    ActivityLog,
    FuelPurchase,
    Inventory,
    MaintenanceSchedule,
    OperationalFund,
    OperatorCertification,
    Site,
    SiteBudget,
    Staff,
    Vendor,
)

PWD_HASH = "$2b$12$8AV8Kee8WCquzOzZf5hTzu7WuacE0zKsJjcg0SitUUzOwW0pyjQES"


async def seed_if_empty() -> bool:
    async with AsyncSessionLocal() as db:
        count = (await db.execute(select(func.count(Staff.StaffID)))).scalar() or 0
        if count > 0:
            return False

        vendors = [
            Vendor(Vendor_Name="Ethio Fuel Supply Co.", Contact_Person="Tadesse Bekele", Status="Active"),
            Vendor(Vendor_Name="Addis Parts & Lubricants", Contact_Person="Hanna Girma", Status="Active"),
            Vendor(Vendor_Name="Horizon Equipment Rental", Contact_Person="Samuel Tesfaye", Status="Active"),
        ]
        db.add_all(vendors)
        await db.flush()

        staff = [
            Staff(Employee_Number="EMP-001", First_Name="Abebe", Last_Name="Kebede", Middle_Name="Tesfaye",
                  Role="Admin", Department="Administration", Password_Hash=PWD_HASH, Status="Active"),
            Staff(Employee_Number="EMP-002", First_Name="Dawit", Last_Name="Mekonnen", Role="Heavy_Operator",
                  Department="Operations", Password_Hash=PWD_HASH, Status="Active"),
            Staff(Employee_Number="EMP-003", First_Name="Sara", Last_Name="Hailu", Role="Light_Driver",
                  Department="Operations", Password_Hash=PWD_HASH, Status="Active"),
            Staff(Employee_Number="EMP-004", First_Name="Yonas", Last_Name="Tadesse", Role="Mechanic",
                  Department="Maintenance", Password_Hash=PWD_HASH, Status="Active"),
            Staff(Employee_Number="EMP-005", First_Name="Meron", Last_Name="Assefa", Role="Site_Manager",
                  Department="Projects", Password_Hash=PWD_HASH, Status="Active"),
            Staff(Employee_Number="EMP-006", First_Name="Helen", Last_Name="Desta", Role="Accountant",
                  Department="Finance", Password_Hash=PWD_HASH, Status="Active"),
            Staff(Employee_Number="EMP-007", First_Name="Biniam", Last_Name="Girma", Role="Supervisor",
                  Department="Operations", Password_Hash=PWD_HASH, Status="Active"),
            Staff(Employee_Number="EMP-008", First_Name="Tigist", Last_Name="Wolde", Role="Heavy_Operator",
                  Department="Operations", Password_Hash=PWD_HASH, Status="Active"),
        ]
        db.add_all(staff)
        await db.flush()

        from models import Equipment

        sites = [
            Site(Site_Code="SITE-001", Site_Name="Bole Road Expansion", Client_Name="Ethiopian Roads Authority",
                 Location="Bole, Addis Ababa", Site_Manager_StaffID=5, Site_Status="Active",
                 Latitude=Decimal("9.032000"), Longitude=Decimal("38.746900"), Site_Radius_Meters=200),
            Site(Site_Code="SITE-002", Site_Name="Kazanchis Tower Foundation", Site_Status="Planning",
                 Latitude=Decimal("9.005400"), Longitude=Decimal("38.763600"), Site_Radius_Meters=250),
            Site(Site_Code="SITE-003", Site_Name="Megenagna Bridge Repair", Site_Status="Completed",
                 Latitude=Decimal("8.980600"), Longitude=Decimal("38.757800"), Site_Radius_Meters=150),
        ]
        db.add_all(sites)
        await db.flush()

        equipment = [
            Equipment(Equipment_Code="EQ-EXC-001", Category="Excavator", Make="Caterpillar", Model="320D",
                      Status="In_Use", Current_SiteID=1, Engine_Hours=Decimal("4520.50")),
            Equipment(Equipment_Code="EQ-TRK-001", Category="Truck", Make="Isuzu", Model="FVZ",
                      Status="In_Use", Current_SiteID=1, Odometer_Reading=Decimal("85420")),
            Equipment(Equipment_Code="EQ-LDR-001", Category="Loader", Make="Komatsu", Status="Available", Current_SiteID=1),
            Equipment(Equipment_Code="EQ-BLZ-001", Category="Bulldozer", Make="Caterpillar", Status="Under_Maintenance", Current_SiteID=1),
            Equipment(Equipment_Code="EQ-GRD-001", Category="Grader", Make="Volvo", Status="In_Use", Current_SiteID=1, VendorID=3),
            Equipment(Equipment_Code="EQ-BHO-001", Category="Backhoe", Make="JCB", Status="Available", Current_SiteID=2),
            Equipment(Equipment_Code="EQ-CRN-001", Category="Crane", Make="Liebherr", Status="Available", Current_SiteID=2, VendorID=3),
            Equipment(Equipment_Code="EQ-FLK-001", Category="Forklift", Make="Toyota", Status="Available", Current_SiteID=1),
            Equipment(Equipment_Code="EQ-TRK-002", Category="Truck", Make="Mercedes-Benz", Status="Stored", Current_SiteID=3),
            Equipment(Equipment_Code="EQ-EXC-002", Category="Excavator", Make="Hitachi", Status="In_Use", Current_SiteID=1),
        ]
        db.add_all(equipment)
        await db.flush()

        db.add_all([
            Inventory(Part_Number="FLT-002", Part_Name="Hydraulic Filter", Category="Filters",
                      Current_Stock=Decimal("8"), Minimum_Level=Decimal("15"), Supplier_VendorID=2),
            Inventory(Part_Number="LUB-002", Part_Name="Hydraulic Fluid", Category="Lubricants",
                      Current_Stock=Decimal("3"), Minimum_Level=Decimal("8"), Supplier_VendorID=2),
            Inventory(Part_Number="WRP-002", Part_Name="Bucket Teeth Set", Category="Wear_Parts",
                      Current_Stock=Decimal("6"), Minimum_Level=Decimal("10"), Supplier_VendorID=2),
            MaintenanceSchedule(Schedule_Number="MNT-2026-0008", EquipmentID=4, Maintenance_Type="Emergency",
                                Priority="Critical", Status="Overdue", Scheduled_Date=date(2026, 4, 20)),
            MaintenanceSchedule(Schedule_Number="MNT-2026-0002", EquipmentID=1, Maintenance_Type="Preventive",
                                Priority="Medium", Status="Scheduled", Scheduled_Date=date(2026, 6, 15)),
            OperationalFund(Request_Number="OFUND-2026-0001", Requested_By_StaffID=5, SiteID=1,
                            Request_Date=date(2026, 5, 25), Purpose="Emergency supplies", Requested_Amount=Decimal("50000"),
                            Status="Pending_Approval"),
            SiteBudget(Budget_Number="BUD-2026-001", SiteID=1, Budget_Category="Fuel", Fiscal_Year=2026,
                       Allocated_Amount=Decimal("1500000"), Spent_To_Date=Decimal("96615"), Committed_Amount=Decimal("50000"),
                       Remaining_Balance=Decimal("1353385")),
            OperatorCertification(StaffID=2, Certification_Type="Heavy_Equipment", Status="Valid",
                                  Expiry_Date=date(2027, 1, 15)),
            OperatorCertification(StaffID=3, Certification_Type="Light_Vehicle", Status="Valid",
                                  Expiry_Date=date(2027, 3, 1)),
            OperatorCertification(StaffID=8, Certification_Type="Heavy_Equipment", Status="Valid",
                                  Expiry_Date=date(2026, 5, 20)),
            FuelPurchase(Fuel_Purchase_Number="FUEL-2026-0001", Purchase_Date=date(2026, 5, 1), EquipmentID=1,
                         SiteID=1, VendorID=1, Fuel_Type="Diesel", Quantity_Litres=Decimal("200"),
                         Price_Per_Litre=Decimal("85.50"), Total_Cost=Decimal("17100")),
            ActivityLog(Transaction_Number="AL-2026-0001", EquipmentID=1, SiteID=1, Operator_StaffID=2,
                        Activity_Date=date(2026, 6, 3), Is_Verified=True, Location_Valid=True),
        ])
        await db.commit()
        return True
