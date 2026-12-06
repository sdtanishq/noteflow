const { z } = require('zod');

const createNoteSchema = z.object({
    title: z
        .string({ message: 'Title is required' })
        .trim()
        .min(1, 'Title is required')
        .max(100, 'Title must be at most 100 characters'),
    description: z
        .string()
        .max(10000, 'Description must be at most 10000 characters')
        .default('')
});

const updateNoteSchema = createNoteSchema.extend({
    removeImage: z
        .stringbool({ error: 'removeImage must be true or false' })
        .default(false)
});

const getNoteSchema = z.object({
    page: z.coerce
        .number({ error: 'Page must be a number' })
        .int('Page must be a whole number')
        .min('Page must be at least 1')
        .default(1),
    limit: z.coerce
        .number({ error: 'Limit must be a number' })
        .int('Limit must be a whole number')
        .min(1, 'Limit must be at least 1')
        .max(50, 'Limit must be at most 50')
        .default(20)
});

const enhanceNoteSchema = z.object({
    title: z
        .string()
        .trim()
        .max(100, 'Title must be at most 100 characters')
        .default(''),
    description: z
        .string({ message: 'Description is required' })
        .trim()
        .min(1, 'Description is required')
        .max(10000, 'Description must be at most 10000 characters')
});

module.exports = { createNoteSchema, updateNoteSchema, getNoteSchema, enhanceNoteSchema }