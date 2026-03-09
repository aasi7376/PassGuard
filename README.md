# 🔐 PassGuard — Password Strength Analyzer

![PassGuard](https://img.shields.io/badge/PassGuard-v1.0.0-b66dff?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=node.js)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-ffd700?style=for-the-badge&logo=javascript)
![License](https://img.shields.io/badge/License-MIT-a0ff6e?style=for-the-badge)

> A professional cybersecurity web application that evaluates password strength using real-time cryptographic validation, entropy analysis, and breach detection.

---

## 👩‍💻 Author

**Asiya S**

---

## 📌 Abstract

The Password Strength Checker is a cybersecurity-focused web application developed to evaluate the security strength of user-created passwords and encourage better authentication practices. The system evaluates whether a password contains uppercase letters, lowercase letters, numbers, and special characters, and then classifies the password strength as Weak, Medium, or Strong.

---

## 🏗️ Project Structure
```
PassGuard/
│
├── client/                          # Frontend
│   ├── assets/                      # Fonts, icons, images
│   ├── css/
│   │   ├── main.css                 # Base styles & variables
│   │   ├── components.css           # UI components
│   │   ├── animations.css           # Keyframe animations
│   │   └── themes.css               # Deep Space Purple & Gold theme
│   │
│   ├── js/
│   │   ├── core/
│   │   │   ├── analyzer.js          # Main analysis engine
│   │   │   ├── entropy.js           # Entropy calculation
│   │   │   ├── classifier.js        # Strength classification
│   │   │   └── validator.js         # Password validation
│   │   │
│   │   ├── modules/
│   │   │   ├── strengthMeter.js     # Strength bar & ring UI
│   │   │   ├── feedback.js          # Suggestions & feedback
│   │   │   ├── generator.js         # Password generator
│   │   │   └── breachDetector.js    # Breach detection
│   │   │
│   │   ├── utils/
│   │   │   ├── helpers.js           # Utility functions
│   │   │   └── constants.js         # Shared constants
│   │   │
│   │   └── app.js                   # Main app controller
│   │
│   └── index.html                   # Main HTML page
│
├── server/
│   ├── config/
│   │   └── config.js                # Server configuration
│   │
│   ├── controllers/
│   │   └── passwordController.js    # API controllers
│   │
│   ├── middleware/
│   │   ├── rateLimit.js             # Rate limiting
│   │   └── security.js              # Security headers
│   │
│   ├── routes/
│   │   └── passwordRoutes.js        # API routes
│   │
│   ├── services/
│   │   ├── hashService.js           # Hashing service
│   │   └── breachService.js         # Breach check service
│   │
│   └── server.js                    # Express server
│
├── tests/
│   ├── unit/
│   │   ├── analyzer.test.js         # Analyzer unit tests
│   │   ├── entropy.test.js          # Entropy unit tests
│   │   └── generator.test.js        # Generator unit tests
│   │
│   └── integration/
│       └── api.test.js              # API integration tests
│
├── .env                             # Environment variables
├── .gitignore                       # Git ignore rules
├── package.json                     # Project dependencies
└── README.md                        # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18 or higher
- npm v8 or higher
- VS Code with Live Server extension

### Installation

**1. Clone or download the project**
```bash
cd Desktop
mkdir PassGuard
cd PassGuard
```

**2. Install dependencies**
```bash
npm install
```

**3. Configure environment**
```bash
# .env file is already configured with defaults
PORT=5000
NODE_ENV=development
BCRYPT_SALT_ROUNDS=12
```

**4. Start the backend server**
```bash
npm run dev
```

**5. Open the frontend**
- Right-click `client/index.html` in VS Code
- Click **Open with Live Server**
- App opens at `http://127.0.0.1:5500`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| POST | `/api/password/analyze` | Analyze password strength |
| POST | `/api/password/hash` | Hash password (SHA-256, SHA-512, bcrypt, HMAC) |
| POST | `/api/password/breach` | Check against breach databases |
| POST | `/api/password/generate` | Generate strong password |

### Example Requests

**Analyze Password:**
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/password/analyze" -Method POST -ContentType "application/json" -Body '{"password": "Hello@1234"}'
```

**Hash Password:**
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/password/hash" -Method POST -ContentType "application/json" -Body '{"password": "Hello@1234"}'
```

**Generate Password:**
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/password/generate" -Method POST -ContentType "application/json" -Body '{"length": 20}'
```

---

## 🧩 Module Breakdown

### Module 1 — User Interface
- Interactive password input field
- Real-time strength meter with color transitions
- Animated SVG score ring (0–100)
- Deep Space Purple & Gold theme

### Module 2 — Password Input & Validation
- Minimum/maximum length validation
- Character type validation
- Real-time input sanitization
- Show/hide password toggle

### Module 3 — Password Complexity Analysis
- 8-point complexity checklist
- Uppercase, lowercase, numbers, special characters
- No repeating characters check
- No sequential patterns check

### Module 4 — Strength Classification
- Weak / Medium / Strong classification
- Weighted scoring algorithm (0–100)
- Visual color indicators (red / yellow / green)

### Module 5 — Feedback & Suggestions
- Contextual improvement suggestions
- Summary message per strength level
- Pattern detection warnings
- Penalty-based scoring system

### Module 6 — Cryptographic Hashing
- SHA-256 via browser Web Crypto API
- SHA-256, SHA-512, bcrypt, HMAC via Node.js
- Demonstrates secure password storage
- Never stores plain text passwords

---

## 🚀 Advanced Features

| Feature | Description |
|---------|-------------|
| 🔐 Entropy Calculation | Measures password randomness in bits |
| ⚡ Password Generator | Cryptographically secure random passwords |
| 📊 Dynamic Strength Meter | Animated bar and ring with color transitions |
| 🛡️ Breach Detection | Checks against known leaked password databases |
| 📈 Security Score | Weighted score out of 100 |
| ⏱️ Crack Time Estimate | Estimates time to crack at 10 billion guesses/sec |

---

## 🔒 Security Features

- **Helmet.js** — Secure HTTP headers
- **CORS** — Cross-origin request control
- **Rate Limiting** — Prevents brute force attacks
- **Input Sanitization** — Prevents injection attacks
- **No Password Storage** — All analysis is stateless
- **bcrypt** — Industry standard password hashing

---

## 🧪 Running Tests
```bash
npm test
```

Tests cover:
- Password length checks
- Character type detection
- Strength classification
- Entropy calculation
- Password generation
- API endpoint validation

---

## 🛠️ Technologies Used

| Technology | Purpose |
|------------|---------|
| HTML5 | Structure |
| CSS3 | Styling & animations |
| JavaScript ES6+ | Frontend logic |
| Node.js | Backend runtime |
| Express.js | Web framework |
| bcryptjs | Password hashing |
| Helmet.js | Security headers |
| express-rate-limit | Rate limiting |
| Jest | Unit testing |
| Web Crypto API | Client-side hashing |

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 🙏 Acknowledgements

- [HaveIBeenPwned](https://haveibeenpwned.com/) — Breach detection concept
- [NIST Password Guidelines](https://pages.nist.gov/800-63-3/) — Password security standards
- [OWASP](https://owasp.org/) — Web security best practices

---

*PassGuard — Developed by Asiya S · 2026*