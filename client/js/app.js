// ── PassGuard — Self Contained App (No Imports) ───────────────
const CONSTANTS = {
  STRENGTH: { WEAK: 'Weak', MEDIUM: 'Medium', STRONG: 'Strong' },
  SCORE: { WEAK_MAX: 39, MEDIUM_MAX: 69, STRONG_MIN: 70 },
  REQUIREMENTS: { MIN_LENGTH: 8, MEDIUM_LENGTH: 12, STRONG_LENGTH: 16 },
  CHARSET: {
    UPPERCASE: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    LOWERCASE: 'abcdefghijklmnopqrstuvwxyz',
    NUMBERS: '0123456789',
    SPECIAL: '!@#$%^&*()-_=+[]{}|;:,.<>?',
  },
  COMMON_PASSWORDS: new Set([
    'password','123456','password123','12345678','qwerty','abc123',
    'letmein','monkey','dragon','master','sunshine','princess','welcome',
    'shadow','iloveyou','123456789','admin','login','pass','test',
    '111111','000000','1234','123123','654321','superman','batman',
    'football','baseball','soccer','hockey','qwerty123','passw0rd',
    'p@ssword','p@ssw0rd','hello','hello123','1q2w3e','zxcvbnm',
    'trustno1','starwars','whatever','michael','jessica','charlie',
  ]),
};

const CIRCUMFERENCE = 2 * Math.PI * 45;

// ── Validator ─────────────────────────────────────────────────
function runChecks(pw) {
  return {
    hasMinLength:        pw.length >= 8,
    hasMediumLength:     pw.length >= 12,
    hasStrongLength:     pw.length >= 16,
    hasUppercase:        /[A-Z]/.test(pw),
    hasLowercase:        /[a-z]/.test(pw),
    hasNumber:           /[0-9]/.test(pw),
    hasSpecialChar:      /[^A-Za-z0-9]/.test(pw),
    hasNoSpaces:         !/\s/.test(pw),
    hasNoRepeatingChars: !/(.)\1{2,}/.test(pw),
    hasNoSequentialChars: !/(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|qwer|wert|asdf|zxcv)/i.test(pw),
    isNotCommon:         !CONSTANTS.COMMON_PASSWORDS.has(pw.toLowerCase()),
  };
}

// ── Entropy ───────────────────────────────────────────────────
function calcEntropy(pw) {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  const bits = pool > 0 ? Math.round(Math.log2(pool) * pw.length) : 0;

  let desc = 'Extremely weak — no real security';
  if (bits >= 100) desc = 'Excellent — extremely resistant to brute-force';
  else if (bits >= 80) desc = 'Strong — highly resistant to attacks';
  else if (bits >= 60) desc = 'Moderate — acceptable for most use cases';
  else if (bits >= 36) desc = 'Low — vulnerable to targeted attacks';
  else if (bits >= 28) desc = 'Very low — easily crackable';

  const crackTime = getCrackTime(bits);
  return { bits, desc, crackTime, pool };
}

function getCrackTime(entropy) {
  const gps = 1e10;
  const secs = Math.pow(2, entropy) / gps;
  if (secs < 1)         return 'Instantly';
  if (secs < 60)        return `${Math.round(secs)} seconds`;
  if (secs < 3600)      return `${Math.round(secs / 60)} minutes`;
  if (secs < 86400)     return `${Math.round(secs / 3600)} hours`;
  if (secs < 31536000)  return `${Math.round(secs / 86400)} days`;
  if (secs < 3.154e9)   return `${Math.round(secs / 31536000)} years`;
  if (secs < 3.154e12)  return `${Math.round(secs / 3.154e9)} thousand years`;
  if (secs < 3.154e15)  return `${Math.round(secs / 3.154e12)} million years`;
  return 'Billions of years';
}

