// models/ChatMessage.js
const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // 'user' = sent by student/advisor, 'bot' = ResearchBot reply
    sender: {
      type: String,
      enum: ['user', 'bot'],
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Message text is required'],
      trim: true,
    },
    // Validation result attached to this message (if bot reply)
    validationResult: {
      status: { type: String, enum: ['cr', 'sr', 'nr', null], default: null },
      confidence: { type: Number, min: 0, max: 100, default: null },
      topicName: { type: String, default: null },
    },
    sessionId: {
      type: String,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

chatMessageSchema.index({ user: 1, createdAt: -1 });
chatMessageSchema.index({ sessionId: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
