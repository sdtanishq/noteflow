const sharp = require('sharp');

const MAX_SIZE = 500 * 1024;

const extensions = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
}

const compressImage = async (buffer, width) => {
    let currentWidth = width;
    let output = buffer;

    for (let round = 0; round < 6; round++) {
        for (const quality of [80, 40, 60]) {
            output = await sharp(buffer)
                .rotate()
                .resize({ width: currentWidth, withoutEnlargement: true })
                .flatten({ background: '#ffffff' })
                .jpeg({ quality })
                .toBuffer();

            if (output.length <= MAX_SIZE) return output;
        }
        currentWidth = Math.round(currentWidth * 0.8);
    }
    return output;
}

const processImage = async (buffer, mimetype) => {
    const metadata = await sharp(buffer).metadata();

    if(buffer.length <= MAX_SIZE){
        return {
            buffer,
            extension: extensions[mimetype]
        }
    }

    const compressed = await compressImage(buffer, metadata.width);
    return {
        buffer: compressed,
        extension: 'jpg'
    }
}

module.exports = processImage;