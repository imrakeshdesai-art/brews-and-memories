# THE MORAS CAFE — Stage H: Isolated Staging & Operational Validation Report

**Repository:** `imrakeshdesai-art/brews-and-memories` (`Public`)  
**Stage H Branch:** `stage-h/staging-and-operational-validation`  
**Base Branch:** `stage-g/security-and-business-verification` (`e3290d5fa9e09e69537d7104ebb3616495e2621d`)  
**Audit Date:** 2026-12-02  
**Final Readiness Verdict:** **`CONDITIONALLY READY — SPECIFIC STAGING TESTS BLOCKED`**

---

## A. Environment

- **Runtime:** Node.js 20, Vite 5.4.21 (frontend), Express 4.22.1 / Mongoose 7.8.14 (backend).
- **Configured Locally:** In-memory Mongoose test harnesses, offline QR generation (`qrcode`), local Vite production build + SEO pre-renderer, and GitHub Actions CI (`.github/workflows/ci.yml`).
- **Unavailable / Not Provisioned in Workspace:**
  - Isolated staging MongoDB Atlas replica-set URI (`STAGING_MONGODB_URI`) and local `mongod` / `docker` / `mongodump` / `mongorestore`.
  - Controlled staging Brevo/Gmail credentials (`BREVO_API_KEY`, `STAGING_TEST_EMAIL`).
  - Controlled Twilio WhatsApp sandbox/test credentials (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `STAGING_TEST_WHATSAPP`).
  - Private backup object storage or private repo (`MONGODB_BACKUP_URI`, `BACKUP_ENCRYPTION_KEY`).
- **Production Safety:** `main` (`8ed15e2`), PR #1–#4, production MongoDB, Render/Cloudflare env vars, and `https://themorascafe.in` were never touched.

---

## B. MongoDB Validation

- **Added Staging Runner:** `backend/test/staging_mongodb_validation.js` (requires explicit `STAGING_MONGODB_URI`, aborts if production DB name detected, exits with code `2` `BLOCKED` if unset).
- **Execution Status:** **`BLOCKED`** — `STAGING_MONGODB_URI` is not available and neither `mongod` nor `docker` is installed locally.
- **What Remains Unvalidated Against Live MongoDB (Tests A–D):**
  - `MorasLiveEventSettings.acquirePassSlot` (`$expr` conditional `findOneAndUpdate`) under 70 concurrent requests against a real MongoDB replica set.
  - Compound unique index `{ eventId: 1, normalizedMobileNumber: 1 }` and atomic `CANCELLED` reactivation (`persistOrReactivatePass`) under real concurrent duplicate writes.
  - Real multi-document replica-set transactions (`DELETE /api/reservations/clean-all-tests` and `DELETE /api/orders/clean-all-tests`).
- **Mocked Local Verification (NOT a substitute for real MongoDB):** All 13 checks in `stage_e_readiness.test.js` and 27 checks in `moras_live_passes.test.js` passed against in-memory mocks.

---

## C. Backup and Restore & Repository Visibility Finding

- **Critical Visibility Finding:** `imrakeshdesai-art/brews-and-memories` is **`Public`**. GitHub Actions artifacts on a public repository are publicly downloadable by anyone. Even with AES-256-GCM encryption, uploading production database dumps as public GitHub Actions artifacts is unacceptable.
- **Hardening Applied in Stage H (`.github/workflows/db-backup.yml`):**
  - Disabled the automatic daily `schedule` (`cron: '0 0 * * *'`), leaving `workflow_dispatch` only.
  - Added `if: github.event.repository.private == true` on `jobs.backup` so the workflow cannot run or upload artifacts while the repository is public.
- **Recommended Zero/Low-Cost Storage Options:**
  1. **Make the repository `Private`** (GitHub Free supports private repos with 2,000 Actions minutes/month & private artifacts), **OR**
  2. **Upload encrypted `.archive.enc` backups to a private Cloudflare R2 bucket** (10 GB/month free tier, private S3-compatible bucket, zero egress fees).
- **Real `mongodump` / `mongorestore` Status:** **`BLOCKED`** — no staging MongoDB URI or `mongodump`/`mongorestore` binary is present locally. Synthetic AES-256-GCM encryption, tamper rejection, and SHA-256 checks passed (`test_backup_lifecycle.js` 6/6, `test_artifact_lifecycle.js` 11/11).

---

## D. Email and WhatsApp Delivery Validation

