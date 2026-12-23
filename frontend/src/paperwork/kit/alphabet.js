/*
 * The kit: Paperwork's own alphabet. Every letter is put together from a few parts (a stem,
 * an arch, a bowl, a ring and a hook) and every part belongs to one of two printing plates.
 * Print both plates in see-through ink and the places where they overlap make a third
 * colour, so each letter shows how it was built.
 *
 * Units: one stem is W wide. The baseline is y = 0 and y points up, as on a type drawing;
 * the paths flip it for the screen. Plate 0 carries the straight parts, plate 1 the round ones.
 */
const W = 0.92; // stem
const R = 1.7; // outer radius of every round part
const X = 2 * R; // x-height, and the width of a round letter
const A = 5.2; // ascender, and the height of the figures
const D = -1.75; // descender
const Q = 1.4; // outer radius of the hooks

export const METRICS = { stem: W, x: X, ascender: A, descender: D, gap: 0.4 };

const n = (v) => +v.toFixed(3);
const path = (steps) =>
    `${steps
        .map(([c, ...a]) => {
            if (c === 'A') {
                const [r, large, sweep, x, y] = a;
                return `A${n(r)} ${n(r)} 0 ${large} ${sweep} ${n(x)} ${n(-y)}`;
            }
            return `${c}${n(a[0])} ${n(-a[1])}`;
        })
        .join('')}Z`;

const rect = (x0, y0, x1, y1) => path([['M', x0, y0], ['L', x1, y0], ['L', x1, y1], ['L', x0, y1]]);
const poly = (...pts) => path(pts.map(([x, y], i) => [i ? 'L' : 'M', x, y]));
const circle = (cx, cy, r, sweep = 1) =>
    path([['M', cx - r, cy], ['A', r, 1, sweep, cx + r, cy], ['A', r, 1, sweep, cx - r, cy]]);
const ring = (cx, cy, r = R) => circle(cx, cy, r) + circle(cx, cy, r - W, 0);

const point = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
// Part of a ring, counted anticlockwise in degrees from three o'clock.
const arc = (cx, cy, from, to, r = R) => {
    const large = to - from > 180 ? 1 : 0;
    return path([
        ['M', ...point(cx, cy, r, from)],
        ['A', r, large, 0, ...point(cx, cy, r, to)],
        ['L', ...point(cx, cy, r - W, to)],
        ['A', r - W, large, 1, ...point(cx, cy, r - W, from)],
    ]);
};

/* ---------- The compound parts, each one unbroken outline so no seam ever shows ---------- */

const stem = (x, y0, y1) => rect(x, y0, x + W, y1);
const arch = (x) =>
    path([
        ['M', x, X - R],
        ['A', R, 0, 1, x + X, X - R],
        ['L', x + X, 0],
        ['L', x + X - W, 0],
        ['L', x + X - W, X - R],
        ['A', R - W, 0, 0, x + W, X - R],
    ]);
const bowl = (x) =>
    path([
        ['M', x, X],
        ['L', x, R],
        ['A', R, 0, 0, x + X, R],
        ['L', x + X - W, R],
        ['A', R - W, 0, 1, x + W, R],
        ['L', x + W, X],
    ]);
// A stem that turns left at the bottom (y, g and j).
const hook = (right, top, end) =>
    path([
        ['M', right - W, top],
        ['L', right, top],
        ['L', right, D + Q],
        ['A', Q, 0, 1, right - Q, D],
        ['L', end, D],
        ['L', end, D + W],
        ['L', right - Q, D + W],
        ['A', Q - W, 0, 0, right - W, D + Q],
    ]);
// A stem that turns right at the top (f) or at the bottom (t).
const crook = (x, end) =>
    path([
        ['M', x, 0],
        ['L', x + W, 0],
        ['L', x + W, A - Q],
        ['A', Q - W, 0, 1, x + Q, A - W],
        ['L', end, A - W],
        ['L', end, A],
        ['L', x + Q, A],
        ['A', Q, 0, 0, x, A - Q],
    ]);
const foot = (x, top, end) =>
    path([
        ['M', x, top],
        ['L', x, Q],
        ['A', Q, 0, 0, x + Q, 0],
        ['L', end, 0],
        ['L', end, W],
        ['L', x + Q, W],
        ['A', Q - W, 0, 1, x + W, Q],
        ['L', x + W, top],
    ]);

