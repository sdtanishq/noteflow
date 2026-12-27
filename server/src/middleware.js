const User = require('./models/User');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const requireLogin = async (req, res, next) => {
    const { token } = req.cookies;
    if (!token) return res.status(401).json({ message: 'Unauthorized. Please login' });

    try {
        req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // The account may have been deleted after this cookie was issued
    if (!await User.exists({ _id: req.userId })) {
        return res.status(401).json({ message: 'Unauthorized. Please login' });
    }
    next();
};

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, done) => {
        const isImage = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
        if (isImage) return done(null, true);
        done(new Error('Only JPG, PNG or WEBP images are allowed'));
    }
}).single('image');

const uploadImage = (req, res, next) => {
    upload(req, res, err => {
        if (!err) return next();

        const tooBig = err.code === 'LIMIT_FILE_SIZE';
        res.status(400).json({ message: tooBig ? 'Image must be most 10 MB' : err.message });
    });
};

// The result goes in req.data because Express 5 makes req.query read-only
const validate = (schema, source = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return res.status(400).json({ message: result.error.issues[0].message });

    req.data = result.data;
    next();
};

const handleError = (err, req, res, next) => {
    // Bad JSON and similar body errors keep Express's own reply
    if (err.type) return next(err);

    console.error(err);
    if (res.headersSent) return res.end();
    res.status(500).json({ message: 'Server error' });
};

module.exports = { requireLogin, uploadImage, validate, handleError };