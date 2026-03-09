import CONSTANTS from '../utils/constants.js';

const Feedback = {
  // DOM element references
  elements: {
    suggestionSection: null,
    suggestionList: null,
    summaryBox: null,
    checksGrid: null,
    entropyVal: null,
    entropyDesc: null,
    crackTime: null,
    breachDot: null,
    breachText: null,
    hashDisplay: null,
  },

  // Initialize DOM references
  init() {
    this.elements.suggestionSection = document.getElementById('suggestions-section');
    this.elements.suggestionList = document.getElementById('suggestion-list');
    this.elements.summaryBox = document.getElementById('summary-box');
    this.elements.checksGrid = document.getElementById('checks-grid');
    this.elements.entropyVal = document.getElementById('entropy-val');
    this.elements.entropyDesc = document.getElementById('entropy-desc');
    this.elements.crackTime = document.getElementById('crack-time');
    this.elements.breachDot = document.getElementById('breach-dot');
    this.elements.breachText = document.getElementById('breach-text');
    this.elements.hashDisplay = document.getElementById('hash-display');
  },

  // Main update function
  update(result) {
    if (!result || !result.strength) {
      this.reset();
      return;
    }

    this.updateChecks(result.checks);
    this.updateEntropy(result.entropy);
    this.updateSuggestions(result.suggestions);
    this.updateSummary(result.summary, result.strength);
    this.updateBreach(result.isBreached);
  },

  // Update analysis check items
  updateChecks(checks) {
    const checkMap = {
      'check-len': checks.hasMinLength,
      'check-upper': checks.hasUppercase,
      'check-lower': checks.hasLowercase,
      'check-num': checks.hasNumber,
      'check-special': checks.hasSpecialChar,
      'check-long': checks.hasStrongLength,
      'check-no-repeat': checks.hasNoRepeatingChars,
      'check-no-seq': checks.hasNoSequentialChars,
    };

    Object.entries(checkMap).forEach(([id, passed]) => {
      const el = document.getElementById(id);
      if (!el) return;

      el.classList.toggle('pass', passed);
      el.classList.toggle('fail', !passed);

      // Animate check icon
      const icon = el.querySelector('.check-icon');
      if (icon) {
        icon.textContent = passed ? '✓' : '✕';
      }
    });
  },

  // Update entropy display
  updateEntropy(entropy) {
    if (!entropy) return;

    if (this.elements.entropyVal) {
      this.elements.entropyVal.textContent = `${entropy.adjustedBits} bits`;
    }

    if (this.elements.entropyDesc) {
      this.elements.entropyDesc.textContent = entropy.description || '—';
    }

    if (this.elements.crackTime) {
      this.elements.crackTime.textContent = entropy.crackTime || '—';
    }

    // Show detected patterns
    this.updatePatterns(entropy.patterns || []);
  },

  // Update pattern warnings
  updatePatterns(patterns) {
    const el = document.getElementById('pattern-warnings');
    if (!el) return;

    if (patterns.length === 0) {
      el.style.display = 'none';
      return;
    }

    el.style.display = 'block';
    el.innerHTML = patterns.map(p => `
      <div class="pattern-warning">
        <span class="pattern-icon">⚠</span>
        <span class="pattern-text">${p.description}</span>
        <span class="pattern-penalty">-${p.penalty}pts</span>
      </div>
    `).join('');
  },

  // Update suggestions list
  updateSuggestions(suggestions) {
    if (!this.elements.suggestionSection || !this.elements.suggestionList) return;

    if (!suggestions || suggestions.length === 0) {
      this.elements.suggestionSection.style.display = 'none';
      return;
    }

    this.elements.suggestionSection.style.display = 'block';
    this.elements.suggestionList.innerHTML = suggestions.map((s, i) => `
      <li class="suggestion-item" style="animation-delay: ${i * 0.08}s">
        <span class="suggestion-arrow">→</span>
        <span class="suggestion-text">${s}</span>
      </li>
    `).join('');
  },

  // Update summary box
  updateSummary(summary, strength) {
    if (!this.elements.summaryBox) return;

    this.elements.summaryBox.textContent = summary || '';
    this.elements.summaryBox.className = `summary-box ${strength.toLowerCase()}`;
  },

  // Update breach detection display
  updateBreach(isBreached) {
    if (!this.elements.breachDot || !this.elements.breachText) return;

    if (isBreached) {
      this.elements.breachDot.className = 'breach-indicator risky';
      this.elements.breachText.textContent =
        '⚠ Found in known breach databases — do not use this password!';
      this.elements.breachText.style.color = 'var(--weak)';
    } else {
      this.elements.breachDot.className = 'breach-indicator safe';
      this.elements.breachText.textContent =
        '✓ Not found in common breach databases';
      this.elements.breachText.style.color = 'var(--strong)';
    }
  },

  // Update hash display
  updateHash(hashData) {
    if (!this.elements.hashDisplay) return;

    if (!hashData) {
      this.elements.hashDisplay.innerHTML =
        '<span class="hash-placeholder">Hash will appear here…</span>';
      return;
    }

    this.elements.hashDisplay.innerHTML = `
      <div class="hash-algorithm">${hashData.algorithm}</div>
      <div class="hash-value">${hashData.hash}</div>
    `;
  },

  // Reset all feedback elements
  reset() {
    if (this.elements.suggestionSection) {
      this.elements.suggestionSection.style.display = 'none';
    }
    if (this.elements.summaryBox) {
      this.elements.summaryBox.textContent = '';
      this.elements.summaryBox.className = 'summary-box';
    }
    if (this.elements.entropyVal) {
      this.elements.entropyVal.textContent = '— bits';
    }
    if (this.elements.entropyDesc) {
      this.elements.entropyDesc.textContent = 'Enter a password to calculate randomness';
    }
    if (this.elements.crackTime) {
      this.elements.crackTime.textContent = '—';
    }
    if (this.elements.breachDot) {
      this.elements.breachDot.className = 'breach-indicator';
    }
    if (this.elements.breachText) {
      this.elements.breachText.textContent = 'Enter password to check against known leaks';
      this.elements.breachText.style.color = 'var(--muted)';
    }
    if (this.elements.hashDisplay) {
      this.elements.hashDisplay.innerHTML =
        '<span class="hash-placeholder">Hash will appear here…</span>';
    }

    // Reset all checks
    ['check-len', 'check-upper', 'check-lower', 'check-num',
     'check-special', 'check-long', 'check-no-repeat', 'check-no-seq']
      .forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('pass', 'fail');
      });
  },
};

export default Feedback;