// The s: two turns that share the middle bar.
const S = 2.95;
const sGap = (X - 3 * W) / 2;
const sR = W + sGap / 2;
const sTop = path([
    ['M', S - 0.14, X],
    ['L', sR, X],
    ['A', sR, 0, 0, sR, X - 2 * sR],
    ['L', S - sR, X - 2 * sR],
    ['L', S - sR, X - 2 * sR + W],
    ['L', sR, X - 2 * sR + W],
    ['A', sR - W, 0, 1, sR, X - W],
    ['L', S - 0.14, X - W],
]);
const sBottom = path([
    ['M', 0.14, 0],
    ['L', S - sR, 0],
    ['A', sR, 0, 0, S - sR, 2 * sR],
    ['L', sR, 2 * sR],
    ['L', sR, 2 * sR - W],
    ['L', S - sR, 2 * sR - W],
    ['A', sR - W, 0, 1, S - sR, W],
    ['L', 0.14, W],
]);

// Figures stand as tall as the ascenders.
const r3 = (A + W) / 4;
const capTop = path([
    ['M', 0, 2.15],
    ['L', 0, A - R],
    ['A', R, 0, 1, X, A - R],
    ['L', X, 2.15],
    ['L', X - W, 2.15],
    ['L', X - W, A - R],
    ['A', R - W, 0, 0, W, A - R],
    ['L', W, 2.15],
]);
const capBottom = path([
    ['M', 0, A - 2.15],
    ['L', 0, R],
    ['A', R, 0, 0, X, R],
    ['L', X, A - 2.15],
    ['L', X - W, A - 2.15],
    ['L', X - W, R],
    ['A', R - W, 0, 1, W, R],
    ['L', W, A - 2.15],
]);
const six = path([
    ['M', 0, R],
    ['L', 0, A - R],
    ['A', R, 0, 1, R, A],
    ['L', 2.95, A],
    ['L', 2.95, A - W],
    ['L', R, A - W],
    ['A', R - W, 0, 0, W, A - R],
    ['L', W, R],
]);
const nine = path([
    ['M', X, A - R],
    ['L', X, R],
    ['A', R, 0, 1, X - R, 0],
    ['L', 0.45, 0],
    ['L', 0.45, W],
    ['L', X - R, W],
    ['A', R - W, 0, 0, X - W, R],
    ['L', X - W, A - R],
]);

/* ---------- The glyphs: [advance, [plate, outline], …] ---------- */

const e = [X, [1, arc(R, R, 0, 314)], [0, rect(0.07, R - W / 2, X, R + W / 2)]];

