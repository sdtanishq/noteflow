const userModel = require("../models/user.model");
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const sendOtp = require("../utils/sendOtp");
const setAuthCookie = require("../utils/setAuthCookie");
const sendResetEmail = require("../utils/sendResetEmail");
const { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema, forgotPasswordSchema, resetPasswordSchema, saveProfileSchema, changeEmailSchema } = require("../validators/auth.validator");
const processAvatar = require("../utils/processAvatar");
const { uploadToImageKit, deleteFromImageKit } = require("../utils/imagekit");
const sendProfileEmail = require("../utils/sendProfileEmail");

const register = async (req, res) => {
    try {
        const result = registerSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { name, email, password } = result.data;

        const existingUser = await userModel.findOne({ email });

        if (existingUser && existingUser.isVerified) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = existingUser || new userModel({ email });
        user.name = name;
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
        const result = loginSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { email, password } = result.data;

        const user = await userModel.findOne({ email });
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
        const result = verifyOtpSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }
        const { email, otp } = result.data;

        const user = await userModel.findOne({ email });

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

        const isOtpMatch = await bcrypt.compare(otp, user.otp);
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

const getCurrentUser = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select('name email avatarUrl');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatarUrl: user.avatarUrl
            }
        });
    } catch (err) {
        console.error(err)
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const logout = (req, res) => {
    const isProduction = process.env.NODE_ENV === 'production';

    res.clearCookie('token', {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax'
    });

    res.status(200).json({
        message: 'Logged out successfully'
    });
}

const resendOtp = async (req, res) => {
    try {
        const result = resendOtpSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { email } = result.data;
        const genericResponse = { message: 'OTP sent to your email' };

        const user = await userModel.findOne({ email });

        if (!user || !user.otp) {
            return res.status(200).json(genericResponse);
        }

        const otpSentAt = user.otpExpires - 5 * 60 * 1000;
        if (Date.now() - otpSentAt < 60 * 1000) {
            return res.status(429).json(genericResponse);
        }

        await sendOtp(user);

        res.status(200).json(genericResponse);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

// Only a hash of the token is stored, so a leaked database can't be used to reset passwords
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');

const forgotPassword = async (req, res) => {
    try {
        const result = forgotPasswordSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { email } = result.data;
        const genericResponse = { message: 'Reset link sent' };

        const user = await userModel.findOne({ email });
        if (!user || !user.isVerified) {
            return res.status(200).json(genericResponse);
        }

        const token = crypto.randomBytes(32).toString('hex');
        user.resetToken = hashToken(token);
        user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
        await user.save();

        // A failed email is only logged, so the reply never shows which emails have accounts
        try {
            await sendResetEmail(user.email, `${process.env.CLIENT_URL}/reset-password/${token}`);
        } catch (err) {
            console.error('Reset email failed:', err);
        }

        res.status(200).json(genericResponse);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const resetPassword = async (req, res) => {
    try {
        const result = resetPasswordSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { token, password } = result.data;

        const user = await userModel.findOne({
            resetToken: hashToken(token),
            resetTokenExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired link'
            });
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetToken = undefined;
        user.resetTokenExpires = undefined;
        user.otp = undefined;
        user.otpExpires = undefined;
        user.otpAttempts = 0;
        await user.save();

        res.status(200).json({
            message: 'Password updated successfully'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const updateAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please choose an image'
            });
        }

        const user = await userModel.findById(req.userId);
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        let processed;
        try {
            processed = await processAvatar(req.file.buffer);
        } catch (err) {
            return res.status(400).json({
                message: 'Invalid image file'
            });
        }

        const uploaded = await uploadToImageKit(
            processed.buffer,
            `avatar-${user._id}-${Date.now()}.${processed.extension}`
        );

        const oldFileId = user.avatarFileId;
        user.avatarUrl = uploaded.url;
        user.avatarFileId = uploaded.fileId;
        await user.save();

        // The old photo is removed so storage doesn't fill up
        if (oldFileId) {
            try {
                await deleteFromImageKit(oldFileId);
            } catch (err) {
                console.error('ImageKit delete failed:', err);
            }
        }

        res.status(200).json({
            message: 'Profile photo updated',
            avatarUrl: user.avatarUrl
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

// Checks the sign-up details without creating an account or sending a code
const checkSignup = async (req, res) => {
    try {
        const result = registerSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const existingUser = await userModel.findOne({ email: result.data.email });

        if (existingUser && existingUser.isVerified) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        res.status(200).json({
            message: 'Details look good'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

// Name and photo only. They need your login, and no code.
const saveProfile = async (req, res) => {
    try {
        const result = saveProfileSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { name, removeImage } = result.data;

        const user = await userModel.findById(req.userId);
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        let processed;
        if (req.file) {
            try {
                processed = await processAvatar(req.file.buffer);
            } catch (err) {
                return res.status(400).json({
                    message: 'Invalid image file'
                });
            }
        }

        const oldFileId = user.avatarFileId;
        user.name = name;

        if (processed) {
            const uploaded = await uploadToImageKit(
                processed.buffer,
                `avatar-${user._id}-${Date.now()}.${processed.extension}`
            );
            user.avatarUrl = uploaded.url;
            user.avatarFileId = uploaded.fileId;
        } else if (removeImage) {
            user.avatarUrl = '';
            user.avatarFileId = '';
        }

        await user.save();

        if (oldFileId && oldFileId !== user.avatarFileId) {
            try {
                await deleteFromImageKit(oldFileId);
            } catch (err) {
                console.error('ImageKit delete failed:', err);
            }
        }

        res.status(200).json({
            message: 'Profile saved',
            user: {
                name: user.name,
                email: user.email,
                avatarUrl: user.avatarUrl
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

// Emails a link to the current address, so only the owner of the inbox can change the email
const sendEmailLink = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const token = crypto.randomBytes(32).toString('hex');
        user.emailToken = hashToken(token);
        user.emailTokenExpires = Date.now() + 15 * 60 * 1000;
        await user.save();

        try {
            await sendProfileEmail(user.email, `${process.env.CLIENT_URL}/change-email/${token}`);
        } catch (err) {
            console.error('Change email link failed:', err);
            return res.status(502).json({
                message: 'Could not send the email, please try again'
            });
        }

        res.status(200).json({
            message: 'Link sent',
            email: user.email
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

// The link proves you own the inbox, so this route needs no login. Mistakes keep the link usable.
const changeEmail = async (req, res) => {
    try {
        const result = changeEmailSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { token, email } = result.data;

        const user = await userModel.findOne({
            emailToken: hashToken(token),
            emailTokenExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired link'
            });
        }

        if (email === user.email) {
            return res.status(400).json({
                message: 'This is already your email'
            });
        }

        if (await userModel.findOne({ email, isVerified: true })) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // An abandoned sign-up with this email would block the change
        await userModel.deleteOne({ email, isVerified: false });

        user.email = email;
        user.emailToken = undefined;
        user.emailTokenExpires = undefined;
        user.otp = undefined;
        user.otpExpires = undefined;
        user.otpAttempts = 0;
        await user.save();

        res.status(200).json({
            message: 'Email updated successfully'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { register, login, verifyOtp, getCurrentUser, logout, resendOtp, forgotPassword, resetPassword, updateAvatar, checkSignup, saveProfile, sendEmailLink, changeEmail };