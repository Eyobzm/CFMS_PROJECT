"""
Apply real staff data from AME.docx to the database.
Run from cfms/backend:
  source venv/Scripts/activate   # Git Bash
  python update_real_data.py
"""
import asyncio
import os
import shutil
from pathlib import Path

from sqlalchemy import select

from auth_utils import hash_password
from database import AsyncSessionLocal, USE_SQLITE

BACKEND_DIR = Path(__file__).resolve().parent
UPLOADS_STAFF = BACKEND_DIR / "uploads" / "staff"
ADMIN_PHOTO_CANDIDATES = [
    BACKEND_DIR / "uploads" / "staff" / "EMP-001.jpg",
    BACKEND_DIR / "uploads" / "staff" / "EMP-001.png",
    BACKEND_DIR / "uploads" / "staff" / "EMP-001.jpeg",
]

ROLE_MAP = {
    "Admin": "Admin",
    "Heavy Operator": "Heavy_Operator",
    "Light Driver": "Light_Driver",
    "Mechanic": "Mechanic",
    "Site Manager": "Site_Manager",
    "Accountant": "Accountant",
    "Supervisor": "Supervisor",
}

DEPT_MAP = {
    "Admin": "Administration",
    "Heavy_Operator": "Operations",
    "Light_Driver": "Operations",
    "Mechanic": "Maintenance",
    "Site_Manager": "Projects",
    "Accountant": "Finance",
    "Supervisor": "Operations",
}

# Real data from AME.docx
REAL_STAFF = [
    {
        "employee_number": "EMP-001",
        "first_name": "Abebe",
        "last_name": "Kebede",
        "role": "Admin",
        "password": "AME1996",
        "email": "eyobwondimu1996@gmail.com",
        "phone": "+251941259511",
        "photo": "staff/EMP-001.jpg",
    },
    {
        "employee_number": "EMP-002",
        "first_name": "Dawit",
        "last_name": "Mekonnen",
        "role": "Heavy Operator",
        "password": "AME1997",
        "email": "kaleabenigussie@gmail.com",
        "phone": "+251920804818",
    },
    {
        "employee_number": "EMP-003",
        "first_name": "Sara",
        "last_name": "Hailu",
        "role": "Light Driver",
        "password": "AME1998",
        "email": "eyobwondimu05@gmail.com",
        "phone": "+251941259511",
    },
    {
        "employee_number": "EMP-004",
        "first_name": "Yonas",
        "last_name": "Tadesse",
        "role": "Mechanic",
        "password": "AME1999",
        "email": "ayyubtekle340@gmail.com",
        "phone": "+251954941494",
    },
    {
        "employee_number": "EMP-005",
        "first_name": "Meron",
        "last_name": "Assefa",
        "role": "Site Manager",
        "password": "AME2000",
        "email": "elyasmurjan11e@gmail.com",
        "phone": "+251966334139",
    },
    {
        "employee_number": "EMP-006",
        "first_name": "Helen",
        "last_name": "Desta",
        "role": "Accountant",
        "password": "AME2001",
        "email": "ermiaskefyalew047@gmail.com",
        "phone": "+251908750476",
    },
    {
        "employee_number": "EMP-007",
        "first_name": "Biniam",
        "last_name": "Girma",
        "role": "Supervisor",
        "password": "AME2002",
        "email": "kaleabenigussie@gmail.com",
        "phone": "+251920804818",
    },
    {
        "employee_number": "EMP-008",
        "first_name": "Tigist",
        "last_name": "Wolde",
        "role": "Heavy Operator",
        "password": "AME2003",
        "email": "ermiaskefyalew047@gmail.com",
        "phone": "+251908750476",
    },
]


def normalize_phone(phone: str) -> str:
    digits = "".join(c for c in phone if c.isdigit())
    if digits.startswith("251"):
        return f"+{digits}"
    if digits.startswith("0"):
        return f"+251{digits[1:]}"
    return f"+251{digits}"


async def apply_real_staff_data() -> None:
    from models import Staff

    UPLOADS_STAFF.mkdir(parents=True, exist_ok=True)

    async with AsyncSessionLocal() as db:
        updated = 0
        for row in REAL_STAFF:
            result = await db.execute(
                select(Staff).where(Staff.Employee_Number == row["employee_number"])
            )
            staff = result.scalar_one_or_none()
            if not staff:
                print(f"SKIP {row['employee_number']} — not in database (run seed first)")
                continue

            role = ROLE_MAP[row["role"]]
            staff.First_Name = row["first_name"]
            staff.Last_Name = row["last_name"]
            staff.Role = role
            staff.Department = DEPT_MAP.get(role, staff.Department)
            staff.Email = row["email"]
            staff.Phone = normalize_phone(row["phone"])
            staff.Password_Hash = hash_password(row["password"])
            staff.Status = "Active"
            if row.get("photo"):
                staff.Profile_Photo_Path = row["photo"]
            elif row["employee_number"] == "EMP-001":
                for candidate in ADMIN_PHOTO_CANDIDATES:
                    if candidate.exists():
                        staff.Profile_Photo_Path = f"staff/{candidate.name}"
                        break
            updated += 1
            print(f"OK  {row['employee_number']} {row['first_name']} {row['last_name']} — password set")

        await db.commit()
        print(f"\nUpdated {updated} staff record(s).")
        print("Admin login: EMP-001 / AME1996")
        if any(p.exists() for p in ADMIN_PHOTO_CANDIDATES):
            found = next(p for p in ADMIN_PHOTO_CANDIDATES if p.exists())
            print(f"Admin photo: /uploads/staff/{found.name}")
        else:
            print("WARNING: Place admin photo at uploads/staff/EMP-001.jpg or EMP-001.png")


if __name__ == "__main__":
    print(f"Database mode: {'SQLite' if USE_SQLITE else 'MySQL'}")
    asyncio.run(apply_real_staff_data())
