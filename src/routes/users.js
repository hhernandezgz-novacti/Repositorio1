'use strict';

const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const {
  getUsers,
  getUser,
  updateUser,
  changePassword,
  deleteUser,
} = require('../controllers/userController');

const router = Router();

// All user routes require authentication
router.use(authenticate);

// ── List users (admin only) ───────────────────────────────────────────────────
router.get('/', authorize('admin'), getUsers);

// ── Get a single user ─────────────────────────────────────────────────────────
router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('User id must be a positive integer.')],
  validate,
  getUser
);

// ── Update user profile ───────────────────────────────────────────────────────
router.patch(
  '/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('User id must be a positive integer.'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Must be a valid email.'),
    body('role')
      .optional()
      .isIn(['admin', 'user'])
      .withMessage('Role must be admin or user.'),
  ],
  validate,
  updateUser
);

// ── Change password ───────────────────────────────────────────────────────────
router.patch(
  '/:id/password',
  [
    param('id').isInt({ min: 1 }).withMessage('User id must be a positive integer.'),
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters.'),
  ],
  validate,
  changePassword
);

// ── Delete (deactivate) user (admin only) ────────────────────────────────────
router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('User id must be a positive integer.')],
  validate,
  authorize('admin'),
  deleteUser
);

module.exports = router;
