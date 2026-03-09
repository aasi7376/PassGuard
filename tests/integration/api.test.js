const request = require('supertest');
const app = require('../../server/server');

describe('PassGuard API — Integration Tests', () => {

  // ── Health Check ─────────────────────────────────────────
  describe('GET /api/health', () => {
    test('should return 200 and status ok', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.author).toBe('Asiya S');
    });
  });

  // ── Password Analysis ─────────────────────────────────────
  describe('POST /api/password/analyze', () => {
    test('should analyze a strong password', async () => {
      const res = await request(app)
        .post('/api/password/analyze')
        .set('Content-Type', 'application/json')
        .send({ password: 'P@ssw0rd!SecureKey99' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.strength).toBe('Strong');
    });

    test('should analyze a weak password', async () => {
      const res = await request(app)
        .post('/api/password/analyze')
        .set('Content-Type', 'application/json')
        .send({ password: '123456' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.strength).toBe('Weak');
    });

    test('should return 400 for missing password', async () => {
      const res = await request(app)
        .post('/api/password/analyze')
        .set('Content-Type', 'application/json')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ── Password Hashing ──────────────────────────────────────
  describe('POST /api/password/hash', () => {
    test('should hash password with all algorithms', async () => {
      const res = await request(app)
        .post('/api/password/hash')
        .set('Content-Type', 'application/json')
        .send({ password: 'TestPassword1!' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.hashes).toHaveProperty('sha256');
      expect(res.body.data.hashes).toHaveProperty('sha512');
      expect(res.body.data.hashes).toHaveProperty('bcrypt');
    });

    test('should hash password with sha256 only', async () => {
      const res = await request(app)
        .post('/api/password/hash')
        .set('Content-Type', 'application/json')
        .send({ password: 'TestPassword1!', algorithm: 'sha256' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.algorithm).toBe('SHA-256');
    });
  });

  // ── Password Generation ───────────────────────────────────
  describe('POST /api/password/generate', () => {
    test('should generate password of requested length', async () => {
      const res = await request(app)
        .post('/api/password/generate')
        .set('Content-Type', 'application/json')
        .send({ length: 24 });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.password.length).toBe(24);
    });

    test('should return 400 for invalid length', async () => {
      const res = await request(app)
        .post('/api/password/generate')
        .set('Content-Type', 'application/json')
        .send({ length: 200 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ── 404 Handler ───────────────────────────────────────────
  describe('Unknown Routes', () => {
    test('should return 404 for unknown route', async () => {
      const res = await request(app).get('/api/unknown');
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});