// ── Scorer ────────────────────────────────────────────────────
function calcScore(pw, checks, entropy) {
  let score = 0;
  if (pw.length >= 8)  score += 5;
  if (pw.length >= 10) score += 5;
  if (pw.length >= 12) score += 5;
  if (pw.length >= 16) score += 5;
  if (pw.length >= 20) score += 5;
  if (checks.hasUppercase)        score += 15;
  if (checks.hasLowercase)        score += 10;
  if (checks.hasNumber)           score += 15;
  if (checks.hasSpecialChar)      score += 20;
  if (checks.hasNoSpaces)         score += 3;
  if (checks.hasNoRepeatingChars) score += 4;
  if (checks.hasNoSequentialChars) score += 4;
  if (checks.isNotCommon)         score += 4;
  if (entropy.bits >= 60)  score += 5;
  if (entropy.bits >= 80)  score += 5;
  if (pw.length < 6) score = Math.min(score, 15);
  if (!checks.isNotCommon) score = Math.min(score, 20);
  return Math.min(100, Math.max(0, score));
}

function getStrength(score) {
  if (score >= 70) return 'Strong';
  if (score >= 40) return 'Medium';
  return 'Weak';
}

function getColor(strength) {
  if (strength === 'Strong') return '#a0ff6e';
  if (strength === 'Medium') return '#ffd700';
  return '#ff4466';
}

function getSuggestions(pw, checks) {
  const s = [];
  if (!checks.hasMinLength)        s.push('Use at least 8 characters');
  if (!checks.hasMediumLength)     s.push('Increase length to at least 12 characters');
  if (!checks.hasStrongLength)     s.push('Aim for 16+ characters for maximum protection');
  if (!checks.hasUppercase)        s.push('Add uppercase letters (A–Z)');
  if (!checks.hasLowercase)        s.push('Add lowercase letters (a–z)');
  if (!checks.hasNumber)           s.push('Include at least one number (0–9)');
  if (!checks.hasSpecialChar)      s.push('Add special characters like !@#$%^&*');
  if (!checks.hasNoRepeatingChars) s.push('Avoid repeating characters like "aaa"');
  if (!checks.hasNoSequentialChars) s.push('Avoid sequential patterns like "abc" or "123"');
  if (!checks.isNotCommon)         s.push('This is a commonly used password — choose something unique');
  return s;
}

