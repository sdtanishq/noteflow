const User = require('../models/User');
const { processAvatar, saveImage, deleteImage } = require('../services/images');

const userNotFound = { message: 'User not found' };
const invalidImage = { message: 'Invalid image file' };

const storeAvatar = async (user, image) => {
    const uploaded = await saveImage(image, `avatar-${user._id}`);
    user.avatarUrl = uploaded.url;
    user.avatarFileId = uploaded.fileId;
};

const saveAndRemoveOldAvatar = async (user, oldFileId) => {
    await user.save();
    if (oldFileId !== user.avatarFileId) await deleteImage(oldFileId);
};

const getCurrentUser = async (req, res) => {
    const user = await User.findById(req.userId).select('name email avatarUrl');
    if (!user) return res.status(404).json(userNotFound);

    const { _id, name, email, avatarUrl } = user;
    res.json({ user: { id: _id, name, email, avatarUrl } });
};

const updateAvatar = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'Please choose an image' });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json(userNotFound);

    const image = await processAvatar(req.file.buffer);
    if (!image) return res.status(400).json(invalidImage);

    const oldFileId = user.avatarFileId;
    await storeAvatar(user, image);
    await saveAndRemoveOldAvatar(user, oldFileId);

    res.json({ message: 'Profile photo updated', avatarUrl: user.avatarUrl });
};

const saveProfile = async (req, res) => {
    const { name, removeImage } = req.data;

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json(userNotFound);

    let image;
    if (req.file) {
        image = await processAvatar(req.file.buffer);
        if (!image) return res.status(400).json(invalidImage);
    }

    const oldFileId = user.avatarFileId;
    user.name = name;

    if (image) {
        await storeAvatar(user, image);
    } else if (removeImage) {
        user.avatarUrl = '';
        user.avatarFileId = '';
    }

    await saveAndRemoveOldAvatar(user, oldFileId);

    res.json({
        message: 'Profile saved',
        user: { name: user.name, email: user.email, avatarUrl: user.avatarUrl }
    });
};

module.exports = { getCurrentUser, updateAvatar, saveProfile };