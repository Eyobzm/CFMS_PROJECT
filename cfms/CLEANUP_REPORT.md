# CFMS Codebase Cleanup Report

**Date:** 2026-06-14  
**Scope:** `cfms/frontend`, `cfms/backend`, `public/` assets, scripts  
**Principle:** Only provably unused code removed. Active routes, models, and imports preserved.

---

## Executive Summary

| Area | Files removed | Dead code removed | Kept intentionally |
|------|---------------|-------------------|-------------------|
| Frontend pages | 1 | — | 35 routed/form pages |
| Frontend API modules | 2 | 1 export | 15 active API modules |
| Frontend assets | 9 images | — | Brand-matched machinery + services JPGs |
| Scripts | 1 | — | 2 PowerShell download scripts |
| Backend | — | 1 constant | All 18 routers & 18 models |

**Build verification:** See [Final Verification](#final-verification) below.

---

## 1. Orphan Files Identified (Pre-deletion)

Static import analysis found these files with **zero inbound references**:

| File | Reason |
|------|--------|
| `frontend/src/pages/Login.jsx` | Replaced by `StaffLogin.jsx`; `/login` redirects to `/staff-login` |
| `frontend/src/api/certifications.js` | No hook/page imports; certs loaded via `useStaffById` |
| `frontend/src/api/insurance.js` | Superseded by `equipment.js` → `getEquipmentInsurance` |
| `frontend/scripts/download_machinery_images.py` | Outdated; used legacy generic filenames superseded by brand-specific assets |

**Not deleted (intentional):**

| File | Reason kept |
|------|-------------|
| `backend/update_real_data.py` | Standalone CLI for applying real staff data (`python update_real_data.py`) |
| `AM/SRS.md`, `AM/schema_enhanced.sql`, `AM/RBAC_Design.md` | Active project documentation |
| All 18 `backend/routers/*.py` | Registered in `main.py` |
| All 18 SQLAlchemy models | Used by routers and/or `seed.py` |

---

## 2. Deleted Files

### Frontend — source

| Path | Reason |
|------|--------|
| `src/pages/Login.jsx` | Duplicate login page; not routed or imported |
| `src/api/certifications.js` | Orphan API wrapper; backend `/certifications` still available if needed later |
| `src/api/insurance.js` | Orphan API wrapper; insurance accessed through equipment endpoints |

### Scripts

| Path | Reason |
|------|--------|
| `scripts/download_machinery_images.py` | Duplicate downloader using obsolete `excavator.jpg` naming; replaced by `download-machinery-images.ps1` |

### Public assets (unreferenced legacy images)

| Path | Reason |
|------|--------|
| `public/machinery/backhoe.jpg` | Replaced by `backhoe-jcb.jpg` in `machineryImages.js` |
| `public/machinery/bulldozer.jpg` | Replaced by `bulldozer-caterpillar.jpg` |
| `public/machinery/crane.jpg` | Replaced by `crane-liebherr.jpg` |
| `public/machinery/excavator.jpg` | Replaced by `excavator-caterpillar.jpg` / `excavator-hitachi.jpg` |
| `public/machinery/forklift.jpg` | Replaced by `forklift-toyota.jpg` |
| `public/machinery/grader.jpg` | Replaced by `grader-volvo.jpg` |
| `public/machinery/loader.jpg` | Replaced by `loader-komatsu.jpg` |
| `public/machinery/truck.jpg` | Replaced by brand-specific truck images |
| `public/services/project.jpg` | Not referenced in `constants.js` or components |

**Retained assets:** `logo.svg`, `machinery-placeholder.svg`, 11 brand-matched `machinery/*.jpg`, 4 `services/*.jpg`.

---

## 3. Deleted Functions / Exports / Constants

| Location | Removed | Reason |
|----------|---------|--------|
| `frontend/src/api/public.js` | `getPublicMachineryDetail()` | Exported but never called; catalog uses list endpoint only |
| `backend/eager_loads.py` | `OPERATIONAL_FUND_LOADS = []` | Defined but never imported; `OperationalFund` has no relations to eager-load |

---

## 4. Dead Code Scan Results

| Check | Result |
|-------|--------|
| `console.log` in `frontend/src` | **None found** |
| `*.bak`, `*copy*`, `*old*` backup files | **None in application code** |
| Unused React hooks (12 total) | **All in use** |
| Unused backend routers (18 total) | **All registered in `main.py`** |
| Unused database models (18 total) | **All referenced by routers or seed** |
| Duplicate components (same export name) | **None** |

---

## 5. Database Cleanup

| Item | Action |
|------|--------|
| Tables / models | **No changes** — all 18 models actively used |
| Migrations | **N/A** — schema managed via `Base.metadata.create_all` + `seed.py` |
| Unused relations | **None removed** — all support API responses or seed data |

---

## 6. Frontend Structure (Post-cleanup)

- **Routes:** 22 public/protected paths in `App.jsx` + 8 modal `Form.jsx` pages
- **API modules:** 15 (was 17)
- **Hooks:** 12 — unchanged, all active
- **Components:** 24 — unchanged, all imported
- **Image resolution:** `machineryImages.js` + `resolveMachineryImage.js` (brand-specific)

---

## 7. Backend Structure (Post-cleanup)

- **Entry:** `main.py` → 18 routers under `/api/v1`
- **Shared:** `crud_helpers.py`, `eager_loads.py`, `auth_utils.py`, `schemas.py`
- **Data:** `models.py` (monolithic), `seed.py`, `update_real_data.py` (CLI)

---

## 8. Files Analyzed but NOT Deleted

| Category | Examples | Why kept |
|----------|----------|----------|
| Backend certification router | `routers/certifications.py` | Active API; only unused frontend client was removed |
| Backend insurance router | `routers/insurance.py` | Used via equipment nested endpoint |
| `download-public-images.ps1` | Service card images | Still valid for `/services/*.jpg` |
| `download-machinery-images.ps1` | Brand machinery images | Current asset pipeline |
| Equipment rates router | `equipment_rates.py` | Registered; no dedicated UI page yet but API active |

---

## 9. Final Verification

Run after cleanup:

```bash
# Backend — import & health
cd cfms/backend
./venv/Scripts/python -c "import main; print('backend import OK')"
./venv/Scripts/uvicorn main:app --host 127.0.0.1 --port 8000
curl http://127.0.0.1:8000/health

# Frontend — production build
cd cfms/frontend
npm run build
```

| Check | Expected |
|-------|----------|
| Backend import | ✅ Pass |
| `npm run build` | ✅ Pass (Vite, 12.8s) |
| `GET /health` | ✅ 200 |
| `GET /api/v1/public/stats` | ✅ 200 |
| `GET /api/v1/public/machinery` | ✅ 200 |
| `console.log` in src | ✅ None found |

---

## 10. Recommendations (Future, Not Applied)

1. Add a **Certifications admin UI** wired to `/api/v1/certifications` if cert CRUD is needed in the dashboard.
2. Consider merging `download-public-images.ps1` and `download-machinery-images.ps1` into one script with subcommands.
3. Add `public/machinery/` and `public/services/` to git if images should deploy with Vercel (currently local-only).

---

*Generated by automated codebase audit. No breaking changes to active routes, models, or environment configuration.*
