import * as THREE from 'three';
import { HALF } from './world';
import { U, GLSL_COMMON, fogUniforms } from './shared';

/*
 * The meadow. Every blade lives on the graphics card: a fixed field of blades around
 * you, each wrapped back in front when you walk past it, so the grass never runs out
 * and costs the processor nothing per frame. Each blade reads the height grid for the
 * ground under it and the grass mask for whether it grows there and what it is
 * (meadow, wheat, vegetables, rice). The wind presses each blade over by the square of
 * its speed, and a blade bows along its own length rather than stretching. Gusts run
 * across the field with the wind and show as brighter waves, because pressed blades turn
 * their faces up to the sky. Blades also shiver at their own pace (wheat heads slowly,
 * short grass quickly), and they lean away from you, the truck and the boat.
 */
const VERT = /* glsl */ `
attribute vec2 aOffset;
attribute vec4 aRand;
uniform sampler2D uHeight;
uniform sampler2D uMask;
uniform float uHalf;
uniform float uSide;
uniform vec2 uCenter;
uniform float uRadius;
uniform vec4 uPush[3];
uniform sampler2D uTrail;
uniform float uTrailTile;
uniform float uNear;
varying vec3 vColor;
varying float vY;
varying vec3 vWorld;
varying float vKind;
varying float vLay;
varying float vToSun;
${GLSL_COMMON}
#include <fog_pars_vertex>

float heightAt(vec2 xz) {
    vec2 g = clamp((xz + uHalf) / (2.0 * uHalf), 0.0, 1.0) * (uSide - 1.0);
    vec2 i = floor(g);
    vec2 f = g - i;
    ivec2 ii = ivec2(min(i, vec2(uSide - 2.0)));
    float a = texelFetch(uHeight, ii, 0).r;
    float b = texelFetch(uHeight, ii + ivec2(1, 0), 0).r;
    float c = texelFetch(uHeight, ii + ivec2(0, 1), 0).r;
    float d = texelFetch(uHeight, ii + ivec2(1, 1), 0).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
    vec2 origin = uCenter - uRadius;
    vec2 wp = origin + mod(aOffset - origin, 2.0 * uRadius);
    float dist = length(wp - uCenter);
    float fade = 1.0 - smoothstep(uRadius * 0.62, uRadius * 0.98, dist);
    // The close-up layer thins out at its edge into the wider one, so the join never shows.
    if (uNear > 0.5) fade = 1.0 - smoothstep(uRadius * 0.55, uRadius * 0.95, dist);

    vec4 m = texture2D(uMask, (wp + uHalf) / (2.0 * uHalf));
    float kind = m.g * 255.0;
    float ground = heightAt(wp);
    float alive = step(aRand.x, m.r) * step(0.25, ground);

    float patchN = texture2D(uNoise, wp * 0.012).g;
    float tall = smoothstep(0.35, 0.75, patchN);
    float hBlade = mix(0.3, 0.68, tall) * (0.7 + aRand.y * 0.5);
    float wBlade = 0.058 + aRand.z * 0.05;
    vec3 root = vec3(0.03, 0.15, 0.014);
    vec3 tip = mix(vec3(0.22, 0.52, 0.045), vec3(0.42, 0.66, 0.07), patchN);
    float stiff = 1.0;
    vKind = 0.0;
    if (kind > 225.0) {
        // Rice, in rows both ways.
        vec2 g = abs(fract(wp / vec2(0.6, 0.6)) - 0.5);
        alive = step(max(g.x, g.y), 0.3) * step(0.25, ground);
        hBlade = 0.55 + aRand.y * 0.2;
        wBlade = 0.05;
        root = vec3(0.07, 0.25, 0.04);
        tip = vec3(0.33, 0.72, 0.10);
        vKind = 3.0;
    } else if (kind > 190.0) {
        // Vegetables, in rows.
        float row = abs(fract((wp.x - 0.9) / 2.2) - 0.5) * 2.0;
        alive *= step(0.62, row);
        hBlade = 0.35 + aRand.y * 0.25;
        wBlade = 0.16;
        root = vec3(0.05, 0.19, 0.025);
        tip = vec3(0.21, 0.53, 0.07);
        stiff = 0.5;
        vKind = 2.0;
    } else if (kind > 130.0) {
        // Wheat.
        hBlade = 0.95 + aRand.y * 0.35;
        wBlade = 0.06;
        root = vec3(0.43, 0.25, 0.04);
        tip = vec3(0.87, 0.64, 0.19);
        vKind = 1.0;
    } else if (kind > 20.0 && kind < 45.0) {
        // Grazed pasture: short and even.
        hBlade = 0.16 + aRand.y * 0.12;
        tip = mix(tip, vec3(0.3, 0.6, 0.08), 0.5);
    } else if (kind > 60.0) {
        hBlade *= 0.55;
        root = vec3(0.02, 0.08, 0.01);
        tip = vec3(0.10, 0.30, 0.04);
    }
    // Blades right in front of the camera bow out of the way, so they never fill the view.
    float nearCam = smoothstep(0.8, 4.0, length(wp - cameraPosition.xz));
    float scale = fade * alive * mix(nearCam, 1.0, step(4.0, cameraPosition.y - ground));

    float y = position.y;
    float ang = aRand.w * 6.2831;
    vec2 side = vec2(cos(ang), sin(ang));
    // Bends are angles, in radians, at the tip. Each blade grows with a lean of its own.
    vec2 bend = vec2(-side.y, side.x) * (aRand.y - 0.5) * 0.5;

    // The wind on this blade: the mean wind, the gust passing over it, and the eddies in it.
    vec2 gf = gustField(wp);
    vec2 wind = windAt(gf);
    float ws = length(wind);
    vec2 wdir = wind / max(ws, 0.0001);
    // The push of the wind grows with the square of its speed, and a blade can only lie so flat.
    float press = 1.4 * (1.0 - exp(-ws * ws * 3.2));
    // Each blade swings at its own pace: heavy heads of wheat and rice slowly, short grass
    // quickly. Small eddies carried on the wind keep neighbours roughly in step, so the
    // shivering runs through the meadow in patches instead of every blade on its own.
    float hz = (vKind == 1.0 ? 0.9 : vKind == 3.0 ? 1.5 : 2.4) * (0.85 + aRand.z * 0.3);
    float eddy = eddyAt(wp);
    float ph = uTime * hz * 6.2831 + aRand.x * 1.5 + eddy * 14.0;
    float shiver = 0.04 + ws * (0.12 + 0.26 * gf.x);
    if (vKind == 1.0) shiver *= 1.35;
    bend += wdir * (press + sin(ph) * shiver) * stiff;
    bend += vec2(-wdir.y, wdir.x) * sin(ph * 0.71 + aRand.y * 6.2831) * shiver * 0.45 * stiff;
    for (int i = 0; i < 3; i++) {
        vec2 d = wp - uPush[i].xy;
        float l = length(d);
        float k = (1.0 - smoothstep(uPush[i].z * 0.3, uPush[i].z, l)) * uPush[i].w;
        bend += d / (l + 0.001) * k * 1.4;
    }
    // Where feet, hooves and wheels went: blades stay pressed down and outward, and
    // spring back up over a few seconds.
    vec4 tr = texture2D(uTrail, fract(wp / uTrailTile));
    float trod = tr.b * stiff;
    bend += (tr.rg * 2.0 - 1.0) * trod * 1.6;
    hBlade *= 1.0 - trod * 0.35;
    float width = wBlade * (1.0 - y * 0.85);
    if (vKind == 1.0) width = wBlade * (y > 0.72 ? 1.6 : 1.0 - y * 0.6);
    if (vKind == 2.0) width = wBlade * sin(3.1416 * clamp(y * 1.1, 0.0, 1.0)) * 1.4;
    // The blade bows along an arc of its own length, so it bends over instead of stretching.
    float bl = length(bend);
    float th = clamp(bl, 0.001, 1.45);
    vec2 bdir = bend / max(bl, 0.0001);
    float a = th * y;
    float reach = hBlade * scale / th;
    float sh = sin(a * 0.5);
    vec3 p = vec3(wp.x, ground, wp.y);
    p.xz += side * position.x * width * scale;
    p.xz += bdir * (2.0 * sh * sh * reach);
    p.y += sin(a) * reach;

    vY = y;
    // How far the blade lies over here, and whether it leans towards the sun or away:
    // pressed blades turn their faces up to the light, so a gust runs over the meadow as a
    // brighter wave.
    vLay = sin(a) * smoothstep(0.0, 0.4, y);
    vToSun = dot(bdir, normalize(uSunDir.xz)) * vLay;
    vWorld = p;
    vColor = mix(root, tip, smoothstep(0.0, 1.0, y));
    // A few blades go yellow, a few go dark.
    vColor *= 0.85 + aRand.z * 0.3;
    vec4 mvPosition = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vY;
varying vec3 vWorld;
varying float vKind;
varying float vLay;
varying float vToSun;
${GLSL_COMMON}
#include <fog_pars_fragment>
void main() {
    // Grass is lit from above, glows a little when the sun is behind it, and is darker at the root.
    vec3 n = normalize(vec3(0.0, 1.0, 0.0) + uSunDir * 0.25);
    float occ = mix(0.55, 1.0, smoothstep(0.0, 0.6, vY));
    vec3 c = paintLight(vColor, n, vWorld, occ);
    c *= mix(0.72, 1.0, smoothstep(0.0, 0.45, vY));
    c += vColor * 0.12 * smoothstep(0.6, 1.0, vY) * cloudShadow(vWorld.xz);
    // Standing blades show the light their edges; pressed ones turn their faces up to the
    // sky and the sun, so the field brightens where a gust lays it over.
    float shade = cloudShadow(vWorld.xz);
    c *= 0.76 + vLay * 0.36 + vToSun * 0.12 * shade;
    c = mix(c, c * 1.08 + uSkyCol * 0.1 * shade, vLay * vLay * 0.7);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

// One blade: a tapered strip, three segments high.
const bladeGeometry = () => {
    const segs = 3;
    const pos = [];
    for (let i = 0; i < segs; i++) {
        const y = i / segs;
        pos.push(-0.5, y, 0, 0.5, y, 0);
    }
    pos.push(0, 1, 0);
    const index = [];
    for (let i = 0; i < segs - 1; i++) {
        const a = i * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const t = (segs - 1) * 2;
    index.push(t, t + 1, t + 2);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    return g;
};

export const makeHeightTexture = (world) => {
    const tex = new THREE.DataTexture(world.heights, world.side, world.side, THREE.RedFormat, THREE.FloatType);
    tex.magFilter = tex.minFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    return tex;
};

/*
 * Where the grass has been trodden: a small texture, tiled over the valley, holding for
 * each half-metre square which way the blades were pushed and how hard. Feet, hooves
 * and wheels press into it; every frame it relaxes a little, so a path through the
 * meadow closes up behind you over a few seconds.
 */
export class Trail {
    constructor(size = 192, tile = 96) {
        this.size = size;
        this.tile = tile;
        this.data = new Uint8Array(size * size * 4);
        for (let i = 0; i < size * size; i++) {
            this.data[i * 4] = 128;
            this.data[i * 4 + 1] = 128;
        }
        this.texture = new THREE.DataTexture(this.data, size, size, THREE.RGBAFormat);
        this.texture.wrapS = this.texture.wrapT = THREE.RepeatWrapping;
        this.texture.magFilter = this.texture.minFilter = THREE.LinearFilter;
        this.texture.needsUpdate = true;
        this.dirty = false;
        this.acc = 0;
        this.active = new Set();
    }

    // Presses the grass down around (x, z), outward and along the way of travel (dx, dz).
    stamp(x, z, r, strength = 1, dx = 0, dz = 0) {
        const S = this.size;
        const cell = this.tile / S;
        const n = Math.ceil(r / cell);
        const cx = ((x / this.tile) % 1 + 1) % 1 * S;
        const cz = ((z / this.tile) % 1 + 1) % 1 * S;
        for (let j = -n; j <= n; j++) {
            for (let i = -n; i <= n; i++) {
                const ox = i * cell;
                const oz = j * cell;
                const d = Math.hypot(ox, oz);
                if (d > r) continue;
                const k = strength * (1 - (d / r) ** 2);
                const px = (Math.floor(cx + i) % S + S) % S;
                const pz = (Math.floor(cz + j) % S + S) % S;
                const idx = (pz * S + px) * 4;
                // Outward from the centre, plus along the travel.
                let bx = (d > 0.01 ? ox / d : 0) * 0.7 + dx * 0.6;
                let bz = (d > 0.01 ? oz / d : 0) * 0.7 + dz * 0.6;
                const bl = Math.hypot(bx, bz) || 1;
                bx /= bl;
                bz /= bl;
                const old = this.data[idx + 2] / 255;
                if (k > old) {
                    this.data[idx] = 128 + bx * 127;
                    this.data[idx + 1] = 128 + bz * 127;
                    this.data[idx + 2] = Math.min(255, k * 255);
                    this.active.add(idx);
                }
            }
        }
        this.dirty = true;
    }

    update(dt) {
        this.acc += dt;
        if (this.acc < 1 / 30 || !this.active.size) return;
        const f = Math.exp(-this.acc / 3.2);
        this.acc = 0;
        for (const idx of this.active) {
            const v = this.data[idx + 2] * f;
            if (v < 2) {
                this.data[idx + 2] = 0;
                this.active.delete(idx);
            } else this.data[idx + 2] = v;
        }
        this.texture.needsUpdate = true;
    }
}

export class Grass {
    constructor(heightTex, maskTex, world, tier, trail, near = null) {
        const count = near ? near.count : tier.grass;
        this.radius = near ? near.radius : tier.grassRadius;
        const geo = bladeGeometry();
        const offsets = new Float32Array(count * 2);
        const rand = new Float32Array(count * 4);
        let s = near ? 1313 : 77;
        const r = () => {
            s = (s * 16807) % 2147483647;
            return s / 2147483647;
        };
        for (let i = 0; i < count; i++) {
            offsets[i * 2] = r() * this.radius * 2;
            offsets[i * 2 + 1] = r() * this.radius * 2;
            rand[i * 4] = r();
            rand[i * 4 + 1] = r();
            rand[i * 4 + 2] = r();
            rand[i * 4 + 3] = r();
        }
        geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 2));
        geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rand, 4));
        geo.instanceCount = count;
        this.uniforms = {
            ...U,
            ...fogUniforms(),
            uHeight: { value: heightTex },
            uMask: { value: maskTex },
            uHalf: { value: HALF },
            uSide: { value: world.side },
            uCenter: { value: new THREE.Vector2() },
            uRadius: { value: this.radius },
            uTrail: { value: trail.texture },
            uTrailTile: { value: trail.tile },
            uNear: { value: near ? 1 : 0 },
            uPush: { value: [new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0)] },
        };
        const mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, fog: true, side: THREE.DoubleSide });
        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.frustumCulled = false;
        this.full = count;
        if (!near) {
            U.uGrassMask.value = maskTex;
            U.uGrassReach.value = this.radius;
        }
    }

    setDensity(f) {
        this.mesh.geometry.instanceCount = Math.max(1000, Math.floor(this.full * f));
    }

    update(center, pushes) {
        this.uniforms.uCenter.value.set(center.x, center.z);
        for (let i = 0; i < 3; i++) {
            const p = pushes[i];
            if (p) this.uniforms.uPush.value[i].set(p.x, p.z, p.r, p.k);
            else this.uniforms.uPush.value[i].w = 0;
        }
    }
}

// ------------------------------------------------------------------ flowers

const FLOWER_VERT = /* glsl */ `
attribute vec2 aOffset;
attribute vec4 aRand;
uniform sampler2D uHeight;
uniform sampler2D uMask;
uniform float uHalf;
uniform float uSide;
uniform vec2 uCenter;
uniform float uRadius;
varying vec2 vUv;
varying vec3 vWorld;
varying float vType;
${GLSL_COMMON}
#include <fog_pars_vertex>
float heightAt(vec2 xz) {
    vec2 g = clamp((xz + uHalf) / (2.0 * uHalf), 0.0, 1.0) * (uSide - 1.0);
    vec2 i = floor(g); vec2 f = g - i; ivec2 ii = ivec2(min(i, vec2(uSide - 2.0)));
    float a = texelFetch(uHeight, ii, 0).r; float b = texelFetch(uHeight, ii + ivec2(1, 0), 0).r;
    float c = texelFetch(uHeight, ii + ivec2(0, 1), 0).r; float d = texelFetch(uHeight, ii + ivec2(1, 1), 0).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
    vec2 origin = uCenter - uRadius;
    vec2 wp = origin + mod(aOffset - origin, 2.0 * uRadius);
    float fade = 1.0 - smoothstep(uRadius * 0.6, uRadius, length(wp - uCenter));
    vec4 m = texture2D(uMask, (wp + uHalf) / (2.0 * uHalf));
    float ground = heightAt(wp);
    float alive = step(aRand.x, m.b) * step(m.g * 255.0, 60.0) * step(0.3, ground) * fade;
    float sz = (0.16 + aRand.y * 0.12) * alive;
    float stem = (0.28 + aRand.z * 0.45) * alive;
    // The stem bows with the same wind and gusts as the grass round it, and the head nods.
    vec2 gf = gustField(wp);
    vec2 wind = windAt(gf);
    float ws = length(wind);
    vec2 wdir = wind / max(ws, 0.0001);
    float ph = uTime * (1.5 + aRand.z * 0.8) * 6.2831 + aRand.w * 30.0 + gf.y * 5.0;
    float nod = 0.04 + ws * (0.1 + 0.16 * gf.x);
    vec2 bend = wdir * (0.85 * (1.0 - exp(-ws * ws * 2.4)) + sin(ph) * nod);
    bend += vec2(-wdir.y, wdir.x) * sin(ph * 0.77 + aRand.x * 6.2831) * nod * 0.5;
    float bl = length(bend);
    float th = clamp(bl, 0.001, 1.2);
    vec2 bdir = bend / max(bl, 0.0001);
    float reach = stem / th;
    float sh = sin(th * 0.5);
    // Each flower head is a small card that turns to face you.
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(0.0, 1.0, 0.0);
    vec3 head = vec3(wp.x, ground, wp.y) + vec3(bdir.x * 2.0 * sh * sh * reach, sin(th) * reach, bdir.y * 2.0 * sh * sh * reach);
    vec3 p = head + camRight * position.x * sz + up * position.y * sz;
    vUv = position.xy + 0.5;
    vType = floor(aRand.w * 4.0);
    vWorld = p;
    vec4 mvPosition = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FLOWER_FRAG = /* glsl */ `
uniform sampler2D uAtlas;
varying vec2 vUv;
varying vec3 vWorld;
varying float vType;
${GLSL_COMMON}
#include <fog_pars_fragment>
void main() {
    vec2 uv = vec2((vUv.x + vType) / 4.0, vUv.y);
    vec4 t = texture2D(uAtlas, uv);
    if (t.a < 0.5) discard;
    vec3 c = paintLight(t.rgb, vec3(0.0, 1.0, 0.0), vWorld, 1.0) * 1.12;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

const paintFlowers = () => {
    const s = 64;
    const c = document.createElement('canvas');
    c.width = s * 4;
    c.height = s;
    const g = c.getContext('2d');
    const kinds = [
        { petal: '#ffffff', mid: '#f5c623', n: 12 }, // daisy
        { petal: '#ff9fc4', mid: '#ffe08a', n: 6 }, // pink
        { petal: '#ffd83a', mid: '#e48a12', n: 8 }, // buttercup
        { petal: '#c9b8ff', mid: '#fff3a0', n: 5 }, // violet
    ];
    kinds.forEach((k, i) => {
        const cx = i * s + s / 2;
        const cy = s / 2;
        g.fillStyle = k.petal;
        for (let p = 0; p < k.n; p++) {
            const a = (p / k.n) * Math.PI * 2;
            g.beginPath();
            g.ellipse(cx + Math.cos(a) * s * 0.22, cy + Math.sin(a) * s * 0.22, s * 0.2, s * 0.09, a, 0, Math.PI * 2);
            g.fill();
        }
        g.fillStyle = k.mid;
        g.beginPath();
        g.arc(cx, cy, s * 0.12, 0, Math.PI * 2);
        g.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
};

export class Flowers {
    constructor(heightTex, maskTex, world, tier) {
        const count = tier.flowers;
        const radius = tier.grassRadius * 0.85;
        const geo = new THREE.InstancedBufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
        geo.setIndex([0, 1, 2, 0, 2, 3]);
        const offsets = new Float32Array(count * 2);
        const rand = new Float32Array(count * 4);
        let s = 3141;
        const r = () => {
            s = (s * 16807) % 2147483647;
            return s / 2147483647;
        };
        for (let i = 0; i < count; i++) {
            offsets[i * 2] = r() * radius * 2;
            offsets[i * 2 + 1] = r() * radius * 2;
            for (let k = 0; k < 4; k++) rand[i * 4 + k] = r();
        }
        geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 2));
        geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rand, 4));
        geo.instanceCount = count;
        this.uniforms = {
            ...U,
            ...fogUniforms(),
            uHeight: { value: heightTex },
            uMask: { value: maskTex },
            uHalf: { value: HALF },
            uSide: { value: world.side },
            uCenter: { value: new THREE.Vector2() },
            uRadius: { value: radius },
            uAtlas: { value: paintFlowers() },
        };
        this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: FLOWER_VERT, fragmentShader: FLOWER_FRAG, fog: true }));
        this.mesh.frustumCulled = false;
    }

    update(center) {
        this.uniforms.uCenter.value.set(center.x, center.z);
    }
}
