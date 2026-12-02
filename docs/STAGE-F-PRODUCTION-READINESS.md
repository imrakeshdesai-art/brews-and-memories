# THE MORAS CAFE — Stage F: Production Readiness & Staging Validation Report

**Repository:** `imrakeshdesai-art/brews-and-memories`  
**Stage F Branch:** `stage-f/production-readiness`  
**Audit Date:** 2026-12-02  
**Production Verdict:** **CONDITIONALLY READY — staging verification outstanding**

---

## 1. Executive Summary

Stages A–E2 have established a clean, cohesive hospitality website, the owner-approved 2026 food menu (52 food items, M/L pizzas), untouched beverage menu (46 items), removal of the incomplete UPI integration, request-only birthday booking workflows (₹199 package / ₹59 advance / ₹140 balance), atomic MORAS LIVE 60-pass capacity guards, and automated GitHub Actions CI.

However, **production merge and deployment are NOT yet unconditionally cleared** because:
1. **Live MongoDB staging validation is BLOCKED** (no staging MongoDB Atlas cluster or local `mongod`/Docker instance is available in this environment).
2. **Automated encrypted backups** exist on an unmerged branch (`feat/automated-encrypted-database-backups` / `02bdeae`) and are **not** on `main` or `stage-e`/`stage-f`, and no isolated backup restoration test has been executed.
3. **Production dependency vulnerabilities** exist (`backend`: 11 total — 2 critical, 6 high, 3 moderate; `frontend`: 6 total — 4 high, 2 moderate).
4. **Live Email/WhatsApp staging delivery** has not been executed against controlled test recipients.
5. **Owner confirmations RESOLVED in Stage G:** Address spelling (`Udayshree Sports Academy`) and Google rating (`4.4 stars`, `14 reviews`) have been confirmed by the owner.

---

## 2. Verified Repository & PR Baseline

| Item | Branch / Target | Verified Commit / State |
| --- | --- | --- |
| `main` (Production) | `origin/main` | `8ed15e21292e588572da06c05cbdcdaf92e6a09b` (untouched) |
| Stage D | `stage-d/brand-consistency` | `12023283c9a970b07362d404b2bd011430e498c7` |
| Stage E | `stage-e/pre-production-readiness` | `201d9fd47d11df3db14d53dccaa9f8b9c5a6cd69` (3 commits ahead, 0 behind Stage D) |
| Stage F | `stage-f/production-readiness` | Branched from `201d9fd47d11df3db14d53dccaa9f8b9c5a6cd69` |
| PR #1 | `stage-d/brand-consistency` → `main` | **Draft** (unmerged, untouched) |
| PR #2 | `stage-e/pre-production-readiness` → `stage-d/brand-consistency` | **Draft** (unmerged; address-spelling note corrected to `Udayshree` vs `Udayashree`) |
| GitHub Actions CI | `.github/workflows/ci.yml` | Backend Test Suite & Frontend Production Build passed on `201d9fd` (`push` & `pull_request`) |

---

## 3. Classified Findings

### High Findings
1. **Unverified Real MongoDB Atomic Capacity & Transaction Behaviour (BLOCKED — Staging Infra)**
   - **Component:** `backend/src/models/MorasLiveEventSettings.js`, `backend/src/routes/morasLivePasses.js`, `backend/src/routes/orders.js`, `backend/src/routes/reservations.js`
   - **Evidence:** All 8 backend test suites use in-memory Mongoose model mocks (`readyState === 0`). Real MongoDB `$expr` conditional `findOneAndUpdate` (`acquirePassSlot`) and multi-document replica-set transactions (`clean-all-tests`) have not run against live MongoDB.
   - **Risk:** Schema/index mismatches, `allocatedPasses` cold-start sync edge cases, or standalone-vs-replica-set transaction failures could surface in production.
   - **Remediation:** Provision an isolated staging MongoDB Atlas M0/replica-set database and execute the Staging Validation Plan (Section 4).
   - **Resolvable in Stage F:** No (requires staging DB credentials/cluster).

