import { useState } from 'react';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import BirthdayBookingForm, { ReserveLineIcon } from '../components/BirthdayBookingForm';
import { CAFE_INFO, BIRTHDAY_PACKAGE } from '../config/cafeInfo';

function Reserve() {
  useSEO({
    title: 'Host Birthday Events (₹199)',
    description:
      'Host your birthday celebration at The Moras Cafe for ₹199. Dedicated illuminated Happy Birthday backdrop with warm ambient lights, table setup, and party seating. Submit request and our team will contact you.',
  });

  const [step, setStep] = useState(1);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [ticketPreview, setTicketPreview] = useState({
    name: '',
    birthdayPerson: '',
    guests: '4',
    date: '',
    time: '',
    zoneLabel: 'Main Stage & Backdrop',
    step: 1,
  });
  const packagePrice = BIRTHDAY_PACKAGE.packagePrice;
  const advanceAmount = BIRTHDAY_PACKAGE.advanceAmount;
  const remainingBalance = BIRTHDAY_PACKAGE.remainingBalance;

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
          <h1 className="reserve-page-title">
            Birthday Table Setup - ₹{packagePrice}
          </h1>
          <p className="reserve-page-subtitle">
            Illuminated &ldquo;Happy Birthday&rdquo; backdrop, decorated garden table, plates &amp; cake knife in Vijayapura. Bring your own cake.
          </p>
        </header>

        <div id="reservation-form-anchor" className="reservation-grid">
          {/* Left Column: Form & Confirmation */}
          <div className="reservation-card">
            <h2 className="reserve-card-title" style={{ marginBottom: '16px' }}>
              {step === 1 ? 'Reserve Your Slot' : 'Request Submitted'}
            </h2>

            <BirthdayBookingForm
              idPrefix="page-bday"
              step={step}
              onStepChange={setStep}
              resetTrigger={resetTrigger}
              onAfterSuccess={handleAfterSuccess}
              onDone={handleBookAnother}
              onPreviewChange={setTicketPreview}
              doneLabel="Book Another Event"
            />
          </div>

          {/* Right Column: Live Celebration Ticket & Atmosphere */}
          <aside className="reservation-atmosphere-card">
            <div className="reserve-live-ticket" aria-live="polite">
              <div className="reserve-ticket-top">
                <span className="reserve-ticket-brand">THE MORAS CAFE · CELEBRATION PASS</span>
                <span className={`reserve-ticket-status${step === 2 ? ' is-confirmed' : ''}`}>
                  {step === 2 ? 'Request Submitted' : 'Live Preview'}
                </span>
              </div>
              <div className="reserve-ticket-title">
                {ticketPreview.birthdayPerson
                  ? `${ticketPreview.birthdayPerson}'s Birthday`
                  : 'Birthday Table Setup'}
              </div>
              <dl className="reserve-ticket-rows">
                <div>
                  <dt>Seating Zone</dt>
                  <dd>{ticketPreview.zoneLabel}</dd>
                </div>
                <div>
                  <dt>Date &amp; Time</dt>
                  <dd className="tabular-nums">
                    {ticketPreview.date || 'Select date'} · {ticketPreview.time || 'Select time'}
                  </dd>
                </div>
                <div>
                  <dt>Party Size</dt>
                  <dd className="tabular-nums">{ticketPreview.guests} People</dd>
                </div>
                <div>
                  <dt>Setup Package</dt>
                  <dd className="tabular-nums">₹{packagePrice} (₹{advanceAmount} advance · ₹{remainingBalance} at café)</dd>
                </div>
              </dl>
            </div>

            <div className="reserve-photo-pair">
              <img
                src="/images/birthday_neon_booth.webp"
                alt="Illuminated Happy Birthday neon sign glowing at The Moras Cafe birthday celebration booth"
              />
              <img
                src="/images/birthday_group_celebration.webp"
                alt="Group birthday cake cutting celebration in front of The Moras Cafe backdrop"
              />
            </div>

            <div className="reserve-sanctuary-body">
              <h3 className="reserve-sanctuary-title">Included in ₹{packagePrice}</h3>

              <ul className="reserve-inclusions-list">
                <li>
                  <span className="reserve-inclusion-icon">
                    <ReserveLineIcon name="sparkles" size={16} />
                  </span>
                  <span>Illuminated &ldquo;Happy Birthday&rdquo; backdrop &amp; lights</span>
                </li>
                <li>
                  <span className="reserve-inclusion-icon">
                    <ReserveLineIcon name="utensils" size={16} />
                  </span>
                  <span>Decorated table, serving plates &amp; cake-cutting knife</span>
                </li>
                <li className="reserve-inclusion-item--byoc">
                  <span className="reserve-inclusion-icon reserve-inclusion-icon--burgundy">
                    <ReserveLineIcon name="cake" size={16} />
                  </span>
                  <span>Bring your own cake (we don&apos;t sell cakes)</span>
                </li>
                <li>
                  <span className="reserve-inclusion-icon">
                    <ReserveLineIcon name="receipt" size={16} />
                  </span>
                  <span>₹{advanceAmount} advance on confirmation · ₹{remainingBalance} + food bill at café</span>
                </li>
              </ul>

              <div className="reserve-coordinator-row">
                <span>Questions?</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                  <a href={CAFE_INFO.phoneHref} className="reserve-coordinator-link">
                    <ReserveLineIcon name="phone" size={15} />
                    <span>{CAFE_INFO.phoneDisplay}</span>
                  </a>
                  <a
                    href={`https://wa.me/919071313030?text=${encodeURIComponent('Hi The Moras Cafe! I have a question about booking the ₹199 Birthday Table Setup.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="reserve-coordinator-link"
                  >
                    <ReserveLineIcon name="message" size={15} />
                    <span>WhatsApp Us</span>
                  </a>
                  <a href={CAFE_INFO.eventsEmailHref} className="reserve-coordinator-link">
                    <span>{CAFE_INFO.eventsEmail}</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Reserve;
