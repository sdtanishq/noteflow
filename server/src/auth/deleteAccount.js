const User = require('../models/User');
const Note = require('../models/Note');
const { createLinkToken, hashToken } = require('./emailLinks');
const { sendDeleteLink } = require('../services/email');
const { deleteImage } = require('../services/images');

const invalidLink = { message: 'Invalid or expired link' };

const findByLink = token => User.findOne({
    deleteToken: hashToken(token),
    deleteTokenExpires: { $gt: Date.now() }
});

const sendLink = async (req, res) => {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { token, hash, expires } = createLinkToken();
    user.deleteToken = hash;
    user.deleteTokenExpires = expires;
    await user.save();

    try {
        await sendDeleteLink(user.email, `${process.env.CLIENT_URL}/delete-account/${token}`);
    } catch (err) {
        console.error('Delete account link failed:', err);
        return res.status(502).json({ message: 'Could not send the email, please try again' });
    }

    res.json({ message: 'Link sent', email: user.email });
};

// Only reads, because email scanners may open links on their own
const checkLink = async (req, res) => {
    const user = await findByLink(req.params.token);
    if (!user) return res.status(400).json(invalidLink);

    res.json({ email: user.email });
};

const removeNotes = async userId => {
    const notes = await Note.find({ user: userId }).select('imageFileId').lean();
    for (const note of notes) await deleteImage(note.imageFileId);

    await Note.deleteMany({ user: userId });
};

const deleteAccount = async (req, res) => {
    const { token, email } = req.data;
    const user = await findByLink(token);

    if (!user) return res.status(400).json(invalidLink);
    if (email !== user.email) return res.status(400).json({ message: "Email doesn't match" });

    await removeNotes(user._id);
    await deleteImage(user.avatarFileId);
    await user.deleteOne();

    res.clearCookie('token');
    res.json({ message: 'Account deleted' });
};

module.exports = { sendLink, checkLink, deleteAccount };