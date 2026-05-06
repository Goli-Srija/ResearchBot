// controllers/chatController.js
const ChatMessage      = require('../models/ChatMessage');
const { asyncHandler } = require('../middleware/errorHandler');

// ── Keyword-based bot response (same logic as frontend BOT object) ─────────────
const BOT_RESPONSES = {
  'machine learning':      { html: '✅ <strong>Completely Recommended (CR)</strong><br/>Machine learning is extensively covered. Confidence: 94%', status: 'cr', confidence: 94 },
  'neural network':        { html: '✅ <strong>Completely Recommended (CR)</strong><br/>Neural networks strongly represented. Confidence: 91%', status: 'cr', confidence: 91 },
  'iot':                   { html: '✅ <strong>Completely Recommended (CR)</strong><br/>IoT is a core topic — sensor fusion, smart buildings. Confidence: 89%', status: 'cr', confidence: 89 },
  'internet of things':    { html: '✅ <strong>Completely Recommended (CR)</strong><br/>IoT appears in multiple indexed articles. Confidence: 89%', status: 'cr', confidence: 89 },
  'deep learning':         { html: '✅ <strong>Completely Recommended (CR)</strong><br/>Deep learning spans several articles. Confidence: 88%', status: 'cr', confidence: 88 },
  'solar':                 { html: '✅ <strong>Completely Recommended (CR)</strong><br/>Solar irradiation forecasting with AI is covered. Confidence: 82%', status: 'cr', confidence: 82 },
  'chatbot':               { html: '✅ <strong>Completely Recommended (CR)</strong><br/>Chatbot development directly relevant — NLP, WIT.AI. Confidence: 96%', status: 'cr', confidence: 96 },
  'artificial intelligence':{ html: '✅ <strong>Completely Recommended (CR)</strong><br/>AI is the primary domain of our corpus. Confidence: 97%', status: 'cr', confidence: 97 },
  'robotics':              { html: '❌ <strong>Not Recommended (NR)</strong><br/>Robotics is outside our AI-focused training set. Confidence: 15%', status: 'nr', confidence: 15 },
  'climate':               { html: '❌ <strong>Not Recommended (NR)</strong><br/>Climate change is not in our journal corpus. Confidence: 8%', status: 'nr', confidence: 8 },
  'water':                 { html: '❌ <strong>Not Recommended (NR)</strong><br/>Water management is outside training scope. Confidence: 6%', status: 'nr', confidence: 6 },
  'thermosolar':           { html: '❌ <strong>Not Recommended (NR)</strong><br/>Thermosolar topics absent from the 50 articles. Confidence: 5%', status: 'nr', confidence: 5 },
  'hello':                 { html: 'Hello! Ask me about a research topic like "machine learning" or "IoT".', status: null, confidence: null },
  'hi':                    { html: "Hi! I'm ready to validate research topics.", status: null, confidence: null },
  'how many':              { html: 'I am trained on <strong>50 Scopus-indexed IEEE articles</strong> focused on AI, ML, IoT, Neural Networks, and Chatbots.', status: null, confidence: null },
  'where':                 { html: '📍 Chatbot kiosks: <strong>Block A (lobby)</strong>, <strong>Library entrance</strong>, <strong>Engineering Faculty</strong> corridor.', status: null, confidence: null },
};

function getBotResponse(msg) {
  const lower = msg.toLowerCase();
  for (const [key, val] of Object.entries(BOT_RESPONSES)) {
    if (lower.includes(key)) return val;
  }
  return {
    html: '⚠️ <strong>Slightly Recommended (SR)</strong><br/>Partial match. Refine with terms like "machine learning", "neural network", or "IoT". Confidence: 45%',
    status: 'sr', confidence: 45,
  };
}

// ── GET /api/chat/history — user's message history ───────────────────────────
exports.getHistory = asyncHandler(async (req, res) => {
  const { limit = 50, sessionId } = req.query;
  const filter = { user: req.user.id };
  if (sessionId) filter.sessionId = sessionId;

  const messages = await ChatMessage.find(filter)
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  res.status(200).json({ success: true, count: messages.length, messages: messages.reverse() });
});

// ── POST /api/chat/send — save user message + generate bot reply ──────────────
exports.sendMessage = asyncHandler(async (req, res) => {
  const { text, sessionId } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ success: false, message: 'Message text is required' });
  }

  // 1. Save user message
  const userMsg = await ChatMessage.create({
    user:      req.user.id,
    sender:    'user',
    text:      text.trim(),
    sessionId: sessionId || null,
  });

  // 2. Generate bot response
  const botData = getBotResponse(text);

  // 3. Save bot reply
  const botMsg = await ChatMessage.create({
    user:      req.user.id,
    sender:    'bot',
    text:      botData.html,
    sessionId: sessionId || null,
    validationResult: {
      status:     botData.status    || null,
      confidence: botData.confidence || null,
      topicName:  text.trim(),
    },
  });

  res.status(201).json({
    success: true,
    userMessage: userMsg,
    botMessage:  botMsg,
  });
});

// ── DELETE /api/chat/history — clear chat history for user ────────────────────
exports.clearHistory = asyncHandler(async (req, res) => {
  const { sessionId } = req.query;
  const filter = { user: req.user.id };
  if (sessionId) filter.sessionId = sessionId;

  const result = await ChatMessage.deleteMany(filter);
  res.status(200).json({ success: true, deleted: result.deletedCount });
});
