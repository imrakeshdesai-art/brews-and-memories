const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { pathToFileURL } = require('url');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'stage-e-test-only-jwt-secret-min-32-characters-long';

// Mock outbound email & WhatsApp before loading routes/app
const emailUtil = require('../src/utils/email');
const whatsappUtil = require('../src/utils/whatsapp');

let emailCalls = [];
let whatsappCalls = [];

emailUtil.sendOrderEmail = async (payload) => {
  emailCalls.push({ type: 'order', payload });
  return { success: true };
};
emailUtil.sendReservationEmail = async (payload) => {
  emailCalls.push({ type: 'reservation', payload });
  return { success: true };
};
emailUtil.sendMorasLivePassEmail = async (payload) => {
  emailCalls.push({ type: 'moras_live_pass', payload });
  return { success: true };
};
whatsappUtil.sendOrderWhatsApp = async (payload) => {
  whatsappCalls.push({ type: 'order_whatsapp', payload });
  return { success: true };
};

const Order = require('../src/models/Order');
const MenuAvailability = require('../src/models/MenuAvailability');
const Reservation = require('../src/models/Reservation');
const { MorasLiveRegistration } = require('../src/models/MorasLiveRegistration');
const { MorasLiveAudiencePass } = require('../src/models/MorasLiveAudiencePass');
const { MorasLiveEventSettings } = require('../src/models/MorasLiveEventSettings');
const { calculateOrderTotal } = require('../src/data/menuCatalog');
const app = require('../src/app');

// Isolated in-memory stores
const mockOrders = new Map();
let mockSoldOut = [];
let mockReservations = [];
let mockRegistrations = [];
let mockPasses = [];
let forceOrderDbError = false;
let forcePassDbErrorOnce = false;
let forceReactivateDbErrorOnce = false;

const mockSettings = {
  eventId: 'moras-live-2026',
  eventName: 'MORAS LIVE',
  maximumPasses: 60,
  approvedPassPrice: 149,
  reservationsEnabled: true,
  reservationCutoffDate: null,
};

// Wire Order mocks
Order.create = async (data) => {
  if (forceOrderDbError) {
    throw new Error('MongoNetworkError: simulated connection drop');
  }
  if (data.idempotencyKey && mockOrders.has(data.idempotencyKey)) {
    const err = new Error('E11000 duplicate key error');
    err.code = 11000;
    err.keyPattern = { idempotencyKey: 1 };
    throw err;
  }
  const doc = {
    _id: `stagee_ord_${mockOrders.size + 1}`,
    ...data,
    toObject() {
      return { ...this };
    },
  };
  mockOrders.set(doc._id, doc);
  if (data.idempotencyKey) mockOrders.set(data.idempotencyKey, doc);
  return doc;
};
Order.findOne = async (query) => {
  if (query.idempotencyKey && mockOrders.has(query.idempotencyKey)) {
    return mockOrders.get(query.idempotencyKey);
  }
  if (query._id && mockOrders.has(query._id)) {
    const found = mockOrders.get(query._id);
    if (query.trackingTokenHash && found.trackingTokenHash !== query.trackingTokenHash) {
      return null;
    }
    return found;
  }
  return null;
};
Order.findById = (id) => ({
  select: async () => mockOrders.get(id) || null,
});

// Wire MenuAvailability mock
MenuAvailability._isMocked = true;
MenuAvailability.find = () => ({
  lean: async () => mockSoldOut,
});

