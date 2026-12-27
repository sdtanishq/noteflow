const SIZE = 256

const drawSquare = bitmap => {
    const side = Math.min(bitmap.width, bitmap.height)
    const left = (bitmap.width - side) / 2
    const top = (bitmap.height - side) / 2

    const canvas = document.createElement("canvas")
    canvas.width = SIZE
    canvas.height = SIZE
    canvas.getContext("2d").drawImage(bitmap, left, top, side, side, 0, 0, SIZE, SIZE)

    return canvas
}

const compressAvatar = async file => {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
    const canvas = drawSquare(bitmap)

    // JPEG because Safari can't save canvas images as WebP (the server converts it)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85))

    return new File([blob], "avatar.jpg", { type: "image/jpeg" })
}

export default compressAvatar