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

module.exports = { createNoteSchema }