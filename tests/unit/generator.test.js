const { describe, test, expect } = require('@jest/globals');

// Mock password generator
const generatePassword = (length = 20) => {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const special = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  const all = upper + lower + numbers + special;

  let password = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    special[Math.floor(Math.random() * special.length)],
  ];

  for (let i = password.length; i < length; i++) {
    password.push(all[Math.floor(Math.random() * all.length)]);
  }

  return password.sort(() => Math.random() - 0.5).join('');
};

// ── Test Suites ───────────────────────────────────────────────

describe('Password Generator — Output Validation', () => {
  test('should generate password of correct length', () => {
    const password = generatePassword(20);
    expect(password.length).toBe(20);
  });

  test('should generate password with uppercase letters', () => {
    const password = generatePassword(20);
    expect(/[A-Z]/.test(password)).toBe(true);
  });

  test('should generate password with lowercase letters', () => {
    const password = generatePassword(20);
    expect(/[a-z]/.test(password)).toBe(true);
  });

  test('should generate password with numbers', () => {
    const password = generatePassword(20);
    expect(/[0-9]/.test(password)).toBe(true);
  });

  test('should generate password with special characters', () => {
    const password = generatePassword(20);
    expect(/[^A-Za-z0-9]/.test(password)).toBe(true);
  });

  test('should generate unique passwords each time', () => {
    const pw1 = generatePassword(20);
    const pw2 = generatePassword(20);
    expect(pw1).not.toBe(pw2);
  });

  test('should generate password of minimum length 8', () => {
    const password = generatePassword(8);
    expect(password.length).toBe(8);
  });

  test('should generate password of maximum length 64', () => {
    const password = generatePassword(64);
    expect(password.length).toBe(64);
  });
});