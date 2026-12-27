const bcrypt = require('bcrypt');
const crypto = require('crypto');
const User = require('../models/User');
const { sendResetEmail, sendChangeEmailLink } = require('../services/email');

const invalidLink = { message: 'Invalid or expired link' };

// A leaked database can't be used to replay links because only the hash is stored
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');

const createLinkToken = () => {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = Date.now() + 15 * 60 * 1000;

    return { token, hash: hashToken(token), expires };
};

const clearOtp = user => {
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
};

const forgotPassword = async (req, res) => {
    const reply = { message: 'Reset link sent' };
    const user = await User.findOne({ email: req.data.email });
    if (!user || !user.isVerified) return res.json(reply);

    const { token, hash, expires } = createLinkToken();
    user.resetToken = hash;
    user.resetTokenExpires = expires;
    await user.save();

    // Only logged, so the reply never shows which emails have accounts
    try {
        await sendResetEmail(user.email, `${process.env.CLIENT_URL}/reset-password/${token}`);
    } catch (err) {
        console.error('Reset email failed:', err);
    }

    res.json(reply);
};

const resetPassword = async (req, res) => {
    const { token, password } = req.data;
    const user = await User.findOne({
        resetToken: hashToken(token),
        resetTokenExpires: { $gt: Date.now() }
    });
    if (!user) return res.status(400).json(invalidLink);

    user.password = await bcrypt.hash(password, 10);
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    clearOtp(user);
    await user.save();

    res.json({ message: 'Password updated successfully' });
};

const sendEmailLink = async (req, res) => {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { token, hash, expires } = createLinkToken();
    user.emailToken = hash;
    user.emailTokenExpires = expires;
    await user.save();

    try {
        await sendChangeEmailLink(user.email, `${process.env.CLIENT_URL}/change-email/${token}`);
    } catch (err) {
        console.error('Change email link failed:', err);
        return res.status(502).json({ message: 'Could not send the email, please try again' });
    }

    res.json({ message: 'Link sent', email: user.email });
};

// No login needed: opening the link proves inbox ownership
const changeEmail = async (req, res) => {
    const { token, email } = req.data;
    const user = await User.findOne({
        emailToken: hashToken(token),
        emailTokenExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json(invalidLink);
    if (email === user.email) return res.status(400).json({ message: 'This is already your email' });
    if (await User.findOne({ email, isVerified: true })) {
        return res.status(409).json({ message: 'Email already registered' });
    }

    // An abandoned sign-up with this email would block the change
    await User.deleteOne({ email, isVerified: false });

    user.email = email;
    user.emailToken = undefined;
    user.emailTokenExpires = undefined;
    clearOtp(user);
    await user.save();

    res.json({ message: 'Email updated successfully' });
};

module.exports = { createLinkToken, hashToken, forgotPassword, resetPassword, sendEmailLink, changeEmail };