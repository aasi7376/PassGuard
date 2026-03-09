import CONSTANTS from '../utils/constants.js';

const BreachDetector = {
  // Cache to avoid repeated checks
  cache: new Map(),

  // Check if password exists in local common passwords list
  checkLocal(password) {
    if (!password) return false;
    return CONSTANTS.COMMON_PASSWORDS.has(password.toLowerCase());
  },

  // Generate SHA-1 hash for HaveIBeenPwned k-anonymity model
  async generateSHA1(password) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-1', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
    } catch (err) {
      console.error('SHA-1 error:', err);
      return null;
    }
  },

  // Check password against HaveIBeenPwned API (k-anonymity)
  async checkRemote(password) {
    try {
      const sha1 = await this.generateSHA1(password);
      if (!sha1) return { breached: false, count: 0, source: 'remote' };

      const prefix = sha1.slice(0, 5);
      const suffix = sha1.slice(5);

      // Check cache first
      if (this.cache.has(prefix)) {
        const cached = this.cache.get(prefix);
        return this.parseHIBPResponse(cached, suffix);
      }

      const response = await fetch(
        `https://api.pwnedpasswords.com/range/${prefix}`,
        {
          headers: { 'Add-Padding': 'true' },
        }
      );

      if (!response.ok) {
        throw new Error(`HIBP API error: ${response.status}`);
      }

      const text = await response.text();

      // Cache the response
      this.cache.set(prefix, text);

      return this.parseHIBPResponse(text, suffix);
    } catch (err) {
      console.warn('Remote breach check failed:', err);
      // Fall back to local check
      return {
        breached: this.checkLocal(password),
        count: 0,
        source: 'local_fallback',
        error: err.message,
      };
    }
  },

  // Parse HIBP API response
  parseHIBPResponse(responseText, hashSuffix) {
    const lines = responseText.split('\n');

    for (const line of lines) {
      const [hash, countStr] = line.trim().split(':');
      if (hash === hashSuffix) {
        const count = parseInt(countStr) || 0;
        return {
          breached: true,
          count,
          source: 'hibp',
          message: `Found ${count.toLocaleString()} times in data breaches`,
        };
      }
    }

    return {
      breached: false,
      count: 0,
      source: 'hibp',
      message: 'Not found in any known data breaches',
    };
  },

  // Full breach check — local first then remote
  async check(password) {
    if (!password) {
      return {
        breached: false,
        count: 0,
        source: 'none',
        message: 'Enter a password to check',
      };
    }

    // Always check local first (instant)
    const localBreached = this.checkLocal(password);

    if (localBreached) {
      return {
        breached: true,
        count: 0,
        source: 'local',
        message: '⚠ Found in common password list — extremely unsafe!',
      };
    }

    // Then check remote HIBP API
    const remoteResult = await this.checkRemote(password);
    return remoteResult;
  },

  // Get display message based on result
  getDisplayMessage(result) {
    if (!result) return { text: 'Checking…', color: 'var(--muted)' };

    if (result.breached) {
      return {
        text: result.message || '⚠ Password found in breach databases!',
        color: 'var(--weak)',
        icon: 'risky',
      };
    }

    return {
      text: result.message || '✓ Not found in any known breach databases',
      color: 'var(--strong)',
      icon: 'safe',
    };
  },

  // Clear the cache
  clearCache() {
    this.cache.clear();
  },
};

export default BreachDetector;