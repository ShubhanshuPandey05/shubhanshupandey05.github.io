import * as THREE from 'three';

/*
 * What every painted surface shares: one sun, one sky, one wind, one set of cloud
 * shadows drifting over the land, and the same soft two-tone light, so grass, ground,
 * trees and water all look like parts of one painting.
 */
export const SUN_DIR = new THREE.Vector3(0.42, 0.62, -0.66).normalize();

export const U = {
    uTime: { value: 0 },
    uWind: { value: new THREE.Vector2(0.6, 0.25) }, // the mean wind: direction times strength (m/s / 10)
    // How far the air has carried two layers of gusts, in metres (wrapped to the size of
    // their pattern). The gusts ride on the air, so a gust crosses the valley at the speed
    // of the wind; the second layer travels a little slower and at an angle, so each gust
    // grows and dies away as it goes instead of sliding past unchanged.
    uAirA: { value: new THREE.Vector2() },
    uAirB: { value: new THREE.Vector2() },
    uGusty: { value: 0.7 }, // how much the wind comes and goes: 0 steady, 1 squally
    uSunDir: { value: SUN_DIR.clone() },
    uSunCol: { value: new THREE.Color('#fff3d6') },
    uSkyCol: { value: new THREE.Color('#d2e6ff') },
    // The sky's own colours, overhead, halfway up and at the horizon (the sky sets them; the water mirrors them).
    uSkyTop: { value: new THREE.Color('#1a5ad8') },
    uSkyMid: { value: new THREE.Color('#3f95f0') },
    uSkyHorizon: { value: new THREE.Color('#bfe6ff') },
    uGroundCol: { value: new THREE.Color('#a4b680') },
    uCloudOff: { value: new THREE.Vector2(0, 0) },
    uCloudCover: { value: 0.55 },
    uWet: { value: 0 }, // rain darkens and cools everything
    uNoise: { value: null },
    uGust: { value: null },
    // Where grass grows, and how far from you the blades reach (the grass sets these), so
    // the ground beyond can carry on the waves the gusts make in it.
    uGrassMask: { value: null },
    uGrassReach: { value: 50 },
};

// A tiling noise picture (value noise, a few octaves), used for gusts, cloud shadows and brush texture.
export const makeNoiseTexture = (size = 256) => {
    const data = new Uint8Array(size * size * 4);
    const lattice = (period, seed) => {
        const g = new Float32Array(period * period);
        let s = seed;
        for (let i = 0; i < g.length; i++) {
            s = (s * 16807) % 2147483647;
            g[i] = s / 2147483647;
        }
        return (x, y) => {
            const xi = Math.floor(x);
            const yi = Math.floor(y);
            const xf = x - xi;
            const yf = y - yi;
            const w = (t) => t * t * (3 - 2 * t);
            const at = (a, b) => g[((b % period) + period) % period * period + (((a % period) + period) % period)];
            const a = at(xi, yi);
            const b = at(xi + 1, yi);
            const c = at(xi, yi + 1);
            const d = at(xi + 1, yi + 1);
            return a + (b - a) * w(xf) + (c - a) * w(yf) + (a - b - c + d) * w(xf) * w(yf);
        };
    };
    const octaves = [4, 8, 16, 32, 64].map((p, i) => ({ p, f: lattice(p, 1234 + i * 77), amp: 0.5 ** i }));
    const ch2 = [6, 12, 24].map((p, i) => ({ p, f: lattice(p, 999 + i * 31), amp: 0.5 ** i }));
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            let v = 0;
            let norm = 0;
            for (const o of octaves) {
                v += o.f((x / size) * o.p, (y / size) * o.p) * o.amp;
                norm += o.amp;
            }
            let v2 = 0;
            let n2 = 0;
            for (const o of ch2) {
                v2 += o.f((x / size) * o.p, (y / size) * o.p) * o.amp;
                n2 += o.amp;
            }
            const i = (y * size + x) * 4;
            data[i] = (v / norm) * 255;
            data[i + 1] = (v2 / n2) * 255;
            data[i + 2] = octaves[4].f((x / size) * 64, (y / size) * 64) * 255;
            data[i + 3] = 255;
        }
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
};

/*
 * The gusts, as a tiling picture made of many overlapping waves (so, unlike the noise
 * above, it has no grid in it). Red: the big gusts, tens of metres across. Green: smaller
 * ones riding on them. Blue: the little eddies, a metre or two across, that keep
 * neighbouring blades and leaves swinging roughly together. Each layer covers this many
 * metres before it repeats; the eddies repeat four times inside the small gusts, so the
 * air's travel can wrap round without a jump.
 */
export const GUST_A = 1 / 480;
export const GUST_B = 1 / 192;
export const EDDY = 1 / 48;

