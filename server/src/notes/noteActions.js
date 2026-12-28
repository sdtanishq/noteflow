const crypto = require('crypto');
const Note = require('../models/Note');
const { findMyNote } = require('./noteController');
const { enhanceNote } = require('./enhanceNote');
const { getImageForPdf, writeNotePdf } = require('./notePdf');

const badLink = { message: 'Invalid or removed link' };

// Pinning and sharing shouldn't change the note's "updated" time
const saveQuietly = note => note.save({ timestamps: false });

const setPin = async (req, res, isPinned) => {
    const note = await findMyNote(req, res);
    if (!note) return;

    if (note.isPinned !== isPinned) {
        note.isPinned = isPinned;
        note.pinnedAt = isPinned ? new Date() : null;
        await saveQuietly(note);
    }

    res.json({
        message: isPinned ? 'Note pinned' : 'Note unpinned',
        isPinned: note.isPinned,
        pinnedAt: note.pinnedAt
    });
};

const pinNote = (req, res) => setPin(req, res, true);

const unpinNote = (req, res) => setPin(req, res, false);

const shareNote = async (req, res) => {
    const note = await findMyNote(req, res);
    if (!note) return;

    if (!note.shareToken) {
        note.shareToken = crypto.randomBytes(16).toString('hex');
        note.sharedAt = new Date();
        await saveQuietly(note);
    }

    res.json({ message: 'Note shared successfully', shareToken: note.shareToken });
};

const stopShareNote = async (req, res) => {
    const note = await findMyNote(req, res);
    if (!note) return;

    note.shareToken = null;
    note.sharedAt = null;
    await saveQuietly(note);

    res.json({ message: 'Sharing stopped' });
};

const getSharedNote = async (req, res) => {
    const { shareToken } = req.params;
    if (!/^[a-f0-9]{32}$/.test(shareToken)) return res.status(404).json(badLink);

    const note = await Note.findOne({ shareToken })
        .select('title description imageUrl user -_id')
        .populate('user', 'name -_id')
        .lean();
    if (!note) return res.status(404).json(badLink);

    const { title, description, imageUrl, user } = note;
    res.set('Cache-Control', 'no-store');
    res.json({ note: { title, description, imageUrl, ownerName: user?.name || 'Someone' } });
};

const enhanceNoteContent = async (req, res) => {
    try {
        const enhanced = await enhanceNote(req.data.title, req.data.description);
        res.json({ message: 'Note enhanced successfully', enhanced });
    } catch (err) {
        console.error(`AI enhance failed: ${err}`);
        res.status(502).json({ message: 'AI enhancement failed, please try again' });
    }
};

// The PDF is still made if the image can't be fetched
const loadPdfImage = async url => {
    if (!url) return null;

    return getImageForPdf(url).catch(err => {
        console.error('PDF image failed:', err);
        return null;
    });
};

const downloadNotePdf = async (req, res) => {
    const note = await findMyNote(req, res);
    if (!note) return;

    const image = await loadPdfImage(note.imageUrl);
    const slug = note.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${slug || 'note'}.pdf"`);
    writeNotePdf(res, note, image, req.query.theme);
};

module.exports = { pinNote, unpinNote, shareNote, stopShareNote, getSharedNote, enhanceNoteContent, downloadNotePdf };