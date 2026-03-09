const HashService = require('../services/hashService');
const BreachService = require('../services/breachService');

const PasswordController = {
  // ── Analyze Password ────────────────────────────────────────
  async analyze(req, res) {
    try {
      const { password } = req.body;

      if (!password || typeof password !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Password is required and must be a string',
        });
      }

      if (password.length > 128) {
        return res.status(400).json({
          success: false,
          error: 'Password exceeds maximum length of 128 characters',
        });
      }

      // Basic server-side analysis
      const analysis = {
        length: password.length,
        hasUppercase: /[A-Z]/.test(password),
        hasLowercase: /[a-z]/.test(password),
        hasNumbers: /[0-9]/.test(password),
        hasSpecialChars: /[^A-Za-z0-9]/.test(password),
        hasNoSpaces: !/\s/.test(password),
        hasNoRepeating: !/(.)\1{2,}/.test(password),
      };

      // Calculate character pool
      let pool = 0;
      if (analysis.hasLowercase) pool += 26;
      if (analysis.hasUppercase) pool += 26;
      if (analysis.hasNumbers) pool += 10;
      if (analysis.hasSpecialChars) pool += 32;

      // Calculate entropy
      const entropy = pool > 0
        ? Math.round(Math.log2(pool) * password.length)
        : 0;

      // Calculate score
      let score = 0;
      if (password.length >= 8)  score += 10;
      if (password.length >= 12) score += 10;
      if (password.length >= 16) score += 10;
      if (password.length >= 20) score += 5;
      if (analysis.hasUppercase)    score += 15;
      if (analysis.hasLowercase)    score += 10;
      if (analysis.hasNumbers)      score += 15;
      if (analysis.hasSpecialChars) score += 20;
      if (analysis.hasNoSpaces)     score += 5;
      if (analysis.hasNoRepeating)  score += 5;
      if (entropy >= 60) score += 5;
      score = Math.min(100, score);

      // Classify strength
      let strength = 'Weak';
      if (score >= 70) strength = 'Strong';
      else if (score >= 40) strength = 'Medium';

      return res.status(200).json({
        success: true,
        data: {
          analysis,
          entropy,
          score,
          strength,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error('[PasswordController] analyze error:', err);
      return res.status(500).json({
        success: false,
        error: 'Failed to analyze password',
      });
    }
  },

  // ── Hash Password ───────────────────────────────────────────
  async hash(req, res) {
    try {
      const { password, algorithm = 'all' } = req.body;

      if (!password || typeof password !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Password is required and must be a string',
        });
      }

      let result;

      switch (algorithm.toLowerCase()) {
        case 'sha256':
          result = await HashService.generateSHA256(password);
          break;
        case 'sha512':
          result = await HashService.generateSHA512(password);
          break;
        case 'bcrypt':
          result = await HashService.generateBcrypt(password);
          break;
        case 'hmac':
          result = await HashService.generateHMAC(password);
          break;
        case 'all':
        default:
          result = await HashService.generateAll(password);
          break;
      }

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error('[PasswordController] hash error:', err);
      return res.status(500).json({
        success: false,
        error: 'Failed to hash password',
      });
    }
  },

  // ── Breach Check ────────────────────────────────────────────
  async checkBreach(req, res) {
    try {
      const { password } = req.body;

      if (!password || typeof password !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Password is required and must be a string',
        });
      }

      const result = await BreachService.check(password);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error('[PasswordController] breach check error:', err);
      return res.status(500).json({
        success: false,
        error: 'Failed to perform breach check',
      });
    }
  },

  // ── Generate Strong Password ────────────────────────────────
  async generate(req, res) {
    try {
      const { length = 20 } = req.body;

      if (length < 8 || length > 64) {
        return res.status(400).json({
          success: false,
          error: 'Password length must be between 8 and 64 characters',
        });
      }

      const charset = {
        upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lower: 'abcdefghijklmnopqrstuvwxyz',
        numbers: '0123456789',
        special: '!@#$%^&*()-_=+[]{}|;:,.<>?',
      };

      const all = charset.upper + charset.lower + charset.numbers + charset.special;

      // Ensure at least one from each set
      let password = [
        charset.upper[Math.floor(Math.random() * charset.upper.length)],
        charset.lower[Math.floor(Math.random() * charset.lower.length)],
        charset.numbers[Math.floor(Math.random() * charset.numbers.length)],
        charset.special[Math.floor(Math.random() * charset.special.length)],
      ];

      // Fill remaining length
      for (let i = password.length; i < length; i++) {
        password.push(all[Math.floor(Math.random() * all.length)]);
      }

      // Shuffle
      password = password.sort(() => Math.random() - 0.5).join('');

      return res.status(200).json({
        success: true,
        data: {
          password,
          length: password.length,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error('[PasswordController] generate error:', err);
      return res.status(500).json({
        success: false,
        error: 'Failed to generate password',
      });
    }
  },
};

module.exports = PasswordController;