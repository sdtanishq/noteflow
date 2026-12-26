const express = require('express');
const { register, login, verifyOtp, getCurrentUser, logout, resendOtp, forgotPassword, resetPassword, updateAvatar, checkSignup, saveProfile, sendEmailLink, changeEmail } = require('../controllers/auth.controller');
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
router.put('/profile', authMiddleware, uploadImage, saveProfile);
router.post('/email-link', authMiddleware, forgotPasswordLimiter, sendEmailLink);
router.post('/change-email', resetPasswordLimiter, changeEmail);

module.exports = router;