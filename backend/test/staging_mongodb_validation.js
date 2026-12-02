/**
 * THE MORAS CAFE — Stage H Real MongoDB Staging Validation Suite
 *
 * Executes Tests A–D against an isolated MongoDB replica-set staging database:
 *   - Test A: Atomic 60-pass capacity allocation under 70-way concurrency
 *   - Test B: Simultaneous duplicate-mobile concurrency + compound unique index verification
 *   - Test C: Cancelled-pass atomic reactivation + old QR invalidation via /verify-qr
 *   - Test D: Real multi-document MongoDB replica-set transaction rollback & cleanup
 *
 * SAFETY GUARD (FAIL-CLOSED):
 *   Requires explicit STAGING_MONGODB_URI and STAGING_DB_NAME matching /^themorascafe_staging_[a-z0-9_]+$/.
 *   Never falls back to MONGODB_URI or MONGODB_BACKUP_URI.
 *   Note: Naming validation alone does not prove a cluster is non-production; the owner must
 *   provision and verify an isolated staging MongoDB Atlas cluster.
 */

const assert = require('assert');
const http = require('http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const STAGING_URI = (process.env.STAGING_MONGODB_URI || '').trim();
const STAGING_DB_NAME = (process.env.STAGING_DB_NAME || '').trim();
const STAGING_DB_PATTERN = /^themorascafe_staging_[a-z0-9_]+$/;
const FORBIDDEN_DB_PATTERN = /^(?:brews-memories|themorascafe|themorascafe_prod|prod|production)$/i;

function validateStagingDatabaseConfig(uri, expectedDbName) {
  if (!uri || !expectedDbName) {
    return { ok: false, blocked: true, reason: 'STAGING_MONGODB_URI and STAGING_DB_NAME are both required.' };
  }
  if (!STAGING_DB_PATTERN.test(expectedDbName) || FORBIDDEN_DB_PATTERN.test(expectedDbName)) {
    return {
      ok: false,
      blocked: false,
      reason: 'STAGING_DB_NAME must match /^themorascafe_staging_[a-z0-9_]+$/ and cannot be a production name.',
    };
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    return { ok: false, blocked: false, reason: 'STAGING_MONGODB_URI could not be parsed as a valid URI.' };
  }

  if (!['mongodb:', 'mongodb+srv:'].includes(parsed.protocol)) {
    return { ok: false, blocked: false, reason: 'STAGING_MONGODB_URI must use mongodb: or mongodb+srv: protocol.' };
  }

  const parsedDbName = decodeURIComponent(parsed.pathname.replace(/^\/+/, '').split('/')[0] || '');
  if (!parsedDbName || parsedDbName !== expectedDbName) {
    return {
      ok: false,
      blocked: false,
      reason: 'Database name in STAGING_MONGODB_URI does not match STAGING_DB_NAME.',
    };
  }
  if (FORBIDDEN_DB_PATTERN.test(parsedDbName)) {
    return { ok: false, blocked: false, reason: 'Production database name rejected.' };
  }

  return { ok: true, dbName: parsedDbName };
}

const validation = validateStagingDatabaseConfig(STAGING_URI, STAGING_DB_NAME);
if (!validation.ok) {
  if (validation.blocked) {
    console.log(`BLOCKED: ${validation.reason} Skipping real MongoDB staging validation.`);
    process.exit(2);
  }
  console.error(`ABORTED: ${validation.reason}`);
  process.exit(1);
}

console.log(`Validated staging database name: ${validation.dbName}`);

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'stage-h-staging-only-jwt-secret-min-32-chars';

// Suppress real customer notifications during DB staging validation
const emailUtil = require('../src/utils/email');
emailUtil.sendMorasLivePassEmail = async () => ({ success: true, mocked: true });

const app = require('../src/app');
const { MorasLiveAudiencePass } = require('../src/models/MorasLiveAudiencePass');
const { MorasLiveEventSettings } = require('../src/models/MorasLiveEventSettings');
const Reservation = require('../src/models/Reservation');
const AuditLog = require('../src/models/AuditLog');

function request(server, method, route, { body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body !== undefined ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path: route,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, data: raw });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  await mongoose.connect(STAGING_URI, { dbName: validation.dbName });
  await MorasLiveAudiencePass.init();
  await MorasLiveEventSettings.init();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  const adminToken = jwt.sign(
    { id: 'staging_admin', role: 'admin', email: 'admin@staging.local', permissions: ['moras_live_entry_checkin'] },
    process.env.JWT_SECRET
  );

  try {
    // Verify compound unique index on (eventId, normalizedMobileNumber) is active
    const indexes = await MorasLiveAudiencePass.collection.indexes();
    const hasUniqueMobileIdx = indexes.some(
      (idx) => idx.unique === true && idx.key && idx.key.eventId === 1 && idx.key.normalizedMobileNumber === 1
    );
    assert.strictEqual(hasUniqueMobileIdx, true, 'Unique compound index (eventId, normalizedMobileNumber) must be active');

    // Reset only isolated staging test collections
    await MorasLiveAudiencePass.deleteMany({ eventId: 'moras-live-2026' });
    await MorasLiveEventSettings.deleteMany({ eventId: 'moras-live-2026' });
    await MorasLiveEventSettings.create({ eventId: 'moras-live-2026', maximumPasses: 60, allocatedPasses: 0 });

    // Test B (Dedicated): Simultaneous duplicate-mobile concurrency
    const dupMobile = '9845888888';
    const dupBurst = await Promise.all(
      Array.from({ length: 10 }, () =>
        request(server, 'POST', '/api/moras-live/passes/reserve', {
          body: { fullName: 'Dup Staging Guest', mobileNumber: dupMobile, email: 'dup@staging.local' },
        })
      )
    );
    assert.strictEqual(dupBurst.filter((r) => r.status === 201).length, 1);
    assert.strictEqual(dupBurst.filter((r) => r.status === 409).length, 9);
    const dupDocs = await MorasLiveAudiencePass.find({ eventId: 'moras-live-2026', normalizedMobileNumber: dupMobile });
    assert.strictEqual(dupDocs.length, 1);
    assert.strictEqual(dupDocs[0].reservationStatus, 'ACTIVE');

    // Test A: Fill remaining 59 slots under 69-way concurrency -> total capped at 60
    const burst = await Promise.all(
      Array.from({ length: 69 }, (_, i) =>
        request(server, 'POST', '/api/moras-live/passes/reserve', {
          body: {
            fullName: `Staging Guest ${i + 1}`,
            mobileNumber: `98452${String(i + 1).padStart(5, '0')}`,
            email: `staging${i + 1}@staging.local`,
          },
        })
      )
    );
    assert.strictEqual(burst.filter((r) => r.status === 201).length, 59);
    assert.strictEqual(burst.filter((r) => r.status === 400 && r.data.soldOut === true).length, 10);

    const settingsAfterBurst = await MorasLiveEventSettings.findOne({ eventId: 'moras-live-2026' });
    assert.strictEqual(settingsAfterBurst.allocatedPasses, 60);

    // Test C: Cancel pass, reactivate concurrently, and verify old QR token is rejected by /verify-qr
    const targetPass = dupDocs[0];
    const originalQrToken = targetPass.qrToken;
    const cancelRes = await request(server, 'DELETE', `/api/moras-live/passes/admin/${targetPass.passId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(cancelRes.status, 200);

    const reregBurst = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(server, 'POST', '/api/moras-live/passes/reserve', {
          body: {
            fullName: 'Staging Reactivated',
            mobileNumber: dupMobile,
            email: 'reactivated@staging.local',
          },
        })
      )
    );
    const reregSuccess = reregBurst.filter((r) => r.status === 201);
    assert.strictEqual(reregSuccess.length, 1);
    assert.strictEqual(
      reregBurst.filter((r) => r.status === 409 || (r.status === 400 && r.data.soldOut === true)).length,
      4
    );

    const newQrToken = reregSuccess[0].data.pass.qrToken;
    assert.notStrictEqual(newQrToken, originalQrToken);

    const oldQrCheck = await request(server, 'POST', '/api/moras-live/passes/verify-qr', {
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { token: originalQrToken },
    });
    assert.strictEqual(oldQrCheck.status, 404);

    const newQrCheck = await request(server, 'POST', '/api/moras-live/passes/verify-qr', {
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { token: newQrToken },
    });
    assert.strictEqual(newQrCheck.status, 200);
    assert.strictEqual(newQrCheck.data.success, true);

    // Test D: Genuine multi-document replica-set transaction rollback + successful cleanup
    await Reservation.deleteMany({ isTest: true });
    await AuditLog.deleteMany({ admin: 'staging-tx-test' });
    const tRes = await Reservation.create({
      name: 'Stage H Rollback Target',
      email: 'tx@staging.local',
      phone: '9845099999',
      guests: 4,
      date: '2026-12-25',
      time: '7:00 PM',
      status: 'pending',
      isTest: true,
    });
    const auditDoc = await AuditLog.create({
      admin: 'staging-tx-test',
      operationType: 'DELETE_TEST_RESERVATIONS',
      targetRecordIds: [String(tRes._id)],
      deletedCount: 0,
      operationResult: 'PENDING',
    });

    try {
      const session = await mongoose.startSession();
      let aborted = false;
      try {
        session.startTransaction();

        // Transactional Write 1: Delete synthetic Reservation
        const txDel = await Reservation.deleteMany({ _id: tRes._id }, { session });
        assert.strictEqual(txDel.deletedCount, 1, 'Transactional Write 1 must delete 1 reservation inside session');
        const midRes = await Reservation.findById(tRes._id).session(session);
        assert.strictEqual(midRes, null, 'Reservation must appear deleted inside uncommitted transaction');

        // Transactional Write 2: Update synthetic AuditLog from PENDING to SUCCESS
        const txAudit = await AuditLog.findOneAndUpdate(
          { _id: auditDoc._id },
          { $set: { operationResult: 'SUCCESS', deletedCount: 1 } },
          { session, new: true }
        );
        assert.ok(txAudit, 'Transactional Write 2 must update AuditLog inside session');
        assert.strictEqual(txAudit.operationResult, 'SUCCESS');
        assert.strictEqual(txAudit.deletedCount, 1);

        // Deliberate mid-transaction failure AFTER both writes succeeded
        throw new Error('Injected mid-transaction failure after two writes');
      } catch (err) {
        assert.match(err.message, /Injected mid-transaction failure/);
        await session.abortTransaction();
        aborted = true;
      } finally {
        await session.endSession();
      }
      assert.strictEqual(aborted, true);

      // Verify outside transaction that BOTH documents rolled back to their exact pre-transaction state
      const preservedRes = await Reservation.findById(tRes._id);
      assert.ok(preservedRes, 'Aborted transaction must preserve pre-transaction reservation');
      assert.strictEqual(preservedRes.name, 'Stage H Rollback Target');
      assert.strictEqual(preservedRes.status, 'pending');

      const preservedAudit = await AuditLog.findById(auditDoc._id);
      assert.ok(preservedAudit, 'Aborted transaction must preserve pre-transaction AuditLog');
      assert.strictEqual(preservedAudit.operationResult, 'PENDING');
      assert.strictEqual(preservedAudit.deletedCount, 0);

      // Clean up synthetic test records via real transactional cleanup endpoint
      const delRes = await request(server, 'DELETE', '/api/reservations/clean-all-tests', {
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { targetIds: [String(tRes._id)] },
      });
      assert.strictEqual(delRes.status, 200);
      assert.strictEqual(delRes.data.count, 1);
    } finally {
      await Reservation.deleteMany({ isTest: true });
      await AuditLog.deleteMany({ admin: 'staging-tx-test' });
    }

    console.log('✅ All Stage H real MongoDB replica-set tests (A–D) passed.');
  } finally {
    server.close();
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('❌ Stage H real MongoDB validation failed:', err.message);
  process.exit(1);
});
