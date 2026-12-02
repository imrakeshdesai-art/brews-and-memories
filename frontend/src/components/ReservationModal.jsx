import { useEffect, useState } from 'react';
import BirthdayBookingForm from './BirthdayBookingForm';
import { BIRTHDAY_PACKAGE } from '../config/cafeInfo';

function ReservationModal({ open, onClose }) {
  const [step, setStep] = useState(1);
  const [resetTrigger, setResetTrigger] = useState(0);
  const packagePrice = BIRTHDAY_PACKAGE.packagePrice;

  useEffect(() => {
    if (open) {
      setStep(1);
      setResetTrigger((prev) => prev + 1);
    }
  }, [open]);

  // Accessibility: Focus first interactive element & close cleanly on Escape key
  useEffect(() => {
    if (!open) return undefined;

    const previousActiveElement = document.activeElement;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const timer = setTimeout(() => {
      const modalElement = document.querySelector('.modal-card');
      if (!modalElement) return;
      const focusable = modalElement.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) focusable[0].focus();
    }, 50);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        previousActiveElement.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-reserve-title"
    >
      <div className="modal-card reserve-modal-card">
        <div className="modal-header">
          <div className="reserve-modal-header-title-wrap">
            <span id="modal-reserve-title" className="reserve-modal-title">
              {step === 1 ? 'Host Birthday Event' : 'Request Submitted'}
            </span>
            <span className="reserve-modal-package-pill">
              ₹{packagePrice} Setup Package
            </span>
          </div>
          <button
            className="btn-secondary"
            type="button"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-body reserve-modal-body">
          <BirthdayBookingForm
            idPrefix="modal-bday"
            compact
            step={step}
            onStepChange={setStep}
            resetTrigger={resetTrigger}
            onDone={onClose}
            doneLabel="Done"
          />
        </div>
      </div>
    </div>
  );
}

export default ReservationModal;
