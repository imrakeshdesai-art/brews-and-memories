/**
 * THE MORAS CAFE — Stage H Controlled Email & WhatsApp Staging Smoke Runner
 *
 * SAFETY GUARD (FAIL-CLOSED):
 *   - Requires STAGING_TEST_EMAIL and/or STAGING_TEST_WHATSAPP (never real customer recipients).
 *   - Requires explicit STAGING_BACKEND_URL and STAGING_FRONTEND_URL.
 *   - Rejects missing, malformed, localhost, or production URLs.
 *   - Never logs provider credentials, tokens, or full sensitive response payloads.
 */

const { sendOrderEmail, sendReservationEmail, sendMorasLivePassEmail } = require('../src/utils/email');
const { sendOrderWhatsApp } = require('../src/utils/whatsapp');

const FORBIDDEN_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  'themorascafe.in',
  'www.themorascafe.in',
  'themorascafe.com',
  'www.themorascafe.com',
  'brews-backend.onrender.com',
  'themorascafe.vercel.app',
  'brews-and-memories.vercel.app',
  'brews-and-memories.pages.dev',
]);

function validateStagingUrl(rawUrl, label) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { ok: false, blocked: true, reason: `${label} is required.` };
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, blocked: false, reason: `${label} is malformed.` };
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { ok: false, blocked: false, reason: `${label} must use http or https.` };
  }
  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOSTS.has(host) || host.endsWith('.brews-and-memories.pages.dev')) {
    return { ok: false, blocked: false, reason: `${label} cannot target localhost or production hostnames.` };
  }
  return { ok: true, origin: parsed.origin };
}

async function run() {
  const testEmail = (process.env.STAGING_TEST_EMAIL || '').trim();
  const testPhone = (process.env.STAGING_TEST_WHATSAPP || '').trim();

  if (!testEmail && !testPhone) {
    console.log('BLOCKED: STAGING_TEST_EMAIL and STAGING_TEST_WHATSAPP are not set. Skipping live notification smoke tests.');
    process.exit(2);
  }

  const backendCheck = validateStagingUrl(process.env.STAGING_BACKEND_URL, 'STAGING_BACKEND_URL');
  const frontendCheck = validateStagingUrl(process.env.STAGING_FRONTEND_URL, 'STAGING_FRONTEND_URL');

  for (const check of [backendCheck, frontendCheck]) {
    if (!check.ok) {
      if (check.blocked) {
        console.log(`BLOCKED: ${check.reason} Skipping live notification smoke tests.`);
        process.exit(2);
      }
      console.error(`ABORTED: ${check.reason}`);
      process.exit(1);
    }
  }

  // Ensure email builder uses explicit staging URLs rather than production defaults
  process.env.BACKEND_URL = backendCheck.origin;
  process.env.FRONTEND_URL = frontendCheck.origin;

  if (testEmail) {
    const orderRes = await sendOrderEmail({
      name: 'Staging QA',
      email: testEmail,
      orderId: 'STAGING001',
      address: 'Table 1',
      items: [{ name: 'Cold Coffee', qty: 1, price: 139 }],
      total: 139,
      payment: 'counter',
      trackingToken: '0'.repeat(64),
    });
    console.log(`Order email provider accepted: ${Boolean(orderRes && orderRes.success)} (method: ${orderRes?.method || 'none'})`);

    const resConfirm = await sendReservationEmail({
      _id: 'STAGINGRES01',
      name: 'Staging QA',
      email: testEmail,
      date: '2026-12-25',
      time: '7:00 PM',
      guests: 4,
      amount: 59,
      packagePrice: 199,
      remainingBalance: 140,
    });
    console.log(`Reservation email provider accepted: ${Boolean(resConfirm && resConfirm.success)} (method: ${resConfirm?.method || 'none'})`);

    const livePassRes = await sendMorasLivePassEmail({
      pass: {
        passId: 'ML-9999',
        customerName: 'Staging QA',
        normalizedMobileNumber: '9845000000',
        email: testEmail,
        qrToken: 'staging_qr_token_placeholder',
        approvedPassPrice: 149,
      },
      qrDataUrl: '',
      qrPayload: `${backendCheck.origin}/moras-live/passes?passId=ML-9999`,
      secureAccessUrl: `${frontendCheck.origin}/moras-live/passes?passId=ML-9999`,
    });
    console.log(`MORAS LIVE email provider accepted: ${Boolean(livePassRes && livePassRes.success)} (method: ${livePassRes?.method || 'none'})`);
  }

  if (testPhone) {
    const waRes = await sendOrderWhatsApp({
      name: 'Staging QA',
      phone: testPhone,
      address: 'Table 1',
      items: [{ name: 'Cold Coffee', qty: 1, price: 139 }],
      total: 139,
      payment: 'counter',
    });
    console.log(`WhatsApp provider accepted: ${Boolean(waRes && waRes.success)} (Note: provider acceptance != confirmed handset delivery)`);
  }
}

run().catch((err) => {
  console.error('❌ Staging notification smoke failed:', err.message);
  process.exit(1);
});
