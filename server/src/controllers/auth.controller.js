const userModel = require("../models/user.model");
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const sendOtp = require("../utils/sendOtp");
const setAuthCookie = require("../utils/setAuthCookie");
const sendResetEmail = require("../utils/sendResetEmail");
const { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema, forgotPasswordSchema, resetPasswordSchema, profileSchema, profileOtpSchema } = require("../validators/auth.validator");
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

// The link must belong to the logged-in account, be unexpired, and match the stored hash
const findByProfileLink = (userId, token) => {
    if (!/^[a-f0-9]{64}$/.test(token)) return null;

    return userModel.findOne({
        _id: userId,
        profileToken: hashToken(token),
        profileTokenExpires: { $gt: Date.now() }
    });
};

const sendProfileLink = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const token = crypto.randomBytes(32).toString('hex');
        user.profileToken = hashToken(token);
        user.profileTokenExpires = Date.now() + 15 * 60 * 1000;
        await user.save();

        try {
            await sendProfileEmail(user.email, `${process.env.CLIENT_URL}/profile/${token}`);
        } catch (err) {
            console.error('Profile email failed:', err);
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

// The profile page calls this first, to check the link and fill in the form
const getProfile = async (req, res) => {
    try {
        const user = await findByProfileLink(req.userId, req.params.token);
        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired link'
            });
        }

        res.status(200).json({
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

const saveProfile = async (req, res) => {
    try {
        const result = profileSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { name, email, password, removeImage } = result.data;

        const user = await findByProfileLink(req.userId, req.params.token);
        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired link'
            });
        }

        // Mistakes return here, so the link stays usable
        if (password) {
            const check = registerSchema.shape.password.safeParse(password);
            if (!check.success) {
                return res.status(400).json({
                    message: check.error.issues[0].message
                });
            }
        }

        const emailChanged = email !== user.email;
        if (emailChanged && await userModel.findOne({ email, isVerified: true })) {
            return res.status(409).json({
                message: 'Email already registered'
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

        // Name and photo are saved now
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

        // A new email or password is held until the code is entered
        user.pendingEmail = emailChanged ? email : undefined;
        user.pendingPassword = password ? await bcrypt.hash(password, 10) : undefined;

        const needsCode = emailChanged || Boolean(password);
        const sentTo = emailChanged ? email : user.email;

        if (needsCode) {
            await sendOtp(user, { prefix: 'profileOtp', to: sentTo });
        }

        // The link is used up only after everything worked
        user.profileToken = undefined;
        user.profileTokenExpires = undefined;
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
            needsCode,
            sentTo: needsCode ? sentTo : undefined,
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

const verifyProfileOtp = async (req, res) => {
    try {
        const result = profileOtpSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const user = await userModel.findById(req.userId);

        if (!user || !user.profileOtp || user.profileOtpExpires < Date.now()) {
            return res.status(400).json({
                message: 'OTP expired or invalid'
            });
        }

        if (user.profileOtpAttempts >= 5) {
            return res.status(429).json({
                message: 'Too many attempts. Please request a new OTP'
            });
        }

        const isOtpMatch = await bcrypt.compare(result.data.otp, user.profileOtp);
        if (!isOtpMatch) {
            user.profileOtpAttempts += 1;
            await user.save();
            return res.status(400).json({
                message: 'Incorrect OTP'
            });
        }

        // Now the held changes are applied
        if (user.pendingEmail) {
            // An abandoned, unverified signup with this email would block the change
            await userModel.deleteOne({ email: user.pendingEmail, isVerified: false });
            user.email = user.pendingEmail;
        }
        if (user.pendingPassword) user.password = user.pendingPassword;

        user.pendingEmail = undefined;
        user.pendingPassword = undefined;
        user.profileOtp = undefined;
        user.profileOtpExpires = undefined;
        user.profileOtpAttempts = 0;

        try {
            await user.save();
        } catch (err) {
            if (err.code === 11000) {
                return res.status(409).json({
                    message: 'Email already registered'
                });
            }
            throw err;
        }

        res.status(200).json({
            message: 'Profile updated',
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

const resendProfileOtp = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);

        if (!user || !user.profileOtp) {
            return res.status(400).json({
                message: 'Nothing to verify'
            });
        }

        const sentAt = user.profileOtpExpires - 5 * 60 * 1000;
        if (Date.now() - sentAt < 60 * 1000) {
            return res.status(429).json({
                message: 'Please wait before requesting a new code'
            });
        }

        await sendOtp(user, { prefix: 'profileOtp', to: user.pendingEmail || user.email });

        res.status(200).json({
            message: 'OTP sent'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { register, login, verifyOtp, getCurrentUser, logout, resendOtp, forgotPassword, resetPassword, updateAvatar, checkSignup, sendProfileLink, getProfile, saveProfile, verifyProfileOtp, resendProfileOtp };