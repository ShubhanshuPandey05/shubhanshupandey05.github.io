import { makeNoise, rng, clamp, smoothstep, mix, segDist } from './noise';

/*
 * The valley itself: where the river runs, where the village, farms, ponds, lake and
 * shrine are, and the height of the ground everywhere. It is worked out once, as a
 * grid of heights, and everything else (the ground you walk on, the grass, the map,
 * the trees) reads that grid.
 */
export const HALF = 700; // the valley is 1.4 km across
export const WATER = 0; // the river, ponds and lake all lie at this level
export const EDGE = 600; // you can walk up to here; flying goes a little further


const { noise, fbm, ridged } = makeNoise(20261223);

// ---------------------------------------------------------------- the plan of the valley

const riverX = (z) => -130 + 55 * Math.sin(z / 150 + 0.6) + 22 * Math.sin(z / 61);

const river = [];
for (let z = -900; z <= 900; z += 15) river.push([riverX(z), z]);
const RIVER_HALF = 11;

const ponds = [
    { name: 'Lily pond', x: -40, z: -58, r: 12, depth: 2.4 },
    { name: 'Willow pond', x: -215, z: -150, r: 24, depth: 3.2 },
    { name: 'Frog pond', x: 70, z: 205, r: 17, depth: 2.8 },
    { name: 'Hill pond', x: 190, z: 252, r: 15, depth: 2.5 },
];
const lake = { name: 'Mirror lake', x: 330, z: -170, r: 100, depth: 9, island: { x: 340, z: -175, r: 16, h: 4 } };

const plaza = { x: 0, z: 0, r: 24 };
const shrine = { x: 168, z: -268 };

const farms = [
    { kind: 'paddy', name: 'Rice paddies', x0: 18, z0: 58, x1: 138, z1: 152, cols: 5, rows: 4 },
    { kind: 'wheat', name: 'Wheat field', x0: 152, z0: 28, x1: 262, z1: 138 },
    { kind: 'veg', name: 'Skills farm', x0: 46, z0: 2, x1: 122, z1: 34 },
    { kind: 'veg', name: 'Vegetable plots', x0: -122, z0: -196, x1: -66, z1: -118 },
];

const hills = [
    [-285, 125, 38, 70],
    [262, 335, 30, 60],
    [118, 385, 22, 50],
    [-160, 420, 28, 60],
    [shrine.x, shrine.z, 32, 46],
    [40, -560, 150, 95], // the summit
    [-420, 40, 40, 90],
    [430, 110, 36, 80],
];

// Roads (wide enough for the truck) and footpaths, as polylines with a half width.
const roads = [
    { w: 2.8, pts: [[-300, 262], [-200, 248], [-120, 236], [-96, 231], [-70, 222], [-36, 160], [-8, 70], [0, 24], [0, 0], [30, -20], [62, -40], [120, -66], [180, -92], [222, -128], [232, -152]] },
    { w: 1.7, pts: [[0, 0], [-34, -14], [-70, -26], [-104, -36], [-126, -41], [-150, -48], [-190, -66], [-222, -100], [-226, -126]] },
    { w: 1.6, pts: [[30, -20], [60, -70], [100, -142], [138, -200], [150, -222], [160, -244], [168, -262]] },
    { w: 1.6, pts: [[-8, 70], [10, 50], [80, 46], [148, 46], [150, 90], [150, 150], [110, 172], [72, 186]] },
    { w: 1.5, pts: [[-34, -14], [-30, -90], [-24, -180], [-6, -280], [12, -360], [26, -430], [34, -500], [40, -552]] },
    { w: 1.5, pts: [[180, -92], [176, -40], [200, 10], [210, 28]] },
];

// Where a bridge crosses the river: the river's direction there, and which kind.
const bridgeAt = (z, kind) => {
    const x = riverX(z);
    const dx = riverX(z + 1) - riverX(z - 1);
    const l = Math.hypot(2, dx);
    const ax = 2 / l; // across the river, as a unit vector
    const az = -dx / l;
    // A mesh built along its own +z faces across the river when turned by `rot`.
    return { x, z, ax, az, rot: Math.atan2(ax, az), len: RIVER_HALF * 2 + 12, width: kind === 'flat' ? 6.5 : 3.2, kind };
};
const bridges = [bridgeAt(-42, 'arched'), bridgeAt(232, 'flat')];

export const layout = { river, riverHalf: RIVER_HALF, ponds, lake, plaza, shrine, farms, roads, bridges };

// ---------------------------------------------------------------- heights

