import * as THREE from 'three';
import { Kit, box, cyl, cone, ball, ring, disc, dome } from './kit';
import { CROPS, FISH, cropById, fishById } from './items';

/*
 * The things of village life, modelled in code in the same chunky, rounded style as the
 * houses: fish and crops at every stage, dishes, tools, and everything you can build.
 * Each returns a Kit (see kit.js); things that move (flames, streamers) are built apart.
 * Everything stands on the origin and faces +Z.
 */
export const C = {
    wood: '#7a5234',
    woodDark: '#4e3423',
    woodLight: '#a77a4f',
    cedar: '#b5764a',
    bamboo: '#b9a15a',
    bambooDark: '#8a7a3a',
    stone: '#9a9a92',
    stoneDark: '#77776f',
    thatch: '#b8955a',
    red: '#d1402f',
    redDark: '#a72f22',
    paper: '#fbf6e8',
    black: '#2b2b2e',
    white: '#f5f5f2',
    metal: '#a6adb4',
    soil: '#6e4e33',
    soilWet: '#4a3424',
    leaf: '#4f9a3a',
    leafDark: '#3c7a2c',
    straw: '#d8bf7a',
};

const TAU = Math.PI * 2;
const rnd = (seed) => {
    let s = seed % 2147483647 || 7;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

// A leaf: a flattened blob from its base at `at`, pointing out along yaw, tilted up by `tilt`.
const leaf = (k, color, at, yaw, tilt, len, w = len * 0.4) => {
    const g = ball(0.5, 8, 5);
    g.scale(w, 0.06 * len + 0.004, len);
    g.translate(0, 0, len * 0.5);
    g.rotateX(-tilt);
    g.rotateY(yaw);
    g.translate(at[0], at[1], at[2]);
    k.add(g, color);
};

const stem = (k, color, x, z, y0, h, r = 0.012) => k.add(cyl(r * 0.8, r, h, 5), color, [x, y0 + h / 2, z]);

// ------------------------------------------------------------------ fish

// A fish `len` metres long, head to +Z. Its colours come from items.js.
export const fishKit = (id, len = 0.25) => {
    const f = fishById(id) || FISH[0];
    const k = new Kit();
    const long = !!f.long;
    const w = len * (long ? 0.11 : 0.2);
    const h = len * (long ? 0.13 : 0.28);
    const body = (from, to, color) => {
        const g = new THREE.SphereGeometry(0.5, 14, 6, 0, TAU, from, to - from);
        g.scale(w, h, len * 0.82);
        k.add(g, color);
    };
    body(0, Math.PI / 2, f.back);
    body(Math.PI / 2, Math.PI, f.belly);
    // A gentle stripe where the two halves meet.
    const stripe = ring(0.5, 0.012, 4, 16);
    stripe.rotateX(Math.PI / 2);
    stripe.scale(w * 1.02, 0.4, len * 0.8);
    k.add(stripe, f.fin);
    // Tail and fins.
    const tail = cone(0.5, 1, 4);
    tail.scale(0.05, 1, 1);
    tail.rotateX(-Math.PI / 2);
    k.add(tail, f.fin, [0, 0, -len * 0.46], [0, 0, 0], [len * 0.9, h * 1.5, len * 0.26]);
    const dorsal = cone(0.5, 1, 4);
    dorsal.scale(0.06, 1, 1);
    k.add(dorsal, f.fin, [0, h * 0.5, -len * 0.02], [0, 0, 0], [len * 0.4, h * 0.5, len * 0.28]);
    for (const s of [-1, 1]) {
        const fin = cone(0.5, 1, 3);
        fin.scale(0.1, 1, 1);
        k.add(fin, f.fin, [s * w * 0.45, -h * 0.25, len * 0.1], [0.9, 0, s * 0.9], [len * 0.25, len * 0.12, len * 0.15]);
        k.add(ball(1, 6, 4), '#15171a', [s * w * 0.38, h * 0.12, len * 0.33], [0, 0, 0], len * 0.028);
        k.add(ball(1, 6, 4), '#f4f4f0', [s * w * 0.4, h * 0.14, len * 0.335], [0, 0, 0], len * 0.016);
    }
    if (f.spots) {
        const r = rnd(id.length * 977);
        for (let i = 0; i < 10; i++) {
            const s = r() < 0.5 ? -1 : 1;
            const z = (r() - 0.5) * len * 0.6;
            const y = (r() - 0.2) * h * 0.35;
            k.add(ball(1, 5, 4), f.spots, [s * w * 0.47, y, z], [0, 0, 0], [len * 0.008, len * 0.022, len * 0.026]);
        }
    }
    if (f.whiskers) {
        for (const s of [-1, 1]) k.add(cyl(0.003, 0.004, len * 0.25, 4), f.fin, [s * w * 0.3, -h * 0.05, len * 0.48], [0.4, 0, s * 1.2]);
    }
    return k;
};

// Things that come up instead of a fish.
export const junkKit = (id) => {
    const k = new Kit();
    if (id === 'geta') {
        k.add(box(0.1, 0.02, 0.22), C.woodLight, [0, 0.05, 0]);
        for (const z of [-0.06, 0.06]) k.add(box(0.09, 0.04, 0.02), C.wood, [0, 0.02, z]);
        k.add(cyl(0.004, 0.004, 0.1, 4), C.red, [0, 0.075, 0.03], [0, 0, Math.PI / 2]);
    } else {
        k.add(cyl(0.035, 0.035, 0.12, 10), '#8fd0c8', [0, 0.06, 0]);
        k.add(cyl(0.015, 0.03, 0.05, 10), '#8fd0c8', [0, 0.145, 0]);
        k.add(cyl(0.016, 0.016, 0.012, 10), '#3a7fc2', [0, 0.175, 0]);
    }
    return k;
};

// ------------------------------------------------------------------ the garden

// A crop at a stage: 0 seeds just sown, 1 sprout, 2 young, 3 nearly there, 4 ready.
export const cropKit = (id, stage) => {
    const c = cropById(id) || CROPS[0];
    const k = new Kit();
    const r = rnd(id.length * 131 + stage * 7);
    const L = c.leaf;
    if (stage === 0) {
        // Furrows of fresh earth and a marker stick with the seed packet's colour.
        for (const x of [-0.35, 0, 0.35]) k.add(box(0.14, 0.05, 1.2), '#5a3d27', [x, 0.02, 0]);
        k.add(box(0.02, 0.3, 0.02), C.woodLight, [0.6, 0.15, 0.6]);
        k.add(box(0.12, 0.1, 0.012), c.color, [0.6, 0.3, 0.6]);
        return k;
    }
    if (stage === 1) {
        // A sprout or three: two seed leaves each.
        const n = id === 'pumpkin' || id === 'sunflower' || id === 'corn' ? 1 : 3;
        for (let i = 0; i < n; i++) {
            const x = n === 1 ? 0 : (i - 1) * 0.4;
            stem(k, L, x, 0, 0, 0.06, 0.006);
            for (const s of [-1, 1]) leaf(k, '#7cc25a', [x, 0.06, 0], s * Math.PI / 2, 0.4, 0.06);
        }
        return k;
    }
    const g = stage === 2 ? 0.45 : stage === 3 ? 0.8 : 1;
    const ripe = stage === 4;
    switch (id) {
        case 'daikon': {
            for (const x of [-0.35, 0.35]) {
                for (let i = 0; i < 7; i++) leaf(k, i % 2 ? L : '#68b048', [x, 0.02, 0], (i / 7) * TAU + r(), 0.9 + r() * 0.3, 0.42 * g, 0.12 * g);
                if (ripe) {
                    k.add(cyl(0.07, 0.075, 0.16, 10), c.color, [x, 0.06, 0]);
                    k.add(cyl(0.06, 0.07, 0.04, 10), '#cfe3a8', [x, 0.15, 0]);
                }
            }
            break;
        }
        case 'cabbage': {
            for (let i = 0; i < 7; i++) leaf(k, '#5f9a48', [0, 0.04, 0], (i / 7) * TAU, 0.35, 0.42 * g, 0.3 * g);
            if (stage >= 3) k.add(ball(1, 12, 8), c.color, [0, 0.13 * g, 0], [0, 0, 0], [0.22 * g, 0.18 * g, 0.22 * g]);
            if (ripe) for (let i = 0; i < 5; i++) leaf(k, '#9cc873', [0, 0.06, 0], (i / 5) * TAU + 0.3, 1.0, 0.26, 0.22);
            break;
        }
        case 'strawberry': {
            for (const [x, z] of [[-0.4, -0.3], [0.35, -0.35], [-0.3, 0.4], [0.4, 0.35]]) {
                for (let i = 0; i < 5; i++) leaf(k, L, [x, 0.03, z], (i / 5) * TAU + r(), 0.5, 0.18 * g, 0.12 * g);
                if (stage === 3) for (let i = 0; i < 2; i++) k.add(ball(1, 6, 4), C.white, [x + (r() - 0.5) * 0.15, 0.1, z + (r() - 0.5) * 0.15], [0, 0, 0], 0.025);
                if (ripe) {
                    for (let i = 0; i < 3; i++) {
                        const bx = x + (r() - 0.5) * 0.22;
                        const bz = z + (r() - 0.5) * 0.22;
                        k.add(cone(0.035, 0.06, 8), c.color, [bx, 0.06, bz], [0, 0, Math.PI]);
                        k.add(cyl(0.03, 0.03, 0.01, 6), '#4f9a3a', [bx, 0.09, bz]);
                    }
                }
            }
            break;
        }
        case 'tomato': {
            const h = 1.1 * g;
            k.add(cyl(0.012, 0.012, h + 0.15, 5), C.bamboo, [0, (h + 0.15) / 2, 0]);
            stem(k, L, 0.04, 0, 0, h, 0.014);
            for (let i = 0; i < 6; i++) leaf(k, i % 2 ? L : C.leafDark, [0.04, 0.15 + (i / 6) * h * 0.85, 0], i * 2.3, 0.2, 0.24 * g, 0.16 * g);
            if (stage === 3) for (let i = 0; i < 4; i++) k.add(ball(1, 7, 5), '#7cbf4a', [0.12 * Math.cos(i * 1.6), 0.4 + i * 0.12, 0.12 * Math.sin(i * 1.6)], [0, 0, 0], 0.035);
            if (ripe) for (let i = 0; i < 6; i++) k.add(ball(1, 8, 6), i % 3 ? c.color : '#f07a3a', [0.13 * Math.cos(i * 1.4), 0.32 + i * 0.1, 0.13 * Math.sin(i * 1.4)], [0, 0, 0], 0.048);
            break;
        }
        case 'eggplant': {
            const h = 0.6 * g;
            stem(k, '#5a3d5a', 0, 0, 0, h, 0.015);
            for (let i = 0; i < 8; i++) leaf(k, i % 2 ? L : C.leafDark, [0, 0.1 + (i / 8) * h, 0], i * 2.1, 0.3, 0.3 * g, 0.2 * g);
            if (stage === 3) for (let i = 0; i < 3; i++) k.add(ball(1, 6, 4), '#a782c2', [0.15 * Math.cos(i * 2.1), h * 0.6, 0.15 * Math.sin(i * 2.1)], [0, 0, 0], 0.03);
            if (ripe) {
                for (let i = 0; i < 3; i++) {
                    const a = i * 2.1 + 0.5;
                    const x = 0.17 * Math.cos(a);
                    const z = 0.17 * Math.sin(a);
                    k.add(ball(1, 8, 6), c.color, [x, h * 0.45, z], [0, 0, 0.15], [0.05, 0.11, 0.05]);
                    k.add(cone(0.045, 0.05, 6), '#3e6a2e', [x, h * 0.45 + 0.11, z]);
                }
            }
            break;
        }
        case 'corn': {
            for (const x of [-0.3, 0.3]) {
                const h = 1.9 * g;
                stem(k, '#7aa84a', x, 0, 0, h, 0.022);
                for (let i = 0; i < 6; i++) leaf(k, i % 2 ? L : '#6fb04a', [x, 0.2 + (i / 6) * h * 0.8, 0], i * 2.4 + x, -0.1, 0.5 * g, 0.07 * g);
                if (stage >= 3) k.add(cone(0.05, 0.25 * g, 5), C.straw, [x, h + 0.08, 0]);
                if (ripe) {
                    k.add(ball(1, 8, 6), c.color, [x + 0.08, h * 0.55, 0.04], [0, 0, -0.35], [0.05, 0.14, 0.05]);
                    leaf(k, '#9cc873', [x + 0.05, h * 0.47, 0.03], 0.5, 1.1, 0.24, 0.07);
                }
            }
            break;
        }
        case 'satsuma': {
            for (let i = 0; i < 14; i++) {
                const a = r() * TAU;
                const d = r() * 0.55 * g;
                leaf(k, i % 2 ? L : C.leafDark, [Math.cos(a) * d, 0.03 + r() * 0.08, Math.sin(a) * d], r() * TAU, 0.2, 0.16 * Math.max(0.6, g), 0.15 * Math.max(0.6, g));
            }
            if (ripe) for (let i = 0; i < 3; i++) k.add(ball(1, 8, 6), c.color, [(i - 1) * 0.28, 0.03, 0.25 * (i % 2 ? 1 : -1)], [i, 0, 0.3], [0.06, 0.05, 0.11]);
            break;
        }
        case 'pumpkin': {
            for (let i = 0; i < 6; i++) {
                const a = i * 1.05;
                leaf(k, i % 2 ? L : C.leafDark, [Math.cos(a) * 0.25 * g, 0.12 * g, Math.sin(a) * 0.25 * g], a, 0.25, 0.4 * g, 0.4 * g);
            }
            if (stage === 3) k.add(ball(1, 10, 8), '#7cae4a', [0.25, 0.1, 0.2], [0, 0, 0], [0.13, 0.1, 0.13]);
            if (ripe) {
                for (let i = 0; i < 6; i++) k.add(ball(1, 10, 8), i % 2 ? c.color : '#d9741f', [0.3 + Math.cos((i / 6) * TAU) * 0.06, 0.17, 0.25 + Math.sin((i / 6) * TAU) * 0.06], [(i / 6) * TAU, 0, 0], [0.17, 0.16, 0.2]);
                k.add(cyl(0.02, 0.025, 0.08, 5), '#5a6a2a', [0.3, 0.36, 0.25]);
            }
            break;
        }
        case 'sunflower': {
            const h = 1.7 * g;
            stem(k, '#5c9a3a', 0, 0, 0, h, 0.022);
            for (let i = 0; i < 5; i++) leaf(k, L, [0, 0.2 + (i / 5) * h * 0.75, 0], i * 2.5, 0.25, 0.3 * g, 0.24 * g);
            if (stage === 3) k.add(ball(1, 8, 6), '#7cae4a', [0, h + 0.03, 0.02], [0, 0, 0], 0.07);
            if (ripe) {
                k.add(cyl(0.16, 0.16, 0.05, 16), '#5a3a1f', [0, h, 0.08], [0, 0, Math.PI / 2 - 0.35], 1);
                for (let i = 0; i < 14; i++) {
                    const a = (i / 14) * TAU;
                    const p = ball(1, 6, 4);
                    p.scale(0.045, 0.012, 0.11);
                    p.translate(0, 0, 0.2);
                    p.rotateY(a);
                    p.rotateX(Math.PI / 2 - 0.35);
                    p.translate(0, h, 0.1);
                    k.add(p, i % 2 ? c.color : '#f2b21f');
                }
            }
            break;
        }
        default:
            leaf(k, L, [0, 0, 0], 0, 0.5, 0.2);
    }
    return k;
};

// A raised bed: a cedar frame. The soil in it is drawn by the garden (it darkens when watered).
export const bedFrameKit = (size) => {
    const k = new Kit();
    const h = 0.28;
    const t = 0.07;
    for (const s of [-1, 1]) {
        k.add(box(size + t, h, t), C.cedar, [0, h / 2, (s * size) / 2]);
        k.add(box(t, h, size + t), C.cedar, [(s * size) / 2, h / 2, 0]);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(box(t * 1.3, h + 0.06, t * 1.3), C.woodDark, [(sx * size) / 2, (h + 0.06) / 2, (sz * size) / 2]);
    return k;
};

// Weeds and tall grass over a bed nobody has cleared yet.
export const weedsKit = (size, seed = 1) => {
    const k = new Kit();
    const r = rnd(seed * 97 + 5);
    for (let i = 0; i < 16; i++) {
        const x = (r() - 0.5) * size * 0.85;
        const z = (r() - 0.5) * size * 0.85;
        for (let j = 0; j < 4; j++) leaf(k, j % 2 ? '#6a9a3a' : '#8ab04a', [x, 0.2, z], r() * TAU, 1.0 + r() * 0.4, 0.3 + r() * 0.2, 0.05);
    }
    for (let i = 0; i < 3; i++) k.add(ball(1, 6, 4), '#f2e27a', [(r() - 0.5) * size * 0.7, 0.5, (r() - 0.5) * size * 0.7], [0, 0, 0], 0.03);
    return k;
};

// A seed packet, for the bag.
export const seedKit = (cropId) => {
    const c = cropById(cropId) || CROPS[0];
    const k = new Kit();
    k.add(box(0.12, 0.17, 0.012), C.paper, [0, 0.085, 0]);
    k.add(box(0.1, 0.09, 0.014), c.color, [0, 0.1, 0]);
    k.add(box(0.1, 0.02, 0.014), c.leaf, [0, 0.035, 0]);
    return k;
};

// ------------------------------------------------------------------ wild things, wood and stone

export const forageKit = (id) => {
    const k = new Kit();
    if (id === 'shiitake') {
        for (const [x, z, s] of [[0, 0, 1], [0.08, 0.05, 0.75], [-0.06, 0.07, 0.65]]) {
            k.add(cyl(0.012 * s, 0.016 * s, 0.06 * s, 6), '#efe4cc', [x, 0.03 * s, z]);
            k.add(dome(0.055 * s, 10, 4), '#8a5a3a', [x, 0.055 * s, z], [0, 0, 0], [1, 0.6, 1]);
            k.add(ball(0.008 * s, 5, 3), '#e8d8bc', [x + 0.02 * s, 0.085 * s, z]);
        }
    } else if (id === 'matsutake') {
        for (const [x, z, s] of [[0, 0, 1], [0.07, -0.04, 0.8]]) {
            k.add(cyl(0.02 * s, 0.026 * s, 0.13 * s, 7), '#efe4d0', [x, 0.065 * s, z]);
            k.add(dome(0.04 * s, 10, 4), '#b08a5a', [x, 0.125 * s, z], [0, 0, 0], [1, 0.8, 1]);
        }
    } else if (id === 'berries') {
        for (let i = 0; i < 5; i++) leaf(k, i % 2 ? '#4f8f3a' : '#5ea044', [0, 0.04, 0], i * 1.25, 0.5, 0.14, 0.09);
        const r = rnd(42);
        for (let i = 0; i < 9; i++) k.add(ball(1, 6, 4), i % 3 ? '#c4283a' : '#8a1f3a', [(r() - 0.5) * 0.18, 0.08 + r() * 0.08, (r() - 0.5) * 0.18], [0, 0, 0], 0.022);
    } else if (id === 'fuki') {
        for (const [x, z] of [[0, 0], [0.09, 0.04], [-0.07, 0.06]]) {
            k.add(ball(1, 8, 6), '#c8de8a', [x, 0.05, z], [0, 0, 0], [0.04, 0.05, 0.04]);
            for (let i = 0; i < 4; i++) leaf(k, '#9cc86a', [x, 0.02, z], i * 1.6, 1.0, 0.07, 0.05);
        }
    }
    return k;
};

export const woodKit = () => {
    const k = new Kit();
    for (const [x, y, z] of [[-0.07, 0.05, 0], [0.07, 0.05, 0], [0, 0.14, 0]]) {
        k.add(cyl(0.05, 0.05, 0.32, 8), C.wood, [x, y, z], [0, 0, Math.PI / 2]);
        for (const s of [-1, 1]) k.add(cyl(0.042, 0.042, 0.01, 8), '#d9b483', [x + s * 0.16, y, z], [0, 0, Math.PI / 2]);
    }
    return k;
};

export const stoneKit = () => {
    const k = new Kit();
    for (const [x, z, s, c] of [[-0.06, 0, 0.08, C.stone], [0.07, 0.03, 0.065, C.stoneDark], [0, -0.07, 0.06, '#b0b0a6']]) k.add(new THREE.DodecahedronGeometry(1, 0), c, [x, s * 0.7, z], [x * 9, z * 7, 0], [s, s * 0.75, s]);
    return k;
};

export const riceKit = () => {
    const k = new Kit();
    k.add(ball(1, 10, 8), '#e9dcb8', [0, 0.11, 0], [0, 0, 0], [0.11, 0.12, 0.09]);
    k.add(cyl(0.04, 0.06, 0.05, 8), '#e9dcb8', [0, 0.24, 0]);
    k.add(ring(0.045, 0.008, 4, 10), C.red, [0, 0.22, 0], [0, Math.PI / 2, Math.PI / 2]);
    return k;
};

// ------------------------------------------------------------------ dishes

const plate = (k, w = 0.24, d = 0.16) => k.add(box(w, 0.015, d), C.white, [0, 0.008, 0]);
const bowl = (k, color = '#a72f22', r = 0.08, inside = '#3a2418') => {
    k.add(cyl(r, r * 0.65, r * 0.75, 14), color, [0, r * 0.38, 0]);
    k.add(disc(r * 0.92, 14), inside, [0, r * 0.7, 0]);
};

export const dishKit = (id) => {
    const k = new Kit();
    switch (id) {
        case 'yakizakana': {
            plate(k, 0.26, 0.12);
            const f = fishKit('ayu', 0.2);
            for (const g of f.parts) {
                const c = g.attributes.color;
                for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.75 + 0.18, c.getY(i) * 0.55 + 0.1, c.getZ(i) * 0.35);
            }
            k.addKit(f, [0, 0.035, 0], [0, Math.PI / 2, Math.PI / 2]);
            k.add(ball(1, 6, 4), '#f2e27a', [0.1, 0.03, 0.035], [0, 0, 0], [0.02, 0.012, 0.02]);
            break;
        }
        case 'onigiri':
            for (const x of [-0.06, 0.06]) {
                k.add(cyl(0.065, 0.065, 0.045, 3), C.white, [x, 0.06, 0], [0, 0, Math.PI / 2], [1, 1, 1]);
                k.add(box(0.05, 0.04, 0.047), '#1d2a22', [x, 0.03, 0]);
            }
            break;
        case 'misosoup':
            bowl(k, '#8a2a1e', 0.085, '#b9874a');
            for (let i = 0; i < 4; i++) k.add(box(0.018, 0.018, 0.018), C.white, [Math.cos(i * 1.7) * 0.04, 0.062, Math.sin(i * 1.7) * 0.04]);
            for (let i = 0; i < 5; i++) k.add(box(0.012, 0.004, 0.006), '#5aa63c', [Math.cos(i * 2.3) * 0.05, 0.063, Math.sin(i * 2.3) * 0.03]);
            break;
        case 'salad':
            bowl(k, C.white, 0.09, '#6fb04a');
            for (let i = 0; i < 6; i++) leaf(k, i % 2 ? '#7fc25a' : '#5a9a3a', [0, 0.06, 0], i * 1.05, 0.6, 0.07, 0.05);
            for (let i = 0; i < 4; i++) k.add(ball(1, 6, 4), '#e8452c', [Math.cos(i * 1.6) * 0.04, 0.075, Math.sin(i * 1.6) * 0.04], [0, 0, 0], 0.016);
            break;
        case 'tempura':
            plate(k, 0.24, 0.16);
            for (let i = 0; i < 5; i++) k.add(ball(1, 8, 5), i % 2 ? '#e9c46a' : '#dcae4a', [(i - 2) * 0.04, 0.03, (i % 2) * 0.03], [i, 0, 0.4], [0.03, 0.022, 0.06]);
            break;
        case 'yakimorokoshi':
            k.add(cyl(0.004, 0.004, 0.3, 4), C.woodLight, [0, 0.02, 0], [0, 0, Math.PI / 2]);
            k.add(ball(1, 10, 8), '#e2b13c', [0.02, 0.035, 0], [0, 0, Math.PI / 2], [0.035, 0.1, 0.035]);
            for (let i = 0; i < 4; i++) k.add(box(0.006, 0.004, 0.06), '#6a3a1a', [(i - 1.5) * 0.03, 0.068, 0]);
            break;
        case 'nimono':
            bowl(k, '#2f2a28', 0.085, '#6a3a1a');
            for (let i = 0; i < 4; i++) k.add(box(0.035, 0.03, 0.03), '#e08a2e', [Math.cos(i * 1.6) * 0.035, 0.07, Math.sin(i * 1.6) * 0.035], [i, 0, 0]);
            break;
        case 'daifuku':
            plate(k, 0.2, 0.12);
            for (let i = 0; i < 3; i++) k.add(ball(1, 10, 7), '#fbe9ec', [(i - 1) * 0.06, 0.035, 0], [0, 0, 0], [0.03, 0.025, 0.03]);
            k.add(cone(0.014, 0.025, 6), '#e0323a', [0.06, 0.068, 0], [0, 0, Math.PI]);
            break;
        case 'nabe':
            k.add(cyl(0.11, 0.08, 0.09, 14), '#5a3a2a', [0, 0.045, 0]);
            k.add(disc(0.1, 14), '#c2673a', [0, 0.085, 0]);
            for (let i = 0; i < 6; i++) k.add(box(0.03, 0.01, 0.03), ['#f4f1e6', '#b9d98a', '#e8852a'][i % 3], [Math.cos(i) * 0.05, 0.09, Math.sin(i) * 0.05]);
            for (const s of [-1, 1]) k.add(box(0.03, 0.012, 0.02), '#3a2a20', [s * 0.12, 0.07, 0]);
            break;
        case 'unadon':
            k.add(box(0.18, 0.06, 0.18), '#1f1a18', [0, 0.03, 0]);
            k.add(box(0.16, 0.004, 0.16), '#a72f22', [0, 0.061, 0]);
            k.add(box(0.15, 0.01, 0.15), C.white, [0, 0.065, 0]);
            for (let i = 0; i < 3; i++) k.add(box(0.045, 0.014, 0.13), '#8a4a26', [(i - 1) * 0.048, 0.074, 0]);
            break;
        default:
            plate(k);
    }
    return k;
};

// ------------------------------------------------------------------ tools

export const canKit = (big = false) => {
    const k = new Kit();
    const s = big ? 1.25 : 1;
    const col = big ? '#3f7fb5' : '#5a9a7a';
    k.add(cyl(0.08 * s, 0.09 * s, 0.17 * s, 12), col, [0, 0, 0]);
    k.add(cyl(0.012, 0.016, 0.26 * s, 6), col, [0, 0.02, 0.14 * s], [0, 0.9, 0]);
    k.add(cone(0.03, 0.04, 8), '#d9dcd8', [0, 0.11 * s, 0.25 * s], [0, 2.5, 0]);
    k.add(ring(0.07 * s, 0.01, 4, 10, Math.PI), col, [0, 0.07 * s, -0.01], [Math.PI / 2, 0, 0]);
    return k;
};

export const axeKit = () => {
    const k = new Kit();
    k.add(cyl(0.016, 0.02, 0.7, 6), C.woodLight, [0, 0.35, 0]);
    k.add(box(0.03, 0.09, 0.15), '#6f7479', [0, 0.64, 0.055]);
    k.add(box(0.032, 0.095, 0.02), '#c9ced2', [0, 0.64, 0.135]);
    return k;
};

export const hammerKit = () => {
    const k = new Kit();
    k.add(cyl(0.014, 0.017, 0.34, 6), C.woodLight, [0, 0.17, 0]);
    k.add(box(0.05, 0.05, 0.14), '#5f6469', [0, 0.34, 0]);
    return k;
};

export const bobberKit = () => {
    const k = new Kit();
    k.add(new THREE.SphereGeometry(0.075, 12, 6, 0, TAU, 0, Math.PI / 2), C.red);
    k.add(new THREE.SphereGeometry(0.075, 12, 6, 0, TAU, Math.PI / 2, Math.PI / 2), C.white);
    k.add(cyl(0.008, 0.008, 0.1, 5), '#f2e27a', [0, 0.1, 0]);
    return k;
};

/*
 * A fishing rod in three pieces that bend: butt (with the reel), middle and tip, each a
 * group hanging from the one below, so the rod curves when a fish pulls. Along +Y from
 * the grip. tier: 1 bamboo, 2 carbon, 3 the master's lacquered rod.
 */
export const makeRod = (tier = 1, mat) => {
    const look = [null, { body: '#c9a45c', node: '#8a6a32', grip: '#7a5234' }, { body: '#2d3440', node: '#d8b04a', grip: '#1d1f24' }, { body: '#a8322a', node: '#e2b13c', grip: '#2b1d14' }][tier] || null;
    const L = look || { body: '#c9a45c', node: '#8a6a32', grip: '#7a5234' };
    const lengths = [0.95, 0.85, 0.75];
    const radii = [0.018, 0.012, 0.008, 0.003];
    const root = new THREE.Group();
    let parent = root;
    const segs = [];
    let y0 = -0.25;
    lengths.forEach((len, i) => {
        const seg = new THREE.Group();
        seg.position.y = i === 0 ? y0 : lengths[i - 1];
        const k = new Kit();
        k.add(cyl(radii[i + 1], radii[i], len, 6), L.body, [0, len / 2, 0]);
        for (let n = 1; n < 3; n++) k.add(cyl(radii[i] * 1.25, radii[i] * 1.25, 0.012, 6), L.node, [0, (len * n) / 3, 0]);
        if (i === 0) {
            k.add(cyl(0.022, 0.022, 0.3, 6), L.grip, [0, 0.2, 0]);
            k.add(cyl(0.035, 0.035, 0.03, 10), '#c9ced2', [0.035, 0.42, 0], [0, 0, Math.PI / 2]);
            k.add(box(0.006, 0.02, 0.04), '#c9ced2', [0.05, 0.42, 0.02]);
        }
        const m = k.mesh(mat);
        seg.add(m);
        parent.add(seg);
        segs.push(seg);
        parent = seg;
    });
    const tip = new THREE.Object3D();
    tip.position.y = lengths[2];
    parent.add(tip);
    root.userData = { segs, tip, length: lengths[0] + lengths[1] + lengths[2] + y0 };
    return root;
};

// ------------------------------------------------------------------ the market, the board, the stove

export const stallKit = () => {
    const k = new Kit();
    const w = 3.2;
    const d = 1.4;
    // Counter and the crates on it.
    k.add(box(w, 0.9, d * 0.7), C.woodLight, [0, 0.45, 0.1]);
    k.add(box(w + 0.1, 0.06, d * 0.75), C.wood, [0, 0.92, 0.1]);
    k.add(box(w - 0.2, 0.75, 0.04), C.woodDark, [0, 0.45, 0.47]);
    const produce = [['#e8452c', '#f07a3a'], ['#f4f1e6', '#cfe3a8'], ['#e8852a', '#d9741f'], ['#4b2a5e', '#6a3a7e'], ['#b9d98a', '#9cc873']];
    produce.forEach(([a, b], i) => {
        const x = -w / 2 + 0.35 + i * 0.62;
        k.add(box(0.5, 0.16, 0.36), C.cedar, [x, 1.0, 0.25], [0, 0, 0.08]);
        for (let j = 0; j < 6; j++) k.add(ball(1, 7, 5), j % 2 ? a : b, [x - 0.15 + (j % 3) * 0.15, 1.1 + Math.floor(j / 3) * 0.02, 0.18 + Math.floor(j / 3) * 0.12], [0, 0, 0], 0.07);
    });
    // Posts, a roof of cloth, and the hanging noren curtain.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(box(0.1, 2.4, 0.1), C.woodDark, [(sx * w) / 2, 1.2, sz * 0.55]);
    for (let i = 0; i < 8; i++) {
        const x = -w / 2 + (i + 0.5) * (w / 8);
        k.add(box(w / 8, 0.05, 1.7), i % 2 ? C.red : C.paper, [x, 2.45, 0.05], [0, -0.22, 0]);
    }
    for (let i = 0; i < 5; i++) k.add(box(w / 5 - 0.05, 0.42, 0.02), i % 2 ? '#2a3f6a' : '#24365a', [-w / 2 + (i + 0.5) * (w / 5), 2.1, 0.82]);
    // Baskets and a barrel beside it.
    k.add(cyl(0.3, 0.26, 0.6, 12), C.wood, [w / 2 + 0.5, 0.3, 0.2]);
    k.add(disc(0.28, 12), '#e9dcb8', [w / 2 + 0.5, 0.61, 0.2]);
    k.add(cyl(0.25, 0.2, 0.3, 12), C.straw, [-w / 2 - 0.45, 0.15, 0.3]);
    for (let j = 0; j < 5; j++) k.add(ball(1, 7, 5), '#f2c94c', [-w / 2 - 0.5 + (j % 3) * 0.08, 0.32, 0.25 + Math.floor(j / 3) * 0.1], [0, 0, 0], 0.06);
    return k;
};

export const boardKit = () => {
    const k = new Kit();
    for (const s of [-1, 1]) k.add(box(0.12, 2.3, 0.12), C.woodDark, [s * 0.95, 1.15, 0]);
    k.add(box(1.8, 1.1, 0.06), C.woodLight, [0, 1.45, 0.02]);
    k.add(box(1.95, 0.08, 0.1), C.wood, [0, 0.88, 0.02]);
    k.add(box(2.3, 0.08, 0.55), C.woodDark, [0, 2.35, 0], [0, 0, 0]);
    k.add(box(2.2, 0.06, 0.5), '#4f5f72', [0, 2.42, 0], [0, 0, 0]);
    const notes = [[-0.55, 1.62, 0.1], [0.05, 1.68, -0.08], [0.6, 1.58, 0.06], [-0.3, 1.25, -0.05], [0.35, 1.22, 0.1]];
    for (const [x, y, r] of notes) {
        k.add(box(0.42, 0.3, 0.012), C.paper, [x, y, 0.06], [0, 0, r]);
        k.add(ball(0.025, 6, 4), C.red, [x, y + 0.12, 0.07]);
    }
    return k;
};

// A kamado: a clay stove, white plaster over its belly, with a black pot on top.
export const kamadoKit = () => {
    const k = new Kit();
    k.add(box(1.3, 0.75, 0.8), '#e8dcc6', [0, 0.375, 0]);
    k.add(box(1.36, 0.08, 0.86), '#8a6a4a', [0, 0.78, 0]);
    for (const s of [-1, 1]) {
        k.add(cyl(0.16, 0.16, 0.05, 12, 1), '#2b1d14', [s * 0.32, 0.3, 0.4], [0, 0, Math.PI / 2], [1, 1, 1]);
        k.add(box(0.32, 0.16, 0.05), '#2b1d14', [s * 0.32, 0.22, 0.4]);
        k.add(box(0.2, 0.08, 0.04), '#e8662a', [s * 0.32, 0.2, 0.41]);
    }
    k.add(cyl(0.28, 0.22, 0.26, 16), '#2f2a28', [-0.32, 0.95, 0]);
    k.add(cyl(0.3, 0.3, 0.03, 16), '#7a5234', [-0.32, 1.09, 0]);
    k.add(cyl(0.04, 0.04, 0.05, 8), '#4e3423', [-0.32, 1.13, 0]);
    k.add(cyl(0.22, 0.18, 0.18, 14), '#5a4a3a', [0.32, 0.9, 0]);
    // Firewood stacked beside it.
    for (let i = 0; i < 5; i++) k.add(cyl(0.05, 0.05, 0.6, 7), C.wood, [0.95, 0.06 + Math.floor(i / 3) * 0.1, -0.2 + (i % 3) * 0.11 + Math.floor(i / 3) * 0.05], [0, 0, Math.PI / 2]);
    return k;
};

// A log to sit on.
export const logSeatKit = () => {
    const k = new Kit();
    k.add(cyl(0.2, 0.2, 1.3, 10), C.wood, [0, 0.2, 0], [0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) k.add(cyl(0.17, 0.17, 0.01, 10), '#d9b483', [s * 0.655, 0.2, 0], [0, 0, Math.PI / 2]);
    return k;
};

// ------------------------------------------------------------------ things to build

export const buildKit = (id, stage = 99) => {
    const k = new Kit();
    switch (id) {
        case 'fence': {
            for (const s of [-1, 1]) k.add(cyl(0.05, 0.06, 1.1, 6), C.woodDark, [s * 1.05, 0.55, 0]);
            for (const y of [0.3, 0.75]) k.add(cyl(0.025, 0.025, 2.2, 6), C.bambooDark, [0, y, 0], [0, 0, Math.PI / 2]);
            for (let i = 0; i < 14; i++) k.add(cyl(0.022, 0.024, 0.95, 5), i % 2 ? C.bamboo : '#c9b36a', [-0.95 + i * 0.146, 0.5, 0.03 * (i % 2 ? 1 : -1)]);
            break;
        }
        case 'bench': {
            k.add(box(1.7, 0.08, 0.45), C.woodLight, [0, 0.44, 0]);
            for (const s of [-1, 1]) {
                k.add(box(0.08, 0.4, 0.38), C.woodDark, [s * 0.7, 0.2, 0]);
                k.add(box(0.1, 0.06, 0.42), C.wood, [s * 0.7, 0.04, 0]);
            }
            break;
        }
        case 'campfire': {
            for (let i = 0; i < 9; i++) {
                const a = (i / 9) * TAU;
                k.add(new THREE.DodecahedronGeometry(1, 0), i % 2 ? C.stone : C.stoneDark, [Math.cos(a) * 0.55, 0.09, Math.sin(a) * 0.55], [a, 0, 0], [0.16, 0.12, 0.13]);
            }
            k.add(disc(0.45, 12), '#3a3430', [0, 0.02, 0]);
            for (let i = 0; i < 4; i++) k.add(cyl(0.05, 0.06, 0.75, 6), C.wood, [0, 0.16, 0], [(i / 4) * Math.PI, 0.9, 0]);
            break;
        }
        case 'planter': {
            k.add(box(1.3, 0.4, 0.5), C.cedar, [0, 0.2, 0]);
            k.add(box(1.22, 0.04, 0.42), C.soil, [0, 0.39, 0]);
            const cols = ['#e0323a', '#f7c531', '#f1bcc6', C.white, '#9a5ac2', '#f07a3a'];
            for (let i = 0; i < 12; i++) {
                const x = -0.52 + (i % 6) * 0.21;
                const z = i < 6 ? -0.1 : 0.1;
                const h = 0.2 + ((i * 7) % 5) * 0.03;
                k.add(cyl(0.008, 0.008, h, 4), C.leaf, [x, 0.4 + h / 2, z]);
                leaf(k, C.leaf, [x, 0.45, z], i * 2, 0.5, 0.08, 0.05);
                k.add(ball(1, 7, 5), cols[i % cols.length], [x, 0.4 + h, z], [0, 0, 0], [0.05, 0.035, 0.05]);
            }
            break;
        }
        case 'lantern': {
            k.add(cyl(0.32, 0.38, 0.18, 6), C.stoneDark, [0, 0.09, 0]);
            k.add(cyl(0.12, 0.14, 0.75, 8), C.stone, [0, 0.55, 0]);
            k.add(cyl(0.32, 0.22, 0.14, 6), C.stone, [0, 0.98, 0]);
            for (const [x, z] of [[0.17, 0.17], [-0.17, 0.17], [0.17, -0.17], [-0.17, -0.17]]) k.add(box(0.07, 0.32, 0.07), C.stone, [x, 1.21, z]);
            k.add(cone(0.48, 0.35, 6), C.stoneDark, [0, 1.55, 0]);
            k.add(ball(0.08, 8, 6), C.stone, [0, 1.76, 0]);
            break;
        }
        case 'scarecrow': {
            k.add(cyl(0.04, 0.05, 1.8, 6), C.wood, [0, 0.9, 0]);
            k.add(cyl(0.03, 0.03, 1.3, 6), C.wood, [0, 1.35, 0], [0, 0, Math.PI / 2]);
            k.add(box(0.55, 0.6, 0.25), '#3a6fb0', [0, 1.2, 0]);
            for (const s of [-1, 1]) k.add(box(0.4, 0.18, 0.2), '#3a6fb0', [s * 0.42, 1.36, 0]);
            k.add(ball(0.17, 10, 8), C.paper, [0, 1.72, 0]);
            k.add(box(0.05, 0.02, 0.01), C.black, [0.06, 1.75, 0.165]);
            k.add(box(0.05, 0.02, 0.01), C.black, [-0.06, 1.75, 0.165]);
            k.add(box(0.08, 0.015, 0.01), C.red, [0, 1.66, 0.165]);
            k.add(cyl(0.35, 0.36, 0.03, 14), C.straw, [0, 1.86, 0]);
            k.add(cone(0.22, 0.18, 14), '#e2cb8a', [0, 1.96, 0]);
            for (const s of [-1, 1]) k.add(cone(0.06, 0.16, 5), C.straw, [s * 0.66, 1.33, 0], [0, 0, (s * Math.PI) / 2]);
            break;
        }
        case 'mat': {
            for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) k.add(box(0.4, 0.012, 0.4), (i + j) % 2 ? C.red : C.white, [-0.8 + i * 0.4, 0.008, -0.6 + j * 0.4]);
            k.add(cyl(0.16, 0.13, 0.15, 10), C.straw, [0.62, 0.09, -0.45]);
            k.add(ring(0.13, 0.012, 4, 10, Math.PI), C.wood, [0.62, 0.17, -0.45], [0, 0, 0]);
            for (let j = 0; j < 3; j++) k.add(ball(1, 6, 4), j % 2 ? '#e0323a' : '#f7c531', [0.58 + j * 0.04, 0.18, -0.45], [0, 0, 0], 0.035);
            break;
        }
        case 'birdhouse': {
            k.add(cyl(0.035, 0.04, 1.6, 6), C.woodDark, [0, 0.8, 0]);
            k.add(box(0.28, 0.3, 0.26), C.cedar, [0, 1.75, 0]);
            k.add(cyl(0.05, 0.05, 0.02, 10), '#2b1d14', [0, 1.78, 0.131], [Math.PI / 2, 0, 0]);
            k.add(cyl(0.008, 0.008, 0.08, 4), C.woodDark, [0, 1.68, 0.16], [Math.PI / 2, 0, 0]);
            const roof = cone(0.3, 0.18, 4);
            k.add(roof, C.red, [0, 1.99, 0], [Math.PI / 4, 0, 0]);
            break;
        }
        case 'stones': {
            for (const [z, s] of [[-0.8, 0.95], [0, 1], [0.8, 0.9]]) k.add(cyl(0.34 * s, 0.36 * s, 0.07, 9), z ? C.stone : '#b0b0a6', [z * 0.15, 0.03, z], [z, 0, 0], [1, 1, 0.85]);
            break;
        }
        case 'lanterns': {
            for (const s of [-1, 1]) {
                k.add(cyl(0.05, 0.06, 2.4, 6), C.woodDark, [s * 1.6, 1.2, 0]);
                k.add(ball(0.07, 6, 4), C.woodDark, [s * 1.6, 2.42, 0]);
            }
            for (let i = 0; i < 12; i++) {
                const t0 = i / 12;
                const t1 = (i + 1) / 12;
                const y = (t) => 2.3 - Math.sin(Math.PI * t) * 0.3;
                const x0 = -1.6 + t0 * 3.2;
                const x1 = -1.6 + t1 * 3.2;
                const dy = y(t1) - y(t0);
                k.add(cyl(0.008, 0.008, Math.hypot(x1 - x0, dy), 4), C.black, [(x0 + x1) / 2, (y(t0) + y(t1)) / 2, 0], [0, 0, Math.PI / 2 + Math.atan2(dy, x1 - x0)]);
            }
            break;
        }
        case 'sprinkler': {
            k.add(cyl(0.12, 0.14, 0.06, 10), C.stoneDark, [0, 0.03, 0]);
            k.add(cyl(0.025, 0.025, 0.55, 8), C.metal, [0, 0.33, 0]);
            break;
        }
        case 'koinobori': {
            k.add(cyl(0.05, 0.08, 6.2, 8), C.woodLight, [0, 3.1, 0]);
            k.add(ball(0.12, 10, 8), '#f2c94c', [0, 6.25, 0]);
            for (const s of [-1, 1]) k.add(cyl(0.02, 0.02, 0.6, 6), C.woodLight, [0, 6.0, 0], [s * Math.PI / 4 + Math.PI / 2, Math.PI / 2, 0]);
            k.add(cyl(0.3, 0.38, 0.12, 8), C.stoneDark, [0, 0.06, 0]);
            break;
        }
        case 'torii': {
            for (const s of [-1, 1]) {
                k.add(cyl(0.11, 0.13, 2.6, 10), C.red, [s * 1.0, 1.3, 0]);
                k.add(cyl(0.16, 0.16, 0.2, 10), C.black, [s * 1.0, 0.1, 0]);
            }
            k.add(box(2.4, 0.14, 0.16), C.red, [0, 2.1, 0]);
            k.add(box(2.9, 0.16, 0.26), C.red, [0, 2.62, 0]);
            k.add(box(3.1, 0.1, 0.32), C.black, [0, 2.74, 0]);
            for (const s of [-1, 1]) k.add(box(0.3, 0.1, 0.32), C.black, [s * 1.6, 2.79, 0], [0, 0, s * 0.25]);
            k.add(box(0.12, 0.42, 0.1), C.red, [0, 2.36, 0]);
            break;
        }
        case 'cabin': {
            const w = 4;
            const d = 3.4;
            const wh = 2.3;
            // Stage 1: stone footing, floor, posts and beams.
            k.add(box(w + 0.3, 0.5, d + 0.3), C.stoneDark, [0, 0.05, 0]);
            k.add(box(w, 0.12, d), C.woodLight, [0, 0.36, 0]);
            for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(box(0.18, wh, 0.18), C.woodDark, [(sx * w) / 2, 0.36 + wh / 2, (sz * d) / 2]);
            k.add(box(w + 0.1, 0.16, d + 0.1), C.woodDark, [0, 0.36 + wh, 0]);
            if (stage < 2) {
                for (const sx of [-1, 1]) k.add(box(0.1, wh * 1.05, 0.1), C.woodLight, [sx * w * 0.25, 0.36 + wh / 2, -d / 2], [0, 0, sx * 0.6]);
                break;
            }
            // Stage 2: walls of boards, a sliding door and paper windows.
            k.add(box(w - 0.1, wh, 0.08), '#c9a272', [0, 0.36 + wh / 2, -d / 2]);
            for (const s of [-1, 1]) k.add(box(0.08, wh, d - 0.1), '#c9a272', [(s * w) / 2, 0.36 + wh / 2, 0]);
            k.add(box(w * 0.3, wh, 0.08), '#c9a272', [-w * 0.35, 0.36 + wh / 2, d / 2]);
            k.add(box(w * 0.3, wh, 0.08), '#c9a272', [w * 0.35, 0.36 + wh / 2, d / 2]);
            k.add(box(w * 0.4, 0.4, 0.08), '#c9a272', [0, 0.36 + wh - 0.2, d / 2]);
            k.add(box(w * 0.38, wh - 0.45, 0.06), C.paper, [0, 0.36 + (wh - 0.45) / 2, d / 2 + 0.02]);
            for (let i = 1; i < 4; i++) k.add(box(0.03, wh - 0.45, 0.07), C.woodDark, [-w * 0.19 + (i * w * 0.38) / 4, 0.36 + (wh - 0.45) / 2, d / 2 + 0.03]);
            for (const s of [-1, 1]) k.add(box(0.06, 0.6, 0.7), C.paper, [(s * w) / 2 + s * 0.03, 0.36 + wh * 0.6, 0]);
            for (let i = 0; i < 9; i++) k.add(box(w - 0.1, 0.02, 0.09), '#a77a4f', [0, 0.5 + i * 0.25, -d / 2 - 0.02]);
            // A step up to the door.
            k.add(box(1.2, 0.2, 0.5), C.stone, [0, 0.1, d / 2 + 0.45]);
            if (stage < 3) break;
            // Stage 3: a thatched roof.
            const top = 0.36 + wh;
            const roof = new THREE.CylinderGeometry(0.25, 1, 1, 4, 1);
            roof.rotateY(Math.PI / 4);
            roof.translate(0, 0.5, 0);
            k.add(roof, C.thatch, [0, top - 0.1, 0], [0, 0, 0], [(w + 1.6) * 0.72, 2.3, (d + 1.6) * 0.72]);
            k.add(box(w * 0.55, 0.35, 0.7), '#94743f', [0, top + 2.05, 0]);
            k.add(box(w * 0.58, 0.12, 0.85), C.woodDark, [0, top + 2.28, 0]);
            break;
        }
        default:
            k.add(box(0.5, 0.5, 0.5), C.woodLight, [0, 0.25, 0]);
    }
    return k;
};

// Parts of built things that move or glow, made apart from the rest.
export const flameKit = () => {
    const k = new Kit();
    k.add(cone(0.22, 0.6, 7), '#ff8a2a', [0, 0.32, 0]);
    k.add(cone(0.13, 0.42, 6), '#ffd25a', [0.04, 0.26, 0.02]);
    k.add(cone(0.1, 0.3, 6), '#ff6a1a', [-0.1, 0.2, -0.05], [0, 0, 0.3]);
    return k;
};

export const lanternLightKit = (id) => {
    const k = new Kit();
    if (id === 'lantern') k.add(box(0.26, 0.24, 0.26), '#ffd88a', [0, 1.21, 0]);
    else if (id === 'lanterns') {
        for (let i = 0; i < 5; i++) {
            const t = (i + 0.5) / 5;
            const x = -1.6 + t * 3.2;
            const y = 2.3 - Math.sin(Math.PI * t) * 0.3 - 0.22;
            k.add(ball(1, 10, 8), i % 2 ? '#ff6a4a' : '#ff4a3a', [x, y, 0], [0, 0, 0], [0.15, 0.2, 0.15]);
            k.add(cyl(0.07, 0.07, 0.04, 8), C.black, [x, y + 0.2, 0]);
            k.add(cyl(0.07, 0.07, 0.04, 8), C.black, [x, y - 0.2, 0]);
        }
    }
    return k;
};

// One carp streamer: a tube that gets narrower to the tail, in four sections that wave.
export const carpSection = (i, color, len = 0.55, r = 0.32) => {
    const k = new Kit();
    const r0 = r * (1 - i * 0.18);
    const r1 = r * (1 - (i + 1) * 0.18);
    const g = new THREE.CylinderGeometry(r1, r0, len, 10, 1, true);
    g.rotateZ(-Math.PI / 2);
    g.translate(len / 2, 0, 0);
    k.add(g, color);
    if (i === 0) {
        // The mouth ring and the eyes.
        const m = ring(r0, 0.03, 4, 12);
        m.rotateY(Math.PI / 2);
        k.add(m, C.white);
        for (const s of [-1, 1]) {
            k.add(ball(1, 8, 6), C.white, [0.14, r0 * 0.3, s * r0 * 0.85], [0, 0, 0], 0.08);
            k.add(ball(1, 6, 4), C.black, [0.15, r0 * 0.3, s * r0 * 0.92], [0, 0, 0], 0.045);
        }
    }
    if (i === 3) {
        const t = cone(0.5, 1, 4);
        t.scale(0.05, 1, 1);
        t.rotateZ(Math.PI / 2);
        k.add(t, color, [len + 0.15, 0, 0], [0, 0, 0], [0.3, r1 * 1.8, 1]);
    }
    return k;
};

// A thumbnail-sized model of anything in the bag.
export const itemKit = (id, kind) => {
    if (kind === 'fish') return fishKit(id, 0.3);
    if (kind === 'junk') return junkKit(id);
    if (kind === 'crop') return cropKit(id, 4);
    if (kind === 'seed') return seedKit(id.slice(5));
    if (kind === 'forage') return forageKit(id);
    if (kind === 'dish') return dishKit(id);
    if (id === 'wood') return woodKit();
    if (id === 'stone') return stoneKit();
    if (id === 'rice') return riceKit();
    return buildKit(id);
};
