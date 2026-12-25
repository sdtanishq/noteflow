const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    otp: {
        type: String
    },
    otpExpires: {
        type: Date
    },
    otpAttempts: {
        type: Number, default: 0
    },
    resetToken: {
        type: String
    },
    resetTokenExpires: {
        type: Date
    },
    avatarUrl: {
        type: String,
        default: ''
    },
    avatarFileId: {
        type: String,
        default: ''
    },
    profileToken: {
        type: String
    },
    profileTokenExpires: {
        type: Date
    },
    pendingEmail: {
        type: String
    },
    pendingPassword: {
        type: String
    },
    profileOtp: {
        type: String
    },
    profileOtpExpires: {
        type: Date
    },
    profileOtpAttempts: {
        type: Number, default: 0
    }
}, { timestamps: true });

const userModel = mongoose.model('User', userSchema);

module.exports = userModel;