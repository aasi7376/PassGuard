import CONSTANTS from './constants.js';

const Helpers = {
  // Debounce function to limit API calls
  debounce(func, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => func.apply(this, args), delay);
    };
  },

  // Copy text to clipboard
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Clipboard error:', err);
      return false;
    }
  },

  // Format entropy description
  getEntropyDescription(bits) {
    if (bits >= CONSTANTS.ENTROPY.VERY_STRONG)
      return 'Excellent — extremely resistant to brute-force attacks';
    if (bits >= CONSTANTS.ENTROPY.STRONG)
      return 'Strong — highly resistant to attacks';
    if (bits >= CONSTANTS.ENTROPY.MODERATE)
      return 'Moderate — acceptable for most use cases';
    if (bits >= CONSTANTS.ENTROPY.WEAK)
      return 'Low — vulnerable to targeted attacks';
    if (bits >= CONSTANTS.ENTROPY.VERY_WEAK)
      return 'Very low — easily crackable';
    return 'Extremely weak — no real security';
  },

  // Get color based on strength
  getStrengthColor(strength) {
    const colors = {
      [CONSTANTS.STRENGTH.WEAK]: '#ff3b5c',
      [CONSTANTS.STRENGTH.MEDIUM]: '#ffb800',
      [CONSTANTS.STRENGTH.STRONG]: '#00e676',
    };
    return colors[strength] || '#4a6080';
  },

  // Get strength percentage for bar
  getStrengthPercentage(score) {
    return Math.min(100, Math.max(0, score));
  },

  // Sanitize input to prevent XSS
  sanitizeInput(input) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(input));
    return div.innerHTML;
  },

  // Format hash for display (add spaces every 8 chars)
  formatHash(hash) {
    return hash.match(/.{1,8}/g).join(' ');
  },

  // Calculate crack time estimate
  getCrackTime(entropy) {
    const guessesPerSecond = 1e10; // 10 billion guesses/sec
    const combinations = Math.pow(2, entropy);
    const seconds = combinations / guessesPerSecond;

    if (seconds < 1) return 'Instantly';
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
    if (seconds < 3.154e9) return `${Math.round(seconds / 31536000)} years`;
    if (seconds < 3.154e12) return `${Math.round(seconds / 3.154e9)} thousand years`;
    if (seconds < 3.154e15) return `${Math.round(seconds / 3.154e12)} million years`;
    return 'Billions of years';
  },

  // Truncate long strings
  truncate(str, maxLength = 64) {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength) + '…';
  },
};

export default Helpers;