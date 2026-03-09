const { describe, test, expect } = require('@jest/globals');

// Mock entropy calculation
const calculateEntropy = (password) => {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 32;
  return pool > 0 ? Math.round(Math.log2(pool) * password.length) : 0;
};

// ── Test Suites ───────────────────────────────────────────────

describe('Entropy — Pool Size Calculation', () => {
  test('should return 0 entropy for empty password', () => {
    expect(calculateEntropy('')).toBe(0);
  });

  test('should calculate entropy for lowercase only', () => {
    const entropy = calculateEntropy('abcdefgh');
    expect(entropy).toBeGreaterThan(0);
  });

  test('should calculate higher entropy with mixed characters', () => {
    const low = calculateEntropy('abcdefgh');
    const high = calculateEntropy('Abcdef1!');
    expect(high).toBeGreaterThan(low);
  });

  test('should calculate higher entropy for longer password', () => {
    const short = calculateEntropy('Abc1!');
    const long = calculateEntropy('Abcdefgh1234!@#$');
    expect(long).toBeGreaterThan(short);
  });
});

describe('Entropy — Strength Thresholds', () => {
  test('very weak password should have entropy below 28 bits', () => {
    const entropy = calculateEntropy('abc');
    expect(entropy).toBeLessThan(28);
  });

  test('strong password should have entropy above 60 bits', () => {
    const entropy = calculateEntropy('P@ssw0rd!SecureKey99');
    expect(entropy).toBeGreaterThan(60);
  });
});