/*
 * Seeded randomness and 2D simplex noise. Everything in the valley is placed from these,
 * so every visitor walks through the same valley.
 */
export const rng = (seed = 1) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;
const GRAD = [
    [1, 1], [-1, 1], [1, -1], [-1, -1],
    [1, 0], [-1, 0], [0, 1], [0, -1],
];

export const makeNoise = (seed = 7) => {
    const r = rng(seed);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [p[i], p[j]] = [p[j], p[i]];
    }
    const perm = new Uint8Array(512);
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

    const noise = (xin, yin) => {
        const s = (xin + yin) * F2;
        const i = Math.floor(xin + s);
        const j = Math.floor(yin + s);
        const t = (i + j) * G2;
        const x0 = xin - (i - t);
        const y0 = yin - (j - t);
        const i1 = x0 > y0 ? 1 : 0;
        const j1 = x0 > y0 ? 0 : 1;
        const x1 = x0 - i1 + G2;
        const y1 = y0 - j1 + G2;
        const x2 = x0 - 1 + 2 * G2;
        const y2 = y0 - 1 + 2 * G2;
        const ii = i & 255;
        const jj = j & 255;
        let n = 0;
        let t0 = 0.5 - x0 * x0 - y0 * y0;
        if (t0 > 0) {
            const g = GRAD[perm[ii + perm[jj]] & 7];
            t0 *= t0;
            n += t0 * t0 * (g[0] * x0 + g[1] * y0);
        }
        let t1 = 0.5 - x1 * x1 - y1 * y1;
        if (t1 > 0) {
            const g = GRAD[perm[ii + i1 + perm[jj + j1]] & 7];
            t1 *= t1;
            n += t1 * t1 * (g[0] * x1 + g[1] * y1);
        }
        let t2 = 0.5 - x2 * x2 - y2 * y2;
        if (t2 > 0) {
            const g = GRAD[perm[ii + 1 + perm[jj + 1]] & 7];
            t2 *= t2;
            n += t2 * t2 * (g[0] * x2 + g[1] * y2);
        }
        return 70 * n; // -1..1
    };

    const fbm = (x, y, octaves = 4) => {
        let sum = 0;
        let amp = 0.5;
        let f = 1;
        let norm = 0;
        for (let o = 0; o < octaves; o++) {
            sum += amp * noise(x * f, y * f);
            norm += amp;
            amp *= 0.5;
            f *= 2.03;
        }
        return sum / norm;
    };

    const ridged = (x, y, octaves = 5) => {
        let sum = 0;
        let amp = 0.5;
        let f = 1;
        let norm = 0;
        let prev = 1;
        for (let o = 0; o < octaves; o++) {
            let n = 1 - Math.abs(noise(x * f, y * f));
            n *= n;
            sum += n * amp * prev;
            prev = n;
            norm += amp;
            amp *= 0.5;
            f *= 2.1;
        }
        return sum / norm;
    };

    return { noise, fbm, ridged };
};

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smoothstep = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
export const damp = (current, target, lambda, dt) => mix(current, target, 1 - Math.exp(-lambda * dt));
export const angleDamp = (current, target, lambda, dt) => {
    let d = target - current;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return current + d * (1 - Math.exp(-lambda * dt));
};
export const wrapAngle = (a) => {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
};

// Distance from p to the segment a-b, and where along it (0..1).
export const segDist = (px, pz, ax, az, bx, bz) => {
    const dx = bx - ax;
    const dz = bz - az;
    const len2 = dx * dx + dz * dz || 1;
    let t = ((px - ax) * dx + (pz - az) * dz) / len2;
    t = clamp(t);
    const qx = ax + dx * t - px;
    const qz = az + dz * t - pz;
    return { d: Math.sqrt(qx * qx + qz * qz), t };
};
