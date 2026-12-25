const express = require('express');
const { register, login, verifyOtp, getCurrentUser, logout, resendOtp, forgotPassword, resetPassword, updateAvatar, checkSignup, sendProfileLink, getProfile, saveProfile, verifyProfileOtp, resendProfileOtp } = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { loginLimiter, registerLimiter, verifyOtpLimiter, resendOtpLimiter, forgotPasswordLimiter, resetPasswordLimiter, checkSignupLimiter } = require('../middlewares/rateLimit.middleware');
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
router.post('/check-signup', checkSignupLimiter, checkSignup);
router.post('/profile/link', authMiddleware, forgotPasswordLimiter, sendProfileLink);
router.get('/profile/:token', authMiddleware, getProfile);
router.put('/profile/:token', authMiddleware, resetPasswordLimiter, uploadImage, saveProfile);
router.post('/profile/verify-otp', authMiddleware, verifyOtpLimiter, verifyProfileOtp);
router.post('/profile/resend-otp', authMiddleware, resendOtpLimiter, resendProfileOtp);

module.exports = router;