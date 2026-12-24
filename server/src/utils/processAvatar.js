const sharp = require('sharp');

const MAX_SIZE = 50 * 1024;

// Square crop to 256x256 WebP, lowering the quality until the file is 50 KB or less
const processAvatar = async buffer => {
    const { format } = await sharp(buffer).metadata();

    if (!['jpeg', 'png', 'webp'].includes(format)) {
        throw new Error('Unsupported image format');
    }

    let output;

    for (const quality of [80, 65, 50, 35, 20]) {
        output = await sharp(buffer, { sequentialRead: true })
            .rotate()
            .resize(256, 256, { fit: 'cover' })
            .flatten({ background: '#ffffff' })
            .webp({ quality })
            .toBuffer();

        if (output.length <= MAX_SIZE) break;
    }

    return { buffer: output, extension: 'webp' };
};

module.exports = processAvatar;