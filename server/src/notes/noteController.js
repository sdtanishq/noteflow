const mongoose = require('mongoose');
const Note = require('../models/Note');
const { processNoteImage, saveImage, deleteImage } = require('../services/images');

const invalidImage = { message: 'Invalid image file' };

const noteNotFound = res => res.status(404).json({ message: 'Note not found' });

// Replies with the error itself and returns null, so callers only need to stop
const findMyNote = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(400).json({ message: 'Invalid note id' });
        return null;
    }

    const note = await Note.findOne({ _id: req.params.id, user: req.userId });
    if (!note) noteNotFound(res);

    return note;
};

const createNote = async (req, res) => {
    let uploaded = { url: '', fileId: '' };

    if (req.file) {
        const image = await processNoteImage(req.file.buffer);
        if (!image) return res.status(400).json(invalidImage);
        uploaded = await saveImage(image, 'note');
    }

    const note = await Note.create({
        title: req.data.title,
        description: req.data.description,
        imageUrl: uploaded.url,
        imageFileId: uploaded.fileId,
        user: req.userId
    });

    res.status(201).json({ message: 'Note created successfully', note });
};

const getNotes = async (req, res) => {
    const { page, limit } = req.data;
    const filter = { user: req.userId };

    const [notes, total] = await Promise.all([
        Note.find(filter)
            .sort({ isPinned: -1, pinnedAt: 1, createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        Note.countDocuments(filter)
    ]);

    res.json({ notes, page, total, hasMore: page * limit < total });
};

const updateNote = async (req, res) => {
    const { title, description, removeImage } = req.data;
    const note = await findMyNote(req, res);
    if (!note) return;

    const oldFileId = note.imageFileId;

    if (req.file) {
        const image = await processNoteImage(req.file.buffer);
        if (!image) return res.status(400).json(invalidImage);

        const uploaded = await saveImage(image, 'note');
        note.imageUrl = uploaded.url;
        note.imageFileId = uploaded.fileId;
    } else if (removeImage) {
        note.imageUrl = '';
        note.imageFileId = '';
    }

    note.title = title;
    note.description = description;
    await note.save();

    if (oldFileId !== note.imageFileId) await deleteImage(oldFileId);

    res.json({ message: 'Note updated successfully', note });
};

const deleteNote = async (req, res) => {
    const note = await findMyNote(req, res);
    if (!note) return;

    await note.deleteOne();
    await deleteImage(note.imageFileId);

    res.json({ message: 'Note deleted successfully' });
};

module.exports = { findMyNote, createNote, getNotes, updateNote, deleteNote };