- **Added Staging Runner:** `backend/test/staging_notifications_smoke.js` (requires `STAGING_TEST_EMAIL` / `STAGING_TEST_WHATSAPP`, exits with code `2` `BLOCKED` if unset).
- **Email (`backend/src/utils/email.js`):** 3-tier fallback (`BREVO_API_KEY` → `GMAIL_PROXY_URL` → `GMAIL_USER`/`GMAIL_APP_PASS`), `escapeHtml` sanitization, non-blocking dispatch, `confirmationEmailSent` guard on reservations, and `emailDeliveryStatus` tracking on MORAS LIVE passes. **Live delivery status: `BLOCKED`** (no staging provider key / test inbox configured). Note: `BACKEND_URL` must be set explicitly in staging so MORAS LIVE pass emails do not fall back to `https://brews-backend.onrender.com`.
- **WhatsApp (`backend/src/utils/whatsapp.js`):** Twilio REST client, non-blocking after order `201`. **Live delivery status: `BLOCKED`** (no Twilio sandbox credentials or authorized test recipient configured).

---

## E. Dependency Security Audit (`npm audit --omit=dev`)

- **Backend (`2` remaining: `0` critical, `1` high, `1` moderate — down from `11`):**
  - `nodemailer@8.0.11` (direct; vulnerable `<=10.1.3`, **high**): patched `10.6.2` requires breaking major upgrade (`8.x` → `10.x`). Mitigated in runtime because `nodemailer` is only the tertiary SMTP fallback with server-controlled headers/escaped HTML.
  - `qs@6.14.3` (transitive under `express@4.22.1` & `twilio@6.0.2`, **moderate**): patched in `6.16.2` (already used by `body-parser@1.20.9`), requires `express@5.x` breaking upgrade or npm override. Mitigated because Express uses `qs.parse` with a `10kb` body cap rather than `qs.stringify` comma format.
- **Frontend (`2` remaining: `0` critical, `1` high, `1` moderate — down from `6`):**
  - `react-router-dom@6.30.6` (`react-router@6.30.6`, **high**): patched `7.18.7` requires breaking major upgrade (`6.x` → `7.x`). Mitigated because the app is a client-side SPA with no SSR hydration (`deserializeErrors` unused) and static `<Link>` targets.
  - `esbuild@0.21.5` (transitive under `vite@5.4.21`, **moderate**): dev-server-only, excluded from `--omit=dev` production bundle; patched in breaking `vite@8.4.1`.

---

## F. Authentication & Security Review

- **JWT & Authorization:** `auth.js` verifies `HS256` JWTs (`8h` expiry, `auth.js:36`); `checkRole` and `checkPermission` enforce `admin`, `kitchen`, and door-staff boundaries; `bcrypt` hashes passwords (`User.js`).
- **Frontend Token Storage:** `frontend/src/services/auth.js` stores `admin_token` in `localStorage` (standard for cross-origin Cloudflare Pages → Render API without third-party cookie issues, but carries XSS exposure if any script injection occurs and lacks server-side revocation before the 8h expiry).
- **Headers, CORS & Rate Limits:** Helmet enabled, strict `allowedOrigins` CORS, `10kb` payload limit, `trust proxy: 1`, `authLimiter` (`5/15m`), `trackLimiter` (`30/min`), and global limiter (`200/15m`).

---

## G. CI and Regression Summary

- **Mocked / Local Backend Suites (`npm test`):** All 8 suites passed (including `stage_e_readiness.test.js` 13/13 and `moras_live_passes.test.js` 27/27).
- **Backup Synthetic Suites:** `test_backup_lifecycle.js` (6/6) and `test_artifact_lifecycle.js` (11/11) passed.
- **Frontend Production Build (`npm run build`):** Passed (`133` modules, `11` SEO routes pre-rendered).
- **Blocked Real-Infra Suites:** `staging_mongodb_validation.js` (`exit 2: BLOCKED`) and `staging_notifications_smoke.js` (`exit 2: BLOCKED`).

---

## H. Final Readiness Verdict

**`CONDITIONALLY READY — SPECIFIC STAGING TESTS BLOCKED`**

Code-level security, business-detail accuracy (`The Moras Cafe`, `Udayshree Sports Academy`, `586103`, `4.4★` / `14` reviews), UPI removal, MORAS LIVE atomic capacity/reactivation logic, dependency patching, and CI gates are verified locally and in GitHub Actions. Production release remains conditional on:
1. Executing `staging_mongodb_validation.js` against a live staging MongoDB Atlas replica set.
2. Executing `staging_notifications_smoke.js` against controlled staging Email and Twilio WhatsApp test recipients.
3. Making the repository private or switching backup storage to private Cloudflare R2, then executing an isolated `mongodump` + `mongorestore` test.
