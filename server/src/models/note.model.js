const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    imageUrl: {
        type: String,
        default: ''
    },
    imageFileId: {
        type: String,
        default: ''
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    shareToken: {
        type: String,
        default: null
    },
    sharedAt: {
        type: Date,
        default: null
    },
    isPinned: {
        type: Boolean,
        default: false
    },
    pinnedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

noteSchema.index({ user: 1, createdAt: -1 });

noteSchema.index(
    { shareToken: 1 },
    {
        unique: true,
        partialFilterExpression: {
            shareToken: { $type: 'string' }
        }
    }
)

const noteModel = mongoose.model('Note', noteSchema);

module.exports = noteModel;