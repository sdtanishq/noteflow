const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const { createNote, getNotes } = require('../controllers/note.controller');

const router = express.Router();

router.post('/', authMiddleware, createNote);
router.get('/', authMiddleware, getNotes);

module.exports = router