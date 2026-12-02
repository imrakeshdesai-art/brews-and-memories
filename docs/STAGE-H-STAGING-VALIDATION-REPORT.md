# THE MORAS CAFE — Stage H: Isolated Staging & Operational Validation Report

**Repository:** `imrakeshdesai-art/brews-and-memories` (`Public`)  
**Stage H Branch:** `stage-h/staging-and-operational-validation`  
**Base Branch:** `stage-g/security-and-business-verification` (`e3290d5fa9e09e69537d7104ebb3616495e2621d`)  
**Audit Date:** 2026-12-02  
**Final Readiness Verdict:** **`MONGODB STAGING VALIDATION PASSED — PRODUCTION RELEASE STILL CONDITIONAL`**

---

## A. Environment & Execution Classification

- **Runtime:** Node.js 20, Vite 5.4.21 (frontend), Express 4.22.1 / Mongoose 7.8.14 (backend).
- **Genuinely Executed Against Live Infrastructure:**
  - **Real MongoDB Atlas 3-Node Replica Set (`moras-staging` / `themorascafe_staging_01`):** `backend/test/staging_mongodb_validation.js` executed and **PASSED** under least-privilege `readWrite@themorascafe_staging_01` (scoped to `moras-staging` cluster only):
    - **Test A:** 69 concurrent distinct-mobile requests after 1 slot taken → `59` `201`, `10` `400 soldOut: true`, `allocatedPasses === 60`.
    - **Test B:** 10 concurrent duplicate-mobile requests → `1` `201`, `9` `409`, `1` active doc, active unique compound index `(eventId, normalizedMobileNumber)` verified.
    - **Test C:** Cancelled-pass reactivation + 5-way concurrent re-registration (`1` `201`, `4` `400 soldOut`), new QR differs from original, old QR returns `404` on `/verify-qr`, new QR returns `200`.
    - **Test D:** Real `mongoose.startSession()` transaction performing **two** writes (`Reservation.deleteMany` `deletedCount: 1` + `AuditLog.findOneAndUpdate` `PENDING` → `SUCCESS`), verifying both inside the session before injecting error, aborting via `abortTransaction()`, and verifying outside the session that both `Reservation` (`status: 'pending'`) and `AuditLog` (`operationResult: 'PENDING'`, `deletedCount: 0`) rolled back cleanly, followed by `DELETE /api/reservations/clean-all-tests` (`200`).
  - *Defect Caught & Fixed During Real MongoDB Run:* Under 59 simultaneous distinct-mobile requests, `generateAudiencePassId.js` collided on `passId_1` (`E11000`). Added atomic `nextPassSeq` allocation (`MorasLiveEventSettings.allocatePassId`) and `passId_1` collision retry in `morasLivePasses.js`, after which all Tests A–D passed on `moras-staging`.
  - *Least-Privilege Atlas Permissions:* `moras_staging_user` scoped to `readWrite@themorascafe_staging_01` and restricted to `moras-staging` (`1 Cluster`).
  - *Active MORAS LIVE Customer Wording:* Removed obsolete `Cash or UPI` references from customer-facing reservation response (`morasLivePasses.js`), pass emails (`email.js`), and `MorasLiveAudiencePasses.jsx` (`Payment of ₹149 is due at entry`).
- **Executed Using In-Memory Mocks / Local Build:**
  - All 8 backend suites (`npm test`), including `stage_e_readiness.test.js` (`13/13`) and `moras_live_passes.test.js` (`27/27`).
  - Synthetic backup encryption/tamper suites (`test_backup_lifecycle.js` `6/6`, `test_artifact_lifecycle.js` `11/11`).
  - Frontend production build (`npm run build`: `133` modules, `11` SEO routes).
- **Added Staging Runners:**
  - `backend/test/staging_mongodb_validation.js` (**EXECUTED & PASSED** against `moras-staging` / `themorascafe_staging_01`; exits `2` `BLOCKED` if `STAGING_MONGODB_URI` / `STAGING_DB_NAME` are unset).
  - `backend/test/staging_notifications_smoke.js` (**`BLOCKED`** when `STAGING_TEST_EMAIL` / `STAGING_TEST_WHATSAPP` or staging URLs are unset).
- **Production Safety:** `main` (`8ed15e2`), PR #1–#5, production MongoDB, Render/Cloudflare env vars, and `https://themorascafe.in` were never modified.

---

## B. MongoDB Validation & Isolation Safeguards

- **Isolation Safeguards (`backend/test/staging_mongodb_validation.js`):**
  - Requires both `STAGING_MONGODB_URI` and `STAGING_DB_NAME` (never falls back to `MONGODB_URI` or `MONGODB_BACKUP_URI`).
  - Requires `STAGING_DB_NAME` to match `/^themorascafe_staging_[a-z0-9_]+$/` and rejects production DB names (`brews-memories`, `themorascafe`, `themorascafe_prod`, `prod`, `production`).
  - Parses URI via `new URL(...)`, enforces `mongodb:`/`mongodb+srv:`, verifies URI pathname DB name matches `STAGING_DB_NAME`, fails closed on parse errors, and logs only the validated DB name (never URI or credentials).
  - *Limitation:* Naming validation does not prove a cluster is non-production; the owner must provision and verify an isolated staging MongoDB Atlas cluster.
