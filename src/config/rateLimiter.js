'use strict';

const rateLimit = require('express-rate-limit');

/**
 * Strict limiter for authentication endpoints (login / register).
 * Prevents brute-force credential attacks.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'fail', message: 'Too many requests, please try again later.' },
  skip: () => process.env.NODE_ENV === 'test',
});

/**
 * General API rate limiter applied to all routes.
 * Provides a broad safety net against abuse.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'fail', message: 'Too many requests, please try again later.' },
  skip: () => process.env.NODE_ENV === 'test',
});

module.exports = { authLimiter, apiLimiter };
