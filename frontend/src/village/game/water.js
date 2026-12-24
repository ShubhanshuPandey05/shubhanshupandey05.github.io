import * as THREE from 'three';
import { HALF, WATER, layout, paddyLevel } from './world';
import { U, GLSL_COMMON, fogUniforms } from './shared';

/*
 * The river, ponds and lake share one surface at one level. Its colour comes from how
 * deep the water is over the ground (read from the height grid): turquoise in the
 * shallows, deep blue in the middle. On top of that it moves the way water does:
 *
 * - Ripples of three sizes run before the wind, the bigger ones faster, and they only
 *   build up where the wind blows: a calm pond lies almost still, and each gust darkens
 *   and roughens a patch of the lake as it passes ("cat's paws"). Small ponds get smaller
 *   waves than the open lake.
 * - The river carries its ripples, and specks of foam, downstream, fastest in the middle.
 * - The surface reflects the sky above it (blue overhead, pale at the horizon, the dark
 *   hills along the shore and the clouds drifting over), more so at a glancing angle, and
 *   the sun glitters on the ripples.
 * - In the shallows, light rippling on the bottom, and at the shore small waves wash up
 *   and slide back.
 */
const VERT = /* glsl */ `
varying vec3 vWorld;
${GLSL_COMMON}
#include <fog_pars_vertex>
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float swell = 0.01 + length(uWind) * 0.04;
    wp.y += (sin(wp.x * 0.15 + uTime * 1.3) + sin(wp.z * 0.21 + uTime * 1.1)) * swell;
    vWorld = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
uniform sampler2D uHeight;
uniform sampler2D uFlow;
uniform sampler2D uWaves;
uniform float uHalf;
uniform float uSide;
uniform float uLevel;
uniform float uPaddy;
uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
varying vec3 vWorld;
${GLSL_COMMON}
#include <fog_pars_fragment>
float heightAt(vec2 xz) {
    vec2 g = clamp((xz + uHalf) / (2.0 * uHalf), 0.0, 1.0) * (uSide - 1.0);
    vec2 i = floor(g); vec2 f = g - i; ivec2 ii = ivec2(min(i, vec2(uSide - 2.0)));
    float a = texelFetch(uHeight, ii, 0).r; float b = texelFetch(uHeight, ii + ivec2(1, 0), 0).r;
    float c = texelFetch(uHeight, ii + ivec2(0, 1), 0).r; float d = texelFetch(uHeight, ii + ivec2(1, 1), 0).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
// The slope of the little waves (east-west, north-south) and their height, from the tiling picture.
vec3 waves(vec2 uv) {
    vec4 t = texture2D(uWaves, uv);
    return vec3(t.rg * 2.0 - 1.0, t.b);
}
vec3 wavesGrad(vec2 uv, vec2 dx, vec2 dy) {
    vec4 t = textureGrad(uWaves, uv, dx, dy);
    return vec3(t.rg * 2.0 - 1.0, t.b);
}
// What the water mirrors in direction r: the sky, its clouds, and low down the dark line of the hills.
vec3 skyIn(vec3 r) {
    float y = max(r.y, 0.0);
    vec3 c = mix(uSkyHorizon, uSkyMid, smoothstep(-0.02, 0.22, y));
    c = mix(c, uSkyTop, smoothstep(0.18, 0.85, y));
    // Clouds: the same ones whose shadows cross the land, seen from below.
    vec2 cp = vWorld.xz + r.xz * (420.0 / max(y, 0.03));
    float cl = smoothstep(0.5, 0.68, texture2D(uNoise, cp * 0.0009 + uCloudOff).r) * uCloudCover;
    c = mix(c, vec3(0.97, 0.98, 1.0) * mix(1.0, 0.75, uWet), cl * 0.8 * smoothstep(0.0, 0.12, y));
    c = mix(c, vec3(0.6, 0.65, 0.7), uWet * 0.6);
    // The valley is ringed by wooded hills, so just above the horizon it mirrors land.
    #ifdef LOW
    float ridge = 0.075;
    #else
    float ridge = 0.05 + 0.05 * textureLod(uNoise, vec2(atan(r.z, r.x) * 0.63662, 0.5), 2.0).r;
    #endif
    vec3 land = mix(vec3(0.05, 0.15, 0.07), uSkyHorizon * 0.7, 0.25);
    return mix(land, c, smoothstep(ridge - 0.02, ridge + 0.02, y));
}
void main() {
    vec2 xz = vWorld.xz;
    float depth = uLevel - heightAt(xz);
    if (uPaddy > 0.5) depth = 0.25;
    if (depth < -0.05) discard;
    vec2 flow = (texture2D(uFlow, (xz + uHalf) / (2.0 * uHalf)).xy - 0.5) * 2.0;
    float current = length(flow);

    // The wind on the water here, gusts and all. Ripples need fetch: small ponds stay smaller.
    vec2 gf = gustField(xz);
    float ws = length(windAt(gf));
    float open = smoothstep(1.5, 7.0, depth);
    float rough = clamp(ws * 1.6, 0.06, 1.4) * mix(0.55, 1.0, open);
    if (uPaddy > 0.5) rough *= 0.35;

    // Three sizes of ripple, each riding the wind at its own pace (tied to the air's travel,
    // so they wrap round without a jump). The two smaller sets are turned so none line up.
    vec3 a = waves((xz - uAirA * 0.25) / 12.0);
    vec3 b = waves((xz.yx - uAirA.yx * 0.15) / 4.8 + 0.31);
    #ifdef LOW
    vec3 c = vec3(0.0); // phones skip the finest ripples (and with them the caustics)
    #else
    vec3 c = waves((uAirB * 0.1 - xz) / 1.92 + 0.67);
    #endif
    vec2 slope = a.xy * 0.22 * mix(0.4, 1.0, open) * clamp(ws * 2.0, 0.1, 1.3)
               + b.yx * 0.18 * rough
               - c.xy * 0.14 * rough * (0.5 + gf.x);

    // The river: the same ripples carried downstream, in two staggered layers that each
    // start again every cycle, so they never stretch out (a flow map).
    float bubbles = 0.0;
    vec2 gx = dFdx(xz / 3.0);
    vec2 gy = dFdy(xz / 3.0);
    if (current > 0.02) {
        vec2 run = flow * 1.3;
        float ph0 = fract(uTime / 1.6);
        float ph1 = fract(uTime / 1.6 + 0.5);
        vec3 f0 = wavesGrad((xz - run * ph0 * 1.6) / 3.0, gx, gy);
        vec3 f1 = wavesGrad((xz - run * ph1 * 1.6) / 3.0 + 0.5, gx, gy);
        float w = abs(ph0 * 2.0 - 1.0);
        vec3 f = mix(f0, f1, w) / sqrt(w * w + (1.0 - w) * (1.0 - w));
        float k = smoothstep(0.02, 0.35, current);
        slope = mix(slope, f.xy * 0.24 - c.xy * 0.06 * rough, k);
        bubbles = smoothstep(0.82, 0.95, mix(f0.z, f1.z, w)) * k * 0.5;
    }
    vec3 nrm = normalize(vec3(-slope.x, 1.0, -slope.y));

    vec3 shallow = vec3(0.08, 0.64, 0.56);
    vec3 mid = vec3(0.023, 0.35, 0.67);
    vec3 deep = vec3(0.011, 0.115, 0.42);
    vec3 col = mix(shallow, mid, smoothstep(0.0, 1.6, depth));
    col = mix(col, deep, smoothstep(1.6, 6.0, depth));
    if (uPaddy > 0.5) col = vec3(0.10, 0.30, 0.22);
    float sun = cloudShadow(xz);
    #ifndef LOW
    // Sunlight rippling over the bottom of the shallows.
    float caustic = 1.0 - smoothstep(0.0, 0.06, abs(b.z - c.z));
    col += vec3(0.9, 1.0, 0.85) * caustic * 0.16 * (1.0 - smoothstep(0.2, 1.8, depth)) * sun * (1.0 - uPaddy);
    #endif

    // Mirror the sky, more at a glancing angle.
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 r = reflect(-view, nrm);
    r.y = abs(r.y);
    float fres = 0.04 + 0.96 * pow(1.0 - max(dot(view, nrm), 0.0), 5.0);
    col = mix(col, skyIn(r), min(0.85, fres * 0.9 + 0.05));
    // The sun glitters on the ripples, with a hard edge, the way it is painted.
    vec3 h = normalize(uSunDir + view);
    float spec = pow(max(dot(nrm, h), 0.0), 500.0);
    col += uSunCol * smoothstep(0.2, 0.7, spec) * 1.3 * sun * (1.0 - uWet * 0.8);
    col = mix(col, vec3(0.92, 0.96, 1.0), bubbles);

    // Little waves wash up the shore and slide back.
    float foamN = texture2D(uNoise, xz * 0.12 + vec2(uTime * 0.03, 0.0)).b;
    float lap = sin(uTime * 1.3 + depth * 7.0 + foamN * 5.0) * 0.5 + 0.5;
    float reach = 0.14 + (0.08 + 0.14 * min(1.0, ws * 1.5)) * lap;
    float foam = (1.0 - smoothstep(0.0, reach + foamN * 0.15, depth)) * (1.0 - uPaddy);
    col = mix(col, vec3(0.97, 0.99, 1.0), foam * 0.8);
    col *= sun * 0.25 + 0.75;
    col = mix(col, col * vec3(0.8, 0.85, 0.95), uWet * 0.4);
    float alpha = uPaddy > 0.5 ? 0.6 : mix(0.72, 0.95, smoothstep(0.0, 2.5, depth));
    gl_FragColor = vec4(col, max(alpha, foam));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

/*
 * A tiling patch of little waves, made of many wave trains of different sizes running
 * every which way (shorter ones lower). Red and green hold the slope of the surface,
 * east-west and north-south; blue its height.
 */
const makeWaveTexture = (size = 256) => {
    let seed = 777;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    const h = new Float32Array(size * size);
    const sx = new Float32Array(size * size);
    const sz = new Float32Array(size * size);
    const cx = new Float32Array(size);
    const snx = new Float32Array(size);
    const cy = new Float32Array(size);
    const sny = new Float32Array(size);
    const used = new Set();
    let n = 0;
    while (n < 64) {
        const kx = Math.round((rand() * 2 - 1) * 24);
        const ky = Math.round((rand() * 2 - 1) * 24);
        const k = Math.hypot(kx, ky);
        if (k < 2 || k > 24 || used.has(`${kx},${ky}`) || used.has(`${-kx},${-ky}`)) continue;
        used.add(`${kx},${ky}`);
        n++;
        const amp = (0.6 + rand() * 0.8) * k ** -1.5;
        const ph = rand() * Math.PI * 2;
        for (let i = 0; i < size; i++) {
            const ax = (kx * i * Math.PI * 2) / size;
            const ay = (ky * i * Math.PI * 2) / size + ph;
            cx[i] = Math.cos(ax);
            snx[i] = Math.sin(ax);
            cy[i] = Math.cos(ay);
            sny[i] = Math.sin(ay);
        }
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const i = y * size + x;
                const c = cx[x] * cy[y] - snx[x] * sny[y]; // cos(ax + ay)
                const s = snx[x] * cy[y] + cx[x] * sny[y]; // sin(ax + ay)
                h[i] += amp * c;
                sx[i] -= amp * kx * s;
                sz[i] -= amp * ky * s;
            }
        }
    }
    const spread = (a) => Math.sqrt(a.reduce((m, v) => m + v * v, 0) / a.length);
    const kh = spread(h);
    const ks = Math.max(spread(sx), spread(sz));
    const data = new Uint8Array(size * size * 4);
    const enc = (v) => Math.round(Math.min(1, Math.max(0, v * 0.5 + 0.5)) * 255);
    for (let i = 0; i < size * size; i++) {
        data[i * 4] = enc(sx[i] / (ks * 3));
        data[i * 4 + 1] = enc(sz[i] / (ks * 3));
        data[i * 4 + 2] = enc(h[i] / (kh * 3));
        data[i * 4 + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
};

// Which way the water runs, painted into a small picture: down the river, still elsewhere.
const makeFlowTexture = (world) => {
    const res = 256;
    const data = new Uint8Array(res * res * 4);
    for (let j = 0; j < res; j++) {
        for (let i = 0; i < res; i++) {
            const x = -HALF + ((i + 0.5) / res) * HALF * 2;
            const z = -HALF + ((j + 0.5) / res) * HALF * 2;
            const { d, at } = world.distToRiver(x, z);
            let fx = 0;
            let fz = 0;
            if (d < layout.riverHalf + 4) {
                const k = Math.min(Math.floor(at), layout.river.length - 2);
                const [ax, az] = layout.river[k];
                const [bx, bz] = layout.river[k + 1];
                const l = Math.hypot(bx - ax, bz - az);
                const s = 1 - Math.min(1, d / (layout.riverHalf + 4));
                fx = ((bx - ax) / l) * s;
                fz = ((bz - az) / l) * s;
            }
            const p = (j * res + i) * 4;
            data[p] = (fx * 0.5 + 0.5) * 255;
            data[p + 1] = (fz * 0.5 + 0.5) * 255;
            data[p + 3] = 255;
        }
    }
    const tex = new THREE.DataTexture(data, res, res, THREE.RGBAFormat);
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
};

export class Water {
    constructor(world, heightTex, tier = {}) {
        this.uniforms = {
            ...U,
            ...fogUniforms(),
            uHeight: { value: heightTex },
            uFlow: { value: makeFlowTexture(world) },
            uWaves: { value: makeWaveTexture() },
            uHalf: { value: HALF },
            uSide: { value: world.side },
            uLevel: { value: WATER },
            uPaddy: { value: 0 },
        };
        const mat = new THREE.ShaderMaterial({
            uniforms: this.uniforms,
            defines: tier.low ? { LOW: '' } : {},
            vertexShader: VERT,
            fragmentShader: FRAG,
            fog: true,
            transparent: true,
            depthWrite: false,
        });
        const geo = new THREE.PlaneGeometry(HALF * 2, HALF * 2, 200, 200);
        geo.rotateX(-Math.PI / 2);
        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.position.y = WATER;
        this.mesh.renderOrder = 1;
        this.mesh.frustumCulled = false;

        // Paddies hold their own shallow water, one sheet per paddy.
        const paddyMat = mat.clone();
        paddyMat.uniforms = { ...this.uniforms, uPaddy: { value: 1 } };
        const paddies = [];
        for (const f of layout.farms) {
            if (f.kind !== 'paddy') continue;
            const cw = (f.x1 - f.x0) / f.cols;
            const ch = (f.z1 - f.z0) / f.rows;
            for (let r = 0; r < f.rows; r++) {
                for (let q = 0; q < f.cols; q++) {
                    const g = new THREE.PlaneGeometry(cw - 1.8, ch - 1.8, 4, 4);
                    g.rotateX(-Math.PI / 2);
                    const cx = f.x0 + q * cw + cw / 2;
                    const cz = f.z0 + r * ch + ch / 2;
                    g.translate(cx, paddyLevel(f, cx, cz) + 0.12, cz);
                    paddies.push(g);
                }
            }
        }
        this.paddyMesh = null;
        if (paddies.length) {
            const merged = mergeSimple(paddies);
            this.paddyMesh = new THREE.Mesh(merged, paddyMat);
            this.paddyMesh.renderOrder = 1;
        }
    }
}

// Joins plain geometries (same attributes) into one.
export const mergeSimple = (list) => {
    const attrs = {};
    const names = Object.keys(list[0].attributes);
    for (const n of names) attrs[n] = [];
    const index = [];
    let offset = 0;
    for (const g of list) {
        for (const n of names) attrs[n].push(...g.attributes[n].array);
        const idx = g.index ? g.index.array : [...Array(g.attributes.position.count).keys()];
        for (const i of idx) index.push(i + offset);
        offset += g.attributes.position.count;
    }
    const out = new THREE.BufferGeometry();
    for (const n of names) out.setAttribute(n, new THREE.Float32BufferAttribute(attrs[n], list[0].attributes[n].itemSize));
    out.setIndex(index);
    return out;
};