export const makeGustTexture = (size = 256) => {
    let seed = 4242;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    const cosx = new Float32Array(size);
    const sinx = new Float32Array(size);
    const cosy = new Float32Array(size);
    const siny = new Float32Array(size);
    // A band of waves, between lo and hi waves across the picture, scaled to sit round 0.5.
    const layer = (lo, hi, count) => {
        const out = new Float32Array(size * size);
        const used = new Set();
        let n = 0;
        while (n < count) {
            const kx = Math.round((rand() * 2 - 1) * hi);
            const ky = Math.round((rand() * 2 - 1) * hi);
            const k = Math.hypot(kx, ky);
            if (k < lo || k > hi || used.has(`${kx},${ky}`) || used.has(`${-kx},${-ky}`)) continue;
            used.add(`${kx},${ky}`);
            n++;
            const ph = rand() * Math.PI * 2;
            const amp = (0.5 + rand()) / Math.sqrt(k);
            for (let i = 0; i < size; i++) {
                const ax = (kx * i * Math.PI * 2) / size;
                const ay = (ky * i * Math.PI * 2) / size + ph;
                cosx[i] = Math.cos(ax);
                sinx[i] = Math.sin(ax);
                cosy[i] = Math.cos(ay) * amp;
                siny[i] = Math.sin(ay) * amp;
            }
            for (let y = 0; y < size; y++) {
                const cy = cosy[y];
                const sy = siny[y];
                const row = y * size;
                for (let x = 0; x < size; x++) out[row + x] += cosx[x] * cy - sinx[x] * sy;
            }
        }
        let sum = 0;
        for (let i = 0; i < out.length; i++) sum += out[i] * out[i];
        const sd = Math.sqrt(sum / out.length);
        for (let i = 0; i < out.length; i++) out[i] = Math.min(1, Math.max(0, 0.5 + (out[i] / sd) * 0.18));
        return out;
    };
    const a = layer(6, 14, 40);
    const b = layer(8, 20, 40);
    const e = layer(16, 40, 48);
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
        data[i * 4] = Math.round(a[i] * 255);
        data[i * 4 + 1] = Math.round(b[i] * 255);
        data[i * 4 + 2] = Math.round(e[i] * 255);
        data[i * 4 + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
};

// Reads one channel of a picture, smoothly and tiling, the way the graphics card does.
const sample = (data, size, u, v, ch) => {
    const x = (u - Math.floor(u)) * size - 0.5;
    const y = (v - Math.floor(v)) * size - 0.5;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const at = (i, j) => data[((((j % size) + size) % size) * size + (((i % size) + size) % size)) * 4 + ch];
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return (a + (b - a) * fy) / 255;
};

const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

// The same gust as gustField().x in the shaders, for sound and anything else on the processor.
export const gustAt = (x, z) => {
    const tex = U.uGust.value;
    if (!tex?.image?.data) return 0.5;
    const { data, width } = tex.image;
    const a = sample(data, width, (x - U.uAirA.value.x) * GUST_A, (z - U.uAirA.value.y) * GUST_A, 0);
    const b = sample(data, width, (x - U.uAirB.value.x) * GUST_B + 0.37, (z - U.uAirB.value.y) * GUST_B + 0.71, 1);
    return smooth(0.3, 0.7, a * 0.65 + b * 0.35);
};

// GLSL that every custom material includes.
export const GLSL_COMMON = /* glsl */ `
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uGroundCol;
uniform vec2 uCloudOff;
uniform float uCloudCover;
uniform float uWet;
uniform sampler2D uNoise;
uniform sampler2D uGust;
uniform vec2 uAirA;
uniform vec2 uAirB;
uniform float uGusty;

// The gusts where you are. x: how hard it blows, from 0 (a lull) to 1 (the heart of a
// gust); y: which way the gust turns the wind, from -1 to 1.
vec2 gustField(vec2 xz) {
    float a = texture2D(uGust, (xz - uAirA) * ${GUST_A}).r;
    float b = texture2D(uGust, (xz - uAirB) * ${GUST_B} + vec2(0.37, 0.71)).g;
    return vec2(smoothstep(0.3, 0.7, a * 0.65 + b * 0.35), clamp((a - b) * 2.5, -1.0, 1.0));
}

// The small eddies carried on the wind, from 0 to 1, about a metre or two across.
float eddyAt(vec2 xz) {
    return texture2D(uGust, (xz - uAirB) * ${EDDY}).b;
}

// The wind at a place: the mean wind, harder in a gust and softer in a lull, and veering
// a little as the gust goes through.
vec2 windAt(vec2 gf) {
    float k = mix(1.0, 0.35 + 1.3 * gf.x, uGusty);
    float ang = gf.y * 0.22 * uGusty;
    float c = cos(ang);
    float s = sin(ang);
    return mat2(c, s, -s, c) * uWind * k;
}

float cloudShadow(vec2 xz) {
    float v = texture2D(uNoise, xz * 0.0009 + uCloudOff).r;
    float s = smoothstep(0.52, 0.68, v) * uCloudCover;
    return 1.0 - s * 0.42;
}

// Soft two-tone light: lit and shaded, with a gentle edge, sky from above, grass from below.
vec3 paintLight(vec3 albedo, vec3 n, vec3 wp, float occlusion) {
    float ndl = dot(n, uSunDir);
    float lit = smoothstep(-0.05, 0.45, ndl) * cloudShadow(wp.xz);
    vec3 amb = mix(uGroundCol, uSkyCol, n.y * 0.5 + 0.5);
    vec3 c = albedo * (amb * 0.55 * occlusion + uSunCol * lit * 0.72);
    c = mix(c, c * vec3(0.78, 0.84, 0.95), uWet * 0.45);
    return c;
}
`;

export const fogUniforms = () => THREE.UniformsUtils.clone(THREE.UniformsLib.fog);

// A gradient picture for MeshToonMaterial: three flat bands, the way cel animation shades.
let toonRamp = null;
export const toonGradient = () => {
    if (toonRamp) return toonRamp;
    const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
    toonRamp = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter;
    toonRamp.needsUpdate = true;
    return toonRamp;
};

export const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), ...extra });
