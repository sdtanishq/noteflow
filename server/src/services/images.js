const sharp = require('sharp');
const { ImageKit, toFile } = require('@imagekit/nodejs');

const imageKit = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });

const checkFormat = async buffer => {
    const { format } = await sharp(buffer).metadata();
    if (!['jpeg', 'png', 'webp'].includes(format)) throw new Error('Unsupported image format');
};

// Shrinks step by step until the JPEG is 500 KB or less
const shrinkNoteImage = async buffer => {
    await checkFormat(buffer);

    let width = 1600;
    let output = await sharp(buffer, { sequentialRead: true })
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 75 })
        .toBuffer();

    for (const quality of [60, 50, 40, 30]) {
        if (output.length <= 500 * 1024) break;

        width = Math.round(width * 0.85);
        output = await sharp(output)
            .resize({ width, withoutEnlargement: true })
            .jpeg({ quality })
            .toBuffer();
    }

    return { buffer: output, extension: 'jpg' };
};

// Square 256x256 WebP, aiming for 50 KB or less
const shrinkAvatar = async buffer => {
    await checkFormat(buffer);
    let output;

    for (const quality of [80, 65, 50, 35, 20]) {
        output = await sharp(buffer, { sequentialRead: true })
            .rotate()
            .resize(256, 256, { fit: 'cover' })
            .flatten({ background: '#ffffff' })
            .webp({ quality })
            .toBuffer();

        if (output.length <= 50 * 1024) break;
    }

    return { buffer: output, extension: 'webp' };
};

const processNoteImage = buffer => shrinkNoteImage(buffer).catch(() => null);

const processAvatar = buffer => shrinkAvatar(buffer).catch(() => null);

const saveImage = async ({ buffer, extension }, name) => {
    const fileName = `${name}-${Date.now()}.${extension}`;
    const { url, fileId } = await imageKit.files.upload({
        file: await toFile(buffer, fileName),
        fileName,
        folder: '/noteflow'
    });

    return { url, fileId };
};

// A leftover file is not worth failing the request, so errors are only logged
const deleteImage = async fileId => {
    if (!fileId) return;

    try {
        await imageKit.files.delete(fileId);
    } catch (err) {
        console.error('ImageKit delete failed:', err);
    }
};

module.exports = { processNoteImage, processAvatar, saveImage, deleteImage };