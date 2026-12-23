import * as THREE from 'three';
import { HALF, WATER, layout, paddyLevel } from './world';
import { U, GLSL_COMMON, fogUniforms } from './shared';

/*
 * The river, ponds and lake share one surface at one level. Its colour comes from how
 * deep the water is over the ground (read from the height grid): turquoise in the
 * shallows, deep blue in the middle, a line of foam at the edge. Ripples run with the
 * wind, the river's run downstream, and the sky and sun are reflected more at a glance.
 */
const VERT = /* glsl */ `
varying vec3 vWorld;
uniform float uTimeW;
#include <fog_pars_vertex>
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    wp.y += sin(wp.x * 0.15 + uTimeW * 1.3) * 0.03 + sin(wp.z * 0.21 + uTimeW * 1.1) * 0.03;
    vWorld = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
uniform sampler2D uHeight;
uniform sampler2D uFlow;
uniform float uHalf;
uniform float uSide;
uniform float uLevel;
uniform float uPaddy;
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
void main() {
    float depth = uLevel - heightAt(vWorld.xz);
    if (uPaddy > 0.5) depth = 0.25;
    if (depth < -0.05) discard;
    vec2 flow = (texture2D(uFlow, (vWorld.xz + uHalf) / (2.0 * uHalf)).xy - 0.5) * 2.0;
    vec2 drift = flow * uTime * 0.9 + uWind * uTime * 0.25;
    float r1 = texture2D(uNoise, vWorld.xz * 0.11 - drift * 0.06).b;
    float r2 = texture2D(uNoise, vWorld.xz * 0.023 + drift.yx * 0.03).r;
    vec3 nrm = normalize(vec3((r1 - 0.5) * 0.6 + (r2 - 0.5) * 0.4, 1.0, (r2 - 0.5) * 0.6 - (r1 - 0.5) * 0.3));

    vec3 shallow = vec3(0.08, 0.64, 0.56);
    vec3 mid = vec3(0.023, 0.35, 0.67);
    vec3 deep = vec3(0.011, 0.115, 0.42);
    vec3 c = mix(shallow, mid, smoothstep(0.0, 1.6, depth));
    c = mix(c, deep, smoothstep(1.6, 6.0, depth));
    if (uPaddy > 0.5) c = vec3(0.10, 0.30, 0.22);

    vec3 view = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(view, nrm), 0.0), 3.0);
    vec3 sky = mix(vec3(0.25, 0.55, 0.95), vec3(0.7, 0.85, 1.0), 0.35);
    c = mix(c, sky, 0.06 + fres * 0.38);
    // Sun glints, with a hard edge, the way they are painted.
    vec3 h = normalize(uSunDir + view);
    float spec = pow(max(dot(nrm, h), 0.0), 220.0);
    c += vec3(1.0, 0.98, 0.9) * smoothstep(0.35, 0.6, spec) * 1.2 * cloudShadow(vWorld.xz);
    // Streaks of light along the current.
    float streak = smoothstep(0.78, 0.86, texture2D(uNoise, vWorld.xz * vec2(0.03, 0.03) - drift * 0.03).g);
    c += streak * 0.1 * length(flow);
    // Foam where it meets the shore.
    float foamN = texture2D(uNoise, vWorld.xz * 0.12 + vec2(uTime * 0.03, 0.0)).b;
    float foam = (1.0 - smoothstep(0.0, 0.35 + foamN * 0.25, depth)) * (uPaddy > 0.5 ? 0.0 : 1.0);
    c = mix(c, vec3(0.97, 0.99, 1.0), foam * 0.85);
    c *= cloudShadow(vWorld.xz) * 0.25 + 0.75;
    c = mix(c, c * vec3(0.8, 0.85, 0.95), uWet * 0.4);
    float alpha = uPaddy > 0.5 ? 0.55 : mix(0.72, 0.95, smoothstep(0.0, 2.5, depth));
    gl_FragColor = vec4(c, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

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
    constructor(world, heightTex) {
        this.uniforms = {
            ...U,
            ...fogUniforms(),
            uTimeW: U.uTime,
            uHeight: { value: heightTex },
            uFlow: { value: makeFlowTexture(world) },
            uHalf: { value: HALF },
            uSide: { value: world.side },
            uLevel: { value: WATER },
            uPaddy: { value: 0 },
        };
        const mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, fog: true, transparent: true, depthWrite: false });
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
