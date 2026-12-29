const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { sendError } = require('../utils/responseHandler');

const extractToken = (req) => {
  if (req.cookies && req.cookies.fm_token) {
    return req.cookies.fm_token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const protectAdmin = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return sendError(res, 'Authentication required. Please log in.', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin || !admin.isActive) {
      return sendError(res, 'Account is invalid or deactivated.', 401);
    }

    req.admin = admin;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 'Session expired. Please log in again.', 401);
    }
    return sendError(res, 'Invalid authentication token.', 401);
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return sendError(res, 'You do not have permission to perform this action.', 403);
  }
  next();
};

module.exports = { protectAdmin, authorizeRoles };
