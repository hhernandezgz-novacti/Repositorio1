'use strict';

/**
 * Test helpers shared across test files.
 * Handles DB sync before/after all tests and provides
 * convenience functions for seeding test data.
 */
const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { syncDatabase, User, Product } = require('../src/models');

/** Sync the test DB before any tests run */
const setupDb = async () => {
  await syncDatabase();
};

/** Wipe all tables after tests to keep runs isolated */
const teardownDb = async () => {
  await Product.destroy({ where: {}, truncate: true });
  await User.destroy({ where: {}, truncate: true });
};

/**
 * Seed a user and return { user, token }.
 * @param {{ name?, email?, password?, role? }} overrides
 */
const createUser = async (overrides = {}) => {
  const defaults = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'user',
  };
  const data = { ...defaults, ...overrides };
  const hashedPassword = await bcrypt.hash(data.password, 1); // low cost for speed
  const user = await User.create({ ...data, password: hashedPassword });

  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: data.email, password: data.password });

  return { user, token: res.body.token };
};

module.exports = { setupDb, teardownDb, createUser };
