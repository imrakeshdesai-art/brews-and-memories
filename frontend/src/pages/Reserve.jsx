import { useState } from 'react';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import BirthdayBookingForm, { ReserveLineIcon } from '../components/BirthdayBookingForm';
import { CAFE_INFO } from '../config/cafeInfo';
import { UPI_CONFIG } from '../config/upi';

function Reserve() {
  useSEO({
    title: 'Host Birthday Events (₹199)',
    description:
      'Host your birthday celebration at The Moras Cafe for ₹199. Dedicated illuminated Happy Birthday backdrop with warm ambient lights, table setup, and party seating. Submit request and our team will contact you.',
  });

  const [step, setStep] = useState(1);
  const [resetTrigger, setResetTrigger] = useState(0);
  const packagePrice = UPI_CONFIG.birthdayPackagePrice || 199;
  const advanceAmount = UPI_CONFIG.bookingAmount || 59;
  const remainingBalance = UPI_CONFIG.birthdayRemainingBalance || 140;

  const handleAfterSuccess = () => {
    const formElem = document.getElementById('reservation-form-anchor');
    if (formElem) formElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookAnother = () => {
    setResetTrigger((prev) => prev + 1);
  };

  return (
    <section className="section reserve-page-section">
      <div className="reserve-page-shell">
        <div className="reserve-breadcrumbs-wrap">
          <Breadcrumbs
            items={[{ label: 'Home', path: '/' }, { label: 'Birthday Celebration' }]}
          />
        </div>

        {/* Editorial Header */}
        <header className="reserve-hero-header">
          <span className="reserve-eyebrow">
            Birthday Celebrations · {CAFE_INFO.shortAddress}
          </span>
          <h1 className="reserve-page-title">
            Celebrate Birthdays for <em>Just ₹{packagePrice}</em>
          </h1>
          <p className="reserve-page-subtitle">
            Complete celebration setup featuring our dedicated{' '}
            <strong>
              birthday stand with &ldquo;Happy Birthday&rdquo; written in the background with
              warm ambient lights
            </strong>
            , decorated table, plates, and cake cutting knife.
          </p>
        </header>

        <div id="reservation-form-anchor" className="reservation-grid">
          {/* Left Column: Form & Confirmation */}
          <div className="reservation-card">
            <div className="reserve-card-header">
              <div>
                <div className="reserve-card-kicker">
                  {step === 1 ? 'Birthday Celebration Request' : 'Request Confirmed'}
                </div>
                <h2 className="reserve-card-title">
                  {step === 1 ? 'Host Your Birthday' : 'Request Submitted'}
                </h2>
              </div>
              <div className="reserve-price-badge">₹{packagePrice} Setup Package</div>
            </div>

            <BirthdayBookingForm
              idPrefix="page-bday"
              step={step}
              onStepChange={setStep}
              resetTrigger={resetTrigger}
              onAfterSuccess={handleAfterSuccess}
              onDone={handleBookAnother}
              doneLabel="Book Another Event"
            />
          </div>

          {/* Right Column: Birthday Atmosphere & Package Highlights */}
          <aside className="reservation-atmosphere-card">
            <div className="brand-watermark-light reserve-watermark" aria-hidden="true" />

            <div className="reserve-photo-primary">
              <img
                src="/images/birthday_neon_booth.webp"
                alt="Illuminated Happy Birthday neon sign glowing at The Moras Cafe birthday celebration booth"
              />
              <div className="reserve-photo-tag">
                <span>Birthday Event Setup &bull; ₹{packagePrice}</span>
              </div>
            </div>

            <div className="reserve-photo-secondary">
              <img
                src="/images/birthday_mainstage.webp"
                alt="The Moras Cafe main stage with fairy lights canopy and brand backdrop for birthday parties"
              />
              <div className="reserve-photo-tag reserve-photo-tag--subtle">
                <span>Main Stage &bull; Fairy Lights Canopy</span>
              </div>
            </div>

            <div className="reserve-sanctuary-body">
              <h3 className="reserve-sanctuary-title">Your Celebration Sanctuary</h3>
              <p className="reserve-sanctuary-desc">
                Make birthdays memorable at The Moras Cafe with our illuminated backdrop,
                open-air garden seating, freshly prepared pure-veg dishes, and attentive host
                coordination.
              </p>

              <ul className="reserve-inclusions-list">
                <li>
                  <span className="reserve-inclusion-icon">
                    <ReserveLineIcon name="sparkles" size={16} />
                  </span>
                  <span>
                    <strong>Illuminated &ldquo;Happy Birthday&rdquo; stand with lights</strong>
                  </span>
                </li>
                <li className="reserve-inclusion-item--byoc">
                  <span className="reserve-inclusion-icon reserve-inclusion-icon--burgundy">
                    <ReserveLineIcon name="cake" size={16} />
                  </span>
                  <span>
                    <strong>Bring Your Own Cake (BYOC &mdash; we don&apos;t offer cake)</strong>
                  </span>
                </li>
                <li>
                  <span className="reserve-inclusion-icon">
                    <ReserveLineIcon name="utensils" size={16} />
                  </span>
                  <span>Cake knife, serving plates, and table setup included</span>
                </li>
                <li>
                  <span className="reserve-inclusion-icon">
                    <ReserveLineIcon name="tag" size={16} />
                  </span>
                  <span>
                    ₹{packagePrice} setup package with ₹{advanceAmount} advance
                  </span>
                </li>
                <li>
                  <span className="reserve-inclusion-icon">
                    <ReserveLineIcon name="receipt" size={16} />
                  </span>
                  <span>
                    Transparent bill: Cafe food eaten + ₹{remainingBalance} balance
                  </span>
                </li>
              </ul>

              <div className="reserve-coordinator-row">
                <span>Need coordinator assistance?</span>
                <a href={CAFE_INFO.phoneHref} className="reserve-coordinator-link">
                  <ReserveLineIcon name="phone" size={15} />
                  <span>{CAFE_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </aside>
        </div>

        <p className="reserve-footer-note">
          <strong>Note:</strong> We do not offer or sell cakes in the café. Please bring your
          own birthday cake. Timings: 10:00 AM – 10:30 PM.
        </p>
      </div>
    </section>
  );
}

export default Reserve;
