'use strict';

const { User } = require('../models');
const AppError = require('../utils/AppError');
const bcrypt = require('bcryptjs');

/**
 * GET /api/users
 * Returns a paginated list of all users (admin only).
 */
const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      status: 'success',
      results: rows.length,
      pagination: { page, limit, total: count, pages: Math.ceil(count / limit) },
      data: { users: rows },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/:id
 * Returns a single user by id (admin or own profile).
 */
const getUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    // Non-admins can only view their own profile
    if (req.user.role !== 'admin' && req.user.id !== user.id) {
      return next(new AppError('You do not have permission to view this profile.', 403));
    }

    res.json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/users/:id
 * Updates a user's name, email, or role (admin can change role).
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    // Non-admins can only update their own profile and cannot change roles
    if (req.user.role !== 'admin' && req.user.id !== user.id) {
      return next(new AppError('You do not have permission to update this profile.', 403));
    }

    const { name, email } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;

    // Only admins may change a user's role
    if (req.user.role === 'admin' && req.body.role !== undefined) {
      updateData.role = req.body.role;
    }

    await user.update(updateData);

    res.json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/users/:id/password
 * Changes a user's password.  Requires the current password for verification.
 */
const changePassword = async (req, res, next) => {
  try {
    const user = await User.scope('withPassword').findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    // Only the account owner may change the password
    if (req.user.id !== user.id) {
      return next(new AppError('You can only change your own password.', 403));
    }

    const { currentPassword, newPassword } = req.body;
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return next(new AppError('Current password is incorrect.', 401));
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ status: 'success', message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/users/:id
 * Soft-deletes a user by setting active = false (admin only).
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    await user.update({ active: false });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { getUsers, getUser, updateUser, changePassword, deleteUser };
