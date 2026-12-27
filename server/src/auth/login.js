const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendOtpEmail } = require('../services/email');

const MINUTE = 60 * 1000;
const otpSent = { message: 'OTP sent to your email' };

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
});

const isTaken = user => Boolean(user && user.isVerified);

const sendOtp = async user => {
    const otp = crypto.randomInt(100000, 1000000).toString();

    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpires = Date.now() + 5 * MINUTE;
    user.otpAttempts = 0;
    await user.save();

    await sendOtpEmail(user.email, otp);
};

const checkSignup = async (req, res) => {
    const user = await User.findOne({ email: req.data.email });
    if (isTaken(user)) return res.status(409).json({ message: 'Email already registered' });

    res.json({ message: 'Details look good' });
};

const register = async (req, res) => {
    const { name, email, password } = req.data;
    const existing = await User.findOne({ email });
    if (isTaken(existing)) return res.status(409).json({ message: 'Email already registered' });

    // An unfinished sign-up is reused instead of creating a duplicate
    const user = existing || new User({ email });
    user.name = name;
    user.password = await bcrypt.hash(password, 10);
    await sendOtp(user);

    res.status(201).json({ ...otpSent, email: user.email });
};

const login = async (req, res) => {
    const { email, password } = req.data;
    const user = await User.findOne({ email });
    const passwordMatches = user && await bcrypt.compare(password, user.password);
    if (!passwordMatches) return res.status(401).json({ message: 'Invalid credentials' });

    await sendOtp(user);
    res.json({ ...otpSent, email: user.email });
};

const verifyOtp = async (req, res) => {
    const { email, otp } = req.data;
    const user = await User.findOne({ email });

    if (!user || !user.otp || user.otpExpires < Date.now()) {
        return res.status(400).json({ message: 'OTP expired or invalid' });
    }
    if (user.otpAttempts >= 5) {
        return res.status(429).json({ message: 'Too many attempts. Please request a new OTP' });
    }
    if (!await bcrypt.compare(otp, user.otp)) {
        user.otpAttempts += 1;
        await user.save();
        return res.status(400).json({ message: 'Incorrect OTP' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * MINUTE });
    res.json({
        message: 'OTP verified successfully',
        user: { id: user._id, name: user.name, email: user.email }
    });
};

const resendOtp = async (req, res) => {
    const user = await User.findOne({ email: req.data.email });
    // Same reply for unknown emails, so accounts can't be discovered
    if (!user || !user.otp) return res.json(otpSent);

    const sentAt = user.otpExpires - 5 * MINUTE;
    if (Date.now() - sentAt < MINUTE) return res.status(429).json(otpSent);

    await sendOtp(user);
    res.json(otpSent);
};

const logout = (req, res) => {
    res.clearCookie('token', cookieOptions());
    res.json({ message: 'Logged out successfully' });
};

module.exports = { checkSignup, register, login, verifyOtp, resendOtp, logout };