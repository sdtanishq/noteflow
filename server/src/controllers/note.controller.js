const noteModel = require('../models/note.model');
const { createNoteSchema, getNoteSchema } = require('../validators/note.validator');

const createNote = async (req, res) => {
    try {
        const result = createNoteSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { title, description } = result.data;

        const note = await noteModel.create({
            title,
            description,
            user: req.userId
        });

        res.status(201).json({
            message: 'Note created successfully',
            note
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const getNotes = async (req, res) => {
    try {
        const result = getNoteSchema.safeParse(req.query);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { page, limit } = result.data;
        const filter = { user: req.userId };

        const notes = await noteModel
            .find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();

        const total = noteModel.countDocuments(filter);

        res.status(200).json({
            notes,
            page,
            total,
            hasMore: page * limit < total
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { createNote, getNotes }