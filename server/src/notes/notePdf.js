const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const sharp = require('sharp');

const COLORS = {
    page: '#fbf1f1',
    brand: '#7e0707',
    fill: '#f7e4e4',
    border: '#e9c6c6',
    title: '#14183a',
    body: '#2b2f4a'
};

const MARGIN = 50;
const CONTENT_WIDTH = 495;
const FRAME_PADDING = 0.5 * 28.3465; // half a centimetre in PDF points
const TAG_HEIGHT = 22;

const FONT_DIR = path.join(__dirname, '..', 'assets', 'fonts');
const REGULAR_PATH = path.join(FONT_DIR, 'DMSans_24pt-Regular.ttf');
const BOLD_PATH = path.join(FONT_DIR, 'DMSans_24pt-Bold.ttf');

const hasCustomFont = fs.existsSync(REGULAR_PATH) && fs.existsSync(BOLD_PATH);
if (!hasCustomFont) console.warn('DM Sans font files not found, PDF will use Helvetica');

const REGULAR = hasCustomFont ? 'NoteRegular' : 'Helvetica';
const BOLD = hasCustomFont ? 'NoteBold' : 'Helvetica-Bold';

const getImageForPdf = async url => {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`Image download failed with status ${response.status}`);

    const buffer = await sharp(Buffer.from(await response.arrayBuffer()))
        .rotate()
        .resize({ width: 1200, withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 80 })
        .toBuffer();
    const { width, height } = await sharp(buffer).metadata();

    return { buffer, width, height };
};

const drawBackground = doc => {
    const { x, y } = doc;

    doc.save();
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.page);
    doc.restore();

    doc.x = x;
    doc.y = y;
};

const drawTag = (doc, label) => {
    doc.save();
    doc.font(BOLD).fontSize(9.5).lineWidth(1);

    const width = doc.widthOfString(label) + 26;
    const textY = MARGIN + (TAG_HEIGHT - doc.currentLineHeight()) / 2;

    doc.roundedRect(MARGIN, MARGIN, width, TAG_HEIGHT, TAG_HEIGHT / 2).fillAndStroke(COLORS.fill, COLORS.border);
    doc.fillColor(COLORS.brand).text(label, MARGIN, textY, { width, align: 'center', lineBreak: false });
    doc.restore();
};

// Returns the frame height so the description can start below it
const drawImage = (doc, image, y) => {
    const maxWidth = CONTENT_WIDTH - FRAME_PADDING * 2;
    const scale = Math.min(maxWidth / image.width, 300 / image.height, 1);
    const width = image.width * scale;
    const height = image.height * scale;

    const frameWidth = width + FRAME_PADDING * 2;
    const frameHeight = height + FRAME_PADDING * 2;
    const frameX = MARGIN + (CONTENT_WIDTH - frameWidth) / 2;

    doc.save();
    doc.lineWidth(1).roundedRect(frameX, y, frameWidth, frameHeight, 16).fillAndStroke(COLORS.fill, COLORS.border);
    doc.restore();

    const imageX = frameX + FRAME_PADDING;
    const imageY = y + FRAME_PADDING;

    doc.save();
    doc.roundedRect(imageX, imageY, width, height, 8).clip();
    doc.image(image.buffer, imageX, imageY, { width, height });
    doc.restore();

    return frameHeight;
};

const writeNotePdf = (res, note, image) => {
    const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
    doc.pipe(res);

    if (hasCustomFont) {
        doc.registerFont(REGULAR, REGULAR_PATH);
        doc.registerFont(BOLD, BOLD_PATH);
    }

    doc.on('pageAdded', () => drawBackground(doc));
    drawBackground(doc);
    drawTag(doc, image ? 'Image Note' : 'Text Note');

    doc.font(BOLD).fontSize(28).fillColor(COLORS.title)
        .text(note.title, MARGIN, MARGIN + TAG_HEIGHT + 16, { width: CONTENT_WIDTH });

    let y = doc.y + 14;
    if (image) y += drawImage(doc, image, y) + 22;

    if (note.description) {
        doc.font(REGULAR).fontSize(12).fillColor(COLORS.body)
            .text(note.description, MARGIN, y, { width: CONTENT_WIDTH, lineGap: 5, align: 'justify' });
    }

    doc.end();
};

module.exports = { getImageForPdf, writeNotePdf };