// Wire Reservation mocks (including legacy record compatibility)
function wrapReservation(doc) {
  return {
    ...doc,
    async save() {
      const idx = mockReservations.findIndex((r) => r._id === this._id);
      if (idx >= 0) mockReservations[idx] = { ...this };
      return this;
    },
  };
}
Reservation.create = async (data) => {
  const doc = wrapReservation({ _id: `stagee_res_${mockReservations.length + 1}`, ...data });
  mockReservations.push(doc);
  return doc;
};
Reservation.findById = async (id) => {
  const found = mockReservations.find((r) => r._id === id);
  return found ? wrapReservation(found) : null;
};
Reservation.findByIdAndUpdate = async (id, update) => {
  const idx = mockReservations.findIndex((r) => r._id === id);
  if (idx < 0) return null;
  mockReservations[idx] = { ...mockReservations[idx], ...update };
  return wrapReservation(mockReservations[idx]);
};
Reservation.find = () => ({
  sort: async () =>
    [...mockReservations].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(wrapReservation),
});

// Wire MORAS LIVE mocks
MorasLiveRegistration.findOne = (query) => {
  const match =
    mockRegistrations.find(
      (r) =>
        (query.registrationId && r.registrationId === query.registrationId) ||
        (query.mobileNumber && r.mobileNumber === query.mobileNumber)
    ) || null;
  const p = Promise.resolve(match);
  p.select = () => Promise.resolve(match);
  return p;
};
MorasLiveRegistration.create = async (data) => {
  const doc = { _id: `stagee_reg_${mockRegistrations.length + 1}`, ...data };
  mockRegistrations.push(doc);
  return doc;
};

MorasLiveEventSettings.getSettings = async () => mockSettings;
MorasLiveAudiencePass.findOne = (query = {}) => {
  const matches = mockPasses.filter((p) => {
    if (query.eventId && p.eventId !== query.eventId) return false;
    if (query.passId && p.passId !== query.passId) return false;
    if (query.normalizedMobileNumber && p.normalizedMobileNumber !== query.normalizedMobileNumber) return false;
    if (query.qrTokenHash && p.qrTokenHash !== query.qrTokenHash) return false;
    return true;
  });
  const first = matches[0] || null;
  if (first && !first.save) {
    first.save = async function () {
      const idx = mockPasses.findIndex((p) => p._id === this._id);
      if (idx >= 0) mockPasses[idx] = { ...this };
      return this;
    };
  }
  const chain = {
    select: () => chain,
    sort: () => Promise.resolve(first),
    then: (resolve, reject) => Promise.resolve(first).then(resolve, reject),
  };
  return chain;
};
MorasLiveAudiencePass.countDocuments = async (query) =>
  mockPasses.filter((p) => {
    if (query.eventId && p.eventId !== query.eventId) return false;
    if (query.paymentStatus === 'PAID') return p.paymentStatus === 'PAID';
    if (query.paymentStatus?.$ne === 'PAID' && p.paymentStatus === 'PAID') return false;
    if (query.reservationStatus?.$in && !query.reservationStatus.$in.includes(p.reservationStatus)) return false;
    return true;
  }).length;
