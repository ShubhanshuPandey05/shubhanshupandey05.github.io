// Turns the letters of Shrikhand into outlines the Rickshaw design can carve into 3D
// blocks, and writes src/rickshaw/world/glyphs.json. Curves are flattened here, so the
// site ships points instead of a font parser.
//
// Run with: npx -p opentype.js@1.3.4 node scripts/rickshaw-glyphs.mjs
// Shrikhand is by Jonny Pinhorn, under the SIL Open Font License.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = () => {
    const bases = [import.meta.url, ...(process.env.PATH || '').split(path.delimiter).map((dir) => path.join(dir, '..', 'x.js'))];
    for (const base of bases) {
        try {
            return createRequire(base)('opentype.js');
        } catch {
            /* try the next place npx may have put it */
        }
    }
    throw new Error('opentype.js not found: run this through npx as shown above');
};
const opentype = load();

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&!?.,-+/\'#';
const UNITS = 1000; // points per em in the output
const FLAT = 2.2; // how far (in those points) a flattened curve may stray from the real one

const file = await readFile(path.join(root, 'node_modules/@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff'));
const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const k = UNITS / font.unitsPerEm;

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// How many straight pieces a curve needs, from how far its control points bow out.
const pieces = (from, controls, to) => {
    const bow = Math.max(
        ...controls.map((c) => {
            const mid = lerp(from, to, 0.5);
            return Math.hypot(c[0] - mid[0], c[1] - mid[1]);
        })
    );
    return Math.max(2, Math.min(14, Math.ceil(Math.sqrt(bow / FLAT) * 0.72)));
};

const contoursOf = (glyph) => {
    const contours = [];
    let pts = [];
    let at = [0, 0];
    const push = (p) => {
        const last = pts[pts.length - 1];
        if (!last || Math.hypot(last[0] - p[0], last[1] - p[1]) > 0.5) pts.push(p);
        at = p;
    };
    glyph.path.commands.forEach((c) => {
        const to = c.x === undefined ? null : [c.x * k, c.y * k];
        if (c.type === 'M') {
            pts = [];
            push(to);
        } else if (c.type === 'L') push(to);
        else if (c.type === 'Q') {
            const from = at;
            const q = [c.x1 * k, c.y1 * k];
            const n = pieces(from, [q], to);
            for (let i = 1; i <= n; i++) push(lerp(lerp(from, q, i / n), lerp(q, to, i / n), i / n));
        } else if (c.type === 'C') {
            const from = at;
            const a = [c.x1 * k, c.y1 * k];
            const b = [c.x2 * k, c.y2 * k];
            const n = pieces(from, [a, b], to);
            for (let i = 1; i <= n; i++) {
                const t = i / n;
                const ab = lerp(a, b, t);
                push(lerp(lerp(lerp(from, a, t), ab, t), lerp(ab, lerp(b, to, t), t), t));
            }
        } else if (c.type === 'Z') {
            const first = pts[0];
            const last = pts[pts.length - 1];
            if (pts.length > 1 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.5) pts.pop();
            if (pts.length > 2) contours.push(pts);
        }
    });
    return contours;
};

const area = (pts) => pts.reduce((sum, p, i) => sum + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0) / 2;
const inside = ([x, y], pts) => {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
};

const flat = (pts) => pts.flatMap(([x, y]) => [Math.round(x), Math.round(y)]);

const glyphs = {};
for (const char of CHARS) {
    const glyph = font.charToGlyph(char);
    // font.getPath flips y for screens; the raw glyph path keeps it pointing up, as 3D wants.
    glyph.path.commands = glyph.path.commands || [];
    const contours = contoursOf(glyph);
    const solids = contours.filter((c, i) => contours.filter((o, j) => j !== i && inside(c[0], o)).length % 2 === 0);
    const holes = contours.filter((c) => !solids.includes(c));
    glyphs[char] = {
        w: Math.round(glyph.advanceWidth * k),
        s: solids.map((o) => ({
            o: flat(area(o) > 0 ? o : [...o].reverse()),
            h: holes.filter((h) => inside(h[0], o)).map((h) => flat(area(h) < 0 ? h : [...h].reverse())),
        })),
    };
}

// The pairs that need tucking together.
const kern = {};
for (const a of CHARS)
    for (const b of CHARS) {
        const v = Math.round(font.getKerningValue(font.charToGlyph(a), font.charToGlyph(b)) * k);
        if (Math.abs(v) > 8) kern[a + b] = v;
    }

await writeFile(path.join(root, 'src/rickshaw/world/glyphs.json'), JSON.stringify({ units: UNITS, glyphs, kern }));
const points = Object.values(glyphs).reduce((n, g) => n + g.s.reduce((m, s) => m + s.o.length / 2 + s.h.reduce((q, h) => q + h.length / 2, 0), 0), 0);
console.log(`${Object.keys(glyphs).length} glyphs, ${points} points, ${Object.keys(kern).length} kerning pairs`);
