import CONSTANTS from '../utils/constants.js';

const Validator = {
  // Check if password meets minimum requirements
  isValidInput(password) {
    if (!password || typeof password !== 'string') return false;
    if (password.length > CONSTANTS.REQUIREMENTS.MAX_LENGTH) return false;
    return true;
  },

  // Individual requirement checks
  checks: {
    hasMinLength(password) {
      return password.length >= CONSTANTS.REQUIREMENTS.MIN_LENGTH;
    },

    hasMediumLength(password) {
      return password.length >= CONSTANTS.REQUIREMENTS.MEDIUM_LENGTH;
    },

    hasStrongLength(password) {
      return password.length >= CONSTANTS.REQUIREMENTS.STRONG_LENGTH;
    },

    hasUppercase(password) {
      return /[A-Z]/.test(password);
    },

    hasLowercase(password) {
      return /[a-z]/.test(password);
    },

    hasNumber(password) {
      return /[0-9]/.test(password);
    },

    hasSpecialChar(password) {
      return /[^A-Za-z0-9]/.test(password);
    },

    hasNoSpaces(password) {
      return !/\s/.test(password);
    },

    hasNoRepeatingChars(password) {
      return !/(.)\1{2,}/.test(password);
    },

    hasNoSequentialChars(password) {
      const sequences = [
        'abcdefghijklmnopqrstuvwxyz',
        '0123456789',
        'qwertyuiop',
        'asdfghjkl',
        'zxcvbnm',
      ];
      const lower = password.toLowerCase();
      for (const seq of sequences) {
        for (let i = 0; i <= seq.length - 3; i++) {
          if (lower.includes(seq.slice(i, i + 3))) return false;
        }
      }
      return true;
    },

    isNotCommon(password) {
      return !CONSTANTS.COMMON_PASSWORDS.has(password.toLowerCase());
    },
  },

  // Run all checks and return results
  runAllChecks(password) {
    return {
      hasMinLength: this.checks.hasMinLength(password),
      hasMediumLength: this.checks.hasMediumLength(password),
      hasStrongLength: this.checks.hasStrongLength(password),
      hasUppercase: this.checks.hasUppercase(password),
      hasLowercase: this.checks.hasLowercase(password),
      hasNumber: this.checks.hasNumber(password),
      hasSpecialChar: this.checks.hasSpecialChar(password),
      hasNoSpaces: this.checks.hasNoSpaces(password),
      hasNoRepeatingChars: this.checks.hasNoRepeatingChars(password),
      hasNoSequentialChars: this.checks.hasNoSequentialChars(password),
      isNotCommon: this.checks.isNotCommon(password),
    };
  },
};

export default Validator;