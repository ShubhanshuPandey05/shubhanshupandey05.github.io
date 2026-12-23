import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, LineBasicMaterial, LineSegments, Object3D, SRGBColorSpace } from 'three';
import { doll } from '../auto';
import { cyl, place, rod } from '../kit';
import { variant } from '../material';
import { PLAIN, breakLines, fit } from '../signs';
import { ashoka, house, palm, tree } from '../toys';

/*
 * Skills: Uttarayan, the January day when the whole of Gujarat is on its roofs flying
 * kites. Every skill is one. Choose a group and its kites come forward, big enough to
 * read, while the others climb away.
 */
export const SPAN = 11;
export const region = 'sky';
export const drift = 0.4;
export const view = {
    wide: { x: 0.9, y: 4.75, z: -3, w: 10.6, h: 10.6, pitch: 3, yaw: 0, car: -4.2 },
    tall: { x: 0.4, y: 4.0, z: -3, w: 8.6, h: 8.8, pitch: 4, yaw: 0, car: -2.9 },
};

// Paint for each group: the kite, its lower half, the ink of its cross.
export const COLOURS = {
    Backend: ['#e2341d', '#ffd02e', '#8f1230'],
    Frontend: ['#1f4fd8', '#58c4f2', '#1c2a78'],
    Database: ['#0f9150', '#a8cf3a', '#0a5a3c'],
    DevOps: ['#ff7a1a', '#ffe08a', '#8f3a00'],
    Tools: ['#6a3fc6', '#d5bcff', '#3a1f7a'],
    Other: ['#e2186c', '#ffb3d2', '#8f1230'],
};
const LOOKS = Object.values(COLOURS);
export const coloursOf = (category) => {
    if (COLOURS[category]) return COLOURS[category];
    let h = 0;
    for (const ch of String(category)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return LOOKS[h % LOOKS.length];
};

const CELL = 256;
const PER_ROW = 8;
const MAX = PER_ROW * PER_ROW;
const TALL = 1.28; // a kite is a little taller than it is wide

// A fighter kite: a diamond with a small fin, bowed across its spar.
const kiteGeometry = () => {
    const pos = [];
    const uv = [];
    const idx = [];
    const at = (x, y) => {
        pos.push(x, y * TALL, -0.42 * x * x - 0.1 * Math.abs(y));
        uv.push(x + 0.5, y * 0.94 + 0.53);
        return pos.length / 3 - 1;
    };
    const n = 6;
    const rows = [];
    for (let j = 0; j <= n; j++) {
        const y = (j / n) * 1 - 0.5;
        const half = 0.5 - Math.abs(y);
        const row = [];
        for (let i = 0; i <= n; i++) row.push(at((i / n - 0.5) * 2 * half, y));
        rows.push(row);
    }
    for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
            const [a, b, c, d] = [rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]];
            idx.push(a, b, c, b, d, c);
        }
    const f = [at(0, -0.43), at(-0.13, -0.56), at(0.13, -0.56)];
    idx.push(f[0], f[1], f[2]);
    const g = new BufferGeometry();
    const count = pos.length / 3;
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.setAttribute('color', new BufferAttribute(new Float32Array(count * 3).fill(1), 3));
    g.setAttribute('aBase', new BufferAttribute(new Float32Array(count * 4), 4));
    const look = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
        look[i * 4] = 0.35;
        look[i * 4 + 1] = 0.75;
    }
    g.setAttribute('aLook', new BufferAttribute(look, 4));
    return g;
};

