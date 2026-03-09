const CONSTANTS = {
  // Strength levels
  STRENGTH: {
    WEAK: 'Weak',
    MEDIUM: 'Medium',
    STRONG: 'Strong',
  },

  // Score thresholds
  SCORE: {
    WEAK_MAX: 39,
    MEDIUM_MAX: 69,
    STRONG_MIN: 70,
  },

  // Password requirements
  REQUIREMENTS: {
    MIN_LENGTH: 8,
    MEDIUM_LENGTH: 12,
    STRONG_LENGTH: 16,
    MAX_LENGTH: 128,
  },

  // Character sets
  CHARSET: {
    UPPERCASE: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    LOWERCASE: 'abcdefghijklmnopqrstuvwxyz',
    NUMBERS: '0123456789',
    SPECIAL: '!@#$%^&*()-_=+[]{}|;:,.<>?',
  },

  // Entropy thresholds (bits)
  ENTROPY: {
    VERY_WEAK: 28,
    WEAK: 36,
    MODERATE: 60,
    STRONG: 80,
    VERY_STRONG: 100,
  },

  // Common leaked passwords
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

  // API endpoints
  API: {
    BASE_URL: 'http://localhost:5000/api',
    HASH_PASSWORD: '/password/hash',
    ANALYZE_PASSWORD: '/password/analyze',
  },
};

export default CONSTANTS;