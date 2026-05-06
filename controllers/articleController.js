// controllers/articleController.js
const Article          = require('../models/Article');
const { asyncHandler } = require('../middleware/errorHandler');

// ── GET /api/articles — list with optional search & filter ────────────────────
exports.getArticles = asyncHandler(async (req, res) => {
  const { q, topic, year, page = 1, limit = 20 } = req.query;

  const filter = { indexed: true };

  // Full-text search (requires text index on Article model)
  if (q) {
    filter.$text = { $search: q };
  }

  // Keyword topic filter
  if (topic) {
    filter.keywords = { $elemMatch: { $regex: topic, $options: 'i' } };
  }

  // Year filter
  if (year) filter.year = Number(year);

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Article.countDocuments(filter);

  const articles = await Article.find(filter)
    .sort(q ? { score: { $meta: 'textScore' } } : { year: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    total,
    page:  Number(page),
    pages: Math.ceil(total / Number(limit)),
    count: articles.length,
    articles,
  });
});

// ── GET /api/articles/:id ──────────────────────────────────────────────────────
exports.getArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
  res.status(200).json({ success: true, article });
});

// ── POST /api/articles — admin only ───────────────────────────────────────────
exports.createArticle = asyncHandler(async (req, res) => {
  const article = await Article.create(req.body);
  res.status(201).json({ success: true, article });
});

// ── PATCH /api/articles/:id — admin only ──────────────────────────────────────
exports.updateArticle = asyncHandler(async (req, res) => {
  const article = await Article.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
  res.status(200).json({ success: true, article });
});

// ── DELETE /api/articles/:id — admin only ─────────────────────────────────────
exports.deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findByIdAndDelete(req.params.id);
  if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
  res.status(200).json({ success: true, message: 'Article removed from knowledge base' });
});
