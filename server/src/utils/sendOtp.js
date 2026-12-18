const crypto = require('crypto');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendOtp = async (user) => {
    const otp = crypto.randomInt(100000, 1000000).toString();

    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    user.otpAttempts = 0;

    await user.save();

    if (process.env.NODE_ENV !== 'production') {
        console.log(`OTP (dev only): ${otp}`);
    }

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: 'Your Noteflow OTP',
        text: `Your OTP is ${otp}. It expires in 5 minutes.`
    });
}

module.exports = sendOtp;