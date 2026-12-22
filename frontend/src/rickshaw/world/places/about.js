import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace } from 'three';
import { doll } from '../auto';
import { ball, block, cyl, place, rod, turn } from '../kit';
import { toyMesh, variant } from '../material';
import { ashoka, bush, house, marigolds, palm } from '../toys';
import { FACE, PLAIN, fit } from '../signs';

/*
 * About: a tri-vision hoarding. Nine three-sided posts turn one after another and the
 * picture changes: the driver painted like a film star, his trade, and his numbers.
 */
export const SPAN = 11;
export const region = 'read'; // long texts: the auto stays out of the left column
export const view = {
    wide: { x: 0.35, y: 2.55, z: -2, w: 7.9, h: 6.1, pitch: 8, yaw: -3, car: -2.15 },
    tall: { x: 0.4, y: 2.3, z: -2, w: 6.6, h: 5.2, pitch: 9, yaw: 0, car: -2.6 },
};

const W = 5.4;
const H = 3.3;
const N = 9;
const TW = 1080;
const TH = 660;

const rays = (ctx, cx, cy, a, b, n = 20) => {
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, TW, TH);
    ctx.fillStyle = b;
    for (let i = 0; i < n; i += 2) {
        const p = (i / n) * Math.PI * 2 + 0.08;
        const q = ((i + 1) / n) * Math.PI * 2 + 0.08;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(p) * 1600, cy + Math.sin(p) * 1600);
        ctx.lineTo(cx + Math.cos(q) * 1600, cy + Math.sin(q) * 1600);
        ctx.fill();
    }
};
const disc = (ctx, x, y, r, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
};
const border = (ctx, colour) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 16;
    ctx.strokeRect(20, 20, TW - 40, TH - 40);
};
const say = (ctx, text, x, y, size, colour, { face = FACE, align = 'left', weight = 400, stroke, wide } = {}) => {
    ctx.font = `${weight} ${wide ? fit(ctx, text, face, size, wide, weight) : size}px ${face}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    if (stroke) {
        ctx.lineJoin = 'round';
        ctx.lineWidth = stroke[1];
        ctx.strokeStyle = stroke[0];
        ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y);
};

// Hand-coloured, like the lobby cards outside a cinema: every grey becomes a paint
// between maroon and cream.
const paintPortrait = (img, w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h);
    const stops = [
        [0, 52, 12, 34],
        [0.32, 122, 28, 36],
        [0.58, 214, 106, 52],
        [0.8, 255, 190, 104],
        [1, 255, 242, 214],
    ];
    for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.pow(d.data[i] / 255, 0.92);
        let k = 1;
        while (k < stops.length - 1 && v > stops[k][0]) k++;
        const [a, b] = [stops[k - 1], stops[k]];
        const t = Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])));
        d.data[i] = a[1] + (b[1] - a[1]) * t;
        d.data[i + 1] = a[2] + (b[2] - a[2]) * t;
        d.data[i + 2] = a[3] + (b[3] - a[3]) * t;
    }
    ctx.putImageData(d, 0, 0);
    return c;
};
const silhouette = (src, colour) => {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, c.width, c.height);
    return c;
};

const drawFaces = (ctx, content, img) => {
    // 1: the star of the show
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, TW, TH);
    ctx.clip();
    rays(ctx, TW * 0.68, TH * 0.5, '#ffb515', '#ff8d1f');
    disc(ctx, TW * 0.68, TH * 0.52, 300, '#e2341d');
    disc(ctx, TW * 0.68, TH * 0.52, 262, '#ffd02e');
    if (img) {
        const h = 640;
        const w = Math.round((img.naturalWidth / img.naturalHeight) * h);
        const x = TW * 0.68 - w / 2;
        const y = TH - h + 34;
        const painted = paintPortrait(img, w, h);
        const edge = silhouette(painted, '#fff7ea');
        for (let i = 0; i < 20; i++) ctx.drawImage(edge, x + Math.cos((i / 20) * Math.PI * 2) * 8, y + Math.sin((i / 20) * Math.PI * 2) * 8);
        ctx.drawImage(painted, x, y);
    }
    say(ctx, 'Your driver', 62, 178, 58, '#5a0f2a');
    say(ctx, content.name, 56, 320, 150, '#e2341d', { stroke: ['#fff7ea', 18], wide: 620 });
    say(ctx, content.last, 62, 440, 104, '#1f4fd8', { stroke: ['#fff7ea', 16], wide: 520 });
    ctx.fillStyle = '#5a0f2a';
    ctx.fillRect(62, 500, 356, 74);
    say(ctx, content.city, 84, 554, 46, '#ffd02e', { face: PLAIN, weight: 700, wide: 316 });
    border(ctx, '#e2341d');
    ctx.restore();

    // 2: the trade
    ctx.save();
    ctx.translate(0, TH);
    ctx.beginPath();
    ctx.rect(0, 0, TW, TH);
    ctx.clip();
    rays(ctx, TW / 2, TH * 1.1, '#0f9f96', '#0c8a86', 28);
    [330, 292].forEach((r, i) => disc(ctx, TW / 2, TH * 1.02, r, i ? '#ff7a1a' : '#ffd02e'));
    [246, 200].forEach((r, i) => disc(ctx, TW / 2, TH * 1.02, r, i ? '#8f1230' : '#e2186c'));
    const [first, ...rest] = content.title.split(' ');
    say(ctx, first, TW / 2, 250, 210, '#fff7ea', { align: 'center', stroke: ['#5a0f2a', 22], wide: 900 });
    say(ctx, rest.join(' '), TW / 2, 440, 210, '#ffd02e', { align: 'center', stroke: ['#5a0f2a', 22], wide: 900 });
    border(ctx, '#ffd02e');
    ctx.restore();

    // 3: the numbers
    ctx.save();
    ctx.translate(0, TH * 2);
    ctx.beginPath();
    ctx.rect(0, 0, TW, TH);
    ctx.clip();
    ctx.fillStyle = '#e2186c';
    ctx.fillRect(0, 0, TW, TH);
    const stats = content.stats.slice(0, 3);
    const wide = (TW - 80) / Math.max(1, stats.length);
    const tones = [
        ['#ffd02e', '#8f1230'],
        ['#fff7ea', '#1f4fd8'],
        ['#ffb515', '#0a5a3c'],
    ];
    stats.forEach(({ value, label }, i) => {
        const x = 40 + wide * i;
        ctx.fillStyle = tones[i][0];
        ctx.fillRect(x, 40, wide, TH - 80);
        disc(ctx, x + wide / 2, 270, 142, tones[i][1]);
        disc(ctx, x + wide / 2, 270, 124, tones[i][0]);
        say(ctx, String(value), x + wide / 2, 322, 150, tones[i][1], { align: 'center', wide: 210 });
        const words = label.split(' ');
        const mid = Math.ceil(words.length / 2);
        [words.slice(0, mid).join(' '), words.slice(mid).join(' ')].forEach((l, k) => l && say(ctx, l, x + wide / 2, 500 + k * 58, 54, tones[i][1], { align: 'center', face: PLAIN, weight: 800, wide: wide - 40 }));
    });
    border(ctx, '#fff7ea');
    ctx.restore();
};

// One post: three faces, each showing its strip of a different picture.
const prism = (i) => {
    const w = W / N;
    const inner = w / (2 * Math.sqrt(3));
    const pos = [];
    const nor = [];
    const uv = [];
    const idx = [];
    for (let f = 0; f < 3; f++) {
        const a = (f * Math.PI * 2) / 3;
        const nx = Math.sin(a);
        const nz = Math.cos(a);
        const tx = Math.cos(a);
        const tz = -Math.sin(a);
        const base = pos.length / 3;
        [
            [-0.5, 0],
            [0.5, 0],
            [0.5, 1],
            [-0.5, 1],
        ].forEach(([u, v]) => {
            pos.push(nx * inner + tx * u * w * 0.985, v * H, nz * inner + tz * u * w * 0.985);
            nor.push(nx, 0, nz);
            uv.push((i + u + 0.5) / N, 1 - (f + 1 - v) / 3);
        });
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const g = new BufferGeometry();
    const n = pos.length / 3;
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    g.setAttribute('color', new BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    g.setAttribute('aBase', new BufferAttribute(new Float32Array(n * 4), 4));
    const look = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) {
        look[k * 4] = 0.6;
        look[k * 4 + 1] = 0.62;
    }
    g.setAttribute('aLook', new BufferAttribute(look, 4));
    g.setIndex(idx);
    return g;
};

export const build = (p, { content, garbage }) => {
    const X = 0.7;
    const Z = -2.9;
    const LOW = 1.25;
    const seed = 0.31;
    p.toy(
        X,
        Z,
        (c) => {
            // Posts and a frame with bulbs all the way round.
            [-1, 1].forEach((s) => {
                c.add(
                    turn(
                        [
                            [0, -0.1, 'ink'],
                            [0.24, -0.1],
                            [0.24, 0.12, 'yellow'],
                            [0.15, 0.24, 'red'],
                            [0.13, 0.7, 'white'],
                            [0.13, 0.86, 'red'],
                            [0.12, LOW + 0.2],
                            [0, LOW + 0.2],
                        ],
                        { seg: 18, round: 0.03 }
                    ),
                    { at: [s * W * 0.32, 0, 0] }
                );
                c.add(rod([s * W * 0.32, 0.1, -0.9], [s * W * 0.32, LOW + 1.8, -0.3], 0.07, { seg: 10 }), { color: 'ink' });
                c.add(block(0.26, H + 0.62, 0.52, 0.08), { color: 'blue', at: [s * (W / 2 + 0.16), LOW - 0.16, 0] });
                c.add(ball(0.2, 16), { color: 'marigold', at: [s * (W / 2 + 0.16), LOW + H + 0.6, 0] });
            });
            c.add(block(W + 0.4, 0.26, 0.52, 0.08), { color: 'blue', at: [0, LOW - 0.2, 0] });
            c.add(block(W + 0.4, 0.26, 0.52, 0.08), { color: 'blue', at: [0, LOW + H + 0.12, 0] });
            c.add(block(W + 0.2, H + 0.2, 0.06, 0.02), { color: 'ink', at: [0, LOW - 0.05, -0.2] });
            // A plank for the painter.
            c.add(block(W * 0.94, 0.09, 0.62, 0.03), { color: 'wood', wood: 1, gloss: 0.6, at: [0, LOW - 0.36, 0.52] });
            [-0.44, 0, 0.44].forEach((u) => c.add(rod([W * u, LOW - 0.3, 0.74], [W * u, LOW - 0.08, 0.2], 0.03, { seg: 8 }), { color: 'ink' }));
            c.in(place([W * 0.34, LOW - 0.27, 0.56], [0, 2.5, 0]), () => doll(c, { body: 'orange', band: 'white', topi: true, scale: 1.35, arms: [[0.3, 0.5, -0.1], [0.12, 0.16, 0.18]] }));
            c.add(cyl(0.1, 0.18, { seg: 14 }), { color: 'red', at: [W * 0.23, LOW - 0.27, 0.6] });
            c.add(cyl(0.1, 0.18, { seg: 14 }), { color: 'blue', at: [W * 0.18, LOW - 0.27, 0.52] });
            // A ladder up to it.
            [-0.16, 0.16].forEach((x) => c.add(rod([-W * 0.42 + x, 0, 1.15], [-W * 0.42 + x, LOW - 0.25, 0.8], 0.03, { seg: 8 }), { color: 'wood', wood: 1 }));
            for (let i = 1; i < 5; i++) {
                const u = i / 5;
                c.add(rod([-W * 0.42 - 0.16, (LOW - 0.25) * u, 1.15 - 0.35 * u], [-W * 0.42 + 0.16, (LOW - 0.25) * u, 1.15 - 0.35 * u], 0.022, { seg: 6 }), { color: 'wood' });
            }
        },
        { seed }
    );

    // The bulbs chase each other round the frame after dark; by day they are just glass.
    const rig = p.rig(X, Z, { seed });
    const bulbs = [];
    const nx = 15;
    const ny = 9;
    for (let i = 0; i < nx; i++) {
        const x = (i / (nx - 1) - 0.5) * (W + 0.1);
        bulbs.push([x, LOW + H + 0.25], [x, LOW - 0.07]);
    }
    for (let i = 1; i < ny; i++) {
        const y = LOW - 0.07 + (i / ny) * (H + 0.32);
        bulbs.push([-W / 2 - 0.16, y], [W / 2 + 0.16, y]);
    }
    p.toy(X, Z, (c) => bulbs.forEach(([x, y]) => c.add(ball(0.062, 8), { color: 'yellow', at: [x, y, 0.28], glow: 3.2 })), { seed });
    [-0.4, -0.13, 0.13, 0.4].forEach((u) => [LOW + H + 0.25, LOW - 0.07].forEach((y) => p.lamp(X, Z, [W * u, y, 0.34], { size: 1.9, power: 0.7 })));

    const canvas = document.createElement('canvas');
    canvas.width = TW;
    canvas.height = TH * 3;
    const ctx = canvas.getContext('2d');
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    const paint = (img) => {
        drawFaces(ctx, content, img);
        texture.needsUpdate = true;
    };
    paint(null);
    p.setPortrait = (url) => {
        const img = new Image();
        img.onload = () => paint(img);
        img.src = url;
    };
    if (content.portrait) p.setPortrait(content.portrait);
    const material = variant({ map: texture, clearcoat: 0.4 });
    garbage.push(texture, material);
    const posts = Array.from({ length: N }, (_, i) => {
        const mesh = toyMesh(prism(i), { material, cast: false });
        mesh.position.set((i + 0.5) * (W / N) - W / 2, LOW + 0.02, 0.08);
        rig.add(mesh);
        return mesh;
    });
    // Every few seconds the posts turn a third of the way round, one after another.
    const HOLD = 5.2;
    const TURN = 1.5;
    let clock = 0;
    let face = 0;
    p.flip = () => {
        if (clock < HOLD) clock = HOLD;
    };
    p.onHonk = p.flip;
    p.tick((t, dt, near) => {
        if (near > 0.2) clock += dt;
        if (clock > HOLD + TURN) {
            clock = 0;
            face = (face + 1) % 3;
        }
        posts.forEach((m, i) => {
            const u = Math.min(1, Math.max(0, (clock - HOLD - i * 0.075) / 0.85));
            const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
            m.rotation.y = -((face + e) * Math.PI * 2) / 3;
        });
    });

    // The audience.
    const crowd = [
        [0.35, -1.45, { body: 'rani', band: 'yellow', bun: true }, 1.7, 1.35],
        [0.95, -1.6, { body: 'green', band: 'white', turban: 'red' }, 1.6, 1.6],
        [1.45, -1.35, { body: 'yellow', band: 'red' }, 1.8, 1.0],
        [3.7, -1.35, { body: 'blue', band: 'yellow' }, 1.9, 1.5],
    ];
    crowd.forEach(([x, z, look, yaw, scale]) => p.toy(x, z, (c) => doll(c, { ...look, scale: scale * 1.15 }), { yaw }));
    p.toy(5.0, -3.6, (c) => palm(c, { h: 3.2, lean: -0.12 }));
    p.toy(-4.4, -3.2, (c) => ashoka(c, { h: 3 }));
    p.toy(-5.0, -2.6, (c) => ashoka(c, { h: 2.4 }));
    p.toy(-4.4, -5.2, (c) => house(c, { wall: 'mint', awning: 'orange', h: 1.8, floors: 2 }), { yaw: 0.2 });
    p.toy(4.9, 1.9, (c) => bush(c));
    p.toy(-1.2, 2.4, (c) => marigolds(c, { n: 6, wide: 1.3 }));
    p.solid(X - 1.7, Z, 0.7).solid(X + 1.7, Z, 0.7).solid(0.9, -1.5, 0.7);
    p.hot(X, Z, [W + 0.6, LOW + H + 0.5, 0.8], 'about');
};