2. **Automated Database Backups Missing from Release Branches & Unverified Restoration**
   - **Component:** Repository branch state (`feat/automated-encrypted-database-backups` `02bdeae` vs `main` / `stage-e` / `stage-f`); MongoDB Atlas M0 free tier.
   - **Evidence:** `.github/workflows/db-backup.yml` and `scripts/backup/*` exist only on `feat/automated-encrypted-database-backups` and are absent from `main` and `stage-f`. Atlas M0 includes no automated cloud snapshots.
   - **Risk:** Accidental data loss or destructive admin mistake cannot be recovered.
   - **Remediation:** Review and merge/port the encrypted backup workflow after staging restore verification (Section 6).
   - **Resolvable in Stage F:** Partially (documented procedure below; execution requires staging DB + storage).

3. **Production Dependency Vulnerabilities (`npm audit --omit=dev`)**
   - **Component:** `backend/package.json` (`11` vulnerabilities: `2` critical — `mongoose`, `proxy-addr`; `6` high — `axios`, `body-parser`, `follow-redirects`, `form-data`, `ip-address`, `nodemailer`; `3` moderate) and `frontend/package.json` (`6` vulnerabilities: `4` high — `axios`, `follow-redirects`, `form-data`, `react-router-dom`; `2` moderate).
   - **Evidence:** `npm audit --omit=dev` executed on 2026-12-02.
   - **Risk:** Exposure to known CVEs in HTTP parsing, request forwarding, and ODM layers.
   - **Remediation:** Schedule a dedicated dependency-upgrade pass (`npm audit fix` + full regression/build verification) before production go-live.
   - **Resolvable in Stage F:** Deferred to avoid unrequested dependency churn during audit stage.

### Medium Findings
4. **Cancelled MORAS LIVE Pass Re-Registration Blocked by Compound Unique Index**
   - **Component:** `backend/src/models/MorasLiveAudiencePass.js` (lines 179–182) & `backend/src/routes/morasLivePasses.js` (line 201)
   - **Evidence:** Schema defines `{ eventId: 1, normalizedMobileNumber: 1 }, { unique: true }` unconditionally, while `POST /reserve` allows re-registration if `existing.reservationStatus === 'CANCELLED'`.
   - **Risk:** If an admin cancels a pass and that same customer re-registers, MongoDB raises `E11000` (handled safely without capacity leak by `releaseCapacitySlot`, but returning `500` to the customer).
   - **Remediation:** Convert to a partial unique index (`partialFilterExpression: { reservationStatus: { $ne: 'CANCELLED' } }`) or reactivate the cancelled pass document on re-registration.
   - **Resolvable in Stage F:** Documented for targeted follow-up before event launch.

5. **Admin JWT Stored in `localStorage` Without Server-Side Revocation**
   - **Component:** `frontend/src/services/auth.js` (lines 8–18), `backend/src/routes/auth.js` (lines 33–37)
   - **Evidence:** `admin_token` (8h JWT) is stored in `localStorage` and sent via `Authorization: Bearer`.
   - **Risk:** Any future XSS vulnerability could read `localStorage`; logging out only clears client storage.
   - **Remediation:** Acceptable for current single-domain SPA with strict Helmet/React escaping, but consider `HttpOnly; Secure; SameSite=Strict` cookies in a future hardening pass.

6. **MORAS LIVE Email QR Stream Defaults `BACKEND_URL` to Production Render URL**
   - **Component:** `backend/src/utils/email.js` (line 748)
   - **Evidence:** `const backendBase = (process.env.BACKEND_URL || 'https://brews-backend.onrender.com').replace(/\/+$/, '');`
   - **Risk:** Staging pass emails without `BACKEND_URL` set will embed production QR image URLs.
   - **Remediation:** Always set `BACKEND_URL` explicitly in staging environment variables.

### Low Findings
7. **In-Memory Rate Limiter & Render Free-Tier Cold Starts**
   - **Component:** `backend/src/app.js`, `DEPLOYMENT.md`
   - **Evidence:** `express-rate-limit` uses default in-memory store (resets on Render spin-down); Render free tier sleeps after 15 minutes of inactivity (~30–50s cold start).
   - **Risk:** First customer request after idle period experiences high latency; rate limits reset across restarts.
   - **Remediation:** Acceptable for 20–100 orders/day on a tight budget; monitor uptime with a free external health check pinging `/api/health` if cold starts impact table QR ordering.

---

## 4. MongoDB Staging Validation Plan (Isolated Staging DB Only)

**Prerequisites:** Separate staging MongoDB Atlas M0 cluster (`brews_memories_staging`), `NODE_ENV=staging`, `USE_MOCK_DB=false`, never using production `MONGODB_URI`.

1. **Replica-Set & Index Check:** Confirm `MorasLiveAudiencePass` and `Order` indexes build cleanly (`Order.init()`) and verify whether `mongoose.startSession()` transactions succeed on Atlas M0 (Atlas M0 shared clusters support replica-set transactions, whereas standalone local `mongod` does not).
2. **Atomic Capacity Sync:** Seed `MorasLiveEventSettings` without `allocatedPasses` and with `5` existing `ACTIVE` passes; run 1st `POST /api/moras-live/passes/reserve` and verify `allocatedPasses` initializes to `5` and increments to `6`.
3. **70-Request Concurrency Burst:** Fire 70 concurrent `POST /api/moras-live/passes/reserve` requests against staging; verify `countDocuments === 60`, `allocatedPasses === 60`, and `10` return `400 soldOut: true`.
4. **Duplicate Mobile & Rollback:** Fire 5 concurrent requests with the same mobile; verify 1 succeeds (`201`), 4 return `409`, and `allocatedPasses` increments by `1`.
5. **Cancellation & Reactivation:** Call `DELETE /api/moras-live/passes/admin/:passId` twice; verify `allocatedPasses` decrements once (`59`). Call `POST /api/moras-live/passes/admin/reactivate`; verify `allocatedPasses` returns to `60`.
6. **QR Check-In:** Verify `POST /api/moras-live/passes/check-in-entry` rejects unpaid passes (`400`) and admits paid passes once (`200`, then `409`).

---

## 5. Email & WhatsApp Staging Validation Plan

- **Current Implementation Audit:**
  - **Email (`backend/src/utils/email.js`):** 3-tier HTTPS/SMTP fallback (`BREVO_API_KEY` → `GMAIL_PROXY_URL` → `GMAIL_USER`/`GMAIL_APP_PASS`). Order emails fire non-blocking after `201`; reservation emails fire on admin `confirmed` status (`confirmationEmailSent` guard); MORAS LIVE pass emails fire via `setImmediate` with `emailDeliveryStatus` tracking (`PENDING`/`SENT`/`FAILED`). No old UPI confirmation wording remains in reservation emails.
  - **WhatsApp (`backend/src/utils/whatsapp.js`):** Twilio REST client (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `NOTIFY_WHATSAPP_PHONE`), non-blocking after `201` order creation; logs error on failure without failing the order.
- **Safe Staging Test Plan (Controlled Test Recipients Only):**
  1. Configure `BREVO_API_KEY` (or test Gmail) and `BACKEND_URL=<staging-backend-url>` in staging; set `NOTIFY_WHATSAPP_PHONE` to an owner/QA test number only.
  2. Submit 1 test order with a QA email; verify Brevo delivery, HTML rendering, tracking link, and non-blocking `201` response.
  3. Submit 1 birthday request; confirm **0** emails sent on submission; manually confirm via `PATCH /api/reservations/:id` and verify confirmation email shows `Booking Confirmed` without claiming UPI payment verification.
  4. Reserve 1 MORAS LIVE pass; verify QR image loads from staging `BACKEND_URL` and `emailDeliveryStatus` updates to `SENT`.

---

## 6. Database Backup & Restoration Plan

- **Current State:** No automated backup workflow is active on `main`, `stage-d`, `stage-e`, or `stage-f`. An encrypted backup pipeline exists on `feat/automated-encrypted-database-backups` (`02bdeae`).
- **Staging-Only Restoration Procedure:**
  1. Export a point-in-time `mongodump` or encrypted backup artifact from staging/production (read-only) to an isolated encrypted archive.
  2. Restore **only** into a separate `brews_memories_restore_test` database (`mongorestore --nsFrom="brews-memories.*" --nsTo="brews_memories_restore_test.*"`) — **never** `--drop` on production URI.
  3. Verify collection counts (`orders`, `reservations`, `morasliveaudiencepasses`, `morasliveeventsettings`, `users`, `menuavailabilities`) and spot-check legacy reservation records (`upiRef`, `paymentMethod`) and `Order` tracking hashes.

