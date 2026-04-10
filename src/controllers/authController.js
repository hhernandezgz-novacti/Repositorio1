'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');

/** Sign a JWT for a given user id */
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });

/**
 * POST /api/auth/register
 * Creates a new user account and returns a JWT.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check for duplicate email before hashing to give a clear message
    const existing = await User.scope('withPassword').findOne({ where: { email } });
    if (existing) {
      return next(new AppError('Email address is already registered.', 409));
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({ name, email, password: hashedPassword });

    const token = signToken(user.id);

    // Strip the password from the returned object
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.status(201).json({
      status: 'success',
      token,
      data: { user: userResponse },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Fetch the user including the password column (excluded by default scope)
    const user = await User.scope('withPassword').findOne({ where: { email, active: true } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const token = signToken(user.id);

    // Strip the password from the response object
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      status: 'success',
      token,
      data: { user: userResponse },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the profile of the currently authenticated user.
 */
const getMe = (req, res) => {
  res.json({
    status: 'success',
    data: { user: req.user },
  });
};

module.exports = { register, login, getMe };