export const GLYPHS = {
    a: [X, [1, ring(R, R)], [0, stem(X - W, 0, X)]],
    b: [X, [0, stem(0, 0, A)], [1, ring(R, R)]],
    c: [X - 0.4, [1, arc(R, R, 46, 314)]],
    d: [X, [1, ring(R, R)], [0, stem(X - W, 0, A)]],
    e,
    é: [X, ...e.slice(1), [0, poly([1.35, X + 0.35], [2.25, X + 0.35], [3, A], [1.95, A])]],
    f: [2.35, [0, crook(0.42, 2.45)], [1, rect(0, X - W, 2.25, X)]],
    g: [X, [1, ring(R, R)], [0, hook(X, X, 0.62)]],
    h: [X, [0, stem(0, 0, A)], [1, arch(0)]],
    i: [W + 0.12, [0, stem(0.06, 0, X)], [1, circle(W / 2 + 0.06, A - 0.6, 0.62)]],
    j: [1.7, [0, hook(1.6, X, -0.25)], [1, circle(1.6 - W / 2, A - 0.6, 0.62)]],
    k: [3.3, [0, stem(0, 0, A)], [1, poly([W - 0.25, 1.62], [2.08, X], [3.28, X], [1.98, 1.9], [3.38, 0], [2.16, 0], [W + 0.32, 1.72 - 0.02])]],
    l: [W, [0, stem(0, 0, A)]],
    m: [2 * X - W, [0, stem(0, 0, X)], [1, arch(0)], [0, arch(X - W)]],
    n: [X, [0, stem(0, 0, X)], [1, arch(0)]],
    o: [X, [1, ring(R, R)]],
    p: [X, [0, stem(0, D, X)], [1, ring(R, R)]],
    q: [X, [1, ring(R, R)], [0, stem(X - W, D, X)]],
    r: [2.32, [0, stem(0, 0, X)], [1, arc(R, X - R, 66, 180)]],
    s: [S, [1, sTop], [0, sBottom]],
    t: [2.4, [0, foot(0.48, A - 0.65, 2.42)], [1, rect(0, X - W, 2.3, X)]],
    u: [X, [1, bowl(0)], [0, stem(X - W, 0, X)]],
    v: [3.5, [1, poly([0, X], [1.06, X], [2.28, 0], [1.22, 0])], [0, poly([3.5, X], [2.44, X], [1.22, 0], [2.28, 0])]],
    w: [2 * X - W, [1, bowl(0)], [0, bowl(X - W)], [1, stem(2 * X - 2 * W, 0, X)]],
    x: [3.5, [1, poly([0, X], [1.2, X], [3.5, 0], [2.3, 0])], [0, poly([3.5, X], [2.3, X], [0, 0], [1.2, 0])]],
    y: [X, [1, bowl(0)], [0, hook(X, X, 0.62)]],
    z: [3.1, [0, rect(0, X - W, 3.1, X) + rect(0, 0, 3.1, W)], [1, poly([1.8, X], [3.1, X], [1.3, 0], [0, 0])]],
    0: [X, [1, capTop], [0, capBottom]],
    1: [2.05, [0, stem(2.05 - W, 0, A)], [1, rect(0.1, A - W, 2.05, A)]],
    2: [X, [1, arc(R, A - R, -38, 180) + poly(point(R, A - R, R, -38), point(R, A - R, R - W, -38), [0, 0.5], [0, 0], [1.02, 0])], [0, rect(0, 0, X, W)]],
    3: [2 * r3, [1, arc(r3, A - r3, -90, 158, r3) + rect(r3 - 0.5, A - 2 * r3, r3 + 0.01, A - 2 * r3 + W)], [0, arc(r3, r3, -158, 90, r3) + rect(r3 - 0.5, 2 * r3 - W, r3 + 0.01, 2 * r3)]],
    4: [X + 0.1, [1, poly([1.75, A], [2.85, A], [1.18, 2.02], [X + 0.1, 2.02], [X + 0.1, 2.02 - W], [0, 2.02 - W], [0, 1.95])], [0, stem(2.02, 0, A - 1.55)]],
    5: [X, [0, rect(0.3, A - W, 3.15, A) + rect(0.3, 2.35, 0.3 + W, A - W + 0.01)], [1, arc(R, R, -150, 128)]],
    6: [X, [1, ring(R, R)], [0, six]],
    7: [3.3, [0, rect(0, A - W, 3.3, A)], [1, poly([2.25, A], [3.3, A], [1.62, 0], [0.57, 0])]],
    8: [2 * r3, [1, ring(r3, A - r3, r3)], [0, ring(r3, r3, r3)]],
    9: [X, [1, ring(R, A - R)], [0, nine]],
    '.': [1.1, [1, circle(0.55, 0.55, 0.55)]],
    '-': [1.8, [0, rect(0.1, R - W / 2, 1.7, R + W / 2)]],
    '+': [2.9, [0, stem(1.45 - W / 2, R - 1.45, R + 1.45)], [1, rect(0, R - W / 2, 2.9, R + W / 2)]],
    '!': [1.1, [0, stem(0.09, 1.55, A)], [1, circle(0.55, 0.55, 0.55)]],
    '?': [2.9, [1, arc(1.45, A - 1.45, -90, 176, 1.45)], [0, stem(0.99, 1.5, 3.22)], [1, circle(1.45, 0.55, 0.55)]],
    ' ': [1.35],
};

/* ---------- Setting a line ---------- */

// Places the parts of a line of text. `gap` is the space between letters, in units.
export const setLine = (text, { gap = METRICS.gap } = {}) => {
    let x = 0;
    const parts = [];
    [...String(text).toLowerCase()].forEach((ch, letter) => {
        const [advance, ...pieces] = GLYPHS[ch] || GLYPHS[' '];
        pieces.forEach(([plate, d]) => parts.push({ plate, d, x: +x.toFixed(3), letter }));
        x += advance + gap;
    });
    return { parts, width: Math.max(0.01, x - gap), letters: [...String(text)].length };
};

const outlines = new Map();
const outline = (d) => {
    if (!outlines.has(d)) outlines.set(d, new Path2D(d));
    return outlines.get(d);
};

// The same letters on a canvas, one plate at a time: baseline at (x, y), `u` pixels per unit.
export const paintLine = (ctx, text, plate, { x = 0, y = 0, u = 10, gap, only } = {}) => {
    const line = setLine(text, gap === undefined ? {} : { gap });
    line.parts.forEach((p) => {
        if (p.plate !== plate || (only && !only(p))) return;
        ctx.save();
        ctx.translate(x + p.x * u, y);
        ctx.scale(u, u);
        ctx.fill(outline(p.d));
        ctx.restore();
    });
    return line.width * u;
};

// The parts on their own, for the big overprinted shapes and the kit-of-parts sheet.
export const PARTS = { rect, poly, circle, ring, arc, stem, arch, bowl, W, R, X, A, D };
export const paintPart = (ctx, d, { x = 0, y = 0, u = 10, turn = 0 } = {}) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(u, u);
    ctx.fill(outline(d));
    ctx.restore();
};
