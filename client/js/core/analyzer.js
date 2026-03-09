// analyzer.js — fixed version (no dynamic imports)
const Analyzer = {
  analyze(password) {
    if (!password || typeof password !== 'string' || password.length === 0) {
      return this.getEmptyResult();
    }

    return {
      password: '***hidden***',
      length: password.length,
      timestamp: new Date().toISOString(),
    };
  },

  getEmptyResult() {
    return {
      password: '',
      length: 0,
      timestamp: null,
    };
  },
};