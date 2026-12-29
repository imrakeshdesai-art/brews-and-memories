import { useEffect, useState } from 'react';
import api from '../services/api';
import { CAFE_INFO, BIRTHDAY_PACKAGE } from '../config/cafeInfo';

const BOOKING_TIME_SLOTS = [
  '11:00 AM',
  '12:30 PM',
  '2:00 PM',
  '4:00 PM',
  '5:30 PM',
  '7:00 PM',
  '8:30 PM',
  '9:30 PM',
];

const GUEST_COUNT_OPTIONS = [
  { value: '2', label: '2 People' },
  { value: '3', label: '3 People' },
  { value: '4', label: '4 People' },
  { value: '5', label: '5 People' },
  { value: '6', label: '6 People' },
  { value: '7', label: '7 People' },
  { value: '8', label: '8 People' },
  { value: '10', label: '10 People' },
  { value: '12', label: '12 People' },
  { value: '15', label: '15+ People' },
];

export const SEATING_ZONES = [
  {
    id: 'main-stage',
    label: 'Main Stage & Backdrop',
    note: 'Happy Birthday backdrop & warm lights',
    image: '/images/birthday_mainstage.webp',
  },
  {
    id: 'garden',
    label: 'Open-Air Garden',
    note: 'Pendant lights & leafy courtyard',
    image: '/images/instagram/garden_night_seating.webp',
  },
  {
    id: 'mural-patio',
    label: 'Mural Patio',
    note: 'Painted wall corner for small groups',
    image: '/images/instagram/manju_duddagi.webp',
  },
];