const paddyLevel = (f, x, z) => {
    const row = Math.floor(clamp((z - f.z0) / (f.z1 - f.z0), 0, 0.9999) * f.rows);
    return 4.4 - row * 0.55;
};

const distToRiver = (x, z) => {
    let best = 1e9;
    let at = 0;
    for (let i = 0; i < river.length - 1; i++) {
        const [ax, az] = river[i];
        const [bx, bz] = river[i + 1];
        if (z < Math.min(az, bz) - 60 || z > Math.max(az, bz) + 60) continue;
        const s = segDist(x, z, ax, az, bx, bz);
        if (s.d < best) {
            best = s.d;
            at = i + s.t;
        }
    }
    return { d: best, at };
};

const roadDist = (x, z, list = roads) => {
    let best = 1e9;
    let w = 1;
    for (const r of list) {
        for (let i = 0; i < r.pts.length - 1; i++) {
            const [ax, az] = r.pts[i];
            const [bx, bz] = r.pts[i + 1];
            if (x < Math.min(ax, bx) - 30 || x > Math.max(ax, bx) + 30 || z < Math.min(az, bz) - 30 || z > Math.max(az, bz) + 30) continue;
            const { d } = segDist(x, z, ax, az, bx, bz);
            if (d - r.w < best - w) {
                best = d;
                w = r.w;
            }
        }
    }
    return { d: best, w };
};

// The height of the land, before the grid: hills, mountains, then what people dug and levelled.
const rawHeight = (x, z) => {
    const r = Math.hypot(x * 1.0, z * 0.92);
    let h = 4.5 + fbm(x * 0.0035, z * 0.0035, 4) * 6.5 + fbm(x * 0.02, z * 0.02, 2) * 0.8;
    for (const [hx, hz, a, s] of hills) {
        const d2 = (x - hx) ** 2 + (z - hz) ** 2;
        h += a * Math.exp(-d2 / (2 * s * s)) * (0.85 + 0.15 * noise(x * 0.03, z * 0.03));
    }
    const ring = smoothstep(370, 680, r);
    h += Math.pow(ring, 1.5) * (55 + 120 * ridged(x * 0.0017 + 3.1, z * 0.0017 - 1.7, 4) + 90 * (fbm(x * 0.0022 - 5.0, z * 0.0022 + 2.0, 3) * 0.5 + 0.5) + 18 * fbm(x * 0.006, z * 0.006, 2));

    // The plaza and the village are level.
    const pd = Math.hypot(x - plaza.x, z - plaza.z);
    h = mix(h, 5, 1 - smoothstep(plaza.r + 8, plaza.r + 55, pd));

    // The shrine's terrace on its hill.
    const sd = Math.hypot(x - shrine.x, z - shrine.z);
    const top = 4.5 + 32 * 0.97;
    h = mix(h, top, 1 - smoothstep(10, 22, sd));

    // Fields are levelled, and paddies step down the slope.
    for (const f of farms) {
        const fx = clamp(x, f.x0, f.x1);
        const fz = clamp(z, f.z0, f.z1);
        const d = Math.hypot(x - fx, z - fz);
        if (d > 25) continue;
        const level = f.kind === 'paddy' ? paddyLevel(f, fx, fz) : 5 + fbm(fx * 0.01, fz * 0.01, 2) * 1.2;
        h = mix(h, level, 1 - smoothstep(0, 22, d));
    }

    // Roads are smoothed into the ground a little.
    const rd = roadDist(x, z);
    if (rd.d < rd.w + 6) {
        const smooth = 4.5 + fbm(x * 0.0035, z * 0.0035, 2) * 4;
        h = mix(h, Math.min(h, Math.max(smooth, h - 3)), (1 - smoothstep(rd.w, rd.w + 6, rd.d)) * (1 - ring) * 0.6);
    }

    // The river cuts through everything.
    const { d } = distToRiver(x, z);
    if (d < RIVER_HALF + 26) {
        const bed = d < RIVER_HALF ? -3.2 + 2.6 * (d / RIVER_HALF) ** 2 : -0.6 + (d - RIVER_HALF) * 0.32;
        const w = 1 - smoothstep(RIVER_HALF + 6, RIVER_HALF + 26, d);
        h = mix(h, Math.min(h, bed), w);
    }
    for (const p of ponds) {
        const pdist = Math.hypot(x - p.x, z - p.z);
        if (pdist > p.r + 22) continue;
        const bed = pdist < p.r ? -p.depth + (p.depth - 0.5) * (pdist / p.r) ** 2 : -0.5 + (pdist - p.r) * 0.3;
        h = mix(h, Math.min(h, bed), 1 - smoothstep(p.r + 4, p.r + 22, pdist));
    }
    const ld = Math.hypot((x - lake.x) * 1.0, (z - lake.z) * 1.15) + noise(x * 0.02, z * 0.02) * 9;
    if (ld < lake.r + 40) {
        const bed = ld < lake.r ? -lake.depth + (lake.depth - 0.6) * (ld / lake.r) ** 2.2 : -0.6 + (ld - lake.r) * 0.22;
        h = mix(h, Math.min(h, bed), 1 - smoothstep(lake.r + 8, lake.r + 40, ld));
        const id = Math.hypot(x - lake.island.x, z - lake.island.z);
        if (id < lake.island.r + 6) h = Math.max(h, mix(lake.island.h, -2, smoothstep(lake.island.r * 0.4, lake.island.r + 6, id)));
    }
    return h;
};