const paintKite = (ctx, x, y, name, category, i) => {
    const [a, b, ink] = coloursOf(category);
    const c = CELL / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.rect(0, 0, CELL, CELL);
    ctx.clip();
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, CELL, CELL);
    ctx.fillStyle = b;
    // Four of the patterns every kite shop has.
    if (i % 4 === 0) ctx.fillRect(0, c, CELL, c);
    else if (i % 4 === 1) {
        ctx.fillRect(0, 0, c, CELL);
    } else if (i % 4 === 2) {
        ctx.beginPath();
        ctx.arc(c, c - 70, 40, 0, 7);
        ctx.arc(c, c + 74, 34, 0, 7);
        ctx.fill();
        ctx.fillRect(0, CELL - 34, CELL, 34);
    } else {
        ctx.beginPath();
        ctx.moveTo(c, 0);
        ctx.lineTo(CELL, c);
        ctx.lineTo(c, CELL);
        ctx.lineTo(c, 0);
        ctx.fill();
    }
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c, 0);
    ctx.lineTo(c, CELL);
    ctx.moveTo(0, c + 6);
    ctx.quadraticCurveTo(c, c - 64, CELL, c + 6);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // The name on a paper band across the middle, where a kite is widest.
    const lines = name.length > 10 ? breakLines(name, 2) : [name];
    const px = Math.min(...lines.map((l) => fit(ctx, l, PLAIN, lines.length > 1 ? 40 : 52, lines.length > 1 ? 156 : 178, 800)));
    ctx.font = `800 ${px}px ${PLAIN}`;
    const wide = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const high = lines.length * px * 0.96 + 18;
    ctx.fillStyle = '#fff7ea';
    ctx.beginPath();
    ctx.roundRect(c - wide / 2 - 13, c - high / 2, wide + 26, high, 13);
    ctx.fill();
    ctx.fillStyle = '#27121d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((l, k) => ctx.fillText(l, c, c + 3 + (k - (lines.length - 1) / 2) * px * 0.96));
    ctx.restore();
};

const jitter = (i, k) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v) - 0.5;
};

