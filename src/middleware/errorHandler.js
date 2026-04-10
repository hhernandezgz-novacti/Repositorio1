'use strict';

/**
 * Global error-handling middleware (Express requires 4 arguments).
 * Distinguishes between operational errors (AppError) and unexpected ones.
 */
const errorHandler = (err, req, res, _next) => {
  // Default to 500 Internal Server Error
  const statusCode = err.statusCode || 500;
  const status = err.status || 'error';

  // Sequelize unique-constraint violation → 409 Conflict
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      status: 'fail',
      message: 'A record with the provided data already exists.',
    });
  }

  // Sequelize validation errors → 422 Unprocessable Entity
  if (err.name === 'SequelizeValidationError') {
    return res.status(422).json({
      status: 'fail',
      errors: err.errors.map((e) => ({ field: e.path, message: e.message })),
    });
  }

  // Log unexpected errors in non-production environments
  if (process.env.NODE_ENV !== 'production' && !err.isOperational) {
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json({
    status,
    message: err.isOperational ? err.message : 'An unexpected error occurred.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
