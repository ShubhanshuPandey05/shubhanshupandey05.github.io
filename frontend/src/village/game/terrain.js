import * as THREE from 'three';
import { HALF } from './world';
import { U, GLSL_COMMON, fogUniforms } from './shared';

/*
 * The ground: one mesh for the valley, read from the height grid and painted with the
 * colour map, and a ring of far mountains around it for the horizon. A noise texture
 * adds brush grain up close, and cloud shadows drift over both. Out past the grass
 * blades, the wind's gusts still show on the meadows and fields as moving waves of light
 * (left out on the lowest quality, to spare phones).
 */
const VERT = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSkirt;
attribute float skirt;
#include <fog_pars_vertex>
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vNormal = normal;
    vSkirt = skirt;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
uniform sampler2D uColorMap;
uniform sampler2D uGrassMask;
uniform float uGrassReach;
uniform float uHalf;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSkirt;
${GLSL_COMMON}
#include <fog_pars_fragment>
void main() {
    vec2 uv = (vWorld.xz + uHalf) / (2.0 * uHalf);
    vec3 albedo = texture2D(uColorMap, uv).rgb;
    #ifndef LOW
    // Beyond where the blades reach, the gusts still run over far meadows and fields as
    // waves of lighter colour, the way they do when you look across a valley. (The gust
    // picture has no smaller copies, so reading it only where it shows is safe.)
    vec4 m = texture2D(uGrassMask, uv);
    float far = smoothstep(uGrassReach * 0.5, uGrassReach * 0.95, distance(vWorld.xz, cameraPosition.xz));
    float wheat = step(0.51, m.g) * step(m.g, 0.745);
    float sway = m.r * far * min(1.0, length(uWind) * 2.0) * (0.16 + wheat * 0.08);
    if (sway > 0.002) albedo *= 1.0 + (gustField(vWorld.xz).x - 0.45) * sway;
    #endif
    // Brush grain: two scales of noise nudge the paint lighter and darker.
    float g1 = texture2D(uNoise, vWorld.xz * 0.045).b;
    float g2 = texture2D(uNoise, vWorld.xz * 0.0065).r;
    albedo *= 0.86 + g1 * 0.2 + (g2 - 0.5) * 0.18;
    vec3 n = normalize(vNormal);
    // Wet sand and mud at the water's edge.
    float edge = 1.0 - smoothstep(0.0, 0.7, vWorld.y);
    albedo *= 1.0 - edge * 0.22;
    vec3 c = paintLight(albedo, n, vWorld, 1.0);
    c *= 1.0 - vSkirt * 0.5;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

export const makeTerrain = (world, colorTexture, tier) => {
    const { heights, side, step } = world;
    const skip = tier.terrainSkip; // 1 = every sample, 2 = every second
    const n = Math.floor((side - 1) / skip) + 1;
    const count = n * n + n * 4;
    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    const skirt = new Float32Array(count);
    const tmp = { x: 0, y: 1, z: 0 };
    let v = 0;
    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            const gi = i * skip;
            const gj = j * skip;
            const x = -HALF + gi * step;
            const z = -HALF + gj * step;
            pos[v * 3] = x;
            pos[v * 3 + 1] = heights[gj * side + gi];
            pos[v * 3 + 2] = z;
            world.normalAt(x, z, tmp);
            nor[v * 3] = tmp.x;
            nor[v * 3 + 1] = tmp.y;
            nor[v * 3 + 2] = tmp.z;
            v++;
        }
    }
    const index = [];
    for (let j = 0; j < n - 1; j++) {
        for (let i = 0; i < n - 1; i++) {
            const a = j * n + i;
            const b = a + 1;
            const c = a + n;
            const d = c + 1;
            index.push(a, c, b, b, c, d);
        }
    }
    // Skirts hang down from the four edges so the far mountains never show through a gap.
    const edges = [
        [...Array(n).keys()].map((i) => i),
        [...Array(n).keys()].map((i) => (n - 1) * n + i),
        [...Array(n).keys()].map((j) => j * n),
        [...Array(n).keys()].map((j) => j * n + n - 1),
    ];
    edges.forEach((edge, e) => {
        const start = v;
        edge.forEach((src) => {
            pos[v * 3] = pos[src * 3];
            pos[v * 3 + 1] = pos[src * 3 + 1] - 40;
            pos[v * 3 + 2] = pos[src * 3 + 2];
            nor[v * 3 + 1] = 1;
            skirt[v] = 1;
            v++;
        });
        for (let k = 0; k < n - 1; k++) {
            const a = edge[k];
            const b = edge[k + 1];
            const c = start + k;
            const d = start + k + 1;
            if (e === 0 || e === 3) index.push(a, b, c, b, d, c);
            else index.push(a, c, b, b, c, d);
        }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('skirt', new THREE.BufferAttribute(skirt, 1));
    geo.setIndex(index);
    geo.computeBoundingSphere();

    const mat = new THREE.ShaderMaterial({
        uniforms: { ...U, ...fogUniforms(), uColorMap: { value: colorTexture }, uHalf: { value: HALF } },
        defines: tier.low ? { LOW: '' } : {},
        vertexShader: VERT,
        fragmentShader: FRAG,
        fog: true,
        side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    return mesh;
};

// ------------------------------------------------------------------ far mountains

const FAR_VERT = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
#include <fog_pars_vertex>
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vNormal = normal;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FAR_FRAG = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
${GLSL_COMMON}
#include <fog_pars_fragment>
void main() {
    vec3 n = normalize(vNormal);
    float slope = 1.0 - n.y;
    float h = vWorld.y;
    float g = texture2D(uNoise, vWorld.xz * 0.002).r;
    vec3 green = mix(vec3(0.045, 0.19, 0.045), vec3(0.10, 0.27, 0.10), g);
    vec3 rock = mix(vec3(0.20, 0.25, 0.32), vec3(0.30, 0.36, 0.46), g);
    vec3 albedo = mix(green, rock, smoothstep(0.45, 0.8, slope + (g - 0.5) * 0.3) * smoothstep(120.0, 380.0, h) * 0.8);
    albedo = mix(albedo, vec3(0.94, 0.96, 0.99), smoothstep(520.0, 640.0, h + g * 80.0) * (1.0 - smoothstep(0.55, 0.8, slope)));
    vec3 c = paintLight(albedo, n, vWorld, 1.0);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

export const makeFarLand = (world, tier) => {
    const rings = tier.low ? 34 : 56;
    const segs = tier.low ? 96 : 160;
    const r0 = 560;
    const r1 = 4200;
    const pos = [];
    for (let k = 0; k <= rings; k++) {
        const t = k / rings;
        const r = r0 + (r1 - r0) * t * t;
        for (let s = 0; s <= segs; s++) {
            const a = (s / segs) * Math.PI * 2;
            const x = Math.cos(a) * r;
            const z = Math.sin(a) * r;
            // Under the valley's own mesh where they overlap, so the near one always wins.
            const inside = Math.max(Math.abs(x), Math.abs(z)) < HALF - 4;
            pos.push(x, world.farHeight(x, z) - (inside ? 12 : 0), z);
        }
    }
    const index = [];
    for (let k = 0; k < rings; k++) {
        for (let s = 0; s < segs; s++) {
            const a = k * (segs + 1) + s;
            const b = a + 1;
            const c = a + segs + 1;
            const d = c + 1;
            index.push(a, b, c, b, d, c);
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({
        uniforms: { ...U, ...fogUniforms() },
        vertexShader: FAR_VERT,
        fragmentShader: FAR_FRAG,
        fog: true,
        side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    return mesh;
};