export const build = (p, { content, garbage }) => {
    const skills = content.skills.slice(0, MAX);
    const n = skills.length;

    // Roofs full of people.
    const homes = [
        [-1.9, -3.0, { w: 2.0, h: 1.7, d: 1.5, wall: 'pink', trim: 'white', doorway: 'blue', awning: 'yellow' }, 0.1],
        [0.75, -3.4, { w: 2.1, h: 2.35, d: 1.5, wall: 'yellow', trim: 'white', doorway: 'rani', awning: 'teal', floors: 2 }, -0.04],
        [3.4, -3.0, { w: 2.1, h: 1.55, d: 1.5, wall: 'mint', trim: 'white', doorway: 'red', awning: 'orange' }, -0.12],
    ];
    const flyers = [
        [homes[0], -0.45, { body: 'blue', band: 'yellow' }],
        [homes[0], 0.25, { body: 'white', band: 'red', bun: true }],
        [homes[1], -0.6, { body: 'green', band: 'white', turban: 'orange' }],
        [homes[1], 0.1, { body: 'rani', band: 'yellow', bun: true }],
        [homes[2], -0.65, { body: 'orange', band: 'white', topi: true }],
        [homes[2], 0.1, { body: 'violet', band: 'lime' }],
    ];
    homes.forEach(([x, z, look, yaw], i) => {
        const seed = 0.12 + i * 0.12;
        p.toy(x, z, (c) => house(c, look), { yaw, seed });
        p.lamp(x, z, [look.w * 0.24, 0.6, look.d / 2 + 0.3], { yaw, size: 2, power: 0.8 });
        p.solid(x, z, 1.3);
    });
    const hands = flyers.map(([home, dx, look], i) => {
        const [x, z, h, yaw] = home;
        const seed = 0.12 + homes.indexOf(home) * 0.12;
        const spot = [dx * 1.0, h.h + 0.02, 0.32];
        const s = 1.35;
        p.toy(
            x,
            z,
            (c) =>
                c.in(place(spot, [0, i % 2 ? 1.2 : 1.9, 0]), () => {
                    doll(c, { ...look, scale: s, arms: [[0.22, 0.62, -0.1], [0.24, 0.3, 0.12]] });
                    // The spool the string runs off.
                    c.add(cyl(0.07, 0.2, { seg: 12 }), { color: 'marigold', at: [0.34, 0.3, 0.26], rot: [Math.PI / 2, 0, 0] });
                    c.add(rod([0.34, 0.3, 0.02], [0.34, 0.3, 0.32], 0.02, { seg: 6 }), { color: 'wood' });
                }),
            { yaw, seed }
        );
        return p.relate([x, z, yaw], [0, -3], [spot[0], spot[1] + 0.84, spot[2] + 0.1]);
    });

    const canvas = document.createElement('canvas');
    canvas.width = CELL * PER_ROW;
    canvas.height = CELL * PER_ROW;
    const ctx = canvas.getContext('2d');
    skills.forEach((s, i) => paintKite(ctx, (i % PER_ROW) * CELL, Math.floor(i / PER_ROW) * CELL, s.name, s.category, i));
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;

    // Every copy shows its own square of the sheet.
    const material = variant({ map: texture, side: DoubleSide, clearcoat: 0.25, roughness: 0.7 }, function kite(shader) {
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', 'attribute vec2 aCell;\n#include <common>')
            .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = aCell + uv / ${PER_ROW.toFixed(1)};`);
    });
    const geometry = kiteGeometry();
    const cells = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) cells.set([(i % PER_ROW) / PER_ROW, 1 - (Math.floor(i / PER_ROW) + 1) / PER_ROW], i * 2);
    geometry.setAttribute('aCell', new InstancedBufferAttribute(cells, 2));
    const mesh = new InstancedMesh(geometry, material, Math.max(1, n));
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.frustumCulled = false;
    const rig = p.rig(0, -3, { seed: 0.4 });
    rig.add(mesh);

    // Strings: a sagging line from every kite to the nearest pair of hands.
    const SEG = 9;
    const line = new BufferGeometry();
    const thread = new Float32Array(n * SEG * 2 * 3);
    line.setAttribute('position', new BufferAttribute(thread, 3).setUsage(DynamicDrawUsage));
    const lineMaterial = new LineBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0.55 });
    const strings = new LineSegments(line, lineMaterial);
    strings.frustumCulled = false;
    rig.add(strings);
    garbage.push(texture, material, lineMaterial);

    /* ---------- Where every kite wants to be ---------- */

    // Fill the sky with `count` kites of width `size`, row by row.
    const lay = (count, box) => {
        const aspect = box.w / box.h;
        const cols = Math.max(1, Math.round(Math.sqrt(count * aspect * 1.12)));
        const rows = Math.ceil(count / cols);
        const size = Math.min((box.w / cols) * 0.94, (box.h / rows) * 0.76, 2.3);
        return Array.from({ length: count }, (_, i) => {
            const r = Math.floor(i / cols);
            const inRow = r === rows - 1 ? count - r * cols : cols;
            const k = i % cols;
            const shift = r % 2 && inRow === cols ? 0.22 : r % 2 ? 0 : -0.22;
            return {
                x: box.x + ((k + 0.5) / inRow - 0.5) * box.w * (inRow === cols ? 1 : Math.min(1, inRow / cols + 0.1)) + shift * (box.w / cols) * 0.8,
                y: box.y + (0.5 - (r + 0.5) / rows) * box.h,
                size,
            };
        });
    };
    const WIDE = { x: 1.1, y: 6.7, w: 9.6, h: 6.2 };
    const TALL_SKY = { x: 0.45, y: 6.45, w: 7.7, h: 6.5 };
    let box = WIDE;
    const want = Array.from({ length: n }, () => ({ x: 0, y: 5, z: 0, s: 1 }));
    const now = want.map((_, i) => ({ x: jitter(i, 1) * 5, y: 1.5, z: 0, s: 0.01, vx: 0, vy: 0 }));
    let filter = null;
    const arrange = () => {
        const chosen = filter ? skills.map((s, i) => (s.category === filter ? i : -1)).filter((i) => i >= 0) : skills.map((_, i) => i);
        const spots = lay(chosen.length, box);
        chosen.forEach((i, k) => {
            const spot = spots[k];
            Object.assign(want[i], { x: spot.x + jitter(i, 2) * spot.size * 0.2, y: spot.y + jitter(i, 3) * spot.size * 0.24, z: jitter(i, 4) * 0.7, s: spot.size });
        });
        if (!filter) return;
        const others = skills.map((s, i) => (s.category === filter ? -1 : i)).filter((i) => i >= 0);
        others.forEach((i, k) => {
            // Up and out of the way, small and far, but not in front of the words.
            const u = (k + 0.5) / others.length;
            const x = box === WIDE ? -3.4 + u * 15 : (u - 0.5) * 17 + 1;
            Object.assign(want[i], { x, y: 10.2 + jitter(i, 5) * 2.6 + Math.sin(u * Math.PI) * 1.4, z: -9 + jitter(i, 6) * 2, s: 0.75 });
        });
    };
    arrange();
    p.onView = (wide) => {
        box = wide ? WIDE : TALL_SKY;
        arrange();
    };

    let lifted = -1;
    p.kites = {
        filter(category) {
            filter = category || null;
            arrange();
        },
        lift(name) {
            lifted = name ? skills.findIndex((s) => s.name === name) : -1;
        },
        names: skills.map((s) => s.name),
    };
    let gust = 0;
    p.onHonk = () => (gust = 1);

    const pose = new Object3D();
    const settle = () => now.forEach((k, i) => Object.assign(k, { x: want[i].x, y: want[i].y, z: want[i].z, s: want[i].s, vx: 0, vy: 0 }));
    p.settle = settle;
    p.tick((t, dt) => {
        gust *= Math.exp(-dt * 1.6);
        const step = Math.min(dt, 0.033);
        for (let i = 0; i < n; i++) {
            const k = now[i];
            const w = want[i];
            const up = i === lifted;
            k.vx += ((w.x - k.x) * 16 - k.vx * 5.4) * step;
            k.vy += ((w.y + (up ? 0.3 : 0) - k.y) * 16 - k.vy * 5.4) * step;
            k.x += k.vx * step;
            k.y += k.vy * step;
            k.z += (w.z + (up ? 1.6 : 0) - k.z) * (1 - Math.exp(-dt * 4));
            k.s += (w.s * (up ? 1.5 : 1) - k.s) * (1 - Math.exp(-dt * 5));
            const a = t * (0.55 + (i % 5) * 0.06) + i * 1.7;
            const blow = 1 + gust * 5;
            const x = k.x + Math.sin(a) * 0.12 * k.s * blow;
            const y = k.y + Math.sin(a * 1.7 + 1) * 0.1 * k.s * blow;
            pose.position.set(x, y, k.z);
            pose.rotation.set(-0.16 + Math.sin(a * 1.3) * 0.12, Math.sin(a * 0.9 + 2) * 0.24, Math.sin(a) * 0.13 * blow - k.vx * 0.05);
            pose.scale.setScalar(Math.max(0.001, k.s));
            pose.updateMatrix();
            mesh.setMatrixAt(i, pose.matrix);
            // Its string.
            const [hx, hy, hz] = hands[i % hands.length];
            const y0 = y - k.s * 0.1;
            let px = x;
            let py = y0;
            let pz = k.z - 0.04;
            for (let s = 0; s < SEG; s++) {
                const u = (s + 1) / SEG;
                const sag = Math.sin(u * Math.PI) * 0.5;
                const qx = x + (hx - x) * u;
                const qy = y0 + (hy - y0) * u - sag;
                const qz = k.z + (hz - k.z) * u;
                const o = (i * SEG + s) * 6;
                thread[o] = px;
                thread[o + 1] = py;
                thread[o + 2] = pz;
                thread[o + 3] = qx;
                thread[o + 4] = qy;
                thread[o + 5] = qz;
                px = qx;
                py = qy;
                pz = qz;
            }
        }
        mesh.instanceMatrix.needsUpdate = true;
        line.attributes.position.needsUpdate = true;
    });

    p.toy(-4.3, -3.6, (c) => palm(c, { h: 2.8 }));
    p.toy(5.6, -3.8, (c) => ashoka(c, { h: 2.6 }));
    p.toy(5.4, -1.9, (c) => tree(c, { h: 1.6 }));
    p.hot(0.7, -3.2, [7, 3, 1.6], 'stack');
};
