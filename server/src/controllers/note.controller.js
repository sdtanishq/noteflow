const noteModel = require('../models/note.model');
const { createNoteSchema } = require('../validators/note.validator');

const createNote = async (req, res) => {
    try {
        const result = createNoteSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { title, description } = result.body;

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

module.exports = { createNote }