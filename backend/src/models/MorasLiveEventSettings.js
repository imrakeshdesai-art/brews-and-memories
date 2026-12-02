const mongoose = require('mongoose');

const morasLiveEventSettingsSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      default: 'moras-live-2026',
      unique: true,
      trim: true,
      index: true,
    },
    eventName: {
      type: String,
      default: 'MORAS LIVE',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'YOUR MIC. YOUR MOMENT.',
      trim: true,
    },
    eventDate: {
      type: String,
      default: '', // Unconfirmed until admin sets it
      trim: true,
    },
    eventStartTime: {
      type: String,
      default: '',
      trim: true,
    },
    eventEndTime: {
      type: String,
      default: '',
      trim: true,
    },
    venue: {
      type: String,
      default: 'THE MORAS CAFE, Udayshree Sports Academy, Solapur Rd, Vijayapura, Karnataka 586103',
      trim: true,
    },
    maximumPasses: {
      type: Number,
      default: 60,
      min: [1, 'Capacity must be at least 1'],
    },
    allocatedPasses: {
      type: Number,
      default: 0,
      min: 0,
    },
    nextPassSeq: {
      type: Number,
      default: 0,
      min: 0,
    },
    proposedPassPrice: {
      type: Number,
      default: 149,
      min: 0,
    },
    approvedPassPrice: {
      type: Number,
      default: 149,
      min: 0,
    },
    priceConfirmed: {
      type: Boolean,
      default: true, // Officially approved at ₹149
    },
    reservationsEnabled: {
      type: Boolean,
      default: true,
    },
    paymentCollectionEnabled: {
      type: Boolean,
      default: true, // Enabled for event entrance collection
    },
    reservationExpiryHours: {
      type: Number,
      default: 0, // 0 = no auto-expiry countdown, active until cutoff
      min: 0,
    },
    reservationCutoffDate: {
      type: Date,
      default: null, // Admin-defined reservation cutoff
    },
    cappuccinoIncluded: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

morasLiveEventSettingsSchema.statics.getSettings = async function (eventId = 'moras-live-2026') {
  let settings = await this.findOne({ eventId });
  if (!settings) {
    settings = await this.create({ eventId });
  }
  return settings;
};

// Atomically acquires 1 pass capacity slot under maximumPasses.
// Uses MongoDB conditional findOneAndUpdate in production; returns { acquired, settings }.
morasLiveEventSettingsSchema.statics.acquirePassSlot = async function (
  eventId = 'moras-live-2026',
  fallbackMax = 60,
  syncCountFn = null
) {
  if (mongoose.connection.readyState === 1) {
    const existing = await this.findOne({ eventId }).lean();
    if (existing && typeof existing.allocatedPasses !== 'number' && typeof syncCountFn === 'function') {
      const currentUsed = await syncCountFn();
      await this.updateOne(
        { eventId, allocatedPasses: { $exists: false } },
        { $set: { allocatedPasses: currentUsed } }
      );
    }

    const updated = await this.findOneAndUpdate(
      {
        eventId,
        reservationsEnabled: true,
        $expr: {
          $lt: [{ $ifNull: ['$allocatedPasses', 0] }, { $ifNull: ['$maximumPasses', fallbackMax] }],
        },
      },
      { $inc: { allocatedPasses: 1 } },
      { new: true }
    );
    return { acquired: Boolean(updated), settings: updated };
  }

  return { acquired: true, settings: null, mockFallback: true };
};

// Atomically releases 1 pass capacity slot (never drops below 0).
morasLiveEventSettingsSchema.statics.releasePassSlot = async function (eventId = 'moras-live-2026') {
  if (mongoose.connection.readyState === 1) {
    return this.findOneAndUpdate(
      { eventId, allocatedPasses: { $gt: 0 } },
      { $inc: { allocatedPasses: -1 } },
      { new: true }
    );
  }
  return null;
};

// Atomically allocates a unique sequential passId (ML-0001, ML-0002, ...) without concurrent collisions.
morasLiveEventSettingsSchema.statics.allocatePassId = async function (
  eventId = 'moras-live-2026',
  fallbackCountFn = null
) {
  if (mongoose.connection.readyState === 1) {
    const existing = await this.findOne({ eventId }).lean();
    if (existing && typeof existing.nextPassSeq !== 'number' && typeof fallbackCountFn === 'function') {
      const currentCount = await fallbackCountFn();
      await this.updateOne(
        { eventId, nextPassSeq: { $exists: false } },
        { $set: { nextPassSeq: currentCount } }
      );
    }
    const updated = await this.findOneAndUpdate(
      { eventId },
      { $inc: { nextPassSeq: 1 } },
      { new: true }
    );
    if (updated && typeof updated.nextPassSeq === 'number') {
      return `ML-${String(updated.nextPassSeq).padStart(4, '0')}`;
    }
  }
  return null;
};

const MorasLiveEventSettings = mongoose.model('MorasLiveEventSettings', morasLiveEventSettingsSchema);

module.exports = {
  MorasLiveEventSettings,
};
