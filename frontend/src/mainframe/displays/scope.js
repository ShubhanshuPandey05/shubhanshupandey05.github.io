/*
 * A vector display: an electron beam that draws lines instead of filling pixels. Programs
 * describe a frame as strokes on a 400 x 300 sheet (y down); this file writes them with a
 * phosphor glow, an afterglow, and a beam that visibly draws the picture when it starts.
 */
export const SHEET = { w: 400, h: 300 };

/* ---------- Lettering: a stroke font on a 4 x 6 grid ---------- */

const FONT = {
    A: '00 04 26 44 40|02 42', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '46 06 00 40', D: '00 06 26 44 42 20 00', E: '46 06 00 40|03 33', F: '46 06 00|03 33',
    G: '45 46 06 00 40 42 22', H: '00 06|03 43|46 40', I: '10 30|20 26|16 36', J: '02 00 30 41 46', K: '00 06|46 03 40', L: '06 00 40', M: '00 06 23 46 40',
    N: '00 06 40 46', O: '00 06 46 40 00', P: '00 06 46 43 03', Q: '00 06 46 42 20 00|22 40', R: '00 06 46 43 03|13 40', S: '46 06 03 43 40 00', T: '06 46|26 20',
    U: '06 00 40 46', V: '06 20 46', W: '06 00 23 40 46', X: '00 46|06 40', Y: '06 23 46|23 20', Z: '06 46 00 40',
    0: '00 06 46 40 00', 1: '15 26 20', 2: '06 46 43 03 00 40', 3: '06 46 40 00|03 43', 4: '06 03 43|46 40', 5: '46 06 03 43 40 00', 6: '46 06 00 40 43 03', 7: '06 46 20',
    8: '00 06 46 40 00|03 43', 9: '40 46 06 03 43', '-': '13 33', '+': '03 43|21 25', '.': '20 21', ',': '10 21', '/': '00 46', ':': '21 22|24 25', '&': '40 05 16 25 02 00 20 42',
    '(': '36 25 21 30', ')': '16 25 21 10', "'": '26 24', '!': '26 22|21 20', '?': '05 06 46 43 23 22|21 20', '#': '11 15|31 35|02 42|04 44',
};
const GLYPHS = Object.fromEntries(Object.entries(FONT).map(([ch, s]) => [ch, s.split('|').map((l) => l.split(' ').map((p) => [Number(p[0]), Number(p[1])]))]));

export const textWidth = (text, size) => (Math.max(0, text.length * 6 - 2) * size) / 6;

/* ---------- The pen ---------- */

// Strokes are sorted by how bright they are, so a frame costs a handful of draw calls.
const LEVELS = [0.22, 0.42, 0.7, 1];

