require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config/config');
const passwordRoutes = require('./routes/passwordRoutes');
const { globalRateLimit } = require('./middleware/rateLimit');
const { securityHeaders } = require('./middleware/security');

const app = express();

// ── Core Middleware ───────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      connectSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: config.cors.allowedOrigins,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── Custom Middleware ─────────────────────────────────────────
app.use(globalRateLimit);
app.use(securityHeaders);

// ── Request Logger (development only) ────────────────────────
if (config.server.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}

// ── Routes ────────────────────────────────────────────────────
app.use('/api/password', passwordRoutes);

// ── Health Check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    environment: config.server.nodeEnv,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    author: 'Asiya S',
  });
});

// ── 404 Handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
  });
});

// ── Global Error Handler ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  res.status(err.status || 500).json({
    success: false,
    error: config.server.nodeEnv === 'development'
      ? err.message
      : 'Internal server error',
  });
});

// ── Start Server ──────────────────────────────────────────────
app.listen(config.server.port, () => {
  console.log('');
  console.log('  ██████╗  █████╗ ███████╗███████╗ ██████╗ ██╗   ██╗ █████╗ ██████╗ ██████╗ ');
  console.log('  ██╔══██╗██╔══██╗██╔════╝██╔════╝██╔════╝ ██║   ██║██╔══██╗██╔══██╗██╔══██╗');
  console.log('  ██████╔╝███████║███████╗███████╗██║  ███╗██║   ██║███████║██████╔╝██║  ██║');
  console.log('  ██╔═══╝ ██╔══██║╚════██║╚════██║██║   ██║██║   ██║██╔══██║██╔══██╗██║  ██║');
  console.log('  ██║     ██║  ██║███████║███████║╚██████╔╝╚██████╔╝██║  ██║██║  ██║██████╔╝');
  console.log('  ╚═╝     ╚═╝  ╚═╝╚══════╝╚══════╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ ');
  console.log('');
  console.log(`  🔐 PassGuard Server Running`);
  console.log(`  📡 Port      : ${config.server.port}`);
  console.log(`  🌍 Environment: ${config.server.nodeEnv}`);
  console.log(`  👩‍💻 Author    : Asiya S`);
  console.log(`  🕒 Started   : ${new Date().toISOString()}`);
  console.log('');
});

module.exports = app;