export function ReserveLineIcon({ name, size = 16 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    style: { flexShrink: 0 },
  };

  switch (name) {
    case 'sparkles':
      return (
        <svg {...common}>
          <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
          <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
        </svg>
      );
    case 'cake':
      return (
        <svg {...common}>
          <path d="M4 20h16v-5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v5z" />
          <path d="M4 17c2 1 3-1 4 0s2 1 4 0 3-1 4 0 2 1 4 0" />
          <path d="M12 7v6" />
          <path d="M12 4.5c.8 1 .8 2 0 2.5-.8-.5-.8-1.5 0-2.5z" />
        </svg>
      );
    case 'utensils':
      return (
        <svg {...common}>
          <path d="M4 3v7a3 3 0 0 0 6 0V3" />
          <path d="M7 3v18" />
          <path d="M16 3v18" />
          <path d="M19 3c0 4-3 6-3 9v0" />
        </svg>
      );
    case 'tag':
      return (
        <svg {...common}>
          <path d="M20 12l-8 8-9-9V4h7l10 8z" />
          <circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'receipt':
      return (
        <svg {...common}>
          <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3z" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...common}>
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 1.9z" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.5l2.3 2.3 4.7-4.8" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5" />
          <circle cx="12" cy="16.2" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'message':
      return (
        <svg {...common}>
          <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.4-5.1A8.5 8.5 0 1 1 21 11.5z" />
        </svg>
      );
    default:
      return null;
  }
}

/**
 * Shared birthday celebration booking form & confirmation flow.
 * Preserves ₹199 pricing (₹59 advance + ₹140 remaining), time slots, validation, and POST /reservations.
 */
function BirthdayBookingForm({
  idPrefix = 'page-bday',
  compact = false,
  resetTrigger = 0,
  step = 1,
  onStepChange,
  onAfterSuccess,
  doneLabel = 'Book Another Event',
  onDone,
  onPreviewChange,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthdayPerson, setBirthdayPerson] = useState('');
  const [guests, setGuests] = useState('4');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [seatingZone, setSeatingZone] = useState(SEATING_ZONES[0].id);
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const packagePrice = BIRTHDAY_PACKAGE.packagePrice;
  const advanceAmount = BIRTHDAY_PACKAGE.advanceAmount;
  const remainingBalance = BIRTHDAY_PACKAGE.remainingBalance;

  useEffect(() => {
    if (!onPreviewChange) return;
    const zoneObj = SEATING_ZONES.find((z) => z.id === seatingZone) || SEATING_ZONES[0];
    onPreviewChange({
      name: name.trim(),
      birthdayPerson: birthdayPerson.trim(),
      guests,
      date,
      time,
      zoneLabel: zoneObj.label,
      zoneImage: zoneObj.image,
      step,
    });
  }, [name, birthdayPerson, guests, date, time, seatingZone, step, onPreviewChange]);

  const resetFormState = () => {
    setName('');
    setPhone('');
    setBirthdayPerson('');
    setGuests('4');
    setDate('');
    setTime('');
    setSeatingZone(SEATING_ZONES[0].id);
    setEmail('');
    setNotes('');
    setCreatedBooking(null);
    setError('');
    setIsSubmitting(false);
    if (onStepChange) onStepChange(1);
  };

  useEffect(() => {
    if (resetTrigger > 0) {
      resetFormState();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetTrigger]);

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please provide the name of the person booking.');
      return;
    }

    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (Number(guests) < 1) {
      setError('Number of people joining must be at least 1.');
      return;
    }

    if (!date || !time) {
      setError(
        compact
          ? 'Please select both a date and a time slot.'
          : 'Please select both a celebration date and time slot.'
      );
      return;
    }

    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        setError(
          compact
            ? 'Please enter a valid email address, or leave it blank.'
            : 'Please enter a valid email address for your confirmation ticket, or leave it blank.'
        );
        return;
      }
    }

    const selectedZoneObj = SEATING_ZONES.find((z) => z.id === seatingZone) || SEATING_ZONES[0];
    const zonePrefix = `Preferred Zone: ${selectedZoneObj.label}`;
    const combinedNotes = notes.trim() ? `${zonePrefix} · ${notes.trim()}` : zonePrefix;

    setIsSubmitting(true);
    try {
      const res = await api.post('/reservations', {
        name: name.trim(),
        phone: cleanedPhone,
        guests: Number(guests),
        date,
        time,
        birthdayPerson: birthdayPerson.trim(),
        email: email.trim().toLowerCase(),
        notes: combinedNotes,
        eventType: 'birthday',
        amount: advanceAmount,
        packagePrice,
        remainingBalance,
      });

      setCreatedBooking(res.data);
      setIsSubmitting(false);
      if (onStepChange) onStepChange(2);

      if (window.trackEvent) {
        window.trackEvent('birthday_reserve_request_submitted', {
          guests,
          date,
          time,
        });
      }

      if (onAfterSuccess) onAfterSuccess();
    } catch (err) {
      setIsSubmitting(false);
      setError(
        err.response?.data?.message ||
          'Could not submit birthday booking request. Please try again.'
      );
    }
  };

  const bookingRefSuffix = createdBooking?._id
    ? String(createdBooking._id).slice(-6).toUpperCase()
    : 'SUBMITTED';
  const whatsappRefSuffix = createdBooking?._id
    ? String(createdBooking._id).slice(-6).toUpperCase()
    : '';
  const todayMinDate = new Date().toISOString().split('T')[0];

  const handleResetOrClose = () => {
    if (onDone) {
      onDone();
    } else {
      resetFormState();
    }
  };

  return (
    <>
      {error && (
        <div className="reserve-alert-error" role="alert">
          <ReserveLineIcon name="alert" size={18} />
          <span>{error}</span>
        </div>
      )}

      {step === 1 && (
        <form
          onSubmit={handleSubmitRequest}
          className={`reserve-form ${compact ? 'reserve-form--compact' : ''}`}
          noValidate={false}
        >
          <div className="reserve-section-group">
            <div className="form-row reserve-form-row">
              <div className="form-group">
                <label htmlFor={`${idPrefix}-name`}>Your Name *</label>
                <input
                  id={`${idPrefix}-name`}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor={`${idPrefix}-phone`}>Mobile Number *</label>
                <input
                  id={`${idPrefix}-phone`}
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-row reserve-form-row">
              <div className="form-group">
                <label htmlFor={`${idPrefix}-person`}>Birthday Person&apos;s Name</label>
                <input
                  id={`${idPrefix}-person`}
                  type="text"
                  value={birthdayPerson}
                  onChange={(e) => setBirthdayPerson(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor={`${idPrefix}-guests`}>Guests *</label>
                <select
                  id={`${idPrefix}-guests`}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  required
                >
                  {GUEST_COUNT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row reserve-form-row">
              <div className="form-group">
                <label htmlFor={`${idPrefix}-date`}>Date *</label>
                <input
                  id={`${idPrefix}-date`}
                  type="date"
                  value={date}
                  min={todayMinDate}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor={`${idPrefix}-time`}>Time Slot *</label>
                <select
                  id={`${idPrefix}-time`}
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                >
                  <option value="">Select Time</option>
                  {BOOKING_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!compact && (
              <div className="form-group">
                <span className="reserve-zone-label">Preferred Seating Zone</span>
                <div className="reserve-zone-grid" role="radiogroup" aria-label="Preferred seating zone">
                  {SEATING_ZONES.map((zone) => {
                    const isSelected = seatingZone === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`reserve-zone-chip${isSelected ? ' is-selected' : ''}`}
                        onClick={() => setSeatingZone(zone.id)}
                      >
                        <img
                          src={zone.image}
                          alt={zone.label}
                          className="reserve-zone-thumb"
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="reserve-zone-meta">
                          <strong>{zone.label}</strong>
                          <span>{zone.note}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="form-row reserve-form-row">
              <div className="form-group">
                <label htmlFor={`${idPrefix}-email`}>
                  Email <span className="reserve-optional-tag">(Optional)</span>
                </label>
                <input
                  id={`${idPrefix}-email`}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor={`${idPrefix}-notes`}>
                  Notes <span className="reserve-optional-tag">(Optional)</span>
                </label>
                <input
                  id={`${idPrefix}-notes`}
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Song request, surprise entry..."
                />
              </div>
            </div>
          </div>

          <button
            className="btn-primary reserve-submit-btn"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="reserve-btn-spinner" aria-hidden="true" />
                <span>Submitting Request...</span>
              </>
            ) : (
              <>
                <span>Request Birthday Table - ₹{packagePrice}</span>
                <span aria-hidden="true">→</span>
              </>
            )}
          </button>

          <p className="reserve-form-quiet-note">
            ₹{advanceAmount} advance is adjusted toward your ₹{packagePrice} total and can be rescheduled once with 4 hours&apos; notice.
          </p>
          <p className="reserve-form-quiet-note" style={{ marginTop: 4 }}>
            No online payment now. We&apos;ll call to confirm your slot.
          </p>
        </form>
      )}

      {step === 2 && (
        <div className="order-success reserve-success-panel">
          <div className="reserve-success-emblem" aria-hidden="true">
            <ReserveLineIcon name="check" size={32} />
          </div>
          <h3 className="reserve-success-title">Birthday Request Submitted</h3>
          <p className="reserve-success-lead">
            Thank you, <strong>{name}</strong>. We have received your celebration request for{' '}
            {birthdayPerson ? <strong>{birthdayPerson}&apos;s</strong> : 'your'} birthday
            with <strong>{guests} people</strong> on <strong>{date}</strong> at{' '}
            <strong>{time}</strong>.
          </p>

          <div className="reserve-next-card">
            <div className="reserve-next-heading">
              <ReserveLineIcon name="phone" size={15} />
              <span>Next Step: Coordinator Confirmation Call</span>
            </div>
            <p className="reserve-next-copy">
              Your celebration request has been received. Our café team will contact you on{' '}
              <strong>+91 {phone}</strong> to confirm your preferred date and time and explain
              the booking arrangements.
            </p>
            <p className="reserve-next-sub">
              Confirmation details will be sent to your{' '}
              <strong>{email ? `email (${email}) & phone` : 'phone number'}</strong> once our
              team confirms your slot.
            </p>
          </div>

          <div className="reserve-byoc-reminder">
            <div className="reserve-byoc-title">
              <ReserveLineIcon name="cake" size={15} />
              <span>BRING YOUR OWN CAKE (BYOC)</span>
            </div>
            <p>
              Please bring your birthday cake with you. We will prepare the illuminated Happy
              Birthday stand, plates, and cake knife.
            </p>
          </div>

          <div className="reserve-summary-ledger">
            <div className="reserve-summary-ref">
              <span>Request Reference</span>
              <strong>#TMC-BDAY-{bookingRefSuffix}</strong>
            </div>
            <div className="reserve-summary-line">
              <span>Birthday Setup Package</span>
              <strong>₹{packagePrice}</strong>
            </div>
            <div className="reserve-summary-line">
              <span>Advance (Arranged with coordinator)</span>
              <strong>₹{advanceAmount}</strong>
            </div>
            <div className="reserve-summary-line reserve-summary-line--balance">
              <span>Remaining Setup Balance</span>
              <strong>₹{remainingBalance} (Payable at cafe)</strong>
            </div>
            <div className="reserve-summary-footnote">
              Final Cafe Bill = Food &amp; drinks ordered + ₹{remainingBalance}
            </div>
          </div>

          <div className="reserve-success-actions">
            <a
              href={`${CAFE_INFO.whatsappHref}?text=Hi%20The%20Moras%20Cafe%2C%20I%20have%20submitted%20a%20birthday%20request%20%23TMC-BDAY-${whatsappRefSuffix}`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary reserve-action-link"
            >
              <ReserveLineIcon name="message" size={16} />
              <span>WhatsApp Desk</span>
            </a>
            <button
              className="btn-primary reserve-action-btn"
              type="button"
              onClick={handleResetOrClose}
            >
              {doneLabel}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default BirthdayBookingForm;
