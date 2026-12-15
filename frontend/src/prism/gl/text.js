/*
 * Text for the canvases. The words stay in the DOM (for reading, selecting, screen readers
 * and search); the canvases redraw them, in the same place, into a texture the glass can
 * bend. measure() reads where the browser put each line; paint() draws them again.
 */

const probe = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;

// Where each line's baseline sits, measured from the line box the DOM gave it.
export const measure = (elements, frame) => {
    const box = frame.getBoundingClientRect();
    return elements.filter(Boolean).map((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        probe.font = font;
        const m = probe.measureText('Hg');
        const asc = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent;
        const desc = m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent;
        const lineHeight = parseFloat(cs.lineHeight) || r.height;
        const top = r.top - box.top + (r.height - lineHeight) / 2;
        const baseline = top + (lineHeight - (asc + desc)) / 2 + asc;
        return {
            text: el.textContent,
            x: r.left - box.left,
            y: baseline,
            font,
            spacing: cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing,
            width: r.width,
            top: r.top - box.top,
            height: r.height,
        };
    });
};

// Letter by letter, for browsers whose canvas has no letterSpacing.
const fillSpaced = (ctx, text, x, y, spacing) => {
    let cx = x;
    [...text].forEach((ch) => {
        ctx.fillText(ch, cx, y);
        cx += ctx.measureText(ch).width + spacing;
    });
};

export const paint = (lines, width, height, dpr, canvas = document.createElement('canvas')) => {
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    lines.forEach((l) => {
        ctx.font = l.font;
        const spacing = parseFloat(l.spacing) || 0;
        if ('letterSpacing' in ctx) {
            ctx.letterSpacing = `${spacing}px`;
            ctx.fillText(l.text, l.x, l.y);
            ctx.letterSpacing = '0px';
        } else {
            fillSpaced(ctx, l.text, l.x, l.y, spacing);
        }
    });
    return canvas;
};