// ---------------------------------------------------------------- the world, built once

export const buildWorld = async (tier, onProgress = () => {}) => {
    // Phones get a grid half as fine (5.5 m instead of 2.7 m), which builds four times faster.
    const N = tier.low ? 256 : 512;
    const STEP = (HALF * 2) / N;
    const SIDE = N + 1;
    const pause = () => new Promise((r) => setTimeout(r, 0));
    const heights = new Float32Array(SIDE * SIDE);
    for (let j = 0; j < SIDE; j++) {
        const z = -HALF + j * STEP;
        for (let i = 0; i < SIDE; i++) heights[j * SIDE + i] = rawHeight(-HALF + i * STEP, z);
        if (j % 48 === 0) {
            onProgress(0.05 + 0.4 * (j / SIDE));
            await pause();
        }
    }

    const heightAt = (x, z) => {
        const fx = clamp((x + HALF) / STEP, 0, N - 0.0001);
        const fz = clamp((z + HALF) / STEP, 0, N - 0.0001);
        const i = Math.floor(fx);
        const j = Math.floor(fz);
        const tx = fx - i;
        const tz = fz - j;
        const a = heights[j * SIDE + i];
        const b = heights[j * SIDE + i + 1];
        const c = heights[(j + 1) * SIDE + i];
        const d = heights[(j + 1) * SIDE + i + 1];
        return mix(mix(a, b, tx), mix(c, d, tx), tz);
    };
    const normalAt = (x, z, out = { x: 0, y: 1, z: 0 }) => {
        const e = STEP;
        const hx = heightAt(x + e, z) - heightAt(x - e, z);
        const hz = heightAt(x, z + e) - heightAt(x, z - e);
        const l = Math.hypot(hx, 2 * e, hz);
        out.x = -hx / l;
        out.y = (2 * e) / l;
        out.z = -hz / l;
        return out;
    };

    // Far mountains, beyond the grid: the same land, continued, for the horizon.
    const farHeight = (x, z) => {
        const r = Math.hypot(x, z);
        const ring = smoothstep(370, 680, r);
        const far = smoothstep(900, 2600, r);
        let h = 4.5 + Math.pow(ring, 1.5) * (55 + 120 * ridged(x * 0.0017 + 3.1, z * 0.0017 - 1.7, 4) + 90 * (fbm(x * 0.0022 - 5.0, z * 0.0022 + 2.0, 3) * 0.5 + 0.5) + 18 * fbm(x * 0.006, z * 0.006, 2));
        h += far * (180 + 520 * ridged(x * 0.0008 - 7.0, z * 0.0008 + 2.0, 4));
        h *= 1 - smoothstep(3000, 3600, r) * 0.6;
        return h;
    };

    onProgress(0.5);
    await pause();
    return { heights, side: SIDE, step: STEP, heightAt, normalAt, farHeight, distToRiver, roadDist, rand: rng(4242) };
};

export const insideFarm = (x, z, pad = 0) => farms.find((f) => x > f.x0 - pad && x < f.x1 + pad && z > f.z0 - pad && z < f.z1 + pad) || null;
export const insidePond = (x, z, pad = 0) =>
    ponds.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + pad) || Math.hypot(x - lake.x, (z - lake.z) * 1.15) < lake.r + pad;
export { paddyLevel };

// What you are walking on, for footsteps: the main road is crunchy gravel, footpaths are
// packed earth, the square and the shrine's platform are stone. Null means "ask the grass".
export const groundTypeAt = (x, z) => {
    if (Math.hypot(x - plaza.x, z - plaza.z) < plaza.r * 0.55) return 'stone';
    if (Math.hypot(x - shrine.x, z - shrine.z) < 5) return 'stone';
    const { d, w } = roadDist(x, z);
    if (d < w + 0.3) return w >= 2.5 ? 'road' : 'path';
    return null;
};
