require('dotenv').config();

const config = {
  server: {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
  },

  security: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12,
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  },

  cors: {
    clientUrl: process.env.CLIENT_URL || 'http://127.0.0.1:5500',
    allowedOrigins: [
      'http://127.0.0.1:5500',
      'http://localhost:5500',
      'http://localhost:3000',
    ],
  },
};

module.exports = config;