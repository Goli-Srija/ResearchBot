// models/Article.js
const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Article title is required'],
      trim: true,
    },
    journal: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: 2030,
    },
    keywords: {
      type: [String],
      default: [],
    },
    doi: {
      type: String,
      trim: true,
      default: '',
    },
    abstract: {
      type: String,
      trim: true,
      default: '',
    },
    authors: {
      type: [String],
      default: [],
    },
    // Indexed means it's in our active training set
    indexed: {
      type: Boolean,
      default: true,
    },
    // WIT.AI intent that maps to this article's domain
    witIntent: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// ── Text index for full-text search across title, keywords, abstract ──────────
articleSchema.index({ title: 'text', keywords: 'text', abstract: 'text' });
articleSchema.index({ year: -1 });
articleSchema.index({ indexed: 1 });

module.exports = mongoose.model('Article', articleSchema);
