const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const limit = (minutes, max, message, extra = {}) => rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ message }),
    ...extra
});

const onlyFailures = { skipSuccessfulRequests: true };

module.exports = {
    aiLimiter: limit(15, 20, 'Too many AI requests, please try again later', {
        keyGenerator: req => req.userId ? String(req.userId) : ipKeyGenerator(req.ip)
    }),
    loginLimiter: limit(15, 10, 'Too many login attempts, please try again later', onlyFailures),
    registerLimiter: limit(60, 10, 'Too many registration attempts, please try again later'),
    verifyOtpLimiter: limit(15, 10, 'Too many OTP attempts, please try again later', onlyFailures),
    resendOtpLimiter: limit(15, 5, 'Too many OTP requests, please try again later'),
    forgotPasswordLimiter: limit(15, 5, 'Too many reset requests, please try again later'),
    resetPasswordLimiter: limit(15, 10, 'Too many attempts, please try again later', onlyFailures),
    checkSignupLimiter: limit(60, 30, 'Too many attempts, please try again later')
};