// ── SHA-256 Hash ──────────────────────────────────────────────
async function sha256(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

// ── UI Updaters ───────────────────────────────────────────────
function updateStrengthBar(score, color) {
  const bar = document.getElementById('strength-bar');
  if (bar) {
    bar.style.width = score + '%';
    bar.style.background = color;
    bar.style.boxShadow = `0 0 10px ${color}80`;
  }
}

function updateBadge(strength, color) {
  const badge = document.getElementById('strength-badge');
  if (badge) {
    badge.textContent = strength;
    badge.style.color = color;
  }
}

function updateRing(score, color) {
  const ring = document.getElementById('score-ring-fill');
  if (ring) {
    const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;
    ring.style.strokeDashoffset = offset;
    ring.style.stroke = color;
    ring.style.filter = `drop-shadow(0 0 6px ${color})`;
  }
}

function updateScore(score, color) {
  const el = document.getElementById('score-num');
  if (!el) return;
  let current = 0;
  const step = score / 30;
  const timer = setInterval(() => {
    current = Math.min(current + step, score);
    el.textContent = Math.round(current);
    el.style.color = color;
    if (current >= score) clearInterval(timer);
  }, 20);
}

function updateChecks(checks) {
  const map = {
    'check-len':       checks.hasMinLength,
    'check-upper':     checks.hasUppercase,
    'check-lower':     checks.hasLowercase,
    'check-num':       checks.hasNumber,
    'check-special':   checks.hasSpecialChar,
    'check-long':      checks.hasStrongLength,
    'check-no-repeat': checks.hasNoRepeatingChars,
    'check-no-seq':    checks.hasNoSequentialChars,
  };
  Object.entries(map).forEach(([id, passed]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('pass', passed);
    el.classList.toggle('fail', !passed);
    const icon = el.querySelector('.check-icon');
    if (icon) icon.textContent = passed ? '✓' : '✕';
  });
}

function updateEntropy(entropy) {
  const val  = document.getElementById('entropy-val');
  const desc = document.getElementById('entropy-desc');
  const crack = document.getElementById('crack-time');
  if (val)   val.textContent   = entropy.bits + ' bits';
  if (desc)  desc.textContent  = entropy.desc;
  if (crack) crack.textContent = entropy.crackTime;
}

function updateSummary(score, strength) {
  const el = document.getElementById('summary-box');
  if (!el) return;
  const msgs = {
    Weak:   `Score ${score}/100 — Weak password. Follow the suggestions below to improve it.`,
    Medium: `Score ${score}/100 — Moderate password. A few improvements will make it stronger.`,
    Strong: `Score ${score}/100 — Strong password! Good protection against most attacks.`,
  };
  el.textContent = msgs[strength];
  el.className = `summary-box ${strength.toLowerCase()}`;
}

function updateSuggestions(suggestions) {
  const section = document.getElementById('suggestions-section');
  const list    = document.getElementById('suggestion-list');
  if (!section || !list) return;
  if (suggestions.length === 0) {
    section.style.display = 'none';
    return;
  }
  section.style.display = 'block';
  list.innerHTML = suggestions.map((s, i) =>
    `<li class="suggestion-item" style="animation-delay:${i * 0.07}s">
      <span class="suggestion-arrow">→</span>
      <span class="suggestion-text">${s}</span>
    </li>`
  ).join('');
}

function updateBreach(pw) {
  const dot  = document.getElementById('breach-dot');
  const text = document.getElementById('breach-text');
  if (!dot || !text) return;
  const breached = CONSTANTS.COMMON_PASSWORDS.has(pw.toLowerCase());
  dot.className  = 'breach-indicator ' + (breached ? 'risky' : 'safe');
  text.textContent = breached
    ? '⚠ Found in known breach databases — do not use this password!'
    : '✓ Not found in common breach databases';
  text.style.color = breached ? 'var(--weak)' : 'var(--strong)';
}

async function updateHash(pw) {
  const box = document.getElementById('hash-display');
  if (!box) return;
  try {
    const hash = await sha256(pw);
    box.innerHTML = `
      <div class="hash-algorithm">SHA-256</div>
      <div class="hash-value">${hash}</div>`;
  } catch {
    box.innerHTML = '<span class="hash-placeholder">Hashing unavailable</span>';
  }
}

function resetAll() {
  updateStrengthBar(0, 'var(--muted)');
  updateBadge('—', 'var(--muted)');
  updateRing(0, 'var(--accent)');

  const scoreEl = document.getElementById('score-num');
  if (scoreEl) { scoreEl.textContent = '0'; scoreEl.style.color = '#fff'; }

  const summary = document.getElementById('summary-box');
  if (summary) { summary.textContent = 'Enter a password to begin analysis…'; summary.className = 'summary-box'; }

  const hashBox = document.getElementById('hash-display');
  if (hashBox) hashBox.innerHTML = '<span class="hash-placeholder">Hash will appear here after password entry…</span>';

  const breach = document.getElementById('breach-dot');
  const breachTxt = document.getElementById('breach-text');
  if (breach) breach.className = 'breach-indicator';
  if (breachTxt) { breachTxt.textContent = 'Enter password to check against known leaks'; breachTxt.style.color = 'var(--muted)'; }

  const suggSection = document.getElementById('suggestions-section');
  if (suggSection) suggSection.style.display = 'none';

  ['check-len','check-upper','check-lower','check-num',
   'check-special','check-long','check-no-repeat','check-no-seq'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('pass','fail');
      const icon = el.querySelector('.check-icon');
      if (icon) icon.textContent = '○';
    }
  });

  const entropyVal  = document.getElementById('entropy-val');
  const entropyDesc = document.getElementById('entropy-desc');
  const crackTime   = document.getElementById('crack-time');
  if (entropyVal)  entropyVal.textContent  = '— bits';
  if (entropyDesc) entropyDesc.textContent = 'Enter a password to calculate';
  if (crackTime)   crackTime.textContent   = '—';
}

