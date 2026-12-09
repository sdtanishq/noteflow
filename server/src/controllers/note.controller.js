const mongoose = require('mongoose');
const noteModel = require('../models/note.model');
const { createNoteSchema, getNoteSchema, updateNoteSchema, enhanceNoteSchema } = require('../validators/note.validator');
const processImage = require('../utils/processImage');
const { uploadToImageKit, deleteFromImageKit } = require('../utils/imagekit');
const { enhanceNote } = require('../utils/enhanceNote');
const crypto = require('crypto');
const { getImageForPdf, writeNotePdf } = require('../utils/notePdf');

const createNote = async (req, res) => {
    try {
        const result = createNoteSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { title, description } = result.data;

        let imageUrl = '';
        let imageFileId = '';

        if (req.file) {
            let processed;
            try {
                processed = await processImage(req.file.buffer, req.file.mimetype);
            } catch (err) {
                return res.status(400).json({
                    message: 'Invalid image file'
                });
            }

            const uploaded = await uploadToImageKit(
                processed.buffer,
                `note-${Date.now()}.${processed.extension}`
            );

            imageUrl = uploaded.url;
            imageFileId = uploaded.fileId;
        }

        const note = await noteModel.create({
            title,
            description,
            imageUrl,
            imageFileId,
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
            .sort({ isPinned: -1, pinnedAt: 1, createdAt: -1 })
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

        const { title, description, removeImage } = result.data;

        const note = await noteModel.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        const oldFileId = note.imageFileId;

        if (req.file) {
            let processed;
            try {
                processed = await processImage(req.file.buffer, req.file.mimetype);
            } catch (err) {
                return res.status(400).json({
                    message: 'Invalid image file'
                });
            }

            const uploaded = await uploadToImageKit(
                processed.buffer,
                `note-${Date.now()}.${processed.extension}`
            );

            note.imageUrl = uploaded.url;
            note.imageFileId = uploaded.fileId;

        } else if (removeImage) {
            note.imageUrl = '';
            note.imageFileId = '';
        }

        note.title = title;
        note.description = description;
        await note.save();

        if (oldFileId && oldFileId !== note.imageFileId) {
            try {
                await deleteFromImageKit(oldFileId);
            } catch (err) {
                console.error('ImageKit delete failed:', err);
            }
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

        if (note.imageFileId) {
            try {
                await deleteFromImageKit(note.imageFileId);
            } catch (err) {
                console.error(`ImageKit delete failed: ${err}`);
            }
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

const enhanceNoteContent = async (req, res) => {
    const result = enhanceNoteSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            message: result.error.issues[0].message
        });
    }

    const { title, description } = result.data;

    try {
        const enhanced = await enhanceNote(title, description);

        res.status(200).json({
            message: 'Note enhanced successfully',
            enhanced
        });
    } catch (err) {
        console.error(`AI enhance failed: ${err}`);
        res.status(502).json({
            message: 'AI enhancement failed, please try again'
        });
    }
}

const shareNote = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid note id'
            });
        }

        const note = await noteModel.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        if (!note.shareToken) {
            note.shareToken = crypto.randomBytes(16).toString('hex');
            note.sharedAt = new Date();
            await note.save({ timestamps: false });
        }

        res.status(200).json({
            message: 'Note shared successfully',
            shareToken: note.shareToken
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const stopShareNote = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid note id'
            });
        }

        const note = await noteModel.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        note.shareToken = null;
        note.sharedAt = null;
        await note.save({ timestamps: false });

        res.status(200).json({
            message: 'Sharing stopped'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const downloadNotePdf = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid note id'
            });
        }

        const note = await noteModel
            .findOne({
                _id: req.params.id,
                user: req.userId
            })
            .select('title description imageUrl')
            .lean();

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        let image = null;
        if (note.imageUrl) {
            try {
                image = await getImageForPdf(note.imageUrl);
            } catch (err) {
                console.error('PDF image failed:', err);
            }
        }

        const fileName = note.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 50) || 'note';

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}.pdf"`);

        writeNotePdf(res, note, image);

    } catch (err) {
        console.error(err);
        if (res.headersSent) {
            return res.end();
        }
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const pinNote = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid note id'
            });
        }

        const note = await noteModel.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        if (!note.isPinned) {
            note.isPinned = true;
            note.pinnedAt = new Date();
            await note.save({ timestamps: false });
        }

        res.status(200).json({
            message: 'Note pinned',
            isPinned: note.isPinned,
            pinnedAt: note.pinnedAt
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

const unpinNote = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid note id'
            });
        }

        const note = await noteModel.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!note) {
            return res.status(404).json({
                message: 'Note not found'
            });
        }

        if (note.isPinned) {
            note.isPinned = false;
            note.pinnedAt = null;
            await note.save({ timestamps: false });
        }

        res.status(200).json({
            message: 'Note unpinned',
            isPinned: note.isPinned,
            pinnedAt: note.pinnedAt
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { createNote, getNotes, updateNote, deleteNote, enhanceNoteContent, shareNote, stopShareNote, downloadNotePdf, pinNote, unpinNote }