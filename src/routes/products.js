'use strict';

const { Router } = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const router = Router();

// ── Public routes ─────────────────────────────────────────────────────────────

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100.'),
    query('minPrice').optional().isFloat({ min: 0 }).withMessage('minPrice must be a non-negative number.'),
    query('maxPrice').optional().isFloat({ min: 0 }).withMessage('maxPrice must be a non-negative number.'),
  ],
  validate,
  getProducts
);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Product id must be a positive integer.')],
  validate,
  getProduct
);

// ── Protected routes (admin only) ────────────────────────────────────────────

router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),
    body('category').optional().trim(),
    body('description').optional().trim(),
  ],
  validate,
  createProduct
);

router.patch(
  '/:id',
  authenticate,
  authorize('admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('Product id must be a positive integer.'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),
    body('category').optional().trim(),
    body('description').optional().trim(),
  ],
  validate,
  updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  [param('id').isInt({ min: 1 }).withMessage('Product id must be a positive integer.')],
  validate,
  deleteProduct
);

module.exports = router;
