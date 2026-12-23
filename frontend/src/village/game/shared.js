import * as THREE from 'three';

/*
 * What every painted surface shares: one sun, one sky, one wind, one set of cloud
 * shadows drifting over the land, and the same soft two-tone light, so grass, ground,
 * trees and water all look like parts of one painting.
 */
export const SUN_DIR = new THREE.Vector3(0.42, 0.62, -0.66).normalize();

export const U = {
    uTime: { value: 0 },
    uWind: { value: new THREE.Vector2(0.6, 0.25) }, // direction times strength (m/s / 10)
    uSunDir: { value: SUN_DIR.clone() },
    uSunCol: { value: new THREE.Color('#fff3d6') },
    uSkyCol: { value: new THREE.Color('#a9d4ff') },
    uGroundCol: { value: new THREE.Color('#6f8f4a') },
    uCloudOff: { value: new THREE.Vector2(0, 0) },
    uCloudCover: { value: 0.55 },
    uWet: { value: 0 }, // rain darkens and cools everything
    uNoise: { value: null },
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
    vec3 c = albedo * (amb * 0.62 * occlusion + uSunCol * lit * 0.78);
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
