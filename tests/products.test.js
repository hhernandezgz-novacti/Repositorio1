'use strict';

require('dotenv').config();
process.env.JWT_SECRET = 'test_secret';

const request = require('supertest');
const app = require('../src/app');
const { setupDb, teardownDb, createUser } = require('./helpers');
const { Product } = require('../src/models');

beforeAll(setupDb);
afterEach(teardownDb);

describe('Products API', () => {
  // ── GET /api/products ──────────────────────────────────────────────────────
  describe('GET /api/products', () => {
    it('returns an empty list when no products exist', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.data.products).toHaveLength(0);
    });

    it('returns the list of active products', async () => {
      await Product.create({ name: 'Widget A', price: 9.99, stock: 50 });
      await Product.create({ name: 'Widget B', price: 14.99, stock: 30 });

      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.data.products).toHaveLength(2);
    });

    it('filters by category', async () => {
      await Product.create({ name: 'Laptop', price: 999, category: 'electronics' });
      await Product.create({ name: 'Pen', price: 1, category: 'stationery' });

      const res = await request(app).get('/api/products?category=electronics');
      expect(res.status).toBe(200);
      expect(res.body.data.products).toHaveLength(1);
      expect(res.body.data.products[0].category).toBe('electronics');
    });

    it('returns 422 for an invalid page query param', async () => {
      const res = await request(app).get('/api/products?page=0');
      expect(res.status).toBe(422);
    });
  });

  // ── GET /api/products/:id ──────────────────────────────────────────────────
  describe('GET /api/products/:id', () => {
    it('returns a product by id', async () => {
      const product = await Product.create({ name: 'Gadget', price: 49.99 });

      const res = await request(app).get(`/api/products/${product.id}`);
      expect(res.status).toBe(200);
      expect(res.body.data.product.name).toBe('Gadget');
    });

    it('returns 404 for a non-existent product', async () => {
      const res = await request(app).get('/api/products/9999');
      expect(res.status).toBe(404);
    });
  });

  // ── POST /api/products ─────────────────────────────────────────────────────
  describe('POST /api/products', () => {
    it('admin can create a product', async () => {
      const { token } = await createUser({ email: 'admin@example.com', role: 'admin' });

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'New Product', price: 29.99, stock: 10, category: 'misc' });

      expect(res.status).toBe(201);
      expect(res.body.data.product.name).toBe('New Product');
    });

    it('regular user cannot create a product', async () => {
      const { token } = await createUser({ email: 'user@example.com', role: 'user' });

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Sneaky Product', price: 5 });

      expect(res.status).toBe(403);
    });

    it('returns 422 when price is missing', async () => {
      const { token } = await createUser({ email: 'admin2@example.com', role: 'admin' });

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'No Price Product' });

      expect(res.status).toBe(422);
    });
  });

  // ── PATCH /api/products/:id ───────────────────────────────────────────────
  describe('PATCH /api/products/:id', () => {
    it('admin can update a product', async () => {
      const { token } = await createUser({ email: 'admin3@example.com', role: 'admin' });
      const product = await Product.create({ name: 'Old Name', price: 5 });

      const res = await request(app)
        .patch(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'New Name', price: 10 });

      expect(res.status).toBe(200);
      expect(res.body.data.product.name).toBe('New Name');
    });

    it('returns 404 when product does not exist', async () => {
      const { token } = await createUser({ email: 'admin4@example.com', role: 'admin' });

      const res = await request(app)
        .patch('/api/products/9999')
        .set('Authorization', `Bearer ${token}`)
        .send({ price: 1 });

      expect(res.status).toBe(404);
    });
  });

  // ── DELETE /api/products/:id ──────────────────────────────────────────────
  describe('DELETE /api/products/:id', () => {
    it('admin can delete (soft-delete) a product', async () => {
      const { token } = await createUser({ email: 'admin5@example.com', role: 'admin' });
      const product = await Product.create({ name: 'Deletable', price: 1 });

      const deleteRes = await request(app)
        .delete(`/api/products/${product.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(deleteRes.status).toBe(204);

      // Product should no longer appear in public listing
      const getRes = await request(app).get(`/api/products/${product.id}`);
      expect(getRes.status).toBe(404);
    });
  });
});
