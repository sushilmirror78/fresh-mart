const crypto = require('crypto');

/**
 * Generates a unique human-readable order ID: FM-YYMMDD-XXXXXX
 */
const generateOrderId = () => {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FM-${yy}${mm}${dd}-${rand}`;
};

/**
 * Generates a cryptographically strong order tracking reference
 */
const generateTrackingToken = () => {
  return crypto.randomBytes(8).toString('hex').toUpperCase();
};

module.exports = { generateOrderId, generateTrackingToken };
