import * as THREE from 'three';
import { HALF } from './world';
import { U, GLSL_COMMON, fogUniforms } from './shared';

/*
 * The meadow. Every blade lives on the graphics card: a fixed field of blades around
 * you, each wrapped back in front when you walk past it, so the grass never runs out
 * and costs the processor nothing per frame. Each blade reads the height grid for the
 * ground under it and the grass mask for whether it grows there and what it is
 * (meadow, wheat, vegetables, rice). Wind gusts roll across as waves, and blades lean
 * away from you, the truck and the boat.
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
varying vec3 vColor;
varying float vY;
varying vec3 vWorld;
varying float vKind;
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

    vec4 m = texture2D(uMask, (wp + uHalf) / (2.0 * uHalf));
    float kind = m.g * 255.0;
    float ground = heightAt(wp);
    float alive = step(aRand.x, m.r) * step(0.25, ground);

    float patchN = texture2D(uNoise, wp * 0.012).g;
    float tall = smoothstep(0.35, 0.75, patchN);
    float hBlade = mix(0.4, 0.95, tall) * (0.65 + aRand.y * 0.7);
    float wBlade = 0.05 + aRand.z * 0.045;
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
    vec2 lean = vec2(-side.y, side.x) * (aRand.y - 0.5) * 0.5;

    float ws = length(uWind);
    vec2 wdir = uWind / max(ws, 0.0001);
    float wave = texture2D(uNoise, wp * 0.018 - uWind * uTime * 0.045).r;
    float sway = (0.12 + ws * 0.75) * (0.25 + wave * 1.5) + sin(uTime * (2.2 + aRand.z) + aRand.x * 6.2831 + dot(wp, wdir) * 0.35) * 0.07 * (0.4 + ws);
    vec2 bend = wdir * sway * stiff + lean;
    for (int i = 0; i < 3; i++) {
        vec2 d = wp - uPush[i].xy;
        float l = length(d);
        float k = (1.0 - smoothstep(uPush[i].z * 0.3, uPush[i].z, l)) * uPush[i].w;
        bend += d / (l + 0.001) * k * 1.4;
    }
    float curve = y * y;
    float width = wBlade * (1.0 - y * 0.85);
    if (vKind == 1.0) width = wBlade * (y > 0.72 ? 1.6 : 1.0 - y * 0.6);
    if (vKind == 2.0) width = wBlade * sin(3.1416 * clamp(y * 1.1, 0.0, 1.0)) * 1.4;
    float b2 = dot(bend, bend);
    vec3 p = vec3(wp.x, ground, wp.y);
    p.xz += side * position.x * width * scale;
    p.xz += bend * curve * hBlade * scale;
    p.y += y * hBlade * scale * (1.0 - 0.3 * min(b2, 1.0) * curve);

    vY = y;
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
${GLSL_COMMON}
#include <fog_pars_fragment>
void main() {
    // Grass is lit from above, glows a little when the sun is behind it, and is darker at the root.
    vec3 n = normalize(vec3(0.0, 1.0, 0.0) + uSunDir * 0.25);
    float occ = mix(0.55, 1.0, smoothstep(0.0, 0.6, vY));
    vec3 c = paintLight(vColor, n, vWorld, occ);
    c *= mix(0.72, 1.0, smoothstep(0.0, 0.45, vY));
    c += vColor * 0.12 * smoothstep(0.6, 1.0, vY) * cloudShadow(vWorld.xz);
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

export class Grass {
    constructor(heightTex, maskTex, world, tier) {
        const count = tier.grass;
        this.radius = tier.grassRadius;
        const geo = bladeGeometry();
        const offsets = new Float32Array(count * 2);
        const rand = new Float32Array(count * 4);
        let s = 77;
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
            uPush: { value: [new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0)] },
        };
        const mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, fog: true, side: THREE.DoubleSide });
        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.frustumCulled = false;
        this.full = count;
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
    float stem = 0.28 + aRand.z * 0.45;
    float ws = length(uWind);
    vec2 sway = uWind * (0.3 + 0.4 * sin(uTime * 2.0 + aRand.w * 30.0)) * 0.35;
    // Each flower head is a small card that turns to face you.
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(0.0, 1.0, 0.0);
    vec3 head = vec3(wp.x + sway.x, ground + stem * alive, wp.y + sway.y);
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
