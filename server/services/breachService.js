const crypto = require('crypto');
const https = require('https');

const BreachService = {
  // Common passwords list
  COMMON_PASSWORDS: new Set([
    'password', '123456', 'password123', '12345678', 'qwerty',
    'abc123', 'letmein', 'monkey', 'dragon', 'master',
    'sunshine', 'princess', 'welcome', 'shadow', 'iloveyou',
    '123456789', 'admin', 'login', 'pass', 'test',
    '111111', '000000', '1234', '123123', '654321',
    'superman', 'batman', 'football', 'baseball', 'soccer',
    'hockey', 'qwerty123', 'passw0rd', 'p@ssword', 'p@ssw0rd',
    'hello', 'hello123', '1q2w3e', 'zxcvbnm', 'trustno1',
    'starwars', 'whatever', 'michael', 'jessica', 'charlie',
  ]),

  // Check local common passwords list
  checkLocal(password) {
    return this.COMMON_PASSWORDS.has(password.toLowerCase());
  },

  // Generate SHA-1 hash for HIBP k-anonymity
  generateSHA1(password) {
    return crypto
      .createHash('sha1')
      .update(password)
      .digest('hex')
      .toUpperCase();
  },

  // Query HaveIBeenPwned API
  async queryHIBP(prefix) {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'api.pwnedpasswords.com',
        path: `/range/${prefix}`,
        method: 'GET',
        headers: {
          'User-Agent': 'PassGuard-CyberSecurity-Tool',
          'Add-Padding': 'true',
        },
      };

      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => { data += chunk; });
        res.on('end', () => resolve(data));
      });

      req.on('error', reject);
      req.setTimeout(5000, () => {
        req.destroy();
        reject(new Error('HIBP request timeout'));
      });

      req.end();
    });
  },

  // Parse HIBP response
  parseHIBPResponse(responseText, hashSuffix) {
    const lines = responseText.split('\n');
    for (const line of lines) {
      const [hash, countStr] = line.trim().split(':');
      if (hash === hashSuffix) {
        const count = parseInt(countStr) || 0;
        return { breached: true, count };
      }
    }
    return { breached: false, count: 0 };
  },

  // Full breach check
  async check(password) {
    // Check local list first
    const localBreached = this.checkLocal(password);
    if (localBreached) {
      return {
        success: true,
        breached: true,
        count: 0,
        source: 'local',
        message: 'Found in common passwords list — extremely unsafe!',
        timestamp: new Date().toISOString(),
      };
    }

    // Check HIBP API
    try {
      const sha1 = this.generateSHA1(password);
      const prefix = sha1.slice(0, 5);
      const suffix = sha1.slice(5);

      const responseText = await this.queryHIBP(prefix);
      const result = this.parseHIBPResponse(responseText, suffix);

      return {
        success: true,
        breached: result.breached,
        count: result.count,
        source: 'hibp',
        message: result.breached
          ? `Found ${result.count.toLocaleString()} times in data breaches`
          : 'Not found in any known data breaches',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[BreachService] HIBP check failed:', err.message);
      return {
        success: false,
        breached: false,
        count: 0,
        source: 'error',
        message: 'Breach check unavailable — please try again later',
        timestamp: new Date().toISOString(),
      };
    }
  },
};

module.exports = BreachService;