MorasLiveAudiencePass.create = async (data) => {
  if (forcePassDbErrorOnce) {
    forcePassDbErrorOnce = false;
    throw new Error('Simulated DB write failure during pass creation');
  }
  const doc = {
    _id: `stagee_pass_${mockPasses.length + 1}`,
    entryCheckedIn: false,
    ...data,
    toObject() {
      return { ...this };
    },
    async save() {
      const idx = mockPasses.findIndex((p) => p._id === this._id);
      if (idx >= 0) mockPasses[idx] = { ...this };
      return this;
    },
  };
  mockPasses.push(doc);
  return doc;
};
MorasLiveAudiencePass.findByIdAndUpdate = async (id, update) => {
  const idx = mockPasses.findIndex((p) => p._id === id);
  if (idx < 0) return null;
  mockPasses[idx] = { ...mockPasses[idx], ...(update.$set || update) };
  return mockPasses[idx];
};
MorasLiveAudiencePass.findOneAndUpdate = async (query, update) => {
  if (forceReactivateDbErrorOnce && query.reservationStatus === 'CANCELLED') {
    forceReactivateDbErrorOnce = false;
    throw new Error('Simulated DB error during cancelled pass reactivation');
  }
  const idx = mockPasses.findIndex(
    (p) =>
      (!query._id || p._id === query._id) &&
      (!query.eventId || p.eventId === query.eventId) &&
      (!query.passId || p.passId === query.passId) &&
      (!query.reservationStatus || p.reservationStatus === query.reservationStatus) &&
      (query.entryCheckedIn === undefined || p.entryCheckedIn === query.entryCheckedIn) &&
      (!query.paymentStatus || p.paymentStatus === query.paymentStatus)
  );
  if (idx < 0) return null;
  mockPasses[idx] = { ...mockPasses[idx], ...(update.$set || update) };
  return mockPasses[idx];
};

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
            resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, headers: res.headers, data: raw });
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
  console.log('\n🔍 Starting Stage E2 Pre-Production Readiness & Hardening Test Suite...\n');
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  const adminToken = jwt.sign(
    { id: 'admin1', role: 'admin', email: 'admin@staging.local', permissions: ['moras_live_entry_checkin'] },
    process.env.JWT_SECRET
  );

  let passed = 0;
  const test = async (name, fn) => {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}\n     ${err.message}`);
      process.exitCode = 1;
    }
  };

  try {
    // A. Menu & 2026 Catalog Integrity
    await test('A1. Frontend menuData preserves 52 food items and 46 untouched beverages', async () => {
      const menuUrl = pathToFileURL(path.resolve(__dirname, '../../frontend/src/data/menuData.js')).href;
      const { menuData } = await import(menuUrl);
      const foodCats = ['Pizza', 'Burgers', 'Sandwiches', 'Fries', 'Rolls', 'Momos', 'Maggi', 'Garlic Bread'];
      const bevCats = [
        'Classic Hot',
        'Classic Cold',
        'Lattes',
        'Matcha (Special)',
        'Mojitos',
        'Milk Shakes',
        'Iced Tea',
        'Hot Tea',
      ];
      const foodCount = foodCats.reduce((sum, c) => sum + (menuData[c]?.length || 0), 0);
      const bevCount = bevCats.reduce((sum, c) => sum + (menuData[c]?.length || 0), 0);
      assert.strictEqual(foodCount, 52, `Expected 52 food items, got ${foodCount}`);
      assert.strictEqual(bevCount, 46, `Expected 46 beverage items, got ${bevCount}`);
      assert.strictEqual(menuData.Pizza.length, 15);
      for (const pizza of menuData.Pizza) {
        assert.strictEqual(pizza.multi, true, `${pizza.name} should have multi: true`);
        assert.strictEqual(typeof pizza.priceM, 'number', `${pizza.name} missing priceM`);
        assert.strictEqual(typeof pizza.priceL, 'number', `${pizza.name} missing priceL`);
        assert.strictEqual(pizza.priceS, undefined, `${pizza.name} must not have priceS`);
      }
    });

    await test('A2. Backend menuCatalog enforces M/L pizza pricing and rejects S', async () => {
      const bad = calculateOrderTotal([{ name: 'Just Cheese Pizza', variant: 'S', qty: 1 }]);
      assert.strictEqual(bad.valid, false);
      const ok = calculateOrderTotal([
        { name: 'Tandoori Paneer Pizza', variant: 'L', qty: 1 },
        { name: 'Cold Coffee', qty: 1 },
      ]);
      assert.strictEqual(ok.valid, true);
      assert.strictEqual(ok.total, 249 + 139);
    });

    // B. Ordering, Tracking, Availability & DB Resilience
    await test('B1. Order creation, tracking token isolation & PII omission', async () => {
      const res = await request(server, 'POST', '/api/orders', {
        body: {
          name: 'Stage E Diner',
          phone: '9876543210',
          email: 'diner@example.com',
          address: 'Table 3',
          items: [{ name: 'Tandoori Paneer Pizza', variant: 'M', qty: 1 }],
          total: 199,
          idempotencyKey: 'stagee_order_key_1',
        },
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.data.trackingTokenHash, undefined);
      assert.match(res.data.trackingToken, /^[a-f0-9]{64}$/);

      const trackOk = await request(server, 'GET', `/api/orders/track/${res.data._id}`, {
        headers: { 'X-Tracking-Token': res.data.trackingToken },
      });
      assert.strictEqual(trackOk.status, 200);
      assert.strictEqual(trackOk.data.phone, undefined);
      assert.strictEqual(trackOk.data.email, undefined);

      const trackBad = await request(server, 'GET', `/api/orders/track/${res.data._id}`, {
        headers: { 'X-Tracking-Token': '0'.repeat(64) },
      });
      assert.strictEqual(trackBad.status, 404);
    });

    await test('B2. Sold-out item guard rejects unavailable item (400 ITEM_UNAVAILABLE)', async () => {
      mockSoldOut = [{ itemKey: 'tandoori paneer pizza', isAvailable: false }];
      const res = await request(server, 'POST', '/api/orders', {
        body: {
          name: 'Stage E Diner',
          phone: '9876543210',
          address: 'Table 3',
          items: [{ name: 'Tandoori Paneer Pizza', variant: 'M', qty: 1 }],
          total: 199,
          idempotencyKey: 'stagee_order_key_soldout',
        },
      });
      mockSoldOut = [];
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.data.code, 'ITEM_UNAVAILABLE');
    });

    await test('B3. Graceful degradation on simulated DB error & /api/health/ready 503 when disconnected', async () => {
      forceOrderDbError = true;
      const errRes = await request(server, 'POST', '/api/orders', {
        body: {
          name: 'Stage E Diner',
          phone: '9876543210',
          address: 'Table 3',
          items: [{ name: 'Cold Coffee', qty: 1 }],
          total: 139,
          idempotencyKey: 'stagee_order_key_dberr',
        },
      });
      forceOrderDbError = false;
      assert.strictEqual(errRes.status, 500);
      assert.strictEqual(errRes.data.stack, undefined);

      const readyRes = await request(server, 'GET', '/api/health/ready');
      assert.strictEqual(mongoose.connection.readyState !== 1 ? readyRes.status === 503 : readyRes.status === 200, true);
    });

    // C. Request-Only Birthday Reservations & Complete UPI Removal Verification
    await test('C1. Reservation validation rejects invalid phone, invalid email, and missing date/time', async () => {
      const badPhone = await request(server, 'POST', '/api/reservations', {
        body: { name: 'Asha', phone: '12345', guests: 4, date: '2026-12-20', time: '7:00 PM' },
      });
      assert.strictEqual(badPhone.status, 400);

      const badEmail = await request(server, 'POST', '/api/reservations', {
        body: { name: 'Asha', phone: '9845012345', email: 'not-an-email', guests: 4, date: '2026-12-20', time: '7:00 PM' },
      });
      assert.strictEqual(badEmail.status, 400);

      const missingDate = await request(server, 'POST', '/api/reservations', {
        body: { name: 'Asha', phone: '9845012345', guests: 4, time: '7:00 PM' },
      });
      assert.strictEqual(missingDate.status, 400);

      const missingTime = await request(server, 'POST', '/api/reservations', {
        body: { name: 'Asha', phone: '9845012345', guests: 4, date: '2026-12-20' },
      });
      assert.strictEqual(missingTime.status, 400);
    });

    let pendingResId;
    await test('C2. Birthday request creates pending record, ignores client price/status tampering, and does not auto-confirm', async () => {
      emailCalls = [];
      const created = await request(server, 'POST', '/api/reservations', {
        body: {
          name: 'Asha Rao',
          phone: '9845012345',
          email: 'asha@example.com',
          guests: 6,
          date: '2026-12-20',
          time: '7:00 PM',
          eventType: 'birthday',
          birthdayPerson: 'Rohan',
          amount: 1,
          packagePrice: 10,
          remainingBalance: 0,
          status: 'confirmed',
          paymentStatus: 'verified',
          paymentMethod: 'UPI',
          isTest: true,
        },
      });
      assert.strictEqual(created.status, 201);
      assert.strictEqual(created.data.status, 'pending');
      assert.strictEqual(created.data.paymentStatus, 'pending_contact');
      assert.strictEqual(created.data.paymentMethod, 'offline');
      assert.strictEqual(created.data.amount, 59);
      assert.strictEqual(created.data.packagePrice, 199);
      assert.strictEqual(created.data.remainingBalance, 140);
      assert.strictEqual(created.data.isTest, false);
      assert.strictEqual(emailCalls.filter((c) => c.type === 'reservation').length, 0);
      pendingResId = created.data._id;
    });

    await test('C3. Admin can confirm and cancel reservations without falsely marking payment verified', async () => {
      emailCalls = [];
      const confirmed = await request(server, 'PATCH', `/api/reservations/${pendingResId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { status: 'confirmed' },
      });
      assert.strictEqual(confirmed.status, 200);
      assert.strictEqual(confirmed.data.status, 'confirmed');
      assert.strictEqual(confirmed.data.paymentStatus, 'pending_contact');
      await new Promise((r) => setImmediate(r));
      assert.strictEqual(emailCalls.filter((c) => c.type === 'reservation').length, 1);

      const cancelled = await request(server, 'PATCH', `/api/reservations/${pendingResId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { status: 'cancelled' },
      });
      assert.strictEqual(cancelled.status, 200);
      assert.strictEqual(cancelled.data.status, 'cancelled');
    });

    await test('C4. Historical reservation records with legacy UPI fields remain readable for admin', async () => {
      mockReservations.push({
        _id: 'legacy_res_1',
        name: 'Legacy Guest',
        email: 'legacy@example.com',
        phone: '9845000001',
        guests: 4,
        date: '2026-10-01',
        time: '7:00 PM',
        amount: 59,
        packagePrice: 199,
        remainingBalance: 140,
        paymentMethod: 'UPI',
        paymentStatus: 'verified',
        upiRef: 'LEGACY123456',
        status: 'confirmed',
        createdAt: new Date('2026-10-01T12:00:00Z'),
      });
      const listRes = await request(server, 'GET', '/api/reservations', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(listRes.status, 200);
      const legacy = listRes.data.find((r) => r._id === 'legacy_res_1');
      assert.ok(legacy);
      assert.strictEqual(legacy.upiRef, 'LEGACY123456');
      assert.strictEqual(legacy.paymentMethod, 'UPI');
    });

    await test('C5. Removed UPI endpoints return 404 and no active reservation UPI config/links remain', async () => {
      const hookPost = await request(server, 'POST', '/api/reservations/webhook/upi', { body: { amount: 59 } });
      assert.strictEqual(hookPost.status, 404);
      const utrPatch = await request(server, 'PATCH', `/api/reservations/${pendingResId}/submit-utr`, {
        body: { upiRef: '123456789012' },
      });
      assert.strictEqual(utrPatch.status, 404);

      assert.strictEqual(fs.existsSync(path.resolve(__dirname, '../../frontend/src/config/upi.js')), false);
      assert.strictEqual(fs.existsSync(path.resolve(__dirname, '../src/models/UpiPaymentLog.js')), false);

      const filesToCheck = [
        '../../frontend/src/pages/Reserve.jsx',
        '../../frontend/src/components/BirthdayBookingForm.jsx',
        '../../frontend/src/components/ReservationModal.jsx',
        '../../frontend/.env.example',
      ];
      for (const rel of filesToCheck) {
        const content = fs.readFileSync(path.resolve(__dirname, rel), 'utf8');
        assert.strictEqual(/upi:\/\/|VITE_CAFE_UPI_ID|@ybl|UPI_CONFIG|buildUpiUri|buildUpiQrUrl|submit-utr|webhook\/upi/i.test(content), false, `Found forbidden UPI reference in ${rel}`);
      }
    });

    // D. MORAS LIVE Performer + Atomic 60-Pass Concurrency + QR Check-in
    await test('D1. MORAS LIVE performer registration & validation', async () => {
      const regRes = await request(server, 'POST', '/api/moras-live/register', {
        body: {
          fullName: 'Kabir Mehta',
          mobileNumber: '9845098450',
          email: 'kabir@example.com',
          participationRole: 'Singer',
          performanceDescription: 'Acoustic indie set',
        },
      });
      assert.strictEqual(regRes.status, 201);
      assert.strictEqual(regRes.data.success, true);
    });

    await test('D2. MORAS LIVE concurrency: 70 simultaneous requests never exceed 60 capacity, duplicates/DB errors safe, cancel releases once', async () => {
      mockPasses = [];
      emailCalls = [];

      // Simulate DB write failure on first attempt — must not consume capacity
      forcePassDbErrorOnce = true;
      const failRes = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'DB Fail Guest', mobileNumber: '9845000000', email: 'dbfail@example.com' },
      });
      assert.strictEqual(failRes.status, 500);
      assert.strictEqual(mockPasses.length, 0);

      // Fire 70 concurrent requests
      const concurrentReqs = Array.from({ length: 70 }, (_, idx) =>
        request(server, 'POST', '/api/moras-live/passes/reserve', {
          body: {
            fullName: `Audience Guest ${idx + 1}`,
            mobileNumber: `98451${String(idx + 1).padStart(5, '0')}`,
            email: `guest${idx + 1}@example.com`,
          },
        })
      );
      const results = await Promise.all(concurrentReqs);
      const created = results.filter((r) => r.status === 201);
      const soldOut = results.filter((r) => r.status === 400 && r.data.soldOut === true);

      assert.strictEqual(created.length, 60, `Expected 60 created, got ${created.length}`);
      assert.strictEqual(soldOut.length, 10, `Expected 10 soldOut rejections, got ${soldOut.length}`);
      assert.strictEqual(mockPasses.length, 60);
      assert.ok(created[0].data.qrCodeDataUrl.startsWith('data:image/png;base64,'));

      // Duplicate mobile rejected cleanly
      const dupRes = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Dup Guest', mobileNumber: '9845100001', email: 'dup@example.com' },
      });
      assert.strictEqual(dupRes.status, 409);

      // Cancel pass #1 twice -> releases capacity exactly once, allowing 1 new pass
      const firstPassId = created[0].data.pass.passId;
      const cancel1 = await request(server, 'DELETE', `/api/moras-live/passes/admin/${firstPassId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(cancel1.status, 200);
      const cancel2 = await request(server, 'DELETE', `/api/moras-live/passes/admin/${firstPassId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(cancel2.status, 200);

      const replacement = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Replacement Guest', mobileNumber: '9845999991', email: 'rep@example.com' },
      });
      assert.strictEqual(replacement.status, 201);

      const overflowAfterRep = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Overflow Guest', mobileNumber: '9845999992', email: 'ov@example.com' },
      });
      assert.strictEqual(overflowAfterRep.status, 400);

      // QR check-in still works on paid pass
      const paidTarget = mockPasses.find((p) => p.passId === created[1].data.pass.passId);
      paidTarget.paymentStatus = 'PAID';
      const checkin = await request(server, 'POST', '/api/moras-live/passes/check-in-entry', {
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { passId: paidTarget.passId },
      });
      assert.strictEqual(checkin.status, 200);
      assert.strictEqual(checkin.data.entryCheckedIn, true);
    });

    await test('D3. MORAS LIVE cancelled pass re-registration: atomic reactivation, concurrency, rollback, capacity & QR check-in', async () => {
      mockPasses = [];
      const mobile = '9845777777';

      // 1. Initial registration
      const reg1 = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Riya Deshmukh', mobileNumber: mobile, email: 'riya@example.com' },
      });
      assert.strictEqual(reg1.status, 201);
      const originalPassId = reg1.data.pass.passId;
      const originalQrToken = reg1.data.pass.qrToken;

      // 2. Cancellation (and repeated cancellation)
      const cancelA = await request(server, 'DELETE', `/api/moras-live/passes/admin/${originalPassId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(cancelA.status, 200);
      const cancelB = await request(server, 'DELETE', `/api/moras-live/passes/admin/${originalPassId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(cancelB.status, 200);

      // 3. Re-registration using same mobile number
      const rereg = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Riya Deshmukh', mobileNumber: mobile, email: 'riya.new@example.com' },
      });
      assert.strictEqual(rereg.status, 201);
      assert.strictEqual(rereg.data.pass.passId, originalPassId);
      assert.notStrictEqual(rereg.data.pass.qrToken, originalQrToken);
      assert.strictEqual(mockPasses.length, 1);

      // 4. Concurrent duplicate re-registration after cancellation
      await request(server, 'DELETE', `/api/moras-live/passes/admin/${originalPassId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const concurrentRereg = await Promise.all(
        Array.from({ length: 5 }, () =>
          request(server, 'POST', '/api/moras-live/passes/reserve', {
            body: { fullName: 'Riya Concurrent', mobileNumber: mobile, email: 'riya@example.com' },
          })
        )
      );
      assert.strictEqual(concurrentRereg.filter((r) => r.status === 201).length, 1);
      assert.strictEqual(concurrentRereg.filter((r) => r.status === 409).length, 4);
      assert.strictEqual(mockPasses.length, 1);

      // 5. Failed reactivation & rollback does not corrupt capacity
      await request(server, 'DELETE', `/api/moras-live/passes/admin/${originalPassId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      forceReactivateDbErrorOnce = true;
      const failedRereg = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Riya Fail', mobileNumber: mobile, email: 'riya@example.com' },
      });
      assert.strictEqual(failedRereg.status, 500);

      // 6. Capacity exhaustion blocks cancelled user from re-registering when 60 active passes exist
      for (let i = 2; i <= 61; i++) {
        mockPasses.push({
          _id: `cap_full_${i}`,
          passId: `ML-9${String(i).padStart(3, '0')}`,
          eventId: 'moras-live-2026',
          normalizedMobileNumber: `9899000${String(i).padStart(3, '0')}`,
          reservationStatus: 'ACTIVE',
          paymentStatus: 'PENDING',
          ticketStatus: 'ACTIVE',
          entryCheckedIn: false,
        });
      }
      const blockedByCap = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Riya SoldOut', mobileNumber: mobile, email: 'riya@example.com' },
      });
      assert.strictEqual(blockedByCap.status, 400);
      assert.strictEqual(blockedByCap.data.soldOut, true);

      // Free 1 slot, re-register, pay, and verify QR check-in succeeds
      mockPasses.pop();
      const finalRereg = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: { fullName: 'Riya Final', mobileNumber: mobile, email: 'riya@example.com' },
      });
      assert.strictEqual(finalRereg.status, 201);
      const target = mockPasses.find((p) => p.passId === originalPassId);
      target.paymentStatus = 'PAID';
      const checkinRereg = await request(server, 'POST', '/api/moras-live/passes/check-in-entry', {
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { passId: originalPassId },
      });
      assert.strictEqual(checkinRereg.status, 200);
      assert.strictEqual(checkinRereg.data.entryCheckedIn, true);
    });
  } finally {
    server.close();
  }

  console.log(`\n🎉 Stage E2 Readiness Suite finished: ${passed} checks passed.\n`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
