'use strict';

const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { User } = require('../models');

/**
 * Verifies the Bearer JWT included in the Authorization header.
 * On success it attaches the decoded payload to `req.user`.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a valid token.', 401));
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Confirm the user still exists and is active
    const user = await User.findOne({ where: { id: decoded.id, active: true } });
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token. Please log in again.', 401));
    }
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Your token has expired. Please log in again.', 401));
    }
    next(err);
  }
};

/**
 * Factory that restricts access to users with the specified role(s).
 * Must be used **after** `authenticate`.
 *
 * @param {...string} roles  Allowed roles (e.g. 'admin').
 */
const authorize = (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };

module.exports = { authenticate, authorize };
