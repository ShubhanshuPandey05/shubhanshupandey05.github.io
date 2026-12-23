import { LETTERING } from '../fonts';

/*
 * A split-flap board, drawn on one canvas. Each cell is a reel of cards that can only turn
 * one way, so getting from S to E means flipping through every card in between, which is
 * where the clatter comes from. The reel starts with the five colours of Faber Birren's
 * industrial safety code, so a wave of colour runs through the board before the letters.
 */
const CHIPS = { '\u0001': '#d43c22', '\u0002': '#ea7a24', '\u0003': '#efb526', '\u0004': '#3f9d68', '\u0005': '#3a78b5' };
const REEL = [' ', ...Object.keys(CHIPS), ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,-!?&/+:\'@'];
const INDEX = new Map(REEL.map((c, i) => [c, i]));
const at = (ch) => INDEX.get(ch) ?? 0;

export const canShow = (ch) => INDEX.has(ch);

const PAPER = { top: ['#2c312e', '#1f2321'], bottom: ['#232724', '#191c1a'], ink: '#f4eedd' };

export const createBoard = (canvas, { onFlap } = {}) => {
    const ctx = canvas.getContext('2d');
    let cells = [];
    let dpr = 1;
    let faces = new Map();
    let size = { w: 0, h: 0 };

    /* One card, both halves, painted once and reused. */
    const face = (index) => {
        const hit = faces.get(index);
        if (hit) return hit;
        const w = Math.round(size.w * dpr);
        const h = Math.round(size.h * dpr);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        const r = Math.max(2, w * 0.045);
        const notchW = w * 0.045;
        const notchH = h * 0.055;
        const mid = h / 2;
        const ch = REEL[index];
        const chip = CHIPS[ch];

        // The outline of the two halves, with a notch at each side for the axle.
        g.beginPath();
        g.moveTo(r, 0);
        g.lineTo(w - r, 0);
        g.quadraticCurveTo(w, 0, w, r);
        g.lineTo(w, mid - notchH);
        g.lineTo(w - notchW, mid - notchH);
        g.lineTo(w - notchW, mid + notchH);
        g.lineTo(w, mid + notchH);
        g.lineTo(w, h - r);
        g.quadraticCurveTo(w, h, w - r, h);
        g.lineTo(r, h);
        g.quadraticCurveTo(0, h, 0, h - r);
        g.lineTo(0, mid + notchH);
        g.lineTo(notchW, mid + notchH);
        g.lineTo(notchW, mid - notchH);
        g.lineTo(0, mid - notchH);
        g.lineTo(0, r);
        g.quadraticCurveTo(0, 0, r, 0);
        g.closePath();
        g.save();
        g.clip();
        if (chip) {
            g.fillStyle = chip;
            g.fillRect(0, 0, w, h);
            const sheen = g.createLinearGradient(0, 0, 0, h);
            sheen.addColorStop(0, 'rgba(255,255,255,.16)');
            sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
            sheen.addColorStop(0.501, 'rgba(0,0,0,.05)');
            sheen.addColorStop(1, 'rgba(0,0,0,.2)');
            g.fillStyle = sheen;
            g.fillRect(0, 0, w, h);
        } else {
            const top = g.createLinearGradient(0, 0, 0, mid);
            top.addColorStop(0, PAPER.top[0]);
            top.addColorStop(1, PAPER.top[1]);
            g.fillStyle = top;
            g.fillRect(0, 0, w, mid);
            const low = g.createLinearGradient(0, mid, 0, h);
            low.addColorStop(0, PAPER.bottom[0]);
            low.addColorStop(1, PAPER.bottom[1]);
            g.fillStyle = low;
            g.fillRect(0, mid, w, h - mid);
            if (ch !== ' ') {
                // Station boards wear tall letters. One size for the whole reel, set by a wide
                // capital; only M, W and the like are squeezed. Stretching a letter upward makes its
                // crossbars heavier than its stems, so the stems are thickened sideways to match.
                const tall = 1.34;
                g.font = `720 100px ${LETTERING}`;
                const px = Math.min(h * 0.8, (w * 0.74 * 100) / g.measureText('N').width);
                g.font = `720 ${px}px ${LETTERING}`;
                const m = g.measureText(ch);
                const rise = g.measureText('H').actualBoundingBoxAscent;
                const squeeze = Math.min(1, (w * 0.82) / m.width);
                const heavy = px * 0.02;
                g.save();
                g.translate(w / 2, mid);
                g.scale(squeeze, tall);
                g.fillStyle = PAPER.ink;
                g.textAlign = 'left';
                g.textBaseline = 'alphabetic';
                const left = -(m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
                [-heavy, 0, heavy].forEach((dx) => g.fillText(ch, left + dx, rise / 2));
                g.restore();
                const shade = g.createLinearGradient(0, 0, 0, h);
                shade.addColorStop(0, 'rgba(0,0,0,0)');
                shade.addColorStop(0.5, 'rgba(0,0,0,.16)');
                shade.addColorStop(0.501, 'rgba(0,0,0,0)');
                shade.addColorStop(1, 'rgba(0,0,0,.14)');
                g.fillStyle = shade;
                g.fillRect(0, 0, w, h);
            }
        }
        // Light catches the top edge of each half; the hinge is a thin dark gap.
        g.fillStyle = 'rgba(255,255,255,.14)';
        g.fillRect(0, 0, w, Math.max(1, dpr));
        g.fillStyle = 'rgba(255,255,255,.07)';
        g.fillRect(0, mid + dpr, w, Math.max(1, dpr));
        g.fillStyle = 'rgba(6,8,7,.95)';
        g.fillRect(0, mid - dpr, w, Math.max(1.5, dpr * 1.6));
        g.restore();
        faces.set(index, c);
        return c;
    };

    const half = (img, top, x, y, w, h, scale, flare) => {
        // A turning flap comes toward the eye: its free edge is wider than its hinge. Drawn in strips.
        const H = img.height / 2;
        const sy0 = top ? 0 : H;
        const full = h / 2;
        const shown = full * scale;
        const strips = flare < 0.004 ? 1 : Math.max(2, Math.min(12, Math.ceil(shown / (4 * dpr))));
        for (let i = 0; i < strips; i++) {
            const a = i / strips;
            const b = (i + 1) / strips;
            const free = top ? 1 - (a + b) / 2 : (a + b) / 2;
            const grow = 1 + flare * free;
            const dw = w * grow;
            const dy = top ? y + full - shown + a * shown : y + full + a * shown;
            ctx.drawImage(img, 0, sy0 + a * H, img.width, H / strips, x - (dw - w) / 2, dy, dw, shown / strips + (i < strips - 1 ? 0.6 : 0));
        }
    };

    const shadeHalf = (x, y, w, h, scale, top, color, flare) => {
        const full = h / 2;
        const shown = full * scale;
        const wide = w * (1 + flare);
        ctx.fillStyle = color;
        ctx.beginPath();
        if (top) {
            ctx.moveTo(x - (wide - w) / 2, y + full - shown);
            ctx.lineTo(x + w + (wide - w) / 2, y + full - shown);
            ctx.lineTo(x + w, y + full);
            ctx.lineTo(x, y + full);
        } else {
            ctx.moveTo(x, y + full);
            ctx.lineTo(x + w, y + full);
            ctx.lineTo(x + w + (wide - w) / 2, y + full + shown);
            ctx.lineTo(x - (wide - w) / 2, y + full + shown);
        }
        ctx.fill();
    };

    const drawCell = (c) => {
        const x = c.x * dpr;
        const y = c.y * dpr;
        const w = size.w * dpr;
        const h = size.h * dpr;
        const pad = 7 * dpr;
        ctx.clearRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
        const now = face(c.cur);
        if (c.p <= 0) {
            ctx.drawImage(now, x, y, w, h);
            return;
        }
        const next = face((c.cur + 1) % REEL.length);
        const H = now.height / 2;
        // Behind: the top of the next card, the bottom of this one.
        ctx.drawImage(next, 0, 0, next.width, H, x, y, w, h / 2);
        ctx.drawImage(now, 0, H, now.width, H, x, y + h / 2, w, h / 2);
        const turn = c.angle;
        const s = Math.sin(turn);
        const k = Math.cos(turn);
        const flare = 0.13 * s;
        ctx.fillStyle = `rgba(0,0,0,${(0.34 * (1 - turn / Math.PI)).toFixed(3)})`;
        ctx.fillRect(x, y, w, h / 2);
        if (k > 0) {
            half(now, true, x, y, w, h, k, flare);
            shadeHalf(x, y, w, h, k, true, `rgba(0,0,0,${(0.5 * s).toFixed(3)})`, flare);
        } else {
            ctx.fillStyle = `rgba(0,0,0,${(0.42 * s + 0.1).toFixed(3)})`;
            ctx.fillRect(x, y + h / 2, w, h / 2);
            half(next, false, x, y, w, h, -k, flare);
            shadeHalf(x, y, w, h, -k, false, `rgba(255,255,255,${(0.13 * s).toFixed(3)})`, flare);
        }
    };

    const paint = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (size.w) cells.forEach(drawCell);
    };

    const left = (c) => (c.target - c.cur + REEL.length) % REEL.length;

    return {
        /* boxes: [{ x, y }], all the same size, in CSS pixels. */
        layout({ width, height, boxes, w, h, ratio }) {
            dpr = ratio;
            size = { w, h };
            faces = new Map();
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            cells = boxes.map((b, i) => ({ cur: 0, target: 0, p: 0, angle: 0, wait: 0, bounce: 0, speed: 0.92 + ((i * 37) % 17) / 100, ...cells[i], x: b.x, y: b.y }));
            paint();
        },
        repaint() {
            faces = new Map();
            paint();
        },
        /* The text to turn to, one character per cell. */
        show(chars, { instant = false, stagger = 0.028 } = {}) {
            cells.forEach((c, i) => {
                c.target = at(chars[i] ?? ' ');
                if (instant) {
                    c.cur = c.target;
                    c.p = 0;
                    c.bounce = 0;
                } else if (c.p === 0 && c.cur !== c.target) {
                    c.wait = i * stagger;
                }
            });
            if (instant) paint();
        },
        /* Flick one card on: the reel has to go all the way round to come back. */
        flick(i) {
            const c = cells[i];
            if (c && c.p === 0 && c.cur === c.target) {
                c.p = 0.0001;
                c.once = true;
            }
        },
        hit(px, py) {
            return cells.findIndex((c) => px >= c.x && px <= c.x + size.w && py >= c.y && py <= c.y + size.h);
        },
        step(dt) {
            let moving = false;
            for (const c of cells) {
                if (c.bounce > 0) {
                    // The last card slaps the stop and lifts once before it lies flat.
                    c.bounce = Math.max(0, c.bounce - dt / 0.13);
                    if (c.bounce > 0) {
                        c.angle = Math.PI - Math.sin((1 - c.bounce) * Math.PI) * 0.2;
                        c.p = 1;
                        c.cur = (c.cur - 1 + REEL.length) % REEL.length;
                        drawCell(c);
                        c.cur = (c.cur + 1) % REEL.length;
                        c.p = 0;
                        moving = true;
                        continue;
                    }
                    c.p = 0;
                    drawCell(c);
                }
                const todo = left(c);
                if (!todo && !c.once) continue;
                moving = true;
                if (c.wait > 0) {
                    c.wait -= dt;
                    continue;
                }
                const slow = todo > 4 || c.once ? 1 : 1 + (4 - todo) * 0.42;
                const time = (0.046 * slow * (todo > 26 ? 0.8 : 1)) / c.speed;
                c.p += dt / time;
                while (c.p >= 1) {
                    c.cur = (c.cur + 1) % REEL.length;
                    c.once = false;
                    onFlap?.();
                    if (left(c) === 0) {
                        c.p = 0;
                        c.bounce = 1;
                        break;
                    }
                    c.p -= 1;
                }
                c.angle = Math.PI * Math.pow(Math.min(1, Math.max(0, c.p)), 1.35);
                drawCell(c);
            }
            return moving;
        },
        settled: () => cells.every((c) => c.cur === c.target && !c.bounce),
    };
};

/* Lays a message out on rows of the given widths, breaking between words when it can. */
export const typeset = (text, rows) => {
    const clean = [...text.toUpperCase()].filter((ch) => canShow(ch));
    const lines = [];
    let rest = clean.join('');
    rows.forEach((width, r) => {
        if (r === rows.length - 1 || rest.length <= width) {
            lines.push(rest.slice(0, width));
            rest = rest.slice(width).replace(/^ /, '');
            return;
        }
        const cut = rest.lastIndexOf(' ', width);
        if (cut > 0) {
            lines.push(rest.slice(0, cut));
            rest = rest.slice(cut + 1);
        } else {
            lines.push(rest.slice(0, width));
            rest = rest.slice(width);
        }
    });
    return rows.map((width, r) => (lines[r] || '').padEnd(width, ' ')).join('');
};
