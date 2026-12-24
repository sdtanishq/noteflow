const express = require('express');
const { register, login, verifyOtp, getCurrentUser, logout, resendOtp, forgotPassword, resetPassword, updateAvatar } = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { loginLimiter, registerLimiter, verifyOtpLimiter, resendOtpLimiter, forgotPasswordLimiter, resetPasswordLimiter } = require('../middlewares/rateLimit.middleware');
const uploadImage = require('../middlewares/upload.middleware');

const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/verify-otp', verifyOtpLimiter, verifyOtp);
router.get('/check-auth', authMiddleware, getCurrentUser);
router.post('/logout', logout);
router.post('/resend-otp', resendOtpLimiter, resendOtp);
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword);
router.post('/reset-password', resetPasswordLimiter, resetPassword);
router.put('/avatar', authMiddleware, uploadImage, updateAvatar);

module.exports = router;