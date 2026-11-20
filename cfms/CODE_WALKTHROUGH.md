# AME Machinery / CFMS — Complete Code Walkthrough

> **Construction Fleet Management System** for Abraham Mulugeta Excavation and Machinery Rent  
> Teaching guide for junior developers — written from the actual codebase.

**Project root:** `cfms/`  
**Docs/schema:** `AM/` (`SRS.md`, `schema_enhanced.sql`, `RBAC_Design.md`)

---

## Table of Contents

1. [Big Picture Architecture](#1-big-picture-architecture)
2. [How to Run Locally](#2-how-to-run-locally)
3. [Architecture Pattern (Important)](#3-architecture-pattern-important)
4. [Backend — Server Entry Point](#4-backend--server-entry-point)
5. [Backend — Core Files](#5-backend--core-files)
6. [Backend — All API Endpoints](#6-backend--all-api-endpoints)
7. [Example API Flows](#7-example-api-flows)
8. [Database — All 20 Models](#8-database--all-20-models)
9. [Frontend — Entry & App.jsx](#9-frontend--entry--appjsx)
10. [Frontend — Routing](#10-frontend--routing)
11. [Frontend — Pages](#11-frontend--pages)
12. [Frontend — Components](#12-frontend--components)
13. [Frontend — API Layer](#13-frontend--api-layer)
14. [Frontend — Hooks (State Management)](#14-frontend--hooks-state-management)
15. [Authentication Flow](#15-authentication-flow)
16. [RBAC (Role-Based Access)](#16-rbac-role-based-access)
17. [Most Important Files](#17-most-important-files)
18. [Core Business Logic](#18-core-business-logic)
19. [Database Access Points](#19-database-access-points)
20. [Potential Improvements](#20-potential-improvements)

---

## 1. Big Picture Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (React)                          │
│  Public Website  │  Staff Dashboard  │  Attendance / Clock-In   │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP (JSON) + JWT Bearer token
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              FastAPI Backend (Python) — port 8000               │
│  CORS Middleware │ 18 Routers │ auth_utils │ crud_helpers       │
└────────────────────────────┬────────────────────────────────────┘
                             │ SQLAlchemy async
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│         SQLite (dev)  or  MySQL (production)                    │
│         20 tables — equipment, sites, staff, finance, etc.      │
└─────────────────────────────────────────────────────────────────┘
```

**Stack:**

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, TanStack React Query, React Router |
| Backend | FastAPI, SQLAlchemy 2.0 (async), Pydantic, bcrypt, PyJWT |
| Database | SQLite (local dev) or MySQL (production) |
| Auth | JWT Bearer tokens |

---

## 2. How to Run Locally

```bash
# Backend (from cfms/backend)
uvicorn main:app --reload --host 127.0.0.1 --port 8000

# Frontend (from cfms/frontend)
npm run dev   # http://localhost:5173 — proxies /api and /uploads to backend
```

**Default admin login:** `EMP-001` / `AME1996` (after `update_real_data.py`)

**Production:**
- API: `https://ame-avu9.onrender.com`
- Frontend: `https://cfms-project-final.vercel.app`

---

## 3. Architecture Pattern (Important)

This project does **not** use separate Controller/Service class layers. Map terminology like this:

| You might call it | Actual location in code |
|-------------------|-------------------------|
| **Route** | `@router.get/post` in `backend/routers/*.py` |
| **Controller** | The `async def` handler function inside the router |
| **Service** | `crud_helpers.py` + inline SQLAlchemy queries in routers |
| **DTO / Validation** | `schemas.py` (Pydantic models) |
| **Entity / Model** | `models.py` (SQLAlchemy ORM) |
| **Middleware** | CORS + exception handlers in `main.py` (auth is per-route, not global) |

**Standard request lifecycle:**

```
USER ACTION
    ↓
React Page / Component
    ↓
Custom Hook (useEquipment, useSites, …)
    ↓
API Module (api/equipment.js)
    ↓
axios client (+ JWT if protected)
    ↓
FastAPI Router (routers/equipment.py)
    ↓
Depends(get_current_user)  ← auth check (protected routes)
Depends(get_db)            ← DB session
    ↓
Handler function (e.g. list_equipment)
    ↓
crud_helpers.paginate() OR create_record()
    ↓
SQLAlchemy → SQLite / MySQL
    ↑
ORM models returned
    ↓
Pydantic schema serializes to JSON
    ↓
React Query caches response
    ↓
Component re-renders with data
```

---

## 4. Backend — Server Entry Point

### `backend/main.py`

| Aspect | Detail |
|--------|--------|
| **What** | Creates FastAPI app, registers routers, CORS, startup, health check, static uploads |
| **Why** | Single entry point for `uvicorn main:app` |
| **Interacts with** | All `routers/*`, `database.py`, `seed.py` |

**Startup sequence:**

```
uvicorn starts
    → startup() event
    → Base.metadata.create_all()   (creates tables if missing)
    → seed_if_empty()              (SQLite demo data)
    → mounts /uploads static files
```

**Key functions:**

| Function | Purpose | Input | Output | Called by |
|----------|---------|-------|--------|-----------|
| `startup()` | Init DB + seed | — | Logs success/failure | FastAPI on boot |
| `health()` | Liveness check | — | `{ status, database }` | Monitoring / dev |
| `database_exception_handler()` | DB connection errors | `Request`, `OperationalError` | 503 JSON | FastAPI exception handler |
| `sqlalchemy_exception_handler()` | SQL errors | `Request`, `SQLAlchemyError` | 500 JSON | FastAPI exception handler |
| `global_exception_handler()` | Unhandled errors | `Request`, `Exception` | 500 JSON | FastAPI exception handler |
| `root()` | API info | — | `{ message, docs, version }` | Browser / tools |

**Router registration:** All routers mounted under `/api/v1`:

```python
API_PREFIX = "/api/v1"
for r in routers:
    app.include_router(r, prefix=API_PREFIX)
```

**Static files:** `app.mount("/uploads", StaticFiles(...))` — serves staff photos and attendance selfies.

---

## 5. Backend — Core Files

### `backend/database.py`

| Function | Purpose | Parameters | Returns | Called by |
|----------|---------|------------|---------|-----------|
| `get_db()` | Yields async session; auto-commit/rollback | — | `AsyncSession` generator | Every router via `Depends(get_db)` |
| `engine` | Async SQLAlchemy engine | — | Engine | `main.py`, all routers |
| `Base` | ORM declarative base | — | Class | `models.py` |

**Config:** Reads `.env` → `USE_SQLITE=true` uses `sqlite+aiosqlite:///./cfms.db`; otherwise MySQL via `DATABASE_URL`.

---

### `backend/auth_utils.py`

| Function | Purpose | Parameters | Returns | Called by |
|----------|---------|------------|---------|-----------|
| `hash_password()` | Bcrypt hash | `password: str` | `str` | `staff.py`, `seed.py` |
| `verify_password()` | Check password | `plain`, `hashed` | `bool` | `auth.py` login |
| `create_access_token()` | JWT creation | `data: dict` | JWT string | `auth.py` login |
| `verify_token()` | Decode JWT | `token: str` | payload dict | `get_current_user` |
| `get_current_user()` | Load staff from JWT | `credentials`, `db` | `Staff` model | Protected routes |
| `require_role()` | Role guard factory | `*roles` | dependency fn | Available, rarely used |

---

### `backend/crud_helpers.py`

| Function | Purpose | DB Operations |
|----------|---------|---------------|
| `paginate()` | Page + count | `SELECT COUNT(*)`, `SELECT … LIMIT/OFFSET` |
| `get_by_id()` | Fetch one row | `SELECT WHERE pk = ?` |
| `create_record()` | Insert + re-fetch with relations | `INSERT`, `SELECT` with `selectinload` |
| `update_record()` | Patch fields + re-fetch | `UPDATE`, `SELECT` |
| `delete_record()` | Delete row | `DELETE` |

**Why re-fetch after create/update?** Async SQLAlchemy lazy-loads relationships. Re-fetching with `eager_loads.py` prevents `MissingGreenlet` errors when Pydantic serializes nested objects (`equipment.current_site`, etc.).

---

### `backend/eager_loads.py`

Defines `selectinload()` option tuples like `EQUIPMENT_LOADS`, `SITE_LOADS`, `STAFF_LOADS`. Passed to `create_record()` / `update_record()` so API responses include related entities.

---

### `backend/schemas.py`

Pydantic models for:
- **Request bodies:** `EquipmentCreate`, `SiteCreate`, `ClockInRequest`
- **Responses:** `EquipmentResponse`, `PaginatedResponse[T]`, `DashboardSummary`
- **Validation:** types, required fields, enums

FastAPI automatically validates input and serializes output through these schemas.

---

### `backend/seed.py`

Runs on SQLite startup if DB is empty. Inserts vendors, staff, sites, equipment, fuel, maintenance, certifications, etc.

---

### `backend/models.py`

All 20 SQLAlchemy ORM models in one file. See [Section 8](#8-database--all-20-models).

---

## 6. Backend — All API Endpoints

Base URL: `/api/v1` (plus `/health`, `/uploads`, `/`)

### Public (no JWT required)

| Method | Path | Handler | DB Tables |
|--------|------|---------|-----------|
| GET | `/public/stats` | `public_stats` | `equipment`, `site` |
| GET | `/public/machinery` | `public_machinery_catalog` | `equipment` |
| GET | `/public/machinery/{id}` | `public_machinery_detail` | `equipment` |
| POST | `/public/contact` | `submit_contact` | `contact_message` |
| POST | `/public/inquiries` | `submit_inquiry` | `customer_inquiry` |

### Auth

| Method | Path | Auth | DB |
|--------|------|------|-----|
| POST | `/auth/login` | No | `staff` (read) |
| GET | `/auth/me` | Yes | `staff` (read) |
| POST | `/auth/forgot-password` | No | `staff` (read) |

### Equipment (`routers/equipment.py`)

| Method | Path | Handler |
|--------|------|---------|
| GET | `/equipment` | `list_equipment` |
| GET | `/equipment/{id}` | `get_equipment` |
| GET | `/equipment/{id}/maintenance` | `equipment_maintenance` |
| GET | `/equipment/{id}/fuel` | `equipment_fuel` |
| GET | `/equipment/{id}/expenses` | `equipment_expenses` |
| GET | `/equipment/{id}/insurance` | `equipment_insurance` |
| POST | `/equipment` | `create_equipment` |
| PATCH | `/equipment/{id}` | `update_equipment` |
| DELETE | `/equipment/{id}` | `delete_equipment` |

### Sites (`routers/sites.py`)

| Method | Path |
|--------|------|
| GET | `/sites` |
| GET | `/sites/{id}` |
| POST | `/sites` |
| PATCH | `/sites/{id}` |
| DELETE | `/sites/{id}` |

### Staff (`routers/staff.py`)

| Method | Path |
|--------|------|
| GET | `/staff` |
| GET | `/staff/{id}` |
| POST | `/staff` |
| PATCH | `/staff/{id}` |
| DELETE | `/staff/{id}` |
| POST | `/staff/{id}/photo` |

### Maintenance (`routers/maintenance.py`)

| Method | Path |
|--------|------|
| GET | `/maintenance` |
| GET | `/maintenance/{id}` |
| POST | `/maintenance` |
| PATCH | `/maintenance/{id}` |
| DELETE | `/maintenance/{id}` |

### Activity Log (`routers/activity_log.py`)

| Method | Path |
|--------|------|
| GET | `/activity-log` |
| GET | `/activity-log/{id}` |
| POST | `/activity-log` |
| PATCH | `/activity-log/{id}` |
| DELETE | `/activity-log/{id}` |

### Fuel (`routers/fuel.py`)

| Method | Path |
|--------|------|
| GET | `/fuel` |
| GET | `/fuel/{id}` |
| POST | `/fuel` |
| PATCH | `/fuel/{id}` |
| DELETE | `/fuel/{id}` |

### Inventory (`routers/inventory.py`)

| Method | Path |
|--------|------|
| GET | `/inventory` |
| GET | `/inventory/{id}` |
| POST | `/inventory` |
| PATCH | `/inventory/{id}` |
| DELETE | `/inventory/{id}` |

### Vendors (`routers/vendors.py`)

| Method | Path |
|--------|------|
| GET | `/vendors` |
| GET | `/vendors/{id}` |
| POST | `/vendors` |
| PATCH | `/vendors/{id}` |
| DELETE | `/vendors/{id}` |

### Attachments (`routers/attachments.py`)

| Method | Path |
|--------|------|
| GET | `/attachments` |
| GET | `/attachments/{id}` |
| POST | `/attachments` |
| PATCH | `/attachments/{id}` |
| DELETE | `/attachments/{id}` |

### Insurance (`routers/insurance.py`)

| Method | Path |
|--------|------|
| GET | `/insurance` |
| GET | `/insurance/{id}` |
| POST | `/insurance` |
| PATCH | `/insurance/{id}` |
| DELETE | `/insurance/{id}` |

### Certifications (`routers/certifications.py`)

| Method | Path |
|--------|------|
| GET | `/certifications` |
| GET | `/certifications/{id}` |
| POST | `/certifications` |
| PATCH | `/certifications/{id}` |
| DELETE | `/certifications/{id}` |

### Equipment Rates (`routers/equipment_rates.py`)

| Method | Path |
|--------|------|
| GET | `/equipment-rates` |
| GET | `/equipment-rates/{id}` |
| POST | `/equipment-rates` |
| PATCH | `/equipment-rates/{id}` |
| DELETE | `/equipment-rates/{id}` |

### Finance (`routers/finance.py`)

| Method | Path |
|--------|------|
| GET/POST | `/finance/client-payments` |
| PATCH/DELETE | `/finance/client-payments/{id}` |
| GET/POST | `/finance/vendor-payments` |
| PATCH/DELETE | `/finance/vendor-payments/{id}` |
| GET/POST | `/finance/operational-funds` |
| PATCH/DELETE | `/finance/operational-funds/{id}` |
| POST | `/finance/operational-funds/{id}/approve` |
| POST | `/finance/operational-funds/{id}/reject` |
| POST | `/finance/operational-funds/{id}/disburse` |
| GET/POST | `/finance/site-budgets` |
| PATCH/DELETE | `/finance/site-budgets/{id}` |
| GET/POST | `/finance/expenses` |
| PATCH/DELETE | `/finance/expenses/{id}` |

### Dashboard (`routers/dashboard.py`)

| Method | Path |
|--------|------|
| GET | `/dashboard/summary` |
| GET | `/dashboard/charts` |

### Attendance (`routers/attendance.py`) — **No JWT; uses employee_number**

| Method | Path |
|--------|------|
| POST | `/attendance/clock-in` |
| POST | `/attendance/clock-out` |
| GET | `/attendance/today/{site_id}` |

### Inquiries Admin (`routers/inquiries_admin.py`)

| Method | Path |
|--------|------|
| GET | `/inquiries/messages` |
| PATCH | `/inquiries/messages/{id}` |
| GET | `/inquiries/customers` |
| PATCH | `/inquiries/customers/{id}` |

---

## 7. Example API Flows

### Flow A: `GET /api/v1/public/machinery` (Public Catalog)

```
User opens /machinery page
        ↓
Machinery.jsx (React page)
        ↓
useQuery → getPublicMachinery({ page, category })
        ↓
api/public.js → axios GET /public/machinery?page=1&page_size=12
        ↓
Vite proxy (dev) → http://127.0.0.1:8000/api/v1/public/machinery
        ↓
main.py → public.router
        ↓
public.py → public_machinery_catalog()
        ↓
SQLAlchemy: SELECT equipment WHERE status != 'Retired'
        ↓
paginate() → { items, total, page, pages }
        ↓
Map each Equipment → MachineryPublicItem (Pydantic)
        ↓
JSON response
        ↓
MachineryCard.jsx renders with resolveMachineryImage()
```

**ASCII diagram:**

```
User Click (category filter)
    ↓
Machinery.jsx
    ↓
getPublicMachinery()  [api/public.js]
    ↓
GET /api/v1/public/machinery
    ↓
public.py → public_machinery_catalog()
    ↓
crud_helpers.paginate()
    ↓
equipment table
    ↑
PaginatedResponse JSON
    ↓
MachineryCard grid
```

---

### Flow B: `POST /api/v1/equipment` (Create Equipment)

```
Admin clicks "Add Equipment" in Equipment/List.jsx
        ↓
Equipment/Form.jsx → useCreateEquipment().mutateAsync(data)
        ↓
api/equipment.js → POST /equipment + Authorization: Bearer <token>
        ↓
equipment.py → create_equipment(payload, db, user)
        ↓
get_current_user() validates JWT → loads Staff
        ↓
create_record(db, Equipment, payload.model_dump(), EQUIPMENT_LOADS)
        ↓
INSERT INTO equipment → re-SELECT with current_site, vendor
        ↓
EquipmentResponse JSON (201 Created)
        ↓
React Query invalidates ['equipment'] → list refreshes
```

**Function chain:**

| Step | Function | Called by | Calls |
|------|----------|-----------|-------|
| 1 | `useCreateEquipment` | `Equipment/Form.jsx` | `api.createEquipment` |
| 2 | `createEquipment` | hook | `client.post('/equipment')` |
| 3 | `create_equipment` | FastAPI router | `create_record` |
| 4 | `create_record` | router | `db.add`, `db.flush`, `_fetch_with_options` |
| 5 | `_fetch_with_options` | `create_record` | `selectinload` query |

---

### Flow C: `POST /api/v1/auth/login` (Login)

```
StaffLogin.jsx form submit
        ↓
api/auth.js → login({ employee_number, password })
        ↓
auth.py → login()
        ↓
SELECT staff WHERE Employee_Number = ?
        ↓
verify_password(plain, staff.Password_Hash)
        ↓
create_access_token({ sub: staff_id, role })
        ↓
{ access_token, token_type, user: UserInfo }
        ↓
AuthContext.login(token, user)
        ↓
localStorage.setItem('cfms_auth', …)
        ↓
Navigate to /dashboard
```

---

### Flow D: `POST /api/v1/attendance/clock-in` (GPS + Selfie)

```
Operator opens /attendance/clock-in
        ↓
ClockIn.jsx → navigator.geolocation.getCurrentPosition()
        ↓
Live camera preview → canvas capture → base64 selfie
        ↓
useClockIn().mutateAsync({ employee_number, site_id, lat, lng, selfie_base64 })
        ↓
POST /api/v1/attendance/clock-in  (NO JWT)
        ↓
attendance.py:
  1. _get_staff(employee_number)
  2. _get_site(site_id)
  3. haversine_distance(lat, lng, site.Latitude, site.Longitude)
  4. If distance > Site_Radius_Meters → 400 error
  5. _save_selfie() → writes file to uploads/
  6. INSERT ActivityLog (Clock_In_Time, Selfie_Path, Location_Valid)
        ↓
{ success: true, distance_meters, log_id }
```

---

### Flow E: `GET /api/v1/dashboard/summary`

```
Dashboard.jsx mounts
        ↓
useDashboardSummary()
        ↓
GET /dashboard/summary + JWT
        ↓
dashboard.py → multiple COUNT/SELECT queries:
  - equipment by status
  - overdue maintenance
  - expiring certifications
  - low inventory
  - pending operational funds
        ↓
DashboardSummary JSON
        ↓
Stat cards + NotificationBell alerts
```

---

## 8. Database — All 20 Models

### Entity Relationship (simplified)

```mermaid
erDiagram
    Staff ||--o{ OperatorCertification : has
    Staff ||--o{ ActivityLog : operates
    Staff ||--o| Site : manages
    Site ||--o{ Equipment : hosts
    Site ||--o{ ActivityLog : logs
    Equipment ||--o{ FuelPurchase : consumes
    Equipment ||--o{ MaintenanceSchedule : needs
    Equipment ||--o{ EquipmentInsurance : insured
    Vendor ||--o{ Equipment : supplies
    Vendor ||--o{ Inventory : supplies_parts
```

---

### Model Reference

#### 1. Vendor (`vendor`)

| Field | Type | Notes |
|-------|------|-------|
| VendorID | Integer PK | Auto-increment |
| Vendor_Name | String(100) | Required |
| Contact_Person, Contact_Phone, Contact_Email | String | Optional |
| Outstanding_Balance | Numeric(12,2) | Default 0 |
| Status | Enum | Active, Inactive, Suspended |

**Relationships:** → equipment, inventory_parts, expenses, fuel_purchases, payments  
**CRUD:** `/api/v1/vendors`

---

#### 2. Staff (`staff`)

| Field | Type | Notes |
|-------|------|-------|
| StaffID | Integer PK | |
| Employee_Number | String(20) | Unique, login ID |
| First_Name, Last_Name | String(50) | Required |
| Role | Enum | Admin, Site_Manager, Mechanic, etc. |
| Password_Hash | String(255) | bcrypt |
| Profile_Photo_Path | String(255) | `/uploads/...` |
| Status | Enum | Active, Inactive, On_Leave, Terminated |

**Relationships:** → managed_sites, certifications, activity_logs, maintenance_assigned  
**CRUD:** `/api/v1/staff` + `POST /staff/{id}/photo`

---

#### 3. Site (`site`)

| Field | Type | Notes |
|-------|------|-------|
| SiteID | Integer PK | |
| Site_Code | String(20) | Unique |
| Site_Name | String(100) | Required |
| Site_Manager_StaffID | FK → staff | Optional |
| Latitude, Longitude | Numeric(9,6) | GPS for attendance |
| Site_Radius_Meters | Integer | Default 200 |
| Site_Status | Enum | Planning, Active, Completed, etc. |

**Relationships:** → site_manager, equipment, activity_logs, budgets, client_payments  
**CRUD:** `/api/v1/sites`

---

#### 4. Equipment (`equipment`)

| Field | Type | Notes |
|-------|------|-------|
| EquipmentID | Integer PK | |
| Equipment_Code | String(30) | Unique |
| Category | Enum | Excavator, Truck, Loader, etc. |
| Make, Model | String(50) | Used for image mapping |
| Current_SiteID | FK → site | |
| VendorID | FK → vendor | |
| Status | Enum | Available, In_Use, Retired, etc. |
| Engine_Hours, Odometer_Reading | Numeric | |

**Relationships:** → current_site, vendor, attachments, insurance, activity_logs, fuel, maintenance  
**CRUD:** `/api/v1/equipment`

---

#### 5. Inventory (`inventory`)

| Field | Type | Notes |
|-------|------|-------|
| PartID | Integer PK | |
| Part_Number | String(50) | Unique |
| Category | Enum | Filters, Lubricants, etc. |
| Current_Stock, Minimum_Level | Numeric | Low-stock alerts |
| Supplier_VendorID | FK → vendor | |

**CRUD:** `/api/v1/inventory`

---

#### 6. EquipmentRate (`equipment_rate`)

| Field | Type | Notes |
|-------|------|-------|
| RateID | Integer PK | |
| SiteID | FK → site | |
| Equipment_Category | Enum | |
| Revenue_Rate, Pay_Out_Rate | Numeric | |
| Effective_From, Effective_To | Date | |

**CRUD:** `/api/v1/equipment-rates` (no dedicated frontend page yet)

---

#### 7. OperatorCertification (`operator_certification`)

| Field | Type | Notes |
|-------|------|-------|
| CertificationID | Integer PK | |
| StaffID | FK → staff | |
| Certification_Type | Enum | Heavy_Equipment, Crane, etc. |
| Expiry_Date | Date | Dashboard alerts |
| Status | Enum | Valid, Expired, etc. |

**CRUD:** `/api/v1/certifications` (no dedicated frontend page yet)

---

#### 8. Attachment (`attachment`)

| Field | Type | Notes |
|-------|------|-------|
| AttachmentID | Integer PK | |
| Attachment_Code | String(30) | Unique |
| Attachment_Type | Enum | Bucket, Blade, Hammer, etc. |
| Current_EquipmentID | FK → equipment | |
| Current_Location_SiteID | FK → site | |

**CRUD:** `/api/v1/attachments` (API only; limited frontend)

---

#### 9. EquipmentInsurance (`equipment_insurance`)

| Field | Type | Notes |
|-------|------|-------|
| InsuranceID | Integer PK | |
| EquipmentID | FK → equipment | |
| Policy_Number | String(50) | Unique |
| Expiry_Date | Date | |
| Status | Enum | Active, Expired, Cancelled |

**CRUD:** `/api/v1/insurance` (nested under Equipment detail via API)

---

#### 10. ActivityLog (`activity_log`)

| Field | Type | Notes |
|-------|------|-------|
| LogID | Integer PK | |
| Transaction_Number | String(30) | Unique |
| EquipmentID, SiteID, Operator_StaffID | FK | Required |
| Activity_Date | Date | |
| Clock_In_Time, Clock_Out_Time | DateTime | Attendance |
| Selfie_Path | String(255) | Attendance photo |
| Location_Valid | Boolean | GPS check passed |

**CRUD:** `/api/v1/activity-log` + attendance clock-in/out

---

#### 11. EquipmentExpense (`equipment_expense`)

| Field | Type | Notes |
|-------|------|-------|
| ExpenseID | Integer PK | |
| Expense_Number | String(30) | Unique |
| EquipmentID | FK → equipment | |
| Expense_Category | Enum | Repair, Part_Replacement, etc. |
| Total_Cost | Numeric(12,2) | |
| Status | Enum | Pending, Approved, Paid |

**CRUD:** `/api/v1/finance/expenses`

---

#### 12. FuelPurchase (`fuel_purchase`)

| Field | Type | Notes |
|-------|------|-------|
| FuelPurchaseID | Integer PK | |
| Fuel_Purchase_Number | String(30) | Unique |
| EquipmentID | FK → equipment | |
| Fuel_Type | Enum | Diesel, Petrol, etc. |
| Quantity_Litres, Total_Cost | Numeric | |

**CRUD:** `/api/v1/fuel`

---

#### 13. MaintenanceSchedule (`maintenance_schedule`)

| Field | Type | Notes |
|-------|------|-------|
| ScheduleID | Integer PK | |
| Schedule_Number | String(30) | Unique |
| EquipmentID | FK → equipment | |
| Maintenance_Type | Enum | Preventive, Corrective, etc. |
| Priority | Enum | Low → Critical |
| Status | Enum | Scheduled, Overdue, Completed |
| Scheduled_Date | Date | |

**CRUD:** `/api/v1/maintenance`

---

#### 14. ClientPayment (`client_payment`)

| Field | Type | Notes |
|-------|------|-------|
| PaymentID | Integer PK | |
| SiteID | FK → site | |
| Amount | Numeric(12,2) | |
| Payment_Method | Enum | Bank_Transfer, Cash, etc. |

**CRUD:** `/api/v1/finance/client-payments`

---

#### 15. VendorPayment (`vendor_payment`)

| Field | Type | Notes |
|-------|------|-------|
| PaymentID | Integer PK | |
| VendorID | FK → vendor | |
| Amount | Numeric(12,2) | |

**CRUD:** `/api/v1/finance/vendor-payments`

---

#### 16. OperationalFund (`operational_fund`)

| Field | Type | Notes |
|-------|------|-------|
| RequestID | Integer PK | |
| Requested_By_StaffID | FK → staff | |
| Purpose | Text | |
| Requested_Amount, Approved_Amount | Numeric | |
| Status | Enum | Draft → Disbursed |

**CRUD:** `/api/v1/finance/operational-funds` + approve/reject/disburse actions

---

#### 17. SiteBudget (`site_budget`)

| Field | Type | Notes |
|-------|------|-------|
| BudgetID | Integer PK | |
| SiteID | FK → site | |
| Budget_Category | Enum | Fuel, Maintenance, Labor, etc. |
| Fiscal_Year | Integer | |
| Allocated_Amount, Spent_To_Date | Numeric | |

**CRUD:** `/api/v1/finance/site-budgets`

---

#### 18. CustomerInquiry (`customer_inquiry`)

| Field | Type | Notes |
|-------|------|-------|
| InquiryID | Integer PK | |
| Full_Name, Email, Machine_Type | | From public form |
| Status | Enum | New, Contacted, Quoted, Closed |

**CRUD:** POST `/public/inquiries`; admin GET/PATCH `/inquiries/customers`

---

#### 19. ContactMessage (`contact_message`)

| Field | Type | Notes |
|-------|------|-------|
| MessageID | Integer PK | |
| Full_Name, Email, Subject, Message | | From contact form |
| Status | Enum | New, Read, Replied, Archived |

**CRUD:** POST `/public/contact`; admin GET/PATCH `/inquiries/messages`

---

## 9. Frontend — Entry & App.jsx

### `frontend/src/main.jsx`

| What | Bootstraps React, imports `index.css`, renders `<App />` |
| Why | Vite entry point |

### `frontend/src/App.jsx`

| What | Root component: providers + all routes |
| Why | Central routing and auth guard configuration |

**Provider tree:**

```
QueryClientProvider     ← server state (React Query)
  └── AuthProvider      ← login session
        └── ToastProvider
              └── BrowserRouter
                    └── AppRoutes
```

**Key pieces in App.jsx:**

| Piece | Purpose |
|-------|---------|
| `queryClient` | React Query config (retry: 1, no refetch on focus) |
| `ProtectedRoute` | Redirects unauthenticated users; checks `canAccess(role, module)` |
| `DASHBOARD_TITLES` | Maps pathname → TopBar title |
| `AppRoutes` | All `<Route>` definitions |
| `useEffect` on token | Calls `setAuthToken(token)` for axios |

---

## 10. Frontend — Routing

### Public routes (no login)

| Path | Component | Layout |
|------|-----------|--------|
| `/` | `Home` (redirects to dashboard if logged in) | `PublicLayout` |
| `/about` | `About` | `PublicLayout` |
| `/services` | `Services` | `PublicLayout` |
| `/machinery` | `Machinery` | `PublicLayout` |
| `/contact` | `Contact` | `PublicLayout` |
| `/inquiry` | `Inquiry` | `PublicLayout` |
| `/register` | `Register` | `PublicLayout` |
| `/staff-login` | `StaffLogin` | Standalone |
| `/login` | Redirect → `/staff-login` | — |

### Dashboard routes (login + RBAC)

| Path | Component | Module |
|------|-----------|--------|
| `/dashboard` | `Dashboard` | Dashboard |
| `/equipment` | `EquipmentList` | Equipment |
| `/equipment/:id` | `EquipmentDetail` | Equipment |
| `/sites` | `SitesList` | Sites |
| `/sites/:id` | `SiteDetail` | Sites |
| `/staff` | `StaffList` | Staff |
| `/staff/:id` | `StaffDetail` | Staff |
| `/maintenance` | `MaintenanceList` | Maintenance |
| `/maintenance/calendar` | `MaintenanceCalendar` | Maintenance |
| `/activity-log` | `ActivityLogList` | Activity Log |
| `/fuel` | `FuelList` | Fuel |
| `/inventory` | `InventoryList` | Inventory |
| `/finance` | `FinancePage` | Finance |
| `/vendors` | `VendorsList` | Vendors |
| `/vendors/:id` | `VendorDetail` | Vendors |
| `/attendance` | `AttendanceDashboard` | Attendance |
| `/attendance/clock-in` | `ClockIn` | Attendance |
| `/inquiries` | `InquiriesAdmin` | Inquiries |

**Form pages** (`Form.jsx` in each module) are **not routes** — they open as modal dialogs from List pages.

---

## 11. Frontend — Pages

### Public pages

| Page | File | Purpose | API |
|------|------|---------|-----|
| Home | `pages/public/Home.jsx` | Landing, stats, featured machines | `getPublicStats`, `getPublicMachinery` |
| About | `pages/public/About.jsx` | Company info | None |
| Services | `pages/public/Services.jsx` | Service cards | Static constants |
| Machinery | `pages/public/Machinery.jsx` | Catalog + category filters | `getPublicMachinery` |
| Contact | `pages/public/Contact.jsx` | Contact form | `submitContact` |
| Inquiry | `pages/public/Inquiry.jsx` | Quote request | `submitInquiry` |
| Register | `pages/public/Register.jsx` | Redirects to inquiry/login | None |
| StaffLogin | `pages/public/StaffLogin.jsx` | Staff login | `login`, `forgotPassword` |

### Dashboard pages

| Page | File | Key hooks |
|------|------|-----------|
| Dashboard | `pages/Dashboard.jsx` | `useDashboardSummary`, `useDashboardCharts` |
| Equipment List/Detail/Form | `pages/Equipment/` | `useEquipment`, `useEquipmentById` |
| Sites List/Detail/Form | `pages/Sites/` | `useSites` |
| Staff List/Detail/Form | `pages/Staff/` | `useStaff`, photo upload |
| Maintenance List/Calendar/Form | `pages/Maintenance/` | `useMaintenance` |
| Activity Log List/Form | `pages/ActivityLog/` | `useActivityLogs` |
| Fuel List/Form | `pages/Fuel/` | `useFuel` |
| Inventory List/Form | `pages/Inventory/` | `useInventory` |
| Finance | `pages/Finance/index.jsx` | `useFinance` (tabs: payments, budgets, funds) |
| Vendors List/Detail/Form | `pages/Vendors/` | `useVendors` |
| Attendance Dashboard | `pages/Attendance/Dashboard.jsx` | `useAttendanceToday` |
| Clock In | `pages/Attendance/ClockIn.jsx` | `useClockIn`, GPS, camera |
| Inquiries Admin | `pages/Inquiries/index.jsx` | contact + customer inquiry APIs |

---

## 12. Frontend — Components

### Layout

| Component | File | Role |
|-----------|------|------|
| `Layout` | `components/Layout/Layout.jsx` | Dashboard shell: sidebar + topbar + `<Outlet>` |
| `Sidebar` | `components/Layout/Sidebar.jsx` | Nav filtered by `canAccess(role)` |
| `TopBar` | `components/Layout/TopBar.jsx` | Title, `NotificationBell`, logout |
| `PublicLayout` | `components/public/PublicLayout.jsx` | Marketing header/footer |

### Shared

| Component | File | Purpose |
|-----------|------|---------|
| `DataTable` | `components/shared/DataTable.jsx` | Sortable, searchable, paginated tables |
| `PageHeader` | `components/shared/PageHeader.jsx` | Title + "Add" button |
| `StatusBadge` | `components/shared/StatusBadge.jsx` | Color-coded status |
| `NotificationBell` | `components/shared/NotificationBell.jsx` | Dashboard alerts dropdown |
| `ConfirmDialog` | `components/shared/ConfirmDialog.jsx` | Delete confirmation |
| `ThemeToggle` | `components/shared/ThemeToggle.jsx` | Dark/light mode |

### Public

| Component | File | Purpose |
|-----------|------|---------|
| `MachineryCard` | `components/public/MachineryCard.jsx` | Equipment card + brand image |
| `ServiceCard` | `components/public/ServiceCard.jsx` | Homepage service card |

### UI primitives (`components/ui/`)

Shadcn-style: `Button`, `Card`, `Dialog`, `Input`, `Select`, `Toast`, `Tabs`, `Badge`, `Label`, `Skeleton`, `AlertDialog`

### Brand

| Component | File | Purpose |
|-----------|------|---------|
| `Logo` | `components/brand/Logo.jsx` | AME logo |

### Image resolution

| File | Purpose |
|------|---------|
| `lib/machineryImages.js` | Maps equipment code/make/model → JPG path |
| `lib/resolveMachineryImage.js` | `resolveImage(item)` used by MachineryCard |

---

## 13. Frontend — API Layer

### `api/client.js`

| Piece | Purpose |
|-------|---------|
| `axios.create({ baseURL })` | Base URL: `/api/v1` (dev proxy) or `VITE_API_BASE_URL` |
| Request interceptor | Adds `Authorization: Bearer <token>` |
| Response interceptor | Parses errors into `error.parsed` |
| `setAuthToken(token)` | Updates default Authorization header |

### API modules

| File | Endpoints | Used by |
|------|-----------|---------|
| `auth.js` | login, me, forgot-password | AuthContext, StaffLogin |
| `public.js` | stats, machinery, contact, inquiry | Public pages |
| `equipment.js` | CRUD + nested maintenance/fuel/insurance | useEquipment |
| `sites.js` | CRUD sites | useSites |
| `staff.js` | CRUD + photo upload | useStaff |
| `dashboard.js` | summary, charts | useDashboard |
| `fuel.js` | CRUD fuel | useFuel |
| `maintenance.js` | CRUD maintenance | useMaintenance |
| `activityLog.js` | CRUD activity | useActivityLog |
| `inventory.js` | CRUD parts | useInventory |
| `finance.js` | payments, budgets, funds, expenses | useFinance |
| `vendors.js` | CRUD vendors | useVendors |
| `attendance.js` | clock-in, clock-out, today | useAttendance |
| `attachments.js` | CRUD attachments | useAttachments |

---

## 14. Frontend — Hooks (State Management)

No Redux. Two layers:

### Layer 1: React Context

| Context | File | State |
|---------|------|-------|
| `AuthContext` | `context/AuthContext.jsx` | `token`, `user`, `login()`, `logout()`, `refreshUser()` |
| `ThemeContext` | (via `ThemeToggle` + `index.css`) | dark/light |

Persisted in `localStorage` key `cfms_auth`.

### Layer 2: TanStack React Query

| Hook file | Queries / Mutations |
|-----------|---------------------|
| `useEquipment.js` | list, byId, maintenance, fuel, expenses, insurance, create, update, delete |
| `useSites.js` | list, byId, create, update, delete |
| `useStaff.js` | list, byId, create, update, delete, uploadPhoto |
| `useMaintenance.js` | list, create, update, delete |
| `useActivityLog.js` | list, create, update, delete |
| `useFuel.js` | list, create, update, delete |
| `useInventory.js` | list, create, update, delete |
| `useFinance.js` | client/vendor payments, funds, budgets, expenses |
| `useVendors.js` | list, byId, create, update, delete |
| `useDashboard.js` | summary, charts |
| `useAttendance.js` | clockIn, clockOut, today |
| `useAttachments.js` | list, create, update, delete |

**Pattern:**

```javascript
useQuery({ queryKey: ['equipment', params], queryFn: () => api.getEquipment(params).then(r => r.data) })
useMutation({ mutationFn: api.createEquipment, onSuccess: () => qc.invalidateQueries({ queryKey: ['equipment'] }) })
```

---

## 15. Authentication Flow

```
┌──────────────┐     POST /auth/login      ┌──────────────┐
│ StaffLogin   │ ─────────────────────────►│ auth.py      │
│ form submit  │   { employee_number,      │ verify pwd   │
└──────────────┘    password }              │ create JWT   │
       ▲                                    └──────┬───────┘
       │                                           │
       │  { access_token, user }                    │ SELECT staff
       │                                           ▼
       └──────── authLogin(token, user)     ┌──────────────┐
                localStorage.setItem       │   Database   │
                setAuthToken(token)        └──────────────┘

Subsequent requests:
  axios interceptor → Authorization: Bearer <token>
  → get_current_user() in backend
  → ProtectedRoute checks isAuthenticated
  → canAccess(role, module) for RBAC
```

### AuthContext key functions

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| `login` | Store session | `accessToken`, `userData`, `remember` | void |
| `logout` | Clear session | — | void |
| `refreshUser` | Re-fetch `/auth/me` | — | Promise |
| `loadStored` | Read localStorage | — | `{ token, user }` |

---

## 16. RBAC (Role-Based Access)

Defined in `frontend/src/lib/roles.js`:

| Role | Typical access |
|------|----------------|
| Admin | Everything |
| Site_Manager | Most modules except limited finance approve |
| Accountant | Finance, Fuel, Vendors, Inquiries |
| Supervisor | Equipment, Sites, Maintenance, Activity Log, Attendance |
| Mechanic | Equipment, Maintenance, Inventory |
| Heavy_Operator / Light_Driver | Dashboard, Attendance only |

| Function | Purpose |
|----------|---------|
| `canAccess(role, module)` | Sidebar + ProtectedRoute guard |
| `canManageFinance(role)` | Approve/disburse funds |
| `canCreate(role)` | Hide create buttons for operators/drivers |

**Note:** Backend validates JWT but does not enforce per-module RBAC on every endpoint — frontend RBAC is the primary gate.

---

## 17. Most Important Files

| # | File | Why |
|---|------|-----|
| 1 | `backend/main.py` | App entry, router registration |
| 2 | `backend/models.py` | All 20 database tables |
| 3 | `backend/schemas.py` | API validation contracts |
| 4 | `backend/auth_utils.py` | JWT + password security |
| 5 | `backend/crud_helpers.py` | Shared DB CRUD |
| 6 | `backend/routers/equipment.py` | Core fleet entity |
| 7 | `backend/routers/attendance.py` | GPS clock-in logic |
| 8 | `frontend/src/App.jsx` | All routing + auth guards |
| 9 | `frontend/src/context/AuthContext.jsx` | Session management |
| 10 | `frontend/src/api/client.js` | HTTP + token injection |
| 11 | `frontend/src/lib/roles.js` | Frontend RBAC |
| 12 | `frontend/src/components/shared/DataTable.jsx` | Reused across all lists |
| 13 | `frontend/src/lib/machineryImages.js` | Brand image mapping |
| 14 | `backend/seed.py` | Demo data for development |
| 15 | `backend/database.py` | Connection configuration |

---

## 18. Core Business Logic

| Business rule | Where |
|---------------|-------|
| GPS must be within site radius (200m default) | `routers/attendance.py` → `haversine_distance()` |
| Operator needs valid certification for activity log | `routers/activity_log.py` create handler |
| Role-based menu access | `lib/roles.js` + `Sidebar.jsx` |
| Low stock alerts | `routers/dashboard.py` |
| Overdue maintenance alerts | `routers/dashboard.py` |
| Expiring certification alerts | `routers/dashboard.py` |
| Operational fund approve/reject/disburse | `routers/finance.py` |
| Brand-specific machinery photos | `resolveMachineryImage.js` |
| Password hashing (bcrypt) | `auth_utils.py` |
| Re-fetch after create (avoid MissingGreenlet) | `crud_helpers.py` |

---

## 19. Database Access Points

All DB access flows through:

1. `get_db()` dependency → one async session per request
2. SQLAlchemy `select()` / `create_record()` / `update_record()` / `delete_record()`
3. `paginate()` for list endpoints
4. `seed.py` on SQLite startup only

No raw SQL in routers (except `health` → `SELECT 1`).

---

## 20. Potential Improvements

| Area | Suggestion |
|------|------------|
| Architecture | Add `services/` layer to separate business logic from routers |
| Auth | Add refresh tokens; protect attendance with JWT |
| RBAC | Enforce role checks on backend endpoints, not only frontend |
| Frontend | Add certifications/insurance admin UI (APIs exist) |
| Frontend | Add equipment-rates and attachments admin pages |
| Testing | Add pytest + React Testing Library |
| Images | Commit `public/machinery/` to git for Vercel deploy |
| API | Generate TypeScript client from OpenAPI `/docs` |
| Performance | Code-split dashboard routes (bundle ~1.2MB) |
| DB | Use Alembic migrations instead of `create_all()` |

---

## Hands-On Learning Exercise

Trace one feature end-to-end:

1. Open `frontend/src/pages/Equipment/List.jsx`
2. Follow `useEquipment` → `api/equipment.js`
3. Find `GET /equipment` in `backend/routers/equipment.py`
4. See `paginate()` in `crud_helpers.py`
5. Inspect `Equipment` model in `models.py`

Every other module (Sites, Staff, Fuel, etc.) follows the same pattern.

---

*Generated from the CFMS codebase. Last updated: June 2026.*
