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
        .max(50, 'Name must be at most 20 characters'),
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
    otp: z.coerce.string().regex(/^\d{4}$/, 'OTP must be 4 digits')
});

const resendOtpSchema = z.object({
    email: emailSchema
});

module.exports = { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema }