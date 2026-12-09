const sharp = require('sharp');

const MAX_SIZE = 500 * 1024;
const MAX_WIDTH = 1600;

const allowedFormats = ['jpeg', 'png', 'webp'];

const compressImage = async (buffer) => {
    let output = await sharp(buffer, { sequentialRead: true })
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 75 })
        .toBuffer();

    if (output.length <= MAX_SIZE) return output;

    let width = MAX_WIDTH;

    for (const quality of [60, 50, 40, 30]) {
        width = Math.round(width * 0.85);

        output = await sharp(output)
            .resize({ width, withoutEnlargement: true })
            .jpeg({ quality })
            .toBuffer();

        if (output.length <= MAX_SIZE) return output;
    }

    return output;
};

const processImage = async (buffer) => {
    const { format } = await sharp(buffer).metadata();

    if (!allowedFormats.includes(format)) {
        throw new Error('Unsupported image format');
    }

    const compressed = await compressImage(buffer);
    return { buffer: compressed, extension: 'jpg' };
};

module.exports = processImage;