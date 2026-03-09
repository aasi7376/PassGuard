import CONSTANTS from '../utils/constants.js';
import Helpers from '../utils/helpers.js';

const Entropy = {
  // Calculate character pool size
  getPoolSize(password) {
    let pool = 0;

    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^A-Za-z0-9]/.test(password)) pool += 32;

    return pool;
  },

  // Calculate raw entropy in bits
  calculateBits(password) {
    if (!password || password.length === 0) return 0;

    const pool = this.getPoolSize(password);
    if (pool === 0) return 0;

    const bits = Math.log2(pool) * password.length;
    return Math.round(bits);
  },

  // Calculate unique character ratio
  getUniquenessRatio(password) {
    const unique = new Set(password).size;
    return unique / password.length;
  },

  // Detect character patterns that reduce entropy
  detectPatterns(password) {
    const patterns = [];

    // Repeating characters
    if (/(.)\1{2,}/.test(password)) {
      patterns.push({
        type: 'repeating',
        description: 'Repeating characters detected',
        penalty: 10,
      });
    }

    // Sequential numbers
    if (/012|123|234|345|456|567|678|789/.test(password)) {
      patterns.push({
        type: 'sequential_numbers',
        description: 'Sequential numbers detected',
        penalty: 8,
      });
    }

    // Sequential letters
    if (/abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz/i.test(password)) {
      patterns.push({
        type: 'sequential_letters',
        description: 'Sequential letters detected',
        penalty: 8,
      });
    }

    // Keyboard patterns
    if (/qwer|wert|erty|rtyu|tyui|yuio|uiop|asdf|sdfg|dfgh|fghj|ghjk|hjkl|zxcv|xcvb|cvbn|vbnm/i.test(password)) {
      patterns.push({
        type: 'keyboard_pattern',
        description: 'Keyboard pattern detected',
        penalty: 12,
      });
    }

    // Repeated words
    if (/(.{3,})\1/.test(password)) {
      patterns.push({
        type: 'repeated_word',
        description: 'Repeated word or pattern detected',
        penalty: 15,
      });
    }

    return patterns;
  },

  // Calculate adjusted entropy after pattern penalties
  calculateAdjustedEntropy(password) {
    const rawBits = this.calculateBits(password);
    const patterns = this.detectPatterns(password);
    const uniqueness = this.getUniquenessRatio(password);

    // Apply pattern penalties
    const totalPenalty = patterns.reduce((sum, p) => sum + p.penalty, 0);

    // Apply uniqueness bonus/penalty
    const uniquenessModifier = uniqueness >= 0.8 ? 5 : uniqueness <= 0.4 ? -10 : 0;

    const adjustedBits = Math.max(0, rawBits - totalPenalty + uniquenessModifier);

    return {
      rawBits,
      adjustedBits,
      patterns,
      uniquenessRatio: Math.round(uniqueness * 100),
      poolSize: this.getPoolSize(password),
      description: Helpers.getEntropyDescription(adjustedBits),
      crackTime: Helpers.getCrackTime(adjustedBits),
    };
  },
};

export default Entropy;