const { z } = require('zod');

const email = z
    .string({ message: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Invalid email format');

const name = z
    .string('Name is required')
    .trim()
    .min(3, 'Name must be at least 3 characters')
    .max(20, 'Name must be at most 20 characters');

const password = z
    .string({ message: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password must be at most 64 characters')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/\d/, 'Password must contain a number')
    .regex(/[^A-Za-z\d\s]/, 'Password must contain a special character');

const linkToken = z.string().regex(/^[a-f0-9]{64}$/, 'Invalid or expired link');

const title = z.string().trim().max(100, 'Title must be at most 100 characters');

const note = z.object({
    title: z
        .string({ message: 'Title is required' })
        .trim()
        .min(1, 'Title is required')
        .max(100, 'Title must be at most 100 characters'),
    description: z.string().max(3000, 'Description must be at most 3000 characters').default('')
});

const pageNumber = label => z.coerce
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(1, `${label} must be at least 1`);

module.exports = {
    register: z.object({ name, email, password }),
    login: z.object({
        email,
        password: z.string({ message: 'Password is required' }).min(1, 'Password is required')
    }),
    verifyOtp: z.object({
        email,
        otp: z.coerce.string().regex(/^\d{6}$/, 'OTP must be 6 digits')
    }),
    emailOnly: z.object({ email }),
    resetPassword: z.object({ token: linkToken, password }),
    saveProfile: z.object({ name, removeImage: z.stringbool().default(false) }),
    changeEmail: z.object({ token: linkToken, email }),
    deleteAccount: z.object({ token: linkToken, email }),

    createNote: note,
    updateNote: note.extend({
        removeImage: z.stringbool({ error: 'removeImage must be true or false' }).default(false)
    }),
    getNotes: z.object({
        page: pageNumber('Page').default(1),
        limit: pageNumber('Limit').max(50, 'Limit must be at most 50').default(20)
    }),
    enhanceNote: z.object({
        title: title.default(''),
        description: z
            .string({ message: 'Description is required' })
            .trim()
            .min(1, 'Description is required')
            .max(3000, 'Description must be at most 3000 characters')
    })
};