---

## 7. Security & Operational Audit Summary

- **Auth & RBAC:** `bcrypt` password hashing (`User.js`), `8h` JWT (`auth.js`), `checkRole` & `checkPermission` guards on admin/kitchen/door-staff routes — **PASS**.
- **Input Validation & Injection:** Server-side `calculateOrderTotal` (`menuCatalog.js`), `escapeHtml` (`email.js`), CWE-1236 CSV formula escaping (`morasLive.js`, `morasLivePasses.js`), `10kb` JSON body limit (`app.js`), `isTest: false` forced on public creation routes — **PASS**.
- **CORS, Headers & Rate Limits:** Strict `allowedOrigins` (no wildcard), `helmet()`, `trust proxy: 1`, `authLimiter` (`5 / 15m`), `trackLimiter` (`30 / min`), global limiter (`200 / 15m`) — **PASS**.
- **Error Handling & Readiness:** Production mode hides stack traces; `/api/health` omits user PII; `/api/health/ready` returns `503` when MongoDB is disconnected — **PASS**.
- **Gaps:** Dependency vulnerabilities (`npm audit`, Section 3 #3) and `localStorage` JWT storage (Section 3 #5).

---

## 8. Hosting & Infrastructure Assessment (20–100 Orders/Day)

| Layer | Current Platform | Free-Tier Constraints & Risk | Budget-Conscious Recommendation |
| --- | --- | --- | --- |
| Frontend | Cloudflare Pages | Global CDN, HTTPS, generous free tier | Keep as-is (strong fit) |
| Backend | Render (Free Tier) | 15m idle sleep (~30–50s cold start), ephemeral disk | Acceptable for launch; consider Render Starter (\$7/mo) only if cold starts frustrate table-QR diners |
| Database | MongoDB Atlas M0 | 512 MB limit, no cloud snapshots/PITR | Keep M0 for 20–100 orders/day, **provided** automated encrypted backups (from `02bdeae`) are merged and restore-tested |
| DNS / HTTPS | `themorascafe.in` + Cloudflare/Render | Automatic TLS | Verify CAA/DNS records and `ALLOWED_ORIGINS` before go-live |

---

## 9. Customer-Facing Business Accuracy Verification

- **Birthday Reservations:** Request-only until admin confirms; ₹199 package / ₹59 advance / ₹140 balance terms preserved; zero active UPI links/QR/UTR forms — **PASS**.
- **Historical Records:** Legacy `upiRef` / `paymentMethod` fields preserved in schema and readable in Admin — **PASS**.
- **MORAS LIVE:** Capped at `60` audience passes; QR check-in intact — **PASS**.
- **Menus & Branding:** 2026 food menu (`52` items, `15` M/L pizzas), untouched beverage menu (`46` items), and approved branding/logos preserved — **PASS**.
- **Owner Confirmations (RESOLVED):** Owner confirmed address spelling (`At Udayshree Sports Academy, Solapur Rd, Vijayapura, Karnataka 586103`) and Google rating (`4.4 stars`, `14 reviews`).

---

## 10. Production Go-Live Checklist

1. [ ] Owner confirms address spelling (`Udayshree` vs `Udayashree`) and Google rating (`4.3★` vs `4.4★`).
2. [ ] Provision isolated staging MongoDB Atlas cluster & run Section 4 concurrency/transaction validation.
3. [ ] Run Section 5 controlled Email/WhatsApp staging delivery check.
4. [ ] Port & verify encrypted database backup + isolated restore test (Section 6).
5. [ ] Run `npm audit fix` (backend & frontend) and re-verify all test suites + build.
6. [ ] Verify Render & Cloudflare production env vars (`JWT_SECRET`, `ALLOWED_ORIGINS`, `MONGODB_URI`, `BACKEND_URL`, `BREVO_API_KEY`, `TWILIO_*`).
7. [ ] Merge PR #1 (`stage-d` → `main`), PR #2 (`stage-e` → `stage-d` or `main`), and Stage F only after owner approval.
