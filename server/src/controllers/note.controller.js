const mongoose = require('mongoose');
const noteModel = require('../models/note.model');
const { createNoteSchema, getNoteSchema, updateNoteSchema } = require('../validators/note.validator');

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

        const total = await noteModel.countDocuments(filter);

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

const updateNote = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid note id'
            });
        }

        const result = updateNoteSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { title, description } = result.data;

        const note = await userModel.findOneAndUpdate(
            {
                id: req.params.id,
                user: req.userId
            },
            { title, description },
            { new: true }
        );

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        res.status(200).json({
            message: 'Note updated successfully',
            note
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const deleteNote = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid note id'
            });
        }

        const note = await noteModel.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        res.status(200).json({
            message: 'Note deleted successfully'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { createNote, getNotes, updateNote, deleteNote }