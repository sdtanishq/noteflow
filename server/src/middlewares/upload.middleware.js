const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {fileSize: 10 * 1024 * 1024},
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp'];
        if(allowed.includes(file.mimetype)){
            cb(null, true);
        } else {
            cb(new Error('Only JPG, PNG or WEBP images are allowed'));
        }
    }
});

const uploadImage = (req, res, next) => {
    upload.single('image')(req, res, err => {
        if(err) {
            return res.status(400).json({
                message: err.code === 'LIMIT_FILE_SIZE'
                    ? 'Image must be most 10 MB'
                    : err.message
            });
        }
        next();
    });
}

module.exports = uploadImage;