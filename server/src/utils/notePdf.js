const PDFDocument = require('pdfkit');
const sharp = require('sharp');

const THEME = {
    pageBg: '#fbf1f1',
    brand: '#7e0707',
    pillFill: '#f7e4e4',
    pillBorder: '#e9c6c6',
    title: '#14183a',
    body: '#2b2f4a'
}

const MARGIN = 50;
const CONTENT_WIDTH = 495;
const MAX_IMAGE_HEIGHT = 340;
const IMAGE_RADIUS = 14;
const TAG_HEIGHT = 22;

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
    doc.font('Helvatica-Bold').fontSize(9.5);

    const width = doc.widthOfString(label) + 26;

    doc.lineWidth(1);
    doc.roundedRect(MARGIN, y, width, TAG_HEIGHT, TAG_HEIGHT / 2).fillAndStroke(THEME.pillFill, THEME.pillBorder);
    doc.fillColor(THEME.brand).text(label, MARGIN, y + 6, {
        width,
        align: 'center',
        lineBreak: false
    });
    doc.restore();
}

const writeNotePdf = (res, note, image) => {
    const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
    doc.pipe(res);

    doc.on('pageAdded', () => {
        drawPageBackground(doc);
    });
    drawPageBackground(doc);

    drawTag(doc, image ? 'Image Note' : 'Text Note', MARGIN);

    doc
        .font('Helvetica-Bold')
        .fontSize(28)
        .fillColor(THEME.title)
        .text(note.title, MARGIN, MARGIN + TAG_HEIGHT + 16, {
            width: CONTENT_WIDTH
        });

    let y = doc.y + 18;

    if (image) {
        const scale = Math.min(
            CONTENT_WIDTH / image.width,
            MAX_IMAGE_HEIGHT / image.height,
            1
        );
        const width = image.width * scale;
        const height = image.height * scale;
        const x = MARGIN + (CONTENT_WIDTH - width) / 2;

        doc.save();
        doc.roundedRect(x, y, width, height, IMAGE_RADIUS).clip();
        doc.image(image.buffer, x, y, { width, height });
        doc.restore();

        y += height + 22;
    }

    if (note.description) {
        doc
            .font('Helvetica')
            .fontSize(12)
            .fillColor(THEME.body)
            .text(note.description, MARGIN, y, {
                width: CONTENT_WIDTH,
                lineGap: 5
            });
    }

    doc.end();
};

module.exports = { getImageForPdf, writeNotePdf };