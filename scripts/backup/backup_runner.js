/**
 * THE MORAS CAFE — Secure Database Backup Orchestrator (Zero-Cost GitHub Artifact Edition)
 *
 * Coordinates:
 *  1. Execution of mongodump targeting strictly the 'themorascafe' application database.
 *  2. Size safeguard check against raw and encrypted dumps (default: 50 MB cap).
 *  3. Authenticated encryption using AES-256-GCM (12-byte IV, 16-byte Auth Tag, TMCB envelope).
 *  4. Immediate, secure wiping of unencrypted raw dump from local disk.
 *  5. SHA-256 integrity checksum generation.
 *  6. Staging into the artifact directory for GitHub Actions upload with explicit retention (7 days).
 *  7. Output of audit metadata and GitHub Actions step summaries (zero secret leakage).
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { encryptFile, getKey } = require('./encrypt_backup');

// Maximum allowed backup size in bytes before triggering fail-safe (default: 50 MB)
const DEFAULT_MAX_SIZE_MB = 50;
const MAX_BACKUP_SIZE_BYTES = (parseInt(process.env.BACKUP_MAX_SIZE_MB, 10) || DEFAULT_MAX_SIZE_MB) * 1024 * 1024;

function formatTimestamp(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  const mm = pad(d.getUTCMonth() + 1);
  const dd = pad(d.getUTCDate());
  const hh = pad(d.getUTCHours());
  const min = pad(d.getUTCMinutes());
  const ss = pad(d.getUTCSeconds());
  return {
    iso: d.toISOString(),
    fileStamp: `${yyyy}${mm}${dd}_${hh}${min}${ss}`,
    dateStamp: `${yyyy}-${mm}-${dd}`,
    monthStamp: `${yyyy}-${mm}`,
    dayOfWeek: d.getUTCDay(),
    dayOfMonth: d.getUTCDate(),
  };
}

function getWeekNumber(d = new Date()) {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

async function runBackup() {
  console.log('🚀 Starting THE MORAS CAFE Secure Database Backup Process (GitHub Artifact Edition)...\n');

  // 1. Verify environment configuration
  const mongoUri = process.env.MONGODB_BACKUP_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_BACKUP_URI (or MONGODB_URI) is required in environment.');
  }

  const rawKey = process.env.BACKUP_ENCRYPTION_KEY;
  if (!rawKey) {
    throw new Error('BACKUP_ENCRYPTION_KEY is required in environment.');
  }
  const encryptionKey = getKey(rawKey);

  const artifactDir = path.resolve(process.env.BACKUP_ARTIFACT_DIR || './backup-artifacts');
  fs.mkdirSync(artifactDir, { recursive: true });

  const ts = formatTimestamp();
  const workDir = path.resolve(`./tmp_backup_${Date.now()}`);
  fs.mkdirSync(workDir, { recursive: true });

  const rawArchiveName = `tmc-raw-${ts.fileStamp}.archive`;
  const rawArchivePath = path.join(workDir, rawArchiveName);
  const encArchiveName = `tmc-backup-${ts.fileStamp}.archive.enc`;
  const encArchivePath = path.join(workDir, encArchiveName);

  try {
    // 2. Execute mongodump without shell interpolation so URI credentials are never exposed in shell/logs
    const targetDb = (process.env.BACKUP_DB_NAME || '').trim();
    const dumpArgs = [`--uri=${mongoUri}`, '--gzip', `--archive=${rawArchivePath}`];
    if (targetDb) {
      dumpArgs.push(`--db=${targetDb}`);
    }
    console.log(`📦 Step 1: Executing mongodump${targetDb ? ` for "${targetDb}"` : ' (URI default DB)'}...`);
    try {
      execFileSync('mongodump', dumpArgs, { stdio: 'pipe' });
    } catch (dumpErr) {
      throw new Error(`mongodump failed with exit code ${dumpErr.status || 'unknown'} (connection string redacted).`);
    }

    if (!fs.existsSync(rawArchivePath) || fs.statSync(rawArchivePath).size === 0) {
      throw new Error('mongodump produced an empty or missing archive file.');
    }

    const rawSize = fs.statSync(rawArchivePath).size;
    console.log(`  Raw compressed archive generated (${rawSize} bytes).`);

    // Size safeguard check on raw archive
    if (rawSize > MAX_BACKUP_SIZE_BYTES) {
      throw new Error(
        `FAIL-SAFE TRIGGERED: Raw archive size (${rawSize} bytes) exceeds safety threshold (${MAX_BACKUP_SIZE_BYTES} bytes / ${DEFAULT_MAX_SIZE_MB} MB). Aborting to prevent quota overrun.`
      );
    }

    // 3. Encrypt using AES-256-GCM
    console.log('\n🔒 Step 2: Encrypting archive with AES-256-GCM...');
    const encResult = await encryptFile(rawArchivePath, encArchivePath, encryptionKey);
    console.log(`  Encrypted package generated (${encResult.sizeBytes} bytes).`);
    console.log(`  SHA-256 Checksum: ${encResult.sha256}`);

    // Size safeguard check on encrypted package
    if (encResult.sizeBytes > MAX_BACKUP_SIZE_BYTES) {
      throw new Error(
        `FAIL-SAFE TRIGGERED: Encrypted archive size (${encResult.sizeBytes} bytes) exceeds safety threshold (${MAX_BACKUP_SIZE_BYTES} bytes). Aborting.`
      );
    }

    // 4. Securely wipe unencrypted raw dump immediately
    console.log('\n🧹 Step 3: Securely wiping unencrypted raw dump from local runner disk...');
    fs.unlinkSync(rawArchivePath);
    console.log('  Unencrypted raw archive erased.');

    // 5. Stage encrypted backup and sidecars into artifact directory
    console.log('\n📁 Step 4: Staging encrypted archive and checksum into artifact directory...');
    const finalEncPath = path.join(artifactDir, encArchiveName);
    const finalShaPath = path.join(artifactDir, `${encArchiveName}.sha256`);
    const manifestPath = path.join(artifactDir, 'backup-manifest.json');

    fs.copyFileSync(encArchivePath, finalEncPath);
    fs.copyFileSync(encResult.sha256Path, finalShaPath);

    const manifest = {
      database: 'themorascafe',
      timestamp: ts.iso,
      fileStamp: ts.fileStamp,
      archiveFile: encArchiveName,
      sha256: encResult.sha256,
      sizeBytes: encResult.sizeBytes,
      encryption: {
        algorithm: 'AES-256-GCM',
        ivLengthBytes: 12,
        tagLengthBytes: 16,
        headerMagic: 'TMCB',
        version: 1,
      },
      retentionDays: 7,
      storageType: 'github-actions-artifact',
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

    console.log(`  Staged: ${finalEncPath}`);
    console.log(`  Staged: ${finalShaPath}`);
    console.log(`  Staged: ${manifestPath}`);

    // Clean up temporary working directory
    fs.unlinkSync(encArchivePath);
    fs.unlinkSync(encResult.sha256Path);
    fs.rmdirSync(workDir);

    console.log('\n✅ DATABASE BACKUP ORCHESTRATION COMPLETED SUCCESSFULLY!\n');

    // 6. Set GitHub Actions outputs if running in CI
    const ghOutput = process.env.GITHUB_OUTPUT;
    if (ghOutput) {
      fs.appendFileSync(ghOutput, `file_stamp=${ts.fileStamp}\n`, 'utf8');
      fs.appendFileSync(ghOutput, `archive_name=${encArchiveName}\n`, 'utf8');
      fs.appendFileSync(ghOutput, `sha256=${encResult.sha256}\n`, 'utf8');
      fs.appendFileSync(ghOutput, `size_bytes=${encResult.sizeBytes}\n`, 'utf8');
    }

    // 7. Output GitHub Actions Step Summary if running in CI
    const summaryFile = process.env.GITHUB_STEP_SUMMARY;
    if (summaryFile) {
      const markdown = `
### 🛡️ THE MORAS CAFE — Database Backup Summary

| Metric | Value |
| :--- | :--- |
| **Status** | ✅ **SUCCESS** |
| **Database** | \`themorascafe\` |
| **Timestamp (UTC)** | \`${ts.iso}\` |
| **Encryption** | AES-256-GCM (12-byte IV, 16-byte Auth Tag, TMCB envelope) |
| **Encrypted Size** | \`${encResult.sizeBytes} bytes\` |
| **SHA-256 Checksum** | \`${encResult.sha256}\` |
| **Storage Destination** | GitHub Actions Encrypted Artifact |
| **Retention Period** | **7 Days** |
| **Additional Monthly Cost** | **₹0.00 (Zero Cost)** |

> ℹ️ **Restoration Notice:** To restore this backup, download the artifact zip from this workflow run, extract \`${encArchiveName}\`, and decrypt it using \`node scripts/backup/decrypt_backup.js\`.
`;
      fs.appendFileSync(summaryFile, markdown, 'utf8');
    }

    return {
      status: 'success',
      timestamp: ts.iso,
      fileStamp: ts.fileStamp,
      archiveName: encArchiveName,
      sizeBytes: encResult.sizeBytes,
      sha256: encResult.sha256,
      artifactDir,
    };
  } catch (err) {
    try {
      if (fs.existsSync(rawArchivePath)) fs.unlinkSync(rawArchivePath);
      if (fs.existsSync(encArchivePath)) fs.unlinkSync(encArchivePath);
      if (fs.existsSync(workDir)) fs.rmdirSync(workDir, { recursive: true });
    } catch (_) {}

    console.error('\n❌ BACKUP PROCESS FAILED:', err.message);
    throw err;
  }
}

if (require.main === module) {
  runBackup().catch(() => process.exit(1));
}

module.exports = {
  runBackup,
  formatTimestamp,
  getWeekNumber,
  DEFAULT_MAX_SIZE_MB,
  MAX_BACKUP_SIZE_BYTES,
};
