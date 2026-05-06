// models/Topic.js
const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Topic name is required'],
      trim: true,
      maxlength: [200, 'Topic name cannot exceed 200 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['cr', 'sr', 'nr'],
        message: 'Status must be cr (Completely Recommended), sr (Slightly Recommended), or nr (Not Recommended)',
      },
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    witResponse: {
      // Raw WIT.AI API response stored for reference
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    matchedKeywords: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
topicSchema.index({ user: 1, createdAt: -1 });
topicSchema.index({ status: 1 });

// ── Virtual: human-readable status label ─────────────────────────────────────
topicSchema.virtual('statusLabel').get(function () {
  const map = { cr: 'Completely Recommended', sr: 'Slightly Recommended', nr: 'Not Recommended' };
  return map[this.status] || this.status;
});

module.exports = mongoose.model('Topic', topicSchema);
