const userModel = require("../models/user.model");
const bcrypt = require('bcrypt');
const { sendOtp } = require("../utils/sendOtp");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,64}$/;

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const sanitizedEmail = email.trim().toLowerCase();

        if (!emailRegex.test(sanitizedEmail)) {
            return res.status(400).json({
                message: 'Invalid email format'
            });
        }

        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                message: 'Password must be 8-64 characters with uppercase, lowercase, number and special character'
            });
        }

        const existingUser = await userModel.findOne({ email: sanitizedEmail });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = existingUser || new userModel({ email: sanitizedEmail });
        user.name = username.trim();
        user.password = hashedPassword;

        await sendOtp(user);

        res.status(201).json({
            message: 'OTP sent to your email',
            email: user.email
        });
        
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { register };