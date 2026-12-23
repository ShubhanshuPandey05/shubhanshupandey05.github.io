import * as THREE from 'three';
import { HALF, EDGE, layout } from './world';
import { makeNoise, smoothstep, rng } from './noise';
import { U, GLSL_COMMON, fogUniforms } from './shared';

/*
 * Trees, bushes and rocks. Round broadleaf trees in the valley, tall cedars up the
 * mountains, cherry trees in blossom by the village, the ponds, the river and the shrine.
 * Each kind is one instanced mesh. Foliage is made of soft blobs whose normals point out
 * from each blob's centre, which gives the rounded, painted look.
 *
 * The wind moves a tree the way it moves a real one, in three layers. The trunk leans
 * with the push of the wind (which grows with the square of its speed), leans further
 * when a gust reaches it, and sways at its own natural pace: big trees slowly, small ones
 * quicker. Each clump of leaves swings about its branch a few times faster, every clump
 * at its own phase. And the leaves themselves tremble, quickly and only a little, turning
 * their paler undersides up here and there when it blows hard. Every tree feels the gust
 * at its own spot, so a gust visibly travels through a wood.
 */
const { fbm, noise } = makeNoise(5150);

const FOLIAGE_VERT = /* glsl */ `
attribute float aOpen;
attribute vec2 aPart;
attribute vec3 color;
// x: the tree's height before scaling; y: its natural sway, in swings a second;
// z: how far its trunk bends; w: how freely its branches and leaves move.
uniform vec4 uTree;
varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vOpen;
varying float vFlutter;
${GLSL_COMMON}
#include <fog_pars_vertex>
void main() {
    mat4 im = modelMatrix * instanceMatrix;
    vec3 root = im[3].xyz;
    float size = length(im[1].xyz);
    float seed = fract(root.x * 0.1313 + root.z * 0.0717);
    vec3 wp = (im * vec4(position, 1.0)).xyz;
    vec3 nW = normalize(mat3(im) * normal);

    // The wind where this tree stands.
    vec2 gf = gustField(root.xz);
    vec2 wind = windAt(gf);
    float ws = length(wind);
    vec2 wdir = wind / max(ws, 0.0001);
    vec2 across = vec2(-wdir.y, wdir.x);
    float near = 1.0 - smoothstep(45.0, 110.0, distance(cameraPosition, root));

    // Branches: each clump swings about its branch, mostly along the wind.
    float flex = aPart.y * uTree.w;
    float bph = (uTime * uTree.y * (2.3 + aPart.x * 1.4) / size + aPart.x + seed) * 6.2831;
    float bamp = flex * (0.02 + ws * (0.08 + 0.14 * gf.x)) * size;
    wp.xz += wdir * (sin(bph) + gf.x * 0.8) * bamp + across * sin(bph * 1.31 + 1.7) * bamp * 0.6;
    wp.y += sin(bph * 0.87 + 0.4) * bamp * 0.35;
    // Leaves: a quick, small tremble, each spot on the crown at its own pace.
    float lh = fract(sin(dot(position, vec3(12.9898, 78.233, 37.719)) + seed * 91.7) * 43758.5453);
    float leaf = sin(uTime * (3.0 + lh * 3.0) * 6.2831 + lh * 6.2831);
    wp += nW * leaf * flex * (0.008 + 0.05 * ws * (0.3 + gf.x)) * size * near;
    vFlutter = flex * clamp(ws * (0.5 + gf.x) * 1.3, 0.0, 1.0) * near;

    // Trunk: the steady lean, the gust, and the sway at the tree's own pace. The bend grows
    // with the square of the height, and each point keeps its distance from the roots, so
    // the crown dips a little as it leans instead of stretching.
    float f0 = uTree.y / size;
    float tph = (uTime * f0 + seed) * 6.2831;
    float lean = uTree.z * (ws * ws * 0.09 + ws * gf.x * 0.05);
    float osc = uTree.z * (0.006 + ws * (0.012 + 0.02 * gf.x));
    vec2 bend = wdir * (lean + sin(tph) * osc) + across * sin(tph * 0.83 + 1.3) * osc * 0.5;
    float H = uTree.x * size;
    vec3 rel = wp - root;
    float len = length(rel);
    float hb = clamp(rel.y / H, 0.0, 1.5);
    rel.xz += bend * H * hb * hb;
    rel *= len / max(length(rel), 0.0001);
    wp = root + rel;

    vWorld = wp;
    vNormalW = nW;
    vColor = color;
    #ifdef USE_INSTANCING_COLOR
        vColor *= instanceColor;
    #endif
    vOpen = aOpen;
    vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;

const FOLIAGE_FRAG = /* glsl */ `
varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vOpen;
varying float vFlutter;
${GLSL_COMMON}
#include <fog_pars_fragment>
void main() {
    vec3 n = normalize(vNormalW);
    float grain = texture2D(uNoise, vWorld.xz * 0.35 + vWorld.y * 0.21).b;
    vec3 albedo = vColor * (0.88 + grain * 0.24);
    // In a stiff breeze, leaves here and there flip over and show their paler undersides.
    float spot = texture2D(uNoise, vWorld.xz * 0.6 + vWorld.y * 0.45).r;
    float flip = smoothstep(0.55, 1.0, sin(uTime * 5.0 + spot * 60.0)) * vFlutter;
    albedo = mix(albedo, albedo * 1.12 + vec3(0.05, 0.06, 0.04), flip * 0.55);
    vec3 c = paintLight(albedo, n, vWorld, mix(0.75, 1.0, vOpen));
    // Light through the leaves at the edges.
    vec3 view = normalize(cameraPosition - vWorld);
    float rim = pow(1.0 - max(dot(view, n), 0.0), 2.5);
    c += albedo * rim * 0.18 * uSunCol;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
}`;

// One material per kind of tree (they share the shader), each with its own size, pace and give.
const TREE = {
    broad: [7.8, 0.45, 1, 1],
    cedar: [10.5, 0.32, 0.8, 0.5],
    cherry: [6.5, 0.5, 0.8, 0.9],
    bush: [1.6, 0.9, 0.5, 0.6],
    rock: [1, 0, 0, 0],
};
const materials = {};
const foliageMaterial = (kind) => {
    if (!materials[kind]) {
        materials[kind] = new THREE.ShaderMaterial({
            uniforms: { ...U, ...fogUniforms(), uTree: { value: new THREE.Vector4(...TREE[kind]) } },
            vertexShader: FOLIAGE_VERT,
            fragmentShader: FOLIAGE_FRAG,
            fog: true,
        });
    }
    return materials[kind];
};

// Builds a geometry from parts. Each part has a colour, how open it is to the sky (for
// shading), and how freely it swings and trembles on its own (0 for wood); every part
// gets a phase of its own, so the clumps of a crown don't swing in step.
const assemble = (parts, seed = 1) => {
    const R = rng(seed * 31 + 7);
    const pos = [];
    const nor = [];
    const col = [];
    const open = [];
    const part = [];
    const index = [];
    let base = 0;
    for (const { geo, color, openOf, flex = 0 } of parts) {
        const g = geo;
        const p = g.attributes.position;
        const n = g.attributes.normal;
        const c = new THREE.Color(color);
        const phase = R();
        for (let i = 0; i < p.count; i++) {
            pos.push(p.getX(i), p.getY(i), p.getZ(i));
            nor.push(n.getX(i), n.getY(i), n.getZ(i));
            const shade = 0.9 + Math.random() * 0.2;
            col.push(c.r * shade, c.g * shade, c.b * shade);
            open.push(openOf(p.getY(i)));
            part.push(phase, flex);
        }
        const idx = g.index ? g.index.array : [...Array(p.count).keys()];
        for (const i of idx) index.push(i + base);
        base += p.count;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    out.setAttribute('aOpen', new THREE.Float32BufferAttribute(open, 1));
    out.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 2));
    out.setIndex(index);
    out.computeBoundingSphere();
    return out;
};

// A soft blob of leaves: a lumpy sphere whose normals still point out from its centre.
const blob = (r, x, y, z, seed, detail = 1) => {
    const g = new THREE.IcosahedronGeometry(r, detail);
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const R = rng(seed);
    const bumps = [0, 1, 2].map(() => new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize());
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
        v.set(p.getX(i), p.getY(i), p.getZ(i));
        const dir = v.clone().normalize();
        let k = 1;
        for (const b of bumps) k += Math.max(0, dir.dot(b)) ** 3 * 0.25;
        k *= 0.92 + 0.08 * noise(v.x * 3 + seed, v.y * 3 + v.z * 3);
        // Flatter underneath.
        if (dir.y < 0) k *= 1 + dir.y * 0.35;
        p.setXYZ(i, x + v.x * k, y + v.y * k, z + v.z * k);
        n.setXYZ(i, dir.x, dir.y * 0.8 + 0.2, dir.z);
    }
    return g.toNonIndexed ? g : g;
};

const trunk = (h, r0, r1, bend = 0) => {
    const g = new THREE.CylinderGeometry(r1, r0, h, 6, 3);
    g.translate(0, h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const t = p.getY(i) / h;
        p.setX(i, p.getX(i) + bend * t * t);
    }
    g.computeVertexNormals();
    return g;
};

const broadleafGeometry = (seed, leaf) => {
    const R = rng(seed);
    const h = 3.2;
    const parts = [{ geo: trunk(h + 0.6, 0.32, 0.18, 0.2), color: '#6b4a2f', openOf: (y) => Math.min(1, y / 6) * 0.3 }];
    const blobs = [
        [0, h + 1.6, 0, 2.3],
        [1.3, h + 1.0, 0.4, 1.6],
        [-1.2, h + 1.2, -0.3, 1.7],
        [0.2, h + 2.8, -0.4, 1.6],
        [-0.3, h + 0.9, 1.2, 1.4],
    ];
    blobs.forEach(([x, y, z, r], i) => {
        // The middle of the crown sits on the trunk; the clumps round it hang on branches.
        parts.push({ geo: blob(r * (0.85 + R() * 0.3), x, y, z, seed * 10 + i), color: leaf, openOf: (yy) => Math.min(1, yy / 7), flex: i ? 1 : 0.5 });
    });
    return assemble(parts, seed);
};

const cedarGeometry = (seed) => {
    const R = rng(seed);
    const parts = [{ geo: trunk(2.2, 0.28, 0.2), color: '#5a3d28', openOf: () => 0 }];
    for (let i = 0; i < 4; i++) {
        const r = 2.3 - i * 0.48 + R() * 0.2;
        const g = new THREE.ConeGeometry(r, 3.2, 7, 2);
        g.translate(0, 2.6 + i * 1.75, 0);
        const p = g.attributes.position;
        for (let k = 0; k < p.count; k++) {
            const a = Math.atan2(p.getZ(k), p.getX(k));
            const w = 1 + Math.sin(a * 5 + i) * 0.08;
            p.setX(k, p.getX(k) * w);
            p.setZ(k, p.getZ(k) * w);
        }
        g.computeVertexNormals();
        // The lower tiers of branches are stiff; the top ones whip about more.
        parts.push({ geo: g, color: i % 2 ? '#2d6a3a' : '#2a5f35', openOf: (y) => Math.min(1, y / 10), flex: 0.4 + i * 0.2 });
    }
    return assemble(parts, seed);
};

const cherryGeometry = (seed) => {
    const R = rng(seed);
    const parts = [
        { geo: trunk(2.6, 0.34, 0.22, 0.6), color: '#4d3326', openOf: () => 0 },
        { geo: trunk(2.0, 0.16, 0.1, -0.8).translate(0.3, 2.2, 0), color: '#4d3326', openOf: () => 0.1, flex: 0.1 },
    ];
    // A cloud of blossom: many small clumps over a wide, flattened dome.
    const pinks = ['#ff9ec0', '#ffb0cc', '#ffc4d8', '#f78fb5', '#ffd6e4'];
    parts.push({ geo: blob(2.1, 0, 4.1, 0, seed * 7, 2), color: pinks[0], openOf: (yy) => Math.min(1, yy / 6), flex: 0.4 });
    for (let i = 0; i < 16; i++) {
        const a = R() * Math.PI * 2;
        const rr = 1.2 + R() * 1.9;
        const x = Math.cos(a) * rr;
        const z = Math.sin(a) * rr;
        const y = 3.4 + (1 - rr / 3.2) * 1.8 + R() * 0.7;
        parts.push({ geo: blob(0.75 + R() * 0.6, x, y, z, seed * 7 + i + 1, 2), color: pinks[i % pinks.length], openOf: (yy) => Math.min(1, yy / 6), flex: 0.6 + (rr / 3.1) * 0.5 });
    }
    return assemble(parts, seed);
};

const bushGeometry = (seed) =>
    assemble(
        [
            { geo: blob(0.9, 0, 0.6, 0, seed), color: '#3f8a2f', openOf: (y) => Math.min(1, y) * 0.4, flex: 0.6 },
            { geo: blob(0.7, 0.7, 0.45, 0.2, seed + 1), color: '#4b9a35', openOf: (y) => Math.min(1, y) * 0.4, flex: 1 },
            { geo: blob(0.6, -0.6, 0.4, -0.2, seed + 2), color: '#367d2a', openOf: (y) => Math.min(1, y) * 0.4, flex: 1 },
        ],
        seed
    );

const rockGeometry = (seed) => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    const R = rng(seed);
    for (let i = 0; i < p.count; i++) {
        const k = 0.8 + R() * 0.35;
        p.setXYZ(i, p.getX(i) * k * 1.2, Math.max(-0.3, p.getY(i)) * k * 0.75, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return assemble([{ geo: g, color: '#8d9497', openOf: () => 0 }], seed);
};

// ------------------------------------------------------------------ where everything grows

export const placeFlora = (world, maskAt, colliders, tier) => {
    const R = rng(808);
    const trees = [];
    const bushes = [];
    const rocks = [];
    const tmpN = { x: 0, y: 1, z: 0 };
    const nearRoad = (x, z, pad) => {
        const rd = world.roadDist(x, z);
        return rd.d < rd.w + pad;
    };
    const ok = (x, z, pad) => !colliders.blocked(x, z, pad, world.heightAt(x, z));

    // Cherry trees where people would plant them.
    const cherrySpots = [];
    const ring = (cx, cz, r, n, a0 = 0) => {
        for (let i = 0; i < n; i++) {
            const a = a0 + (i / n) * Math.PI * 2;
            cherrySpots.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
        }
    };
    ring(layout.ponds[0].x, layout.ponds[0].z, layout.ponds[0].r + 6, 6, 0.3);
    ring(layout.plaza.x, layout.plaza.z, layout.plaza.r + 3, 5, 0.6);
    ring(layout.shrine.x, layout.shrine.z, 13, 5, 0.2);
    for (const road of [layout.roads[2]]) {
        road.pts.forEach(([x, z], i) => {
            if (i % 1 === 0 && i > 0) {
                cherrySpots.push([x + 5, z + 2], [x - 5, z - 2]);
            }
        });
    }
    for (const b of layout.bridges) {
        cherrySpots.push([b.x + b.ax * 20 + 6, b.z + b.az * 20 + 4], [b.x - b.ax * 20 - 5, b.z - b.az * 20 + 6], [b.x + b.ax * 22 - 6, b.z + b.az * 22 - 7]);
    }
    for (let z = -400; z < 400; z += 55) {
        const x = layout.river[Math.round((z + 900) / 15)][0];
        cherrySpots.push([x + layout.riverHalf + 9, z + R() * 10], [x - layout.riverHalf - 9, z + 20 + R() * 10]);
    }
    for (const [x, z] of cherrySpots) {
        const h = world.heightAt(x, z);
        if (h < 0.6 || nearRoad(x, z, 2.5) || !ok(x, z, 2.5)) continue;
        trees.push({ kind: 'cherry', x, z, y: h, s: 0.9 + R() * 0.35, rot: R() * 6.28, height: 6, canopy: 3.6 });
    }

    // Everything else, from a jittered grid and a forest map.
    const grid = 7;
    for (let gz = -HALF + 20; gz < HALF - 20; gz += grid) {
        for (let gx = -HALF + 20; gx < HALF - 20; gx += grid) {
            const x = gx + (R() - 0.5) * grid * 0.9;
            const z = gz + (R() - 0.5) * grid * 0.9;
            const r = Math.hypot(x, z);
            const h = world.heightAt(x, z);
            if (h < 0.9) continue;
            world.normalAt(x, z, tmpN);
            if (tmpN.y < 0.72) continue;
            const m = maskAt(x, z);
            if (m.kind >= 130) continue;
            const fn = fbm(x * 0.006, z * 0.006, 3);
            let p;
            if (r < 330) p = smoothstep(0.22, 0.48, fn) * 0.85 + 0.012;
            else p = smoothstep(-0.2, 0.15, fn) * (1 - smoothstep(170, 240, h)) * 0.9;
            if (r < 330 && m.grass < 0.25) continue;
            if (R() > p) {
                // Bushes along edges and lone rocks.
                if (r < 420 && R() < 0.06 && !nearRoad(x, z, 1.5) && m.kind < 130) bushes.push({ x, z, y: h, s: 0.6 + R() * 0.8, rot: R() * 6.28 });
                else if (R() < 0.012 + (r > 330 ? 0.02 : 0)) rocks.push({ x, z, y: h, s: 0.5 + R() * (r > 330 ? 2.8 : 1.4), rot: R() * 6.28 });
                continue;
            }
            if (nearRoad(x, z, 3) || !ok(x, z, 2)) continue;
            const cedar = h > 55 + noise(x * 0.01, z * 0.01) * 30 || (r > 360 && R() < 0.45);
            trees.push({
                kind: cedar ? 'cedar' : 'broad',
                x,
                z,
                y: h,
                s: cedar ? 1 + R() * 0.7 : 0.75 + R() * 0.6,
                rot: R() * 6.28,
                height: cedar ? 10 : 7,
                canopy: cedar ? 2.4 : 3.2,
                variant: Math.floor(R() * 3),
            });
        }
    }

    // Thin out for slower devices, but keep every cherry tree.
    const cap = tier.trees;
    let kept = trees;
    const plain = trees.filter((t) => t.kind !== 'cherry');
    if (plain.length > cap) {
        const keepRatio = cap / plain.length;
        const hash = (t) => {
            const s = Math.sin(t.x * 12.9898 + t.z * 78.233) * 43758.5453;
            return s - Math.floor(s);
        };
        kept = trees.filter((t) => t.kind === 'cherry' || hash(t) < keepRatio);
    }
    for (const t of kept) {
        if (Math.hypot(t.x, t.z) < EDGE + 20) colliders.circle(t.x, t.z, 0.45 * t.s, t.y - 1, t.y + t.height * t.s, 'tree');
        t.height *= t.s;
        t.canopy *= t.s;
    }
    for (const r of rocks) {
        if (r.s > 0.9) colliders.circle(r.x, r.z, r.s * 0.95, r.y - 1, r.y + r.s * 0.7, 'rock');
    }
    return { trees: kept, bushes: bushes.slice(0, tier.bushes), rocks };
};

export const makeFlora = (placed) => {
    const group = new THREE.Group();
    const dummy = new THREE.Object3D();
    const leafColors = ['#4f9e34', '#3f8f30', '#5aa83a'];
    const make = (geo, list, colorOf, kind) => {
        if (!list.length) return null;
        const mesh = new THREE.InstancedMesh(geo, foliageMaterial(kind), list.length);
        const c = new THREE.Color();
        list.forEach((t, i) => {
            dummy.position.set(t.x, t.y - 0.15, t.z);
            dummy.rotation.set(0, t.rot, 0);
            dummy.scale.setScalar(t.s);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
            if (colorOf) mesh.setColorAt(i, colorOf(t, c));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
        group.add(mesh);
        return mesh;
    };
    const tint = (t, c) => c.setHSL(0, 0, 0.88 + ((Math.sin(t.x * 3.1 + t.z) + 1) / 2) * 0.24);
    for (let v = 0; v < 3; v++) {
        make(broadleafGeometry(11 + v, leafColors[v]), placed.trees.filter((t) => t.kind === 'broad' && t.variant === v), tint, 'broad');
    }
    make(cedarGeometry(31), placed.trees.filter((t) => t.kind === 'cedar'), tint, 'cedar');
    make(cherryGeometry(51), placed.trees.filter((t) => t.kind === 'cherry'), tint, 'cherry');
    make(bushGeometry(71), placed.bushes, tint, 'bush');
    make(rockGeometry(91), placed.rocks, null, 'rock');
    return group;
};
