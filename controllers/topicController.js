// controllers/topicController.js
const Topic            = require('../models/Topic');
const { asyncHandler } = require('../middleware/errorHandler');

// ── WIT.AI keyword-based classifier (mirrors frontend BOT object) ─────────────
//    In production swap this with a real WIT.AI API call.
const CR_KEYWORDS = [
  'machine learning', 'neural network', 'iot', 'internet of things',
  'deep learning', 'solar', 'chatbot', 'artificial intelligence',
  'nlp', 'computer vision', 'natural language', 'convolutional',
  'federated learning', 'transfer learning', 'reinforcement learning',
];
const NR_KEYWORDS = [
  'robotics', 'climate change', 'water management', 'thermosolar',
  'direct kinetics', 'biology', 'chemistry',
];

const CONFIDENCE_MAP = {
  'artificial intelligence': 97, 'chatbot': 96, 'machine learning': 94,
  'neural network': 91, 'iot': 89, 'internet of things': 89,
  'deep learning': 88, 'solar': 82, 'nlp': 85, 'computer vision': 83,
};

function classifyTopic(name) {
  const lower = name.toLowerCase();
  let status     = 'sr';
  let confidence = 45;
  let matched    = [];

  for (const kw of CR_KEYWORDS) {
    if (lower.includes(kw)) {
      status     = 'cr';
      confidence = CONFIDENCE_MAP[kw] || 85;
      matched.push(kw);
      break;
    }
  }

  if (status === 'sr') {
    for (const kw of NR_KEYWORDS) {
      if (lower.includes(kw)) {
        status     = 'nr';
        confidence = Math.floor(Math.random() * 15) + 5; // 5–20 %
        matched.push(kw);
        break;
      }
    }
  }

  return { status, confidence, matchedKeywords: matched };
}

// ── GET /api/topics — get current user's topics ───────────────────────────────
exports.getTopics = asyncHandler(async (req, res) => {
  const topics = await Topic.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: topics.length, topics });
});

// ── POST /api/topics — validate + save a new topic ────────────────────────────
exports.createTopic = asyncHandler(async (req, res) => {
  const { name, notes } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Topic name is required' });
  }

  const { status, confidence, matchedKeywords } = classifyTopic(name);

  const topic = await Topic.create({
    user: req.user.id,
    name: name.trim(),
    status,
    confidence,
    matchedKeywords,
    notes: notes || '',
  });

  res.status(201).json({ success: true, topic });
});

// ── GET /api/topics/:id ────────────────────────────────────────────────────────
exports.getTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findOne({ _id: req.params.id, user: req.user.id });
  if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });
  res.status(200).json({ success: true, topic });
});

// ── PATCH /api/topics/:id — update notes ──────────────────────────────────────
exports.updateTopic = asyncHandler(async (req, res) => {
  const { notes } = req.body;
  const topic = await Topic.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { notes },
    { new: true, runValidators: true }
  );
  if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });
  res.status(200).json({ success: true, topic });
});

// ── DELETE /api/topics/:id ─────────────────────────────────────────────────────
exports.deleteTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });
  res.status(200).json({ success: true, message: 'Topic deleted' });
});

// ── GET /api/topics/stats — dashboard stats ───────────────────────────────────
exports.getStats = asyncHandler(async (req, res) => {
  const [stats] = await Topic.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id:   null,
        total: { $sum: 1 },
        cr:    { $sum: { $cond: [{ $eq: ['$status', 'cr'] }, 1, 0] } },
        sr:    { $sum: { $cond: [{ $eq: ['$status', 'sr'] }, 1, 0] } },
        nr:    { $sum: { $cond: [{ $eq: ['$status', 'nr'] }, 1, 0] } },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    stats: stats || { total: 0, cr: 0, sr: 0, nr: 0 },
  });
});

// ── GET /api/topics/validate?q=<keyword> — quick inline validation ─────────────
exports.validateQuery = asyncHandler(async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ success: false, message: 'Query parameter q is required' });

  const result = classifyTopic(q);
  res.status(200).json({ success: true, query: q, ...result });
});
