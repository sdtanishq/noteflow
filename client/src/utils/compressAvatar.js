// Shrinks a photo to a 256x256 square in the browser, so a big phone photo doesn't have to be uploaded
const compressAvatar = async file => {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const size = Math.min(bitmap.width, bitmap.height);

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    canvas.getContext("2d").drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, 256, 256);

    // JPEG, because Safari can't save canvas images as WebP. The server converts it to WebP.
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return new File([blob], "avatar.jpg", { type: "image/jpeg" });
}

export default compressAvatar