const express = require('express');
const { register, login, verifyOtp } = require('../controllers/auth.controller');

const router = express.Router();

router.get('/', (req, res) => {
    res.status(200).json({
        message: 'Server is running'
    });
});

router.post('/register', register);
router.post('/login', login);
router.post('/verify-otp', verifyOtp);

module.exports = router;