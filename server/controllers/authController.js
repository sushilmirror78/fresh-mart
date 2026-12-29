const Admin = require('../models/Admin');
const { generateToken, getCookieOptions } = require('../utils/generateToken');
const { sendSuccess, sendError } = require('../utils/responseHandler');

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 'Email and password are required.', 400);
    }

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+password'
    );

    if (!admin || !admin.isActive) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = generateToken({ id: admin._id, role: admin.role });
    res.cookie('fm_token', token, getCookieOptions());

    return sendSuccess(
      res,
      {
        admin: {
          _id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          lastLoginAt: admin.lastLoginAt,
        },
        token,
      },
      'Logged in successfully.'
    );
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = async (_req, res) => {
  const opts = getCookieOptions();
  res.clearCookie('fm_token', { ...opts, maxAge: 0 });
  return sendSuccess(res, null, 'Logged out successfully.');
};

// GET /api/auth/me
const getMe = async (req, res) => {
  return sendSuccess(res, { admin: req.admin }, 'Authenticated admin fetched.');
};

module.exports = { login, logout, getMe };
