const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: req => req.userId ? String(req.userId) : ipKeyGenerator(req.ip),
    handler: (req, res) => res.status(429).json({
        message: 'Too many AI requests, please try again later'
    })
});

module.exports = { aiLimiter }