import CONSTANTS from '../utils/constants.js';

const Classifier = {
  // Calculate full password score out of 100
  calculateScore(password, checks, entropyData) {
    let score = 0;

    // ── Length scoring (max 25 points) ──────────────────────
    if (password.length >= 8)  score += 5;
    if (password.length >= 10) score += 5;
    if (password.length >= 12) score += 5;
    if (password.length >= 16) score += 5;
    if (password.length >= 20) score += 5;

    // ── Character variety (max 40 points) ───────────────────
    if (checks.hasUppercase)   score += 10;
    if (checks.hasLowercase)   score += 10;
    if (checks.hasNumber)      score += 10;
    if (checks.hasSpecialChar) score += 10;

    // ── Pattern checks (max 20 points) ──────────────────────
    if (checks.hasNoSpaces)          score += 5;
    if (checks.hasNoRepeatingChars)  score += 5;
    if (checks.hasNoSequentialChars) score += 5;
    if (checks.isNotCommon)          score += 5;

    // ── Entropy bonus (max 15 points) ───────────────────────
    if (entropyData.adjustedBits >= CONSTANTS.ENTROPY.VERY_WEAK)  score += 3;
    if (entropyData.adjustedBits >= CONSTANTS.ENTROPY.WEAK)       score += 3;
    if (entropyData.adjustedBits >= CONSTANTS.ENTROPY.MODERATE)   score += 3;
    if (entropyData.adjustedBits >= CONSTANTS.ENTROPY.STRONG)     score += 3;
    if (entropyData.adjustedBits >= CONSTANTS.ENTROPY.VERY_STRONG) score += 3;

    // ── Penalties ───────────────────────────────────────────
    if (password.length < 6)  score = Math.min(score, 15);
    if (!checks.isNotCommon)  score = Math.min(score, 20);

    return Math.min(100, Math.max(0, score));
  },

  // Classify password into Weak / Medium / Strong
  classify(score) {
    if (score >= CONSTANTS.SCORE.STRONG_MIN)  return CONSTANTS.STRENGTH.STRONG;
    if (score >= CONSTANTS.SCORE.WEAK_MAX + 1) return CONSTANTS.STRENGTH.MEDIUM;
    return CONSTANTS.STRENGTH.WEAK;
  },

  // Generate detailed suggestions based on checks
  generateSuggestions(password, checks) {
    const suggestions = [];

    if (!checks.hasMinLength)
      suggestions.push('Use at least 8 characters — longer is always better');

    if (!checks.hasMediumLength)
      suggestions.push('Increase length to at least 12 characters for better security');

    if (!checks.hasStrongLength)
      suggestions.push('Aim for 16+ characters for maximum protection');

    if (!checks.hasUppercase)
      suggestions.push('Add uppercase letters (A–Z) to increase complexity');

    if (!checks.hasLowercase)
      suggestions.push('Add lowercase letters (a–z) for character variety');

    if (!checks.hasNumber)
      suggestions.push('Include at least one number (0–9)');

    if (!checks.hasSpecialChar)
      suggestions.push('Add special characters like !@#$%^&* for stronger security');

    if (!checks.hasNoRepeatingChars)
      suggestions.push('Avoid repeating characters like "aaa" or "111"');

    if (!checks.hasNoSequentialChars)
      suggestions.push('Avoid sequential patterns like "abc" or "123"');

    if (!checks.isNotCommon)
      suggestions.push('This is a commonly used password — choose something unique');

    return suggestions;
  },

  // Generate a detailed breakdown report
  generateReport(password, checks, entropyData, score) {
    const strength = this.classify(score);

    return {
      score,
      strength,
      length: password.length,
      checks,
      entropy: entropyData,
      suggestions: this.generateSuggestions(password, checks),
      summary: this.getSummary(strength, score),
    };
  },

  // Get human readable summary
  getSummary(strength, score) {
    const summaries = {
      [CONSTANTS.STRENGTH.WEAK]: `Score ${score}/100 — This password is weak and easily crackable. Follow the suggestions below to improve it.`,
      [CONSTANTS.STRENGTH.MEDIUM]: `Score ${score}/100 — This password is moderate. A few improvements will make it significantly stronger.`,
      [CONSTANTS.STRENGTH.STRONG]: `Score ${score}/100 — This is a strong password. It provides good protection against most attacks.`,
    };
    return summaries[strength];
  },
};

export default Classifier;