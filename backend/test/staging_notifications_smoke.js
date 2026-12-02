/**
 * THE MORAS CAFE — Stage H Controlled Email & WhatsApp Staging Smoke Runner
 *
 * Requires explicit staging test recipients (never real customer data):
 *   STAGING_TEST_EMAIL, STAGING_TEST_WHATSAPP, BACKEND_URL
 */

const { sendOrderEmail, sendReservationEmail, sendMorasLivePassEmail } = require('../src/utils/email');
const { sendOrderWhatsApp } = require('../src/utils/whatsapp');

async function run() {
  const testEmail = (process.env.STAGING_TEST_EMAIL || '').trim();
  const testPhone = (process.env.STAGING_TEST_WHATSAPP || '').trim();

  if (!testEmail && !testPhone) {
    console.log('BLOCKED: STAGING_TEST_EMAIL and STAGING_TEST_WHATSAPP are not set. Skipping live notification smoke tests.');
    process.exit(2);
  }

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
    console.log('Staging Order Email result:', orderRes);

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
    console.log('Staging Reservation Email result:', resConfirm);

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
      qrPayload: `${process.env.BACKEND_URL || 'http://localhost:5000'}/moras-live/passes?passId=ML-9999`,
      secureAccessUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/moras-live/passes?passId=ML-9999`,
    });
    console.log('Staging MORAS LIVE Email result:', livePassRes);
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
    console.log('Staging WhatsApp result:', waRes);
  }
}

run().catch((err) => {
  console.error('❌ Staging notification smoke failed:', err);
  process.exit(1);
});
