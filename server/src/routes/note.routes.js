const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const { createNote, getNotes, updateNote, deleteNote, enhanceNoteContent, shareNote, stopShareNote, downloadNotePdf, pinNote, unpinNote } = require('../controllers/note.controller');
const uploadImage = require('../middlewares/upload.middleware');
const { aiLimiter } = require('../middlewares/rateLimit.middleware');

const router = express.Router();

router.post('/', authMiddleware, uploadImage, createNote);
router.get('/', authMiddleware, getNotes);
router.put('/:id', authMiddleware, uploadImage, updateNote);
router.delete('/:id', authMiddleware, deleteNote);
router.post('/enhance', authMiddleware, aiLimiter, enhanceNoteContent);
router.post('/:id/share', authMiddleware, shareNote);
router.delete('/:id/share', authMiddleware, stopShareNote);
router.get('/:id/pdf', authMiddleware, downloadNotePdf);
router.post('/:id/pin', authMiddleware, pinNote);
router.delete('/:id/pin', authMiddleware, unpinNote);

module.exports = router