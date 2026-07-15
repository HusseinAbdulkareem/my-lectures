const { rateLimit } = require("express-rate-limit");

const rateLimitHandler = (req, res) =>
  res.status(429).json({
    success: false,
    statusCode: 429,
    message: "Too many authentication attempts. Please try again later.",
    errors: [],
  });

const createAuthLimiter = ({ windowMs, limit, skipSuccessfulRequests = false }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler: rateLimitHandler,
  });

const loginLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});

const registerLimiter = createAuthLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
});

const refreshLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
});

const logoutLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
});

const passwordResetLimiter = createAuthLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
});

module.exports = { loginLimiter, registerLimiter, refreshLimiter, logoutLimiter, passwordResetLimiter };
