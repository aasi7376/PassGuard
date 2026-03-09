import CONSTANTS from '../utils/constants.js';
import Helpers from '../utils/helpers.js';

const Generator = {
  // DOM element references
  elements: {
    output: null,
    copyBtn: null,
    lengthSlider: null,
    lengthVal: null,
    generateBtn: null,
    usePasswordBtn: null,
  },

  // Current generated password
  currentPassword: '',

  // Generator options
  options: {
    length: 20,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSpecial: true,
    excludeAmbiguous: false,
  },

  // Ambiguous characters to optionally exclude
  AMBIGUOUS_CHARS: 'iIlL1oO0',

  // Initialize DOM references and events
  init() {
    this.elements.output = document.getElementById('gen-output');
    this.elements.copyBtn = document.getElementById('copy-gen');
    this.elements.lengthSlider = document.getElementById('gen-length-slider');
    this.elements.lengthVal = document.getElementById('gen-length-val');
    this.elements.generateBtn = document.getElementById('gen-btn');
    this.elements.usePasswordBtn = document.getElementById('use-password-btn');

    this.bindEvents();
  },

  // Bind all generator events
  bindEvents() {
    // Length slider
    if (this.elements.lengthSlider) {
      this.elements.lengthSlider.addEventListener('input', () => {
        this.options.length = parseInt(this.elements.lengthSlider.value);
        if (this.elements.lengthVal) {
          this.elements.lengthVal.textContent = this.options.length;
        }
      });
    }

    // Generate button
    if (this.elements.generateBtn) {
      this.elements.generateBtn.addEventListener('click', () => {
        this.generate();
      });
    }

    // Copy button
    if (this.elements.copyBtn) {
      this.elements.copyBtn.addEventListener('click', async () => {
        if (!this.currentPassword) return;
        const success = await Helpers.copyToClipboard(this.currentPassword);
        if (success) {
          this.elements.copyBtn.textContent = 'COPIED!';
          this.elements.copyBtn.style.color = 'var(--strong)';
          setTimeout(() => {
            this.elements.copyBtn.textContent = 'COPY';
            this.elements.copyBtn.style.color = '';
          }, 1500);
        }
      });
    }

    // Use password button
    if (this.elements.usePasswordBtn) {
      this.elements.usePasswordBtn.addEventListener('click', () => {
        if (!this.currentPassword) return;
        const input = document.getElementById('password-input');
        if (input) {
          input.value = this.currentPassword;
          input.dispatchEvent(new Event('input'));
        }
      });
    }

    // Option toggles
    const optionMap = {
      'opt-uppercase': 'includeUppercase',
      'opt-lowercase': 'includeLowercase',
      'opt-numbers': 'includeNumbers',
      'opt-special': 'includeSpecial',
      'opt-ambiguous': 'excludeAmbiguous',
    };

    Object.entries(optionMap).forEach(([id, option]) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', () => {
          this.options[option] = el.checked;
        });
      }
    });
  },

  // Build character set based on options
  buildCharset() {
    let charset = '';

    if (this.options.includeUppercase) charset += CONSTANTS.CHARSET.UPPERCASE;
    if (this.options.includeLowercase) charset += CONSTANTS.CHARSET.LOWERCASE;
    if (this.options.includeNumbers)   charset += CONSTANTS.CHARSET.NUMBERS;
    if (this.options.includeSpecial)   charset += CONSTANTS.CHARSET.SPECIAL;

    // Remove ambiguous characters if option is set
    if (this.options.excludeAmbiguous) {
      charset = charset.split('').filter(
        c => !this.AMBIGUOUS_CHARS.includes(c)
      ).join('');
    }

    return charset;
  },

  // Ensure at least one character from each required set
  getRequiredChars() {
    const required = [];

    if (this.options.includeUppercase) {
      required.push(this.getRandomChar(CONSTANTS.CHARSET.UPPERCASE));
    }
    if (this.options.includeLowercase) {
      required.push(this.getRandomChar(CONSTANTS.CHARSET.LOWERCASE));
    }
    if (this.options.includeNumbers) {
      required.push(this.getRandomChar(CONSTANTS.CHARSET.NUMBERS));
    }
    if (this.options.includeSpecial) {
      required.push(this.getRandomChar(CONSTANTS.CHARSET.SPECIAL));
    }

    return required;
  },

  // Get cryptographically secure random character
  getRandomChar(charset) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return charset[arr[0] % charset.length];
  },

  // Cryptographically secure shuffle
  shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const rand = new Uint32Array(1);
      crypto.getRandomValues(rand);
      const j = rand[0] % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  // Main password generation function
  generate() {
    const charset = this.buildCharset();
    if (!charset) return;

    const required = this.getRequiredChars();
    const remaining = this.options.length - required.length;

    // Fill remaining characters
    const rest = Array.from(
      { length: remaining },
      () => this.getRandomChar(charset)
    );

    // Combine and shuffle
    const combined = this.shuffleArray([...required, ...rest]);
    this.currentPassword = combined.join('');

    this.displayPassword(this.currentPassword);
    return this.currentPassword;
  },

  // Display generated password in UI
  displayPassword(password) {
    if (!this.elements.output) return;

    // Clear previous content
    this.elements.output.innerHTML = '';

    // Password text
    const span = document.createElement('span');
    span.className = 'gen-password-text';
    span.textContent = password;
    this.elements.output.appendChild(span);

    // Show copy button
    if (this.elements.copyBtn) {
      this.elements.copyBtn.style.display = 'inline-block';
      this.elements.output.appendChild(this.elements.copyBtn);
    }

    // Show use password button
    if (this.elements.usePasswordBtn) {
      this.elements.usePasswordBtn.style.display = 'inline-block';
    }

    // Animate in
    span.style.animation = 'fadeIn 0.3s ease';
  },

  // Generate multiple password suggestions
  generateMultiple(count = 5) {
    return Array.from({ length: count }, () => this.generate());
  },
};

export default Generator;