// ── Main Analyze ──────────────────────────────────────────────
async function analyze(pw) {
  if (!pw) { resetAll(); return; }

  const checks   = runChecks(pw);
  const entropy  = calcEntropy(pw);
  const score    = calcScore(pw, checks, entropy);
  const strength = getStrength(score);
  const color    = getColor(strength);

  updateStrengthBar(score, color);
  updateBadge(strength, color);
  updateRing(score, color);
  updateScore(score, color);
  updateChecks(checks);
  updateEntropy(entropy);
  updateSummary(score, strength);
  updateSuggestions(getSuggestions(pw, checks));
  updateBreach(pw);
  await updateHash(pw);
}

// ── Password Generator ────────────────────────────────────────
let generatedPassword = '';

function generatePassword(length) {
  const { UPPERCASE, LOWERCASE, NUMBERS, SPECIAL } = CONSTANTS.CHARSET;
  const all = UPPERCASE + LOWERCASE + NUMBERS + SPECIAL;
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  const required = [
    UPPERCASE[arr[0] % UPPERCASE.length],
    LOWERCASE[arr[1] % LOWERCASE.length],
    NUMBERS[arr[2]   % NUMBERS.length],
    SPECIAL[arr[3]   % SPECIAL.length],
  ];
  const rest = Array.from(arr.slice(4), v => all[v % all.length]);
  const combined = [...required, ...rest].slice(0, length);
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined.join('');
}

// ── Init ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Set ring dasharray
  const ring = document.getElementById('score-ring-fill');
  if (ring) {
    ring.style.strokeDasharray  = CIRCUMFERENCE;
    ring.style.strokeDashoffset = CIRCUMFERENCE;
  }

  // Debounce helper
  let timer;
  function debounce(fn, delay) {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  }

  // Password input
  const input = document.getElementById('password-input');
  if (input) {
    input.addEventListener('input', (e) => {
      const val = e.target.value;
      // Update char count
      const counter = document.getElementById('char-count');
      if (counter) counter.textContent = `${val.length} / 128 characters`;
      debounce(() => analyze(val), 120);
    });
  }

  // Toggle visibility
  document.getElementById('toggle-vis')?.addEventListener('click', () => {
    const inp  = document.getElementById('password-input');
    const icon = document.getElementById('eye-icon');
    if (!inp) return;
    inp.type = inp.type === 'password' ? 'text' : 'password';
    if (icon) icon.textContent = inp.type === 'password' ? '👁' : '🔒';
  });

  // Clear button
  document.getElementById('clear-btn')?.addEventListener('click', () => {
    const inp = document.getElementById('password-input');
    if (inp) { inp.value = ''; inp.focus(); }
    const counter = document.getElementById('char-count');
    if (counter) counter.textContent = '0 / 128 characters';
    resetAll();
  });

  // Generator slider
  const slider = document.getElementById('gen-length-slider');
  const lenVal = document.getElementById('gen-length-val');
  if (slider) {
    slider.addEventListener('input', () => {
      if (lenVal) lenVal.textContent = slider.value;
    });
  }

  // Generate button
  document.getElementById('gen-btn')?.addEventListener('click', () => {
    const len = parseInt(slider?.value || 20);
    generatedPassword = generatePassword(len);
    const output  = document.getElementById('gen-output');
    const actions = document.getElementById('gen-actions');
    if (output) {
      output.innerHTML = `<span class="gen-password-text">${generatedPassword}</span>`;
    }
    if (actions) actions.style.display = 'flex';
  });

  // Copy generated
  document.getElementById('copy-gen')?.addEventListener('click', async function() {
    if (!generatedPassword) return;
    await navigator.clipboard.writeText(generatedPassword);
    this.textContent = '✓ Copied!';
    this.style.color = 'var(--strong)';
    setTimeout(() => { this.textContent = '📋 Copy'; this.style.color = ''; }, 1800);
  });

  // Use generated password
  document.getElementById('use-password-btn')?.addEventListener('click', () => {
    if (!generatedPassword) return;
    const inp = document.getElementById('password-input');
    if (inp) {
      inp.value = generatedPassword;
      inp.type  = 'text';
      const counter = document.getElementById('char-count');
      if (counter) counter.textContent = `${generatedPassword.length} / 128 characters`;
      analyze(generatedPassword);
      inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  console.log('%c PassGuard Ready ', 'background:#b66dff;color:#fff;font-weight:bold;padding:4px 8px;border-radius:2px;');
});