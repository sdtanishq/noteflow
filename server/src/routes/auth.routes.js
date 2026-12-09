const express = require('express');
const { register, login, verifyOtp, getCurrentUser, logout, resendOtp } = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { loginLimiter, registerLimiter, verifyOtpLimiter, resendOtpLimiter } = require('../middlewares/rateLimit.middleware');

const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/verify-otp', verifyOtpLimiter, verifyOtp);
router.get('/check-auth', authMiddleware, getCurrentUser);
router.post('/logout', logout);
router.post('/resend-otp', resendOtpLimiter, resendOtp);

module.exports = router;