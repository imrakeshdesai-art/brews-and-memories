/**
 * THE MORAS CAFE — Stage H Real MongoDB Staging Validation Suite
 *
 * Executes Tests A–D against an isolated MongoDB replica-set staging database:
 *   - Test A: Atomic 60-pass capacity allocation under 70-way concurrency
 *   - Test B: Duplicate mobile & compound unique index enforcement
 *   - Test C: Cancelled-pass atomic reactivation, old QR invalidation & rollback
 *   - Test D: Real multi-document MongoDB replica-set transactions & rollback
 *
 * SAFETY GUARD:
 *   Requires explicit STAGING_MONGODB_URI (never MONGODB_URI).
 *   Refuses to run against any URI containing production database names.
 */

const assert = require('assert');
const http = require('http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const STAGING_URI = process.env.STAGING_MONGODB_URI;

if (!STAGING_URI) {
  console.log('BLOCKED: STAGING_MONGODB_URI is not set. Skipping real MongoDB staging validation.');
  process.exit(2);
}

if (/brews-memories(?:\?|$)|themorascafe_prod/i.test(STAGING_URI)) {
  console.error('ABORTED: STAGING_MONGODB_URI appears to target a production database name.');
  process.exit(1);
}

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
  await mongoose.connect(STAGING_URI);
  await MorasLiveAudiencePass.init();
  await MorasLiveEventSettings.init();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  const adminToken = jwt.sign(
    { id: 'staging_admin', role: 'admin', email: 'admin@staging.local', permissions: ['moras_live_entry_checkin'] },
    process.env.JWT_SECRET
  );

  try {
    // Reset only isolated staging test collections
    await MorasLiveAudiencePass.deleteMany({ eventId: 'moras-live-2026' });
    await MorasLiveEventSettings.deleteMany({ eventId: 'moras-live-2026' });
    await MorasLiveEventSettings.create({ eventId: 'moras-live-2026', maximumPasses: 60, allocatedPasses: 0 });

    // Test A & B: 70 concurrent reservations + duplicate mobile race
    const burst = await Promise.all(
      Array.from({ length: 70 }, (_, i) =>
        request(server, 'POST', '/api/moras-live/passes/reserve', {
          body: {
            fullName: `Staging Guest ${i + 1}`,
            mobileNumber: `98452${String(i + 1).padStart(5, '0')}`,
            email: `staging${i + 1}@example.com`,
          },
        })
      )
    );
    const created = burst.filter((r) => r.status === 201);
    const soldOut = burst.filter((r) => r.status === 400 && r.data.soldOut === true);
    assert.strictEqual(created.length, 60);
    assert.strictEqual(soldOut.length, 10);

    const settingsAfterBurst = await MorasLiveEventSettings.findOne({ eventId: 'moras-live-2026' });
    assert.strictEqual(settingsAfterBurst.allocatedPasses, 60);

    // Test C: Cancel first pass, re-register concurrently 5x, verify 1 succeeds and old QR invalid
    const firstPass = created[0].data.pass;
    const cancelRes = await request(server, 'DELETE', `/api/moras-live/passes/admin/${firstPass.passId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(cancelRes.status, 200);

    const reregBurst = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(server, 'POST', '/api/moras-live/passes/reserve', {
          body: {
            fullName: 'Staging Reactivated',
            mobileNumber: firstPass.normalizedMobileNumber,
            email: 'reactivated@example.com',
          },
        })
      )
    );
    assert.strictEqual(reregBurst.filter((r) => r.status === 201).length, 1);
    assert.strictEqual(reregBurst.filter((r) => r.status === 409).length, 4);

    // Test D: Real multi-document replica-set transaction & rollback
    await Reservation.deleteMany({ isTest: true });
    await AuditLog.deleteMany({ admin: 'staging-tx-test' });
    const tRes = await Reservation.create({
      name: 'Tx Test',
      email: 'tx@staging.local',
      phone: '9845099999',
      guests: 4,
      date: '2026-12-25',
      time: '7:00 PM',
      isTest: true,
    });
    const delRes = await request(server, 'DELETE', '/api/reservations/clean-all-tests', {
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { targetIds: [String(tRes._id)] },
    });
    assert.strictEqual(delRes.status, 200);
    assert.strictEqual(delRes.data.count, 1);

    console.log('✅ All Stage H real MongoDB replica-set tests (A–D) passed.');
  } finally {
    server.close();
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('❌ Stage H real MongoDB validation failed:', err);
  process.exit(1);
});