- **Tests Implemented & Executed (`moras-staging` / `themorascafe_staging_01`): `PASSED` (exit `0`)**
  - **Test A (Atomic 60-Pass Capacity):** 69 concurrent distinct-mobile registrations after 1 slot taken → `59` `201`, `10` `400 soldOut: true`, `allocatedPasses === 60`.
  - **Test B (Duplicate-Mobile Concurrency & Index Check):** Verifies active unique compound index `(eventId, normalizedMobileNumber)` via `collection.indexes()`, submits 10 simultaneous requests for one synthetic mobile (`9845888888`), asserts `1` `201` + `9` `409` and `1` active document in MongoDB.
  - **Test C (Cancelled-Pass Reactivation & Old QR Invalidation):** Preserves original QR token, cancels via `DELETE /api/moras-live/passes/admin/:passId`, reactivates concurrently (5x), asserts new QR differs from original, submits original QR to `POST /api/moras-live/passes/verify-qr` (`404` rejected), and submits new QR to `/verify-qr` (`200` valid without mutating check-in state).
  - **Test D (Real Multi-Document Transaction Rollback):** Starts a real `mongoose.startSession()` transaction, performs two transactional writes (`Reservation.deleteMany` with `deletedCount: 1` and `AuditLog.findOneAndUpdate` updating `operationResult` from `'PENDING'` to `'SUCCESS'` with `deletedCount: 1`), verifies both writes succeeded inside the session before injecting a deliberate error, calls `abortTransaction()` and ends the session, verifies outside the transaction that both `Reservation` (`status: 'pending'`) and `AuditLog` (`operationResult: 'PENDING'`, `deletedCount: 0`) retain their original values, and cleans up synthetic test records via `DELETE /api/reservations/clean-all-tests` (`200`).
  - **Active MORAS LIVE Payment Policy:** Staff/admin payment collection (`POST /collect-payment`, `POST /entrance-admit`, and `Admin.jsx`) is strictly **CASH-only** (`₹149` at entry); direct `UPI` submissions are rejected (`400`) while historical records remain readable.

---

## C. Backup Workflow Safety & Repository Visibility

- **Repository Visibility:** Confirmed `imrakeshdesai-art/brews-and-memories` is **`Public`**.
- **Workflow Protections (`.github/workflows/db-backup.yml`):**
  - Daily `schedule` (`cron: '0 0 * * *'`) is disabled (only `workflow_dispatch` remains).
  - `jobs.backup` has `if: github.event.repository.private == true`, preventing execution or public artifact upload on the current `Public` repository.
  - No production backup secrets are configured and no backup artifacts are uploaded.
- **Remaining Owner Decision:** Choose a private backup destination (**make the repository `Private`**, or **configure a private Cloudflare R2 bucket**) before any real backup execution.
- **Real `mongodump` / `mongorestore` Status:** **`BLOCKED`** (no staging MongoDB URI or `mongodump` binary locally).

---

## D. Email and WhatsApp Isolation & Delivery

- **Isolation Safeguards (`backend/test/staging_notifications_smoke.js`):**
  - Requires `STAGING_TEST_EMAIL` or `STAGING_TEST_WHATSAPP` (never customer recipients).
  - Requires explicit `STAGING_BACKEND_URL` and `STAGING_FRONTEND_URL`; rejects missing, malformed, `localhost`, `127.0.0.1`, and production hostnames (`themorascafe.in`, `brews-backend.onrender.com`, `themorascafe.vercel.app`, `brews-and-memories.pages.dev`).
  - Never prints provider credentials, tokens, or sensitive payloads; reports provider API acceptance separately from confirmed handset/inbox delivery.
- **Live Delivery Status:** **`BLOCKED`** (`exit 2` — staging test recipients, staging URLs, and provider keys are not configured).

---

## E. Dependency Security Audit (`npm audit --omit=dev`)

- **Backend (`2` remaining: `0` critical, `1` high, `1` moderate — down from `11`):** `nodemailer@8.0.11` (high; tertiary SMTP fallback only; fix requires breaking `10.6.2`) and `qs@6.14.3` (moderate; transitive in `express@4.22.1`/`twilio@6.0.2`; `qs.parse` with `10kb` limit).
- **Frontend (`2` remaining: `0` critical, `1` high, `1` moderate — down from `6`):** `react-router-dom@6.30.6` (high; client-side SPA without SSR; fix requires breaking `7.18.7`) and dev-only `esbuild@0.21.5` (moderate; `vite@8.4.1`).

---

## F. Authentication & Security Review

- `auth.js` (`8h` HS256 JWT), `checkRole`/`checkPermission`, Helmet, strict `allowedOrigins` CORS, `10kb` JSON limit, and rate limiters verified. `frontend/src/services/auth.js` stores `admin_token` in `localStorage` (no server-side revocation prior to 8h expiry).

---

## G. Final Readiness Verdict

**`MONGODB STAGING VALIDATION PASSED — PRODUCTION RELEASE STILL CONDITIONAL`**

MongoDB Atlas staging validation (`Tests A–D` in `backend/test/staging_mongodb_validation.js`) passed against the isolated 3-node staging replica set (`moras-staging` / `themorascafe_staging_01`) under least-privilege `readWrite@themorascafe_staging_01` permissions, alongside passing local mocked tests, synthetic backup encryption tests, frontend builds, and GitHub Actions CI.

Production release remains conditional on:
1. Running `staging_notifications_smoke.js` against controlled staging URLs and test recipients (`BLOCKED` pending staging notification configuration).
2. Selecting a private backup destination and running real `mongodump` / `mongorestore` verification (`BLOCKED` pending private backup storage and execution environment).
