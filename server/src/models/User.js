const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isVerified: { type: Boolean, default: false },

    otp: String,
    otpExpires: Date,
    otpAttempts: { type: Number, default: 0 },

    resetToken: String,
    resetTokenExpires: Date,
    emailToken: String,
    emailTokenExpires: Date,
    deleteToken: String,
    deleteTokenExpires: Date,

    avatarUrl: { type: String, default: '' },
    avatarFileId: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);