# Database Backup & Disaster Recovery Guide — THE MORAS CAFE
## Zero-Cost GitHub Actions Encrypted Artifacts Edition

This document specifies the automated, encrypted database backup pipeline and disaster recovery procedures for **THE MORAS CAFE** production database (`themorascafe` on MongoDB Atlas), operating at **₹0 additional monthly cost** with zero external cloud storage subscriptions.

---

## 1. System Architecture

```mermaid
flowchart TD
    subgraph Trigger ["Automated Scheduling"]
        Cron["Cron Schedule: Daily at 00:00 UTC (05:30 AM IST)\n+ Manual workflow_dispatch"]
    end

    subgraph CI ["GitHub Actions Runner (Ephemeral Ubuntu Sandbox)"]
        Dump["1. mongodump --db=themorascafe --gzip --archive\n(Dedicated Read-Only MongoDB User)"]
        SizeCheck1["2. Size Safeguard Check (< 50 MB threshold)"]
        Encrypt["3. AES-256-GCM Authenticated Encryption\n(12-byte IV + 16-byte Auth Tag + TMCB Header)"]
        Wipe["4. Immediate Secure Wipe of Unencrypted Dump"]
        Checksum["5. SHA-256 Transport Integrity Hash & Manifest"]
    end

    subgraph Storage ["GitHub Actions Artifact Storage (7-Day Retention • ₹0 Cost)"]
        Artifact["Encrypted Artifact Package\n- tmc-backup-YYYYMMDD_HHMMSS.archive.enc\n- tmc-backup-YYYYMMDD_HHMMSS.archive.enc.sha256\n- backup-manifest.json"]
    end

    Cron --> Dump --> SizeCheck1 --> Encrypt --> Wipe --> Checksum --> Artifact
```

### Key Technical Parameters:
* **Source:** MongoDB Atlas cluster, application database `themorascafe`.
* **Access Scope:** Strictly limited to collections and indexes of `themorascafe`. Unsupported Atlas system databases (`admin`, `config`, `local`) are explicitly omitted.
* **Database User Privilege:** Dedicated read-only user (`read` role only on `themorascafe`).
* **Encryption Algorithm:** **AES-256-GCM** (Authenticated Encryption with Associated Data).
* **Key Size:** 256 bits (32 bytes).
* **Nonce/IV:** Unique, cryptographically secure 96-bit (12 bytes) per backup generated via `crypto.randomBytes(12)`.
* **Integrity Guarantee:** 128-bit (16-byte) authentication tag validated by the cipher during decryption. Any byte modification halts decryption with `AUTHENTICATION FAILED`.
* **Secondary Verification:** Companion `.sha256` checksum sidecar file for transport validation.
* **Storage Destination:** GitHub Actions workflow artifacts (`actions/upload-artifact@v4`).
* **Retention Period:** **7 days** (explicitly enforced in workflow).
* **Size Safeguard:** Hard limit of 50 MB; aborts automatically if backup exceeds threshold.
* **Monthly Financial Cost:** **₹0.00** (Zero third-party storage fees, zero credit cards).

---

## 2. Storage Limits & Cost Analysis

| Component | Policy / Quota | Café Backup Usage | Monthly Cost |
| :--- | :--- | :--- | :--- |
| **GitHub Actions Minutes** | 2,000 mins/mo (Private) / Unlimited (Public) | ~15 minutes / month | **₹0.00** |
| **GitHub Artifact Storage** | 500 MB included (Private) / Unlimited (Public) | ~3.5 MB (7 daily snapshots × ~500 KB) | **₹0.00** |
| **Spending Limit** | Defaults to $0.00 | Hard-capped; cannot bill | **₹0.00** |
| **Cloud Storage (R2/S3)** | NOT USED | 0 bytes | **₹0.00** |
| **Total Additional Cost** | — | — | **₹0.00 / month** |

### Safety Safeguards Against Accidental Charges:
1. **GitHub Spending Limit:** GitHub accounts default to a $0 spending limit on Actions and Packages. You cannot be billed unless you deliberately configure a credit card and raise the spending limit.
2. **7-Day Retention:** GitHub automatically purges artifacts after 7 days, preventing historical storage accumulation.
3. **50 MB Application Cap:** The orchestrator aborts execution before artifact creation if the database dump exceeds 50 MB.

---

## 3. MongoDB Atlas Dedicated Read-Only User Setup

Do not use your primary application connection string for backups. Create a dedicated read-only database user:

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Navigate to **Database Access** under Security.
3. Click **Add New Database User**.
4. Authentication Method: **Password**.
5. Username: `tmc_backup_reader`.
6. Password: Click **Autogenerate Secure Password** and copy it.
7. Database User Privileges:
   * Select **Built-in Role** > Choose **Add Built-In Role** and assign:
   * Role: `read`
   * Database: `themorascafe`
