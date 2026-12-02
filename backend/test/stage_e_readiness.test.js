const assert = require('assert');
const http = require('http');
const path = require('path');
const { pathToFileURL } = require('url');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'stage-e-test-only-jwt-secret-min-32-characters-long';
process.env.UPI_WEBHOOK_SECRET = 'stage-e-test-only-upi-webhook-secret-32chars';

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
const UpiPaymentLog = require('../src/models/UpiPaymentLog');
const { MorasLiveRegistration } = require('../src/models/MorasLiveRegistration');
const { MorasLiveAudiencePass } = require('../src/models/MorasLiveAudiencePass');
const { MorasLiveEventSettings } = require('../src/models/MorasLiveEventSettings');
const { calculateOrderTotal } = require('../src/data/menuCatalog');
const app = require('../src/app');

// Isolated in-memory stores
const mockOrders = new Map();
let mockSoldOut = [];
let mockReservations = [];
let mockUpiLogs = [];
let mockRegistrations = [];
let mockPasses = [];
let forceOrderDbError = false;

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

// Wire Reservation & UpiPaymentLog mocks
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
Reservation.findOne = (query = {}) => {
  const matches = mockReservations
    .filter((r) => {
      if (query.upiRef && r.upiRef !== query.upiRef) return false;
      if (query.status && r.status !== query.status) return false;
      if (query.amount !== undefined && r.amount !== query.amount) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const first = matches[0] ? wrapReservation(matches[0]) : null;
  const p = Promise.resolve(first);
  p.sort = () => Promise.resolve(first);
  return p;
};
Reservation.findByIdAndUpdate = async (id, update) => {
  const idx = mockReservations.findIndex((r) => r._id === id);
  if (idx < 0) return null;
  mockReservations[idx] = { ...mockReservations[idx], ...update };
  return wrapReservation(mockReservations[idx]);
};
Reservation.find = (query = {}) => ({
  sort: async () =>
    mockReservations
      .filter((r) => {
        if (query.status && r.status !== query.status) return false;
        if (query.amount !== undefined && r.amount !== query.amount) return false;
        if (query.createdAt?.$gte && new Date(r.createdAt) < query.createdAt.$gte) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(wrapReservation),
});

function wrapUpiLog(doc) {
  return {
    ...doc,
    async save() {
      const idx = mockUpiLogs.findIndex((l) => l._id === this._id);
      if (idx >= 0) mockUpiLogs[idx] = { ...this };
      return this;
    },
  };
}
UpiPaymentLog.create = async (data) => {
  const doc = wrapUpiLog({ _id: `stagee_upi_${mockUpiLogs.length + 1}`, createdAt: new Date(), ...data });
  mockUpiLogs.push(doc);
  return doc;
};
UpiPaymentLog.findOne = async (query) => {
  const found = mockUpiLogs.find((l) => {
    if (query.utr !== undefined && l.utr !== query.utr) return false;
    if (query.matched !== undefined && l.matched !== query.matched) return false;
    return true;
  });
  return found ? wrapUpiLog(found) : null;
};
UpiPaymentLog.find = (query = {}) => ({
  sort: async () =>
    mockUpiLogs
      .filter((l) => {
        if (query.matched !== undefined && l.matched !== query.matched) return false;
        if (query.amount !== undefined && l.amount !== query.amount) return false;
        if (query.createdAt?.$gte && new Date(l.createdAt) < query.createdAt.$gte) return false;
        return true;
      })
      .map(wrapUpiLog),
});

// Wire MORAS LIVE mocks
MorasLiveRegistration.findOne = (query) => {
  const match =
    mockRegistrations.find((r) =>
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
  const doc = {
    _id: `stagee_pass_${mockPasses.length + 1}`,
    entryCheckedIn: false,
    ...data,
    toObject() {
      return { ...this };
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
  const idx = mockPasses.findIndex((p) =>
    (!query.passId || p.passId === query.passId) &&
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
  console.log('\n🔍 Starting Stage E Pre-Production Readiness Test Suite...\n');
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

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
    let createdOrderId;
    let createdTrackingToken;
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
      createdOrderId = res.data._id;
      createdTrackingToken = res.data.trackingToken;

      const trackOk = await request(server, 'GET', `/api/orders/track/${createdOrderId}`, {
        headers: { 'X-Tracking-Token': createdTrackingToken },
      });
      assert.strictEqual(trackOk.status, 200);
      assert.strictEqual(trackOk.data.phone, undefined);
      assert.strictEqual(trackOk.data.email, undefined);

      const trackBad = await request(server, 'GET', `/api/orders/track/${createdOrderId}`, {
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
      // In mock/test mode mongoose.connection.readyState is 0 (disconnected) -> 503
      assert.strictEqual(mongoose.connection.readyState !== 1 ? readyRes.status === 503 : readyRes.status === 200, true);
    });

    // C & E. Birthday Reservations & UPI Webhook Auth + Replay
    let pendingResId;
    await test('C1. Birthday reservation creation & unverified UTR rejection', async () => {
      const badPhone = await request(server, 'POST', '/api/reservations', {
        body: { name: 'Asha', phone: '12345', guests: 4, date: '2026-12-20', time: '18:00' },
      });
      assert.strictEqual(badPhone.status, 400);

      const created = await request(server, 'POST', '/api/reservations', {
        body: {
          name: 'Asha Rao',
          phone: '9845012345',
          email: 'asha@example.com',
          guests: 6,
          date: '2026-12-20',
          time: '18:00',
          eventType: 'birthday',
          birthdayPerson: 'Rohan',
          amount: 59,
        },
      });
      assert.strictEqual(created.status, 201);
      assert.strictEqual(created.data.status, 'pending');
      assert.strictEqual(created.data.paymentStatus, 'pending_payment');
      pendingResId = created.data._id;

      const noPayment = await request(server, 'PATCH', `/api/reservations/${pendingResId}/submit-utr`, {
        body: { upiRef: '999999999999' },
      });
      assert.strictEqual(noPayment.status, 400);
    });

    await test('E1. UPI webhook rejects missing/invalid signature & confirms valid payment idempotently', async () => {
      const unauth = await request(server, 'POST', '/api/reservations/webhook/upi', {
        body: { text: 'Received Rs.59 from Asha Rao Ref 412345678901' },
      });
      assert.strictEqual(unauth.status, 401);

      const badSig = await request(server, 'POST', '/api/reservations/webhook/upi', {
        headers: { 'x-webhook-token': 'wrong-secret' },
        body: { text: 'Received Rs.59 from Asha Rao Ref 412345678901' },
      });
      assert.strictEqual(badSig.status, 401);

      const okHook = await request(server, 'POST', '/api/reservations/webhook/upi', {
        headers: { 'x-webhook-token': process.env.UPI_WEBHOOK_SECRET },
        body: { text: 'Received Rs.59.00 from Asha Rao UPI Ref 412345678901' },
      });
      assert.strictEqual(okHook.status, 200);
      assert.strictEqual(okHook.data.matched, true);
      assert.strictEqual(okHook.data.reservationId, pendingResId);

      // Replay of same webhook does NOT re-confirm the already confirmed reservation
      const replayHook = await request(server, 'POST', '/api/reservations/webhook/upi', {
        headers: { 'x-webhook-token': process.env.UPI_WEBHOOK_SECRET },
        body: { text: 'Received Rs.59.00 from Asha Rao UPI Ref 412345678901' },
      });
      assert.strictEqual(replayHook.status, 200);
      assert.strictEqual(replayHook.data.matched, false);
    });

    // D. MORAS LIVE Performer + Audience Passes + Capacity + QR Check-in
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

    await test('D2. MORAS LIVE audience pass reservation, duplicate guard, 60-cap & QR check-in', async () => {
      const passRes = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: {
          fullName: 'Neha Kulkarni',
          mobileNumber: '9845011111',
          email: 'neha@example.com',
        },
      });
      assert.strictEqual(passRes.status, 201);
      assert.strictEqual(passRes.data.success, true);
      assert.ok(passRes.data.qrCodeDataUrl.startsWith('data:image/png;base64,'));
      await new Promise((r) => setImmediate(r));
      assert.strictEqual(emailCalls.some((c) => c.type === 'moras_live_pass'), true);

      // Duplicate mobile blocked
      const dupRes = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: {
          fullName: 'Neha Duplicate',
          mobileNumber: '9845011111',
          email: 'neha2@example.com',
        },
      });
      assert.strictEqual(dupRes.status, 409);

      // Fill remaining 59 passes and verify 61st is rejected
      for (let i = 2; i <= 60; i++) {
        mockPasses.push({
          _id: `cap_${i}`,
          passId: `ML-${String(i).padStart(4, '0')}`,
          eventId: 'moras-live-2026',
          normalizedMobileNumber: `9800000${String(i).padStart(3, '0')}`,
          reservationStatus: 'ACTIVE',
          paymentStatus: 'PENDING',
          ticketStatus: 'ACTIVE',
          entryCheckedIn: false,
        });
      }
      const soldOutRes = await request(server, 'POST', '/api/moras-live/passes/reserve', {
        body: {
          fullName: 'Overflow Guest',
          mobileNumber: '9845099999',
          email: 'overflow@example.com',
        },
      });
      assert.strictEqual(soldOutRes.status, 400);
      assert.strictEqual(soldOutRes.data.soldOut, true);

      // Admin check-in rejects unpaid pass & approves paid pass once
      const adminToken = jwt.sign(
        { id: 'admin1', role: 'admin', email: 'admin@staging.local', permissions: ['moras_live_entry_checkin'] },
        process.env.JWT_SECRET
      );
      const unpaidCheckin = await request(server, 'POST', '/api/moras-live/passes/check-in-entry', {
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { passId: passRes.data.pass.passId },
      });
      assert.strictEqual(unpaidCheckin.status, 400);

      // Mark pass PAID and check in
      mockPasses[0].paymentStatus = 'PAID';
      const paidCheckin = await request(server, 'POST', '/api/moras-live/passes/check-in-entry', {
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { passId: passRes.data.pass.passId },
      });
      assert.strictEqual(paidCheckin.status, 200);
      assert.strictEqual(paidCheckin.data.entryCheckedIn, true);
    });
  } finally {
    server.close();
  }

  console.log(`\n🎉 Stage E Readiness Suite finished: ${passed} checks passed.\n`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
