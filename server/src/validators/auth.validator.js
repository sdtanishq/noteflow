const { z } = require('zod');

const emailSchema = z
    .string({ message: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Invalid email format');

const registerSchema = z.object({
    name: z
        .string('Name is required')
        .trim()
        .min(3, 'Name must be at least 3 characters')
        .max(20, 'Name must be at most 20 characters'),
    email: emailSchema,
    password: z
        .string({ message: 'Password is required' })
        .min(8, 'Password must be at least 8 characters')
        .max(64, 'Password must be at most 64 characters')
        .regex(/[a-z]/, 'Password must contain a lowercase letter')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/\d/, 'Password must contain a number')
        .regex(/[^A-Za-z\d\s]/, 'Password must contain a special character')
});

const loginSchema = z.object({
    email: emailSchema,
    password: z.string({
        message: 'Password is required'
    }).min(1, 'Password is required')
});

const verifyOtpSchema = z.object({
    email: emailSchema,
    otp: z.coerce.string().regex(/^\d{6}$/, 'OTP must be 6 digits')
});

const resendOtpSchema = z.object({
    email: emailSchema
});

const forgotPasswordSchema = z.object({
    email: emailSchema
});

const resetPasswordSchema = z.object({
    token: z.string().regex(/^[a-f0-9]{64}$/, 'Invalid or expired link'),
    password: registerSchema.shape.password
});

const saveProfileSchema = z.object({
    name: registerSchema.shape.name,
    removeImage: z.stringbool().default(false)
});

const changeEmailSchema = z.object({
    token: z.string().regex(/^[a-f0-9]{64}$/, 'Invalid or expired link'),
    email: emailSchema
});

module.exports = { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema, forgotPasswordSchema, resetPasswordSchema, saveProfileSchema, changeEmailSchema }