'use strict';

/**
 * Central error class used throughout the application.
 * Carries an HTTP status code alongside the message so that
 * the global error-handling middleware can send a consistent response.
 */
class AppError extends Error {
  /**
   * @param {string} message  Human-readable error description.
   * @param {number} statusCode  HTTP status code (4xx / 5xx).
   */
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    // Mark operational errors so we can distinguish them from
    // unexpected programming bugs at the global error handler level.
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
