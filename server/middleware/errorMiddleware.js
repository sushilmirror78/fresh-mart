const { sendError } = require('../utils/responseHandler');

const notFound = (req, res, _next) => {
  return sendError(res, `API route not found: ${req.method} ${req.originalUrl}`, 404);
};

const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    const fieldName = fields.join(', ') || 'field';
    message = `A record with this ${fieldName} already exists.`;
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const validationErrors = Object.values(err.errors || {}).map((e) => e.message);
    message = validationErrors[0] || 'Validation failed';
    errors = validationErrors;
  }

  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Image file is too large. Maximum allowed size is 5MB.';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files uploaded at once.';
    } else {
      message = err.message;
    }
  }

  if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error. Please try again later.';
  }

  if (statusCode >= 500) {
    console.error('[SERVER ERROR]', err.message);
  }

  return sendError(res, message, statusCode, errors);
};

module.exports = { notFound, errorHandler };