8. Restrict access to `themorascafe` only. Save user.
9. Format your backup URI:
   ```text
   mongodb+srv://tmc_backup_reader:<PASSWORD>@cluster0.17oef.mongodb.net/themorascafe?retryWrites=true&w=majority
   ```

---

## 4. GitHub Actions Secrets Configuration

Only **two secrets** are required in GitHub Actions (zero cloud storage credentials needed):

In your GitHub repository (`imrakeshdesai-art/brews-and-memories`):
1. Navigate to **Settings** > **Secrets and variables** > **Actions**.
2. Click **New repository secret**:

| Secret Name | Value Description | Security Scope |
| :--- | :--- | :--- |
| `MONGODB_BACKUP_URI` | Read-only connection string for `tmc_backup_reader` | Read-only access to `themorascafe` DB only |
| `BACKUP_ENCRYPTION_KEY` | 64-character hex string (256-bit AES key) | **Keep offline recovery copy safe!** |

### Generating a 256-bit Encryption Key:
Run this command in any terminal to generate your random 256-bit hex key:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> [!CAUTION]
> **Store your `BACKUP_ENCRYPTION_KEY` in a secure password manager or offline vault.** If this key is lost, encrypted backups cannot be recovered by anyone, including GitHub or MongoDB Atlas.

---

## 5. Security & Repository Visibility Considerations

> [!IMPORTANT]
> **Public vs. Private Repository Artifact Behavior:**
> * In a **Public Repository**, GitHub Actions workflow runs and artifacts can be downloaded by anyone who visits the repository's Actions tab.
> * Even though the artifact is encrypted with military-grade AES-256-GCM and mathematically unbreakable without your 256-bit key, storing encrypted customer records in public artifacts means the encrypted blobs are publicly downloadable.
> * If the repository is set to **Private**, artifact downloads are restricted strictly to authenticated repository collaborators.
> * Because GitHub Free provides 500 MB of free private artifact storage (and our 7-day retention consumes ~3.5 MB), **keeping the repository Private achieves ₹0 cost while keeping all backup artifacts 100% confidential**.

---

## 6. Disaster Recovery & Manual Restoration Manual

> [!WARNING]
> **STRICT SAFETY RULE: NEVER RUN UNATTENDED OR AUTOMATED RESTORES AGAINST PRODUCTION.**
> An accidental `mongorestore --drop` against the live cluster would erase all new customer orders placed since the backup. Production restoration must always be performed manually with explicit owner approval.

### Phase 1: Retrieve and Decrypt the Backup
1. **Download the Artifact:**
   * Go to the GitHub repository > **Actions** > Click on the latest successful **Database Backup** workflow run.
   * Scroll down to **Artifacts** and click `themorascafe-db-backup-<run_id>` to download the ZIP file.
2. **Extract the ZIP:**
   * Extract the ZIP archive into a local folder (e.g., `./restore/`).
   * You will see:
     - `tmc-backup-YYYYMMDD_HHMMSS.archive.enc`
     - `tmc-backup-YYYYMMDD_HHMMSS.archive.enc.sha256`
     - `backup-manifest.json`
3. **Verify SHA-256 Checksum:**
   ```powershell
   Get-FileHash -Algorithm SHA256 ./restore/tmc-backup-*.archive.enc
   # Compare output with the value in the .sha256 file
   ```
4. **Decrypt with Authenticated Tag Verification:**
   ```bash
   node scripts/backup/decrypt_backup.js ./restore/tmc-backup-YYYYMMDD_HHMMSS.archive.enc ./restore/themorascafe.archive
   ```
   *If the archive has been altered or the key is incorrect, this step halts immediately with `AUTHENTICATION FAILED`.*

---

### Phase 2: Isolated Sandbox Verification (MANDATORY BEFORE PRODUCTION)
Always restore first into an isolated local container or staging database (`themorascafe_staging`) to verify data integrity:

```bash
mongorestore --uri="$MONGODB_STAGING_URI" --nsFrom="themorascafe.*" --nsTo="themorascafe_staging.*" --gzip --archive="./restore/themorascafe.archive"
```

Verify in staging:
* Document counts for `orders`, `reservations`, and `users`.
* Check existence of sparse unique index `idempotencyKey_1`.
* Confirm no record corruption.

---

### Phase 3: Emergency Production Recovery (Requires Explicit Owner Approval)
Only if the production database has experienced catastrophic data loss or corruption:

1. Confirm all café staff have paused taking new table orders.
2. Execute target collection restore:
   ```bash
   mongorestore --uri="$MONGODB_ADMIN_URI" --nsInclude="themorascafe.*" --gzip --archive="./restore/themorascafe.archive"
   ```
3. Re-verify the live Kitchen Display screen (`/admin`) and run a read-only index verification.
4. Notify staff to resume taking orders.
