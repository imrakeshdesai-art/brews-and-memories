const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true, trim: true },
  guests: { type: Number, required: true, min: 1 },
  date: { type: String, required: true },
  time: { type: String, required: true },
  notes: { type: String, default: '', trim: true },
  eventType: { type: String, default: 'birthday' },
  birthdayPerson: { type: String, default: '', trim: true },
  amount: { type: Number, default: 59 }, // Advance booking amount (explained by coordinator)
  packagePrice: { type: Number, default: 199 }, // Birthday setup package price
  remainingBalance: { type: Number, default: 140 }, // Balance payable at cafe (199 - 59)
  paymentMethod: { type: String, default: 'offline' },
  paymentStatus: {
    type: String,
    enum: ['pending_contact', 'pending_payment', 'pending_verification', 'paid', 'verified'],
    default: 'pending_contact',
  },
  upiRef: { type: String, default: '', trim: true }, // Legacy historical field only; not written for new bookings
  confirmationEmailSent: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending',
  },
  isTest: {
    type: Boolean,
    default: false,
    index: true,
  },
  confirmedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Reservation', reservationSchema);
