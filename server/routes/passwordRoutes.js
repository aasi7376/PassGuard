const express = require('express');
const router = express.Router();
const PasswordController = require('../controllers/passwordController');
const { strictRateLimit, hashRateLimit } = require('../middleware/rateLimit');
const {
  sanitizeInput,
  validateContentType,
  requestSizeGuard,
} = require('../middleware/security');

// ── Apply middleware to all routes ────────────────────────────
router.use(validateContentType);
router.use(requestSizeGuard);
router.use(sanitizeInput);

// ── Routes ────────────────────────────────────────────────────

// POST /api/password/analyze
// Analyze password strength and complexity
router.post(
  '/analyze',
  strictRateLimit,
  PasswordController.analyze
);

// POST /api/password/hash
// Hash password using multiple algorithms
router.post(
  '/hash',
  hashRateLimit,
  PasswordController.hash
);

// POST /api/password/breach
// Check password against breach databases
router.post(
  '/breach',
  strictRateLimit,
  PasswordController.checkBreach
);

// POST /api/password/generate
// Generate a strong random password
router.post(
  '/generate',
  strictRateLimit,
  PasswordController.generate
);

// ── Route Info (GET) ──────────────────────────────────────────
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PassGuard Password API',
    version: '1.0.0',
    author: 'Asiya S',
    endpoints: [
      {
        method: 'POST',
        path: '/api/password/analyze',
        description: 'Analyze password strength and complexity',
        body: { password: 'string (required)' },
      },
      {
        method: 'POST',
        path: '/api/password/hash',
        description: 'Hash password using multiple algorithms',
        body: {
          password: 'string (required)',
          algorithm: 'sha256 | sha512 | bcrypt | hmac | all (default: all)',
        },
      },
      {
        method: 'POST',
        path: '/api/password/breach',
        description: 'Check password against breach databases',
        body: { password: 'string (required)' },
      },
      {
        method: 'POST',
        path: '/api/password/generate',
        description: 'Generate a strong random password',
        body: { length: 'number (optional, default: 20, min: 8, max: 64)' },
      },
    ],
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;