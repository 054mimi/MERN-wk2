const { AppError } = require('../utils/errors');

const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err);

  // If it’s not an AppError, convert it to one (e.g., unexpected DB error)
  if (!(err instanceof AppError)) {
    err = new AppError(err.message || 'Internal Server Error', 500);
  }

  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
  });
};

module.exports = errorHandler;
