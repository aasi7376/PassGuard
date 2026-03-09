import Helpers from '../utils/helpers.js';
import CONSTANTS from '../utils/constants.js';

const StrengthMeter = {
  // DOM element references
  elements: {
    bar: null,
    badge: null,
    scoreNum: null,
    scoreRing: null,
    scoreRingFill: null,
  },

  // SVG ring circumference
  CIRCUMFERENCE: 2 * Math.PI * 45,

  // Initialize DOM references
  init() {
    this.elements.bar = document.getElementById('strength-bar');
    this.elements.badge = document.getElementById('strength-badge');
    this.elements.scoreNum = document.getElementById('score-num');
    this.elements.scoreRingFill = document.getElementById('score-ring-fill');
  },

  // Update all meter elements
  update(score, strength) {
    if (!strength) {
      this.reset();
      return;
    }

    const color = Helpers.getStrengthColor(strength);
    const percentage = Helpers.getStrengthPercentage(score);

    this.updateBar(percentage, color);
    this.updateBadge(strength, color);
    this.updateScoreRing(score, color);
    this.updateScoreNumber(score, color);
  },

  // Update strength bar width and color
  updateBar(percentage, color) {
    if (!this.elements.bar) return;
    this.elements.bar.style.width = `${percentage}%`;
    this.elements.bar.style.background = color;
    this.elements.bar.style.boxShadow = `0 0 10px ${color}60`;
  },

  // Update strength badge text and color
  updateBadge(strength, color) {
    if (!this.elements.badge) return;
    this.elements.badge.textContent = strength;
    this.elements.badge.style.color = color;

    // Add pulse animation for strong passwords
    if (strength === CONSTANTS.STRENGTH.STRONG) {
      this.elements.badge.classList.add('pulse');
    } else {
      this.elements.badge.classList.remove('pulse');
    }
  },

  // Update SVG score ring
  updateScoreRing(score, color) {
    if (!this.elements.scoreRingFill) return;
    const offset = this.CIRCUMFERENCE - (score / 100) * this.CIRCUMFERENCE;
    this.elements.scoreRingFill.style.strokeDashoffset = offset;
    this.elements.scoreRingFill.style.stroke = color;
    this.elements.scoreRingFill.style.filter = `drop-shadow(0 0 6px ${color})`;
  },

  // Update score number display
  updateScoreNumber(score, color) {
    if (!this.elements.scoreNum) return;

    // Animate number counting up
    const current = parseInt(this.elements.scoreNum.textContent) || 0;
    const duration = 600;
    const steps = 30;
    const increment = (score - current) / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const value = Math.round(current + increment * step);
      this.elements.scoreNum.textContent = value;
      this.elements.scoreNum.style.color = color;

      if (step >= steps) {
        clearInterval(timer);
        this.elements.scoreNum.textContent = score;
      }
    }, duration / steps);
  },

  // Update crack time display
  updateCrackTime(crackTime) {
    const el = document.getElementById('crack-time');
    if (!el) return;
    el.textContent = crackTime || '—';
  },

  // Reset all meter elements to default
  reset() {
    if (this.elements.bar) {
      this.elements.bar.style.width = '0%';
      this.elements.bar.style.background = 'var(--muted)';
      this.elements.bar.style.boxShadow = 'none';
    }
    if (this.elements.badge) {
      this.elements.badge.textContent = '—';
      this.elements.badge.style.color = 'var(--muted)';
      this.elements.badge.classList.remove('pulse');
    }
    if (this.elements.scoreRingFill) {
      this.elements.scoreRingFill.style.strokeDashoffset = this.CIRCUMFERENCE;
      this.elements.scoreRingFill.style.stroke = 'var(--accent)';
      this.elements.scoreRingFill.style.filter = 'none';
    }
    if (this.elements.scoreNum) {
      this.elements.scoreNum.textContent = '0';
      this.elements.scoreNum.style.color = '#fff';
    }
  },
};

export default StrengthMeter;