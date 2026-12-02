const userModel = require("../models/user.model");
const bcrypt = require('bcrypt');
const sendOtp = require("../utils/sendOtp");
const setAuthCookie = require("../utils/setAuthCookie");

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

        if (existingUser && existingUser.isVerified) {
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

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            })
        }

        const sanitizedEmail = email.trim().toLowerCase();

        const user = await userModel.findOne({ email: sanitizedEmail });
        if (!user) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        await sendOtp(user);

        res.status(200).json({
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

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            });
        }

        const user = await userModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user || !user.otp || user.otpExpires < Date.now()) {
            return res.status(400).json({
                message: 'OTP expired or invalid'
            });
        }

        if (user.otpAttempts >= 5) {
            return res.status(429).json({
                message: 'Too many attempts. Please request a new OTP'
            });
        }

        const isOtpMatch = await bcrypt.compare(String(otp), user.otp);
        if (!isOtpMatch) {
            user.otpAttempts += 1;
            await user.save();
            return res.status(400).json({
                message: 'Incorrect OTP'
            });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        user.otpAttempts = 0;
        await user.save();

        setAuthCookie(res, user._id);

        res.status(200).json({
            message: 'OTP verified successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { register, login, verifyOtp };