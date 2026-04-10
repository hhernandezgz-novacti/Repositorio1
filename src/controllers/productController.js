'use strict';

const { Op } = require('sequelize');
const { Product } = require('../models');
const AppError = require('../utils/AppError');

/**
 * GET /api/products
 * Returns a paginated, filterable list of products.
 * Query params: page, limit, category, search, minPrice, maxPrice
 */
const getProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    // Build dynamic WHERE clause
    const where = { active: true };

    if (req.query.category) {
      where.category = req.query.category;
    }

    if (req.query.search) {
      where.name = { [Op.like]: `%${req.query.search}%` };
    }

    if (req.query.minPrice || req.query.maxPrice) {
      where.price = {};
      if (req.query.minPrice) where.price[Op.gte] = parseFloat(req.query.minPrice);
      if (req.query.maxPrice) where.price[Op.lte] = parseFloat(req.query.maxPrice);
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      status: 'success',
      results: rows.length,
      pagination: { page, limit, total: count, pages: Math.ceil(count / limit) },
      data: { products: rows },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/products/:id
 * Returns a single product by id.
 */
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      where: { id: req.params.id, active: true },
    });
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }
    res.json({ status: 'success', data: { product } });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/products
 * Creates a new product (admin only).
 */
const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, category } = req.body;
    const product = await Product.create({ name, description, price, stock, category });
    res.status(201).json({ status: 'success', data: { product } });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/products/:id
 * Partially updates an existing product (admin only).
 */
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      where: { id: req.params.id, active: true },
    });
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const allowed = ['name', 'description', 'price', 'stock', 'category'];
    const updateData = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    await product.update(updateData);
    res.json({ status: 'success', data: { product } });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/products/:id
 * Soft-deletes a product by setting active = false (admin only).
 */
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      where: { id: req.params.id, active: true },
    });
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }
    await product.update({ active: false });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