export const createPen = () => {
    let paths = [];
    let dots = [];
    let budget = Infinity;
    let used = 0;
    let head = null;

    const level = (b) => {
        let best = 0;
        for (let i = 1; i < LEVELS.length; i++) if (Math.abs(LEVELS[i] - b) < Math.abs(LEVELS[best] - b)) best = i;
        return best;
    };
    const pen = {
        begin(limit = Infinity) {
            paths = LEVELS.map(() => new Path2D());
            dots = [];
            budget = limit;
            used = 0;
            head = null;
        },
        // points: [[x, y], ...]; b: brightness 0..1
        line(points, b = 1, close = false) {
            if (b <= 0.02 || points.length < 2) return pen;
            const p = paths[level(b)];
            const list = close ? [...points, points[0]] : points;
            let started = false;
            for (let i = 1; i < list.length; i++) {
                const [x1, y1] = list[i - 1];
                let [x2, y2] = list[i];
                const length = Math.hypot(x2 - x1, y2 - y1);
                if (used >= budget) return pen;
                const cut = used + length > budget;
                if (cut) {
                    const k = (budget - used) / length;
                    x2 = x1 + (x2 - x1) * k;
                    y2 = y1 + (y2 - y1) * k;
                    head = [x2, y2];
                }
                if (!started) {
                    p.moveTo(x1, y1);
                    started = true;
                }
                p.lineTo(x2, y2);
                used += length;
                if (cut) return pen;
            }
            return pen;
        },
        rect: (x, y, w, h, b) =>
            pen.line(
                [
                    [x, y],
                    [x + w, y],
                    [x + w, y + h],
                    [x, y + h],
                ],
                b,
                true
            ),
        round(x, y, w, h, r, b) {
            const pts = [];
            [
                [x + w - r, y + r, -90],
                [x + w - r, y + h - r, 0],
                [x + r, y + h - r, 90],
                [x + r, y + r, 180],
            ].forEach(([cx, cy, from]) => {
                for (let i = 0; i <= 3; i++) {
                    const a = ((from + i * 30) * Math.PI) / 180;
                    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
                }
            });
            return pen.line(pts, b, true);
        },
        arc(x, y, r, from, to, b = 1) {
            const n = Math.max(3, Math.ceil((Math.abs(to - from) * Math.max(6, r)) / 9));
            return pen.line(
                Array.from({ length: n + 1 }, (_, i) => {
                    const a = from + ((to - from) * i) / n;
                    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
                }),
                b
            );
        },
        circle: (x, y, r, b) => pen.arc(x, y, r, 0, Math.PI * 2, b),
        dash(points, b = 1, on = 6, off = 5, shift = 0) {
            // A dashed line, whose dashes can travel.
            let at = -(((shift % (on + off)) + on + off) % (on + off));
            for (let i = 1; i < points.length; i++) {
                const [x1, y1] = points[i - 1];
                const [x2, y2] = points[i];
                const length = Math.hypot(x2 - x1, y2 - y1);
                const [ux, uy] = [(x2 - x1) / (length || 1), (y2 - y1) / (length || 1)];
                let d = at;
                for (; d < length; d += on + off) {
                    const from = Math.max(0, d);
                    const to = Math.min(length, d + on);
                    if (to > from) {
                        pen.line(
                            [
                                [x1 + ux * from, y1 + uy * from],
                                [x1 + ux * to, y1 + uy * to],
                            ],
                            b
                        );
                    }
                }
                at = d - length;
            }
            return pen;
        },
        text(str, x, y, size = 9, { b = 1, align = 'left' } = {}) {
            const text = String(str).toUpperCase();
            const k = size / 6;
            const w = textWidth(text, size);
            const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
            [...text].forEach((ch, i) => GLYPHS[ch]?.forEach((stroke) => pen.line(stroke.map(([gx, gy]) => [left + (i * 6 + gx) * k, y - gy * k]), b)));
            return pen;
        },
        // The beam resting on one spot burns brighter than any line.
        dot(x, y, r = 1.6) {
            if (used < budget) dots.push([x, y, r]);
            return pen;
        },
        used: () => used,
        // `light` dims the whole picture, for a display warming up or a beam turned down.
        flush(g, scale, light = 1) {
            if (head) dots.push([head[0], head[1], 3.4]);
            g.save();
            g.scale(scale, scale);
            // "lighten" with solid colours keeps the brightest of the old picture and the new one,
            // so a steady line does not burn brighter every frame while its afterglow fades.
            g.globalCompositeOperation = 'lighten';
            g.lineJoin = 'round';
            g.lineCap = 'round';
            const solid = (r, green, blue, a) => `rgb(${Math.round(r * a)},${Math.round(green * a)},${Math.round(blue * a)})`;
            [
                [9, (b) => solid(30, 255, 110, 0.1 * b * light)],
                [5.2, (b) => solid(36, 255, 112, 0.2 * b * light)],
                [2.7, (b) => solid(50, 255, 120, 0.42 * b * light)],
                [1.25, (b) => solid(110 + 100 * b, 255, 150 + 64 * b, 0.96 * b * light)],
            ].forEach(([width, colour]) =>
                paths.forEach((p, i) => {
                    g.strokeStyle = colour(LEVELS[i]);
                    g.lineWidth = width;
                    g.stroke(p);
                })
            );
            g.globalCompositeOperation = 'lighter';
            dots.forEach(([x, y, r]) => {
                const glow = g.createRadialGradient(x, y, 0, x, y, r * 3.4);
                glow.addColorStop(0, `rgba(230,255,235,${0.9 * light})`);
                glow.addColorStop(0.3, `rgba(90,255,140,${0.3 * light})`);
                glow.addColorStop(1, 'rgba(30,255,110,0)');
                g.fillStyle = glow;
                g.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
            });
            g.restore();
        },
    };
    return pen;
};
