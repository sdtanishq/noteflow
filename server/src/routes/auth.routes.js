const express = require('express');
const { register, login, verifyOtp, getCurrentUser, logout, resendOtp } = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', (req, res) => {
    res.status(200).json({
        message: 'Server is running'
    });
});

router.post('/register', register);
router.post('/login', login);
router.post('/verify-otp', verifyOtp);
router.get('/check-auth', authMiddleware, getCurrentUser);
router.post('/logout', logout);
router.post('/resend-otp', resendOtp);

module.exports = router;