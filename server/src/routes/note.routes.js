const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const { createNote, getNotes, updateNote, deleteNote } = require('../controllers/note.controller');
const uploadImage = require('../middlewares/upload.middleware');

const router = express.Router();

router.post('/', authMiddleware, uploadImage, createNote);
router.get('/', authMiddleware, getNotes);
router.put('/:id', authMiddleware, uploadImage, updateNote);
router.delete('/:id', authMiddleware, deleteNote);

module.exports = router