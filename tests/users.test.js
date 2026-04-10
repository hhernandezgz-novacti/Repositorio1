'use strict';

require('dotenv').config();
process.env.JWT_SECRET = 'test_secret';

const request = require('supertest');
const app = require('../src/app');
const { setupDb, teardownDb, createUser } = require('./helpers');

beforeAll(setupDb);
afterEach(teardownDb);

describe('Users API', () => {
  // ── GET /api/users ─────────────────────────────────────────────────────────
  describe('GET /api/users', () => {
    it('admin can list all users', async () => {
      const { token } = await createUser({ email: 'admin@example.com', role: 'admin' });
      await createUser({ email: 'user1@example.com', role: 'user' });

      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.users.length).toBeGreaterThanOrEqual(2);
    });

    it('regular user cannot list all users', async () => {
      const { token } = await createUser({ email: 'user@example.com', role: 'user' });

      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
    });

    it('returns 401 without authentication', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });
  });

  // ── GET /api/users/:id ─────────────────────────────────────────────────────
  describe('GET /api/users/:id', () => {
    it('user can view their own profile', async () => {
      const { user, token } = await createUser({ email: 'me@example.com' });

      const res = await request(app)
        .get(`/api/users/${user.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe('me@example.com');
    });

    it('returns 403 when non-admin views another user', async () => {
      const { token } = await createUser({ email: 'user1@example.com' });
      const { user: other } = await createUser({ email: 'user2@example.com' });

      const res = await request(app)
        .get(`/api/users/${other.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
    });

    it('returns 404 for non-existent user', async () => {
      const { token } = await createUser({ email: 'admin@example.com', role: 'admin' });

      const res = await request(app)
        .get('/api/users/9999')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });

  // ── PATCH /api/users/:id ──────────────────────────────────────────────────
  describe('PATCH /api/users/:id', () => {
    it('user can update their own name', async () => {
      const { user, token } = await createUser({ email: 'update@example.com' });

      const res = await request(app)
        .patch(`/api/users/${user.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Name' });

      expect(res.status).toBe(200);
      expect(res.body.data.user.name).toBe('Updated Name');
    });

    it('non-admin cannot update another user', async () => {
      const { token } = await createUser({ email: 'user1@example.com' });
      const { user: other } = await createUser({ email: 'user2@example.com' });

      const res = await request(app)
        .patch(`/api/users/${other.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Hacked' });

      expect(res.status).toBe(403);
    });
  });

  // ── DELETE /api/users/:id ─────────────────────────────────────────────────
  describe('DELETE /api/users/:id', () => {
    it('admin can soft-delete a user', async () => {
      const { token } = await createUser({ email: 'admin@example.com', role: 'admin' });
      const { user } = await createUser({ email: 'todelete@example.com' });

      const res = await request(app)
        .delete(`/api/users/${user.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it('regular user cannot delete another user', async () => {
      const { token } = await createUser({ email: 'user@example.com' });
      const { user: other } = await createUser({ email: 'victim@example.com' });

      const res = await request(app)
        .delete(`/api/users/${other.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
    });
  });
});
