// ── Security Headers Middleware ───────────────────────────────
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions policy
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );

  next();
};

// ── Input Sanitization Middleware ─────────────────────────────
const sanitizeInput = (req, res, next) => {
  if (req.body && req.body.password) {
    // Remove null bytes
    req.body.password = req.body.password.replace(/\0/g, '');

    // Enforce max length
    if (req.body.password.length > 128) {
      return res.status(400).json({
        success: false,
        error: 'Password exceeds maximum allowed length of 128 characters',
      });
    }
  }
  next();
};

// ── Validate Content Type Middleware ──────────────────────────
const validateContentType = (req, res, next) => {
  if (req.method === 'POST') {
    if (!req.is('application/json')) {
      return res.status(415).json({
        success: false,
        error: 'Content-Type must be application/json',
      });
    }
  }
  next();
};

// ── Request Size Guard ────────────────────────────────────────
const requestSizeGuard = (req, res, next) => {
  const contentLength = parseInt(req.headers['content-length'] || '0');
  if (contentLength > 10240) {
    return res.status(413).json({
      success: false,
      error: 'Request payload too large',
    });
  }
  next();
};

module.exports = {
  securityHeaders,
  sanitizeInput,
  validateContentType,
  requestSizeGuard,
};