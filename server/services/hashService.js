const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const config = require('../config/config');

const HashService = {
  // Generate SHA-256 hash
  async generateSHA256(password) {
    try {
      const hash = crypto
        .createHash('sha256')
        .update(password)
        .digest('hex');

      return {
        algorithm: 'SHA-256',
        hash,
        length: hash.length,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error('[HashService] SHA-256 error:', err);
      throw new Error('Failed to generate SHA-256 hash');
    }
  },

  // Generate SHA-512 hash
  async generateSHA512(password) {
    try {
      const hash = crypto
        .createHash('sha512')
        .update(password)
        .digest('hex');

      return {
        algorithm: 'SHA-512',
        hash,
        length: hash.length,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error('[HashService] SHA-512 error:', err);
      throw new Error('Failed to generate SHA-512 hash');
    }
  },

  // Generate bcrypt hash (most secure for password storage)
  async generateBcrypt(password) {
    try {
      const saltRounds = config.security.bcryptSaltRounds;
      const salt = await bcrypt.genSalt(saltRounds);
      const hash = await bcrypt.hash(password, salt);

      return {
        algorithm: 'bcrypt',
        hash,
        saltRounds,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error('[HashService] bcrypt error:', err);
      throw new Error('Failed to generate bcrypt hash');
    }
  },

  // Compare password with bcrypt hash
  async compareBcrypt(password, hash) {
    try {
      const match = await bcrypt.compare(password, hash);
      return {
        match,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error('[HashService] bcrypt compare error:', err);
      throw new Error('Failed to compare password');
    }
  },

  // Generate HMAC hash
  async generateHMAC(password, secret = 'passguard-secret') {
    try {
      const hash = crypto
        .createHmac('sha256', secret)
        .update(password)
        .digest('hex');

      return {
        algorithm: 'HMAC-SHA256',
        hash,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error('[HashService] HMAC error:', err);
      throw new Error('Failed to generate HMAC hash');
    }
  },

  // Generate all hashes at once
  async generateAll(password) {
    try {
      const [sha256, sha512, bcryptHash, hmac] = await Promise.all([
        this.generateSHA256(password),
        this.generateSHA512(password),
        this.generateBcrypt(password),
        this.generateHMAC(password),
      ]);

      return {
        success: true,
        hashes: {
          sha256,
          sha512,
          bcrypt: bcryptHash,
          hmac,
        },
        note: 'Never store plain text passwords. Always use bcrypt for production.',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error('[HashService] generateAll error:', err);
      throw new Error('Failed to generate hashes');
    }
  },
};

module.exports = HashService;