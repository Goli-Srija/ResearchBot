// controllers/authController.js
const jwt              = require('jsonwebtoken');
const User             = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');

// ── Helper: generate signed JWT ───────────────────────────────────────────────
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// ── Helper: send token + user data ────────────────────────────────────────────
const sendAuthResponse = (user, statusCode, res) => {
  const token = signToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id:        user._id,
      name:      user.name,
      email:     user.email,
      studentId: user.studentId,
      role:      user.role,
      faculty:   user.faculty,
      campus:    user.campus,
      semester:  user.semester,
      advisor:   user.advisor,
      initials:  user.initials,
    },
  });
};

// ── POST /api/auth/register ────────────────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { studentId, email, password, name, role, faculty, campus, semester, advisor } = req.body;

  const user = await User.create({
    studentId,
    email,
    password,
    name,
    role:     role     || 'student',
    faculty:  faculty  || 'Faculty of Engineering',
    campus:   campus   || 'San Pedro Sula, Honduras',
    semester: semester || '2024 — Semester 2',
    advisor:  advisor  || 'Eng. José Luis Ordóñez',
  });

  sendAuthResponse(user, 201, res);
});

// ── POST /api/auth/login ───────────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  // Include password field (excluded by default in schema)
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Account is deactivated' });
  }

  // Update last login timestamp
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendAuthResponse(user, 200, res);
});

// ── GET /api/auth/me ───────────────────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({ success: true, user });
});

// ── PATCH /api/auth/me ─────────────────────────────────────────────────────────
exports.updateMe = asyncHandler(async (req, res) => {
  // Prevent password update through this route
  const { password, role, ...allowedFields } = req.body;

  const user = await User.findByIdAndUpdate(req.user.id, allowedFields, {
    new:            true,
    runValidators:  true,
  });

  res.status(200).json({ success: true, user });
});

// ── PATCH /api/auth/change-password ───────────────────────────────────────────
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  sendAuthResponse(user, 200, res);
});
