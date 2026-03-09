const rateLimit = require('express-rate-limit');
const config = require('../config/config');

// ── Global Rate Limiter ───────────────────────────────────────
const globalRateLimit = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests — please try again later',
    retryAfter: Math.ceil(config.security.rateLimitWindowMs / 1000 / 60),
  },
  handler: (req, res, next, options) => {
    console.warn(`[RATE LIMIT] IP: ${req.ip} exceeded request limit`);
    res.status(429).json(options.message);
  },
});

// ── Strict Rate Limiter (for sensitive endpoints) ─────────────
const strictRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests to this endpoint — please slow down',
    retryAfter: 60,
  },
  handler: (req, res, next, options) => {
    console.warn(`[STRICT RATE LIMIT] IP: ${req.ip} exceeded strict limit`);
    res.status(429).json(options.message);
  },
});

// ── Hash Rate Limiter (for hashing endpoint) ──────────────────
const hashRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many hash requests — please wait before trying again',
    retryAfter: 60,
  },
  handler: (req, res, next, options) => {
    console.warn(`[HASH RATE LIMIT] IP: ${req.ip} exceeded hash limit`);
    res.status(429).json(options.message);
  },
});

module.exports = {
  globalRateLimit,
  strictRateLimit,
  hashRateLimit,
};