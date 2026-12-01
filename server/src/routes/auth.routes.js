const express = require('express');
const { register } = require('../controllers/auth.controller');

const router = express.Router();

router.get('/', (req, res) => {
    res.status(200).json({
        message: 'Server is running'
    });
});

router.post('/register', register);

module.exports = router;