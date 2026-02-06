const rateLimit = require('express-rate-limit');

class RateLimiter {
  constructor() {
    if (RateLimiter.instance) {
      return RateLimiter.instance;
    }

    this.enabled = process.env.RATE_LIMIT_ENABLED === 'true';
    RateLimiter.instance = this;
  }

  getCreateLimiter() {
    return rateLimit({
      windowMs: 60 * 1000,
      max: parseInt(process.env.RATE_LIMIT_CREATE) || 10,
      message: {
        success: false,
        error: 'Too many requests. Try again in 1 minute.'
      },
      standardHeaders: true,
      legacyHeaders: false,
      skip: () => !this.enabled
    });
  }

  getRedirectLimiter() {
    return rateLimit({
      windowMs: 60 * 1000,
      max: parseInt(process.env.RATE_LIMIT_REDIRECT) || 100,
      message: {
        success: false,
        error: 'Too many requests. Try again in 1 minute.'
      },
      standardHeaders: true,
      legacyHeaders: false,
      skip: () => !this.enabled
    });
  }

  getGlobalLimiter() {
    return rateLimit({
      windowMs: 60 * 1000,
      max: parseInt(process.env.RATE_LIMIT_GLOBAL) || 200,
      message: {
        success: false,
        error: 'Request limit exceeded.'
      },
      standardHeaders: true,
      legacyHeaders: false,
      skip: () => !this.enabled
    });
  }

  static getInstance() {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter();
    }
    return RateLimiter.instance;
  }
}

module.exports = RateLimiter;
