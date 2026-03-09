const { describe, test, expect } = require('@jest/globals');

// Mock analyzer logic for unit testing
const analyzePassword = (password) => {
  const checks = {
    hasMinLength: password.length >= 8,
    hasMediumLength: password.length >= 12,
    hasStrongLength: password.length >= 16,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialChar: /[^A-Za-z0-9]/.test(password),
    hasNoSpaces: !/\s/.test(password),
    hasNoRepeatingChars: !/(.)\1{2,}/.test(password),
    isNotCommon: !['password', '123456', 'qwerty'].includes(
      password.toLowerCase()
    ),
  };

  let score = 0;
  if (checks.hasMinLength)      score += 10;
  if (checks.hasMediumLength)   score += 10;
  if (checks.hasStrongLength)   score += 10;
  if (checks.hasUppercase)      score += 15;
  if (checks.hasLowercase)      score += 10;
  if (checks.hasNumber)         score += 15;
  if (checks.hasSpecialChar)    score += 20;
  if (checks.hasNoSpaces)       score += 5;
  if (checks.hasNoRepeatingChars) score += 5;
  score = Math.min(100, score);

  let strength = 'Weak';
  if (score >= 70) strength = 'Strong';
  else if (score >= 40) strength = 'Medium';

  return { checks, score, strength };
};

// ── Test Suites ───────────────────────────────────────────────

describe('Password Analyzer — Length Checks', () => {
  test('should detect password shorter than 8 chars as weak', () => {
    const result = analyzePassword('abc');
    expect(result.checks.hasMinLength).toBe(false);
    expect(result.strength).toBe('Weak');
  });

  test('should detect password of 8 chars meeting minimum length', () => {
    const result = analyzePassword('Abcdef1!');
    expect(result.checks.hasMinLength).toBe(true);
  });

  test('should detect password of 12+ chars meeting medium length', () => {
    const result = analyzePassword('Abcdefgh123!');
    expect(result.checks.hasMediumLength).toBe(true);
  });

  test('should detect password of 16+ chars meeting strong length', () => {
    const result = analyzePassword('Abcdefgh12345678!');
    expect(result.checks.hasStrongLength).toBe(true);
  });
});

describe('Password Analyzer — Character Checks', () => {
  test('should detect uppercase letters', () => {
    const result = analyzePassword('Password1!');
    expect(result.checks.hasUppercase).toBe(true);
  });

  test('should detect missing uppercase letters', () => {
    const result = analyzePassword('password1!');
    expect(result.checks.hasUppercase).toBe(false);
  });

  test('should detect lowercase letters', () => {
    const result = analyzePassword('Password1!');
    expect(result.checks.hasLowercase).toBe(true);
  });

  test('should detect numbers', () => {
    const result = analyzePassword('Password1!');
    expect(result.checks.hasNumber).toBe(true);
  });

  test('should detect missing numbers', () => {
    const result = analyzePassword('Password!');
    expect(result.checks.hasNumber).toBe(false);
  });

  test('should detect special characters', () => {
    const result = analyzePassword('Password1!');
    expect(result.checks.hasSpecialChar).toBe(true);
  });

  test('should detect missing special characters', () => {
    const result = analyzePassword('Password1');
    expect(result.checks.hasSpecialChar).toBe(false);
  });
});

describe('Password Analyzer — Pattern Checks', () => {
  test('should detect repeating characters', () => {
    const result = analyzePassword('aaabbbccc');
    expect(result.checks.hasNoRepeatingChars).toBe(false);
  });

  test('should pass when no repeating characters', () => {
    const result = analyzePassword('Password1!');
    expect(result.checks.hasNoRepeatingChars).toBe(true);
  });

  test('should detect spaces in password', () => {
    const result = analyzePassword('Pass word1!');
    expect(result.checks.hasNoSpaces).toBe(false);
  });
});

describe('Password Analyzer — Strength Classification', () => {
  test('should classify common password as Weak', () => {
    const result = analyzePassword('password');
    expect(result.strength).toBe('Weak');
  });

  test('should classify moderate password as Medium', () => {
    const result = analyzePassword('Password123');
    expect(result.strength).toBe('Medium');
  });

  test('should classify strong password as Strong', () => {
    const result = analyzePassword('P@ssw0rd!SecureKey99');
    expect(result.strength).toBe('Strong');
  });

  test('score should be between 0 and 100', () => {
    const result = analyzePassword('P@ssw0rd!SecureKey99');
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});