const noteModel = require('../models/note.model');

const getSharedNote = async (req, res) => {
    try {
        const { shareToken } = req.params;

        if (!/^[a-f0-9]{32}$/.test(shareToken)) {
            return res.status(404).json({
                message: 'Invalid or removed link'
            });
        }

        const note = await noteModel
            .findOne({ shareToken })
            .select('title description imageUrl user -_id')
            .populate('user', 'name -_id')
            .lean();

        if (!note) {
            return res.status(404).json({
                message: 'Invalid or removed link'
            });
        }

        res.set('Cache-Control', 'no-store');

        res.status(200).json({
            note: {
                title: note.title,
                description: note.description,
                imageUrl: note.imageUrl,
                ownerName: note.user?.name || 'Someone'
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error'
        });
    }
}

module.exports = { getSharedNote }