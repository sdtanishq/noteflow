const { ImageKit, toFile } = require('@imagekit/nodejs');

const client = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY
});

const uploadToImageKit = async (buffer, fileName) => {
    const response = await client.files.upload({
        file: await toFile(buffer, fileName),
        fileName,
        folder: '/noteflow'
    });

    return {
        url: response.url,
        fileId: response.fileId
    }
}

const deleteFromImageKit = async (fileId) => {
    await client.files.delete(fileId)
}

module.exports = { uploadToImageKit, deleteFromImageKit }