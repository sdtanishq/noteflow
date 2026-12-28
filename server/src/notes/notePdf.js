const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const sharp = require('sharp');

// Same colors as the app's index.css
const THEMES = {
    light: { page: '#ffffff', ink: '#111633', brand: '#7e0707', soft: '#fbf1f1', line: '#e6eef5' },
    dark: { page: '#15131a', ink: '#f2edf0', brand: '#f28b8b', soft: '#2b1a1e', line: '#2f2b38' }
};

const MARGIN = 50;
const CONTENT_WIDTH = 495;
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

const drawBackground = (doc, color) => {
    const { x, y } = doc;
    // Without this, text continuing onto a new page takes the background color
    const textColor = doc._fillColor;

    doc.save();
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(color);
    doc.restore();

    doc._fillColor = textColor;
    doc.x = x;
    doc.y = y;
};

const drawTag = (doc, label, colors) => {
    doc.save();
    doc.font(BOLD).fontSize(9.5);

    const width = doc.widthOfString(label) + 26;
    const textY = MARGIN + (TAG_HEIGHT - doc.currentLineHeight()) / 2;

    doc.roundedRect(MARGIN, MARGIN, width, TAG_HEIGHT, TAG_HEIGHT / 2).fill(colors.soft);
    doc.fillColor(colors.brand).text(label, MARGIN, textY, { width, align: 'center', lineBreak: false });
    doc.restore();
};

// Returns the drawn height so the description can start below it
const drawImage = (doc, image, y) => {
    const scale = Math.min(CONTENT_WIDTH / image.width, 320 / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    const x = MARGIN + (CONTENT_WIDTH - width) / 2;

    doc.save();
    doc.roundedRect(x, y, width, height, 14).clip();
    doc.image(image.buffer, x, y, { width, height });
    doc.restore();

    return height;
};

const writeNotePdf = (res, note, image, theme) => {
    const colors = THEMES[theme] || THEMES.light;
    const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
    doc.pipe(res);

    if (hasCustomFont) {
        doc.registerFont(REGULAR, REGULAR_PATH);
        doc.registerFont(BOLD, BOLD_PATH);
    }

    doc.on('pageAdded', () => drawBackground(doc, colors.page));
    drawBackground(doc, colors.page);
    drawTag(doc, image ? 'Image Note' : 'Text Note', colors);

    doc.font(BOLD).fontSize(26).fillColor(colors.ink)
        .text(note.title, MARGIN, MARGIN + TAG_HEIGHT + 18, { width: CONTENT_WIDTH });

    const lineY = doc.y + 14;
    doc.moveTo(MARGIN, lineY).lineTo(MARGIN + CONTENT_WIDTH, lineY).lineWidth(1).stroke(colors.line);

    let y = lineY + 20;
    if (image) y += drawImage(doc, image, y) + 20;

    if (note.description) {
        doc.font(REGULAR).fontSize(12).fillColor(colors.ink)
            .text(note.description, MARGIN, y, { width: CONTENT_WIDTH, lineGap: 6 });
    }

    doc.end();
};

module.exports = { getImageForPdf, writeNotePdf };