const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const sharp = require('sharp');

const THEME = {
    pageBg: '#fbf1f1',
    brand: '#7e0707',
    pillFill: '#f7e4e4',
    pillBorder: '#e9c6c6',
    frameFill: '#f7e4e4',
    frameBorder: '#e9c6c6',
    title: '#14183a',
    body: '#2b2f4a'
}

const CM = 28.3465;
const MARGIN = 50;
const CONTENT_WIDTH = 495;
const FRAME_PADDING = 0.5 * CM;
const MAX_IMAGE_WIDTH = CONTENT_WIDTH - FRAME_PADDING * 2;
const MAX_IMAGE_HEIGHT = 300;
const FRAME_RADIUS = 16;
const IMAGE_RADIUS = 8;
const TAG_HEIGHT = 22;

const FONT_DIR = path.join(__dirname, '..', 'assets', 'fonts');
const REGULAR_PATH = path.join(FONT_DIR, 'DMSans_24pt-Regular.ttf');
const BOLD_PATH = path.join(FONT_DIR, 'DMSans_24pt-Bold.ttf');

const hasCustomFont = fs.existsSync(REGULAR_PATH) && fs.existsSync(BOLD_PATH);

if (!hasCustomFont) {
    console.warn('DM Sans font files not found, PDF will use Helvetica');
}

const FONT_REGULAR = hasCustomFont ? 'NoteRegular' : 'Helvetica';
const FONT_BOLD = hasCustomFont ? 'NoteBold' : 'Helvetica-Bold';

const getImageForPdf = async imageUrl => {
    const response = await fetch(imageUrl, {
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        throw new Error(`Image download failed with status ${response.status}`);
    }

    const original = Buffer.from(await response.arrayBuffer());

    const buffer = await sharp(original)
        .rotate()
        .resize({ width: 1200, withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 80 })
        .toBuffer();

    const { width, height } = await sharp(buffer).metadata();

    return { buffer, width, height }
}

const drawPageBackground = doc => {
    const cursorX = doc.x;
    const cursorY = doc.y;

    doc.save();
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(THEME.pageBg);
    doc.restore();

    doc.x = cursorX;
    doc.y = cursorY;
}

const drawTag = (doc, label, y) => {
    doc.save();
    doc.font(FONT_BOLD).fontSize(9.5);

    const width = doc.widthOfString(label) + 26;
    const textY = y + (TAG_HEIGHT - doc.currentLineHeight()) / 2;

    doc.lineWidth(1);
    doc.roundedRect(MARGIN, y, width, TAG_HEIGHT, TAG_HEIGHT / 2).fillAndStroke(THEME.pillFill, THEME.pillBorder);
    doc.fillColor(THEME.brand).text(label, MARGIN, textY, {
        width,
        align: 'center',
        lineBreak: false
    });
    doc.restore();
}

const drawImageFrame = (doc, image, y) => {
    const scale = Math.min(
        MAX_IMAGE_WIDTH / image.width,
        MAX_IMAGE_HEIGHT / image.height,
        1
    );
    const width = image.width * scale;
    const height = image.height * scale;

    const frameWidth = width + FRAME_PADDING * 2;
    const frameHeight = height + FRAME_PADDING * 2;
    const frameX = MARGIN + (CONTENT_WIDTH - frameWidth) / 2;

    doc.save();
    doc.lineWidth(1);
    doc
        .roundedRect(frameX, y, frameWidth, frameHeight, FRAME_RADIUS)
        .fillAndStroke(THEME.frameFill, THEME.frameBorder);
    doc.restore();

    const imageX = frameX + FRAME_PADDING;
    const imageY = y + FRAME_PADDING;

    doc.save();
    doc.roundedRect(imageX, imageY, width, height, IMAGE_RADIUS).clip();
    doc.image(image.buffer, imageX, imageY, { width, height });
    doc.restore();

    return frameHeight;
}

const writeNotePdf = (res, note, image) => {
    const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
    doc.pipe(res);

    if (hasCustomFont) {
        doc.registerFont(FONT_REGULAR, REGULAR_PATH);
        doc.registerFont(FONT_BOLD, BOLD_PATH);
    }

    doc.on('pageAdded', () => {
        drawPageBackground(doc);
    });
    drawPageBackground(doc);

    drawTag(doc, image ? 'Image Note' : 'Text Note', MARGIN);

    doc
        .font(FONT_BOLD)
        .fontSize(28)
        .fillColor(THEME.title)
        .text(note.title, MARGIN, MARGIN + TAG_HEIGHT + 16, {
            width: CONTENT_WIDTH
        });

    let y = doc.y + 14;

    if (image) {
        const frameHeight = drawImageFrame(doc, image, y);
        y += frameHeight + 22;
    }

    if (note.description) {
        doc
            .font(FONT_REGULAR)
            .fontSize(12)
            .fillColor(THEME.body)
            .text(note.description, MARGIN, y, {
                width: CONTENT_WIDTH,
                lineGap: 5,
                align: 'justify'
            });
    }

    doc.end();
};

module.exports = { getImageForPdf, writeNotePdf };