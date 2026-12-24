import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toonGradient } from './shared';

/*
 * What every ride looks like, built from simple shapes in the valley's toon style.
 *
 * Each rigid part of a vehicle (the body, each wheel, the handlebars, the cranks) is put
 * together from many shapes but drawn as one mesh: the shapes are merged and carry their
 * colours per vertex, so a bicycle costs a phone five draw calls instead of fifty. Lamps
 * and the burner's flame have materials of their own.
 *
 * Every model is built facing +z (forward), with +y up and its origin on the ground (or
 * the water line) under its middle; -x is the right-hand side. A model returns its group,
 * the body (which pitches and rolls), its wheels and any other moving parts, where the
 * rider sits (seat) and looks from (eye), and where hands and feet go.
 */

const mats = {};
const material = (key) => {
    if (mats[key]) return mats[key];
    const base = { vertexColors: true, gradientMap: toonGradient() };
    if (key === 'glow') Object.assign(base, { emissive: '#fff0b8', emissiveIntensity: 0.55 });
    if (key === 'glass') Object.assign(base, { emissive: '#1d3550', emissiveIntensity: 0.25 });
    if (key === 'cloth') base.side = THREE.DoubleSide;
    return (mats[key] = new THREE.MeshToonMaterial(base));
};

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _d = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (a) => (a.isVector3 ? a : _d.set(a[0], a[1], a[2]));

// A bag of coloured shapes that becomes one mesh per material.
export class Kit {
    constructor() {
        this.lists = {};
    }

    // A shape with a colour, moved, turned (radians, XYZ) and scaled. mat: paint, glow, glass, cloth.
    add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, mat = 'paint') {
        _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
        return this.put(geo, color, _m, mat);
    }

    put(geo, color, matrix, mat = 'paint') {
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        g.applyMatrix4(matrix);
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(color == null && k === 'color')) g.deleteAttribute(k);
        g.clearGroups();
        if (color != null) {
            const n = g.attributes.position.count;
            const col = new Float32Array(n * 3);
            _c.set(color);
            for (let i = 0; i < n; i++) {
                col[i * 3] = _c.r;
                col[i * 3 + 1] = _c.g;
                col[i * 3 + 2] = _c.b;
            }
            g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        }
        (this.lists[mat] ||= []).push(g);
        return this;
    }

    // A round bar from a to b ([x, y, z] or vectors).
    rod(a, b, r, color, seg = 6, mat = 'paint') {
        const A = new THREE.Vector3().copy(v3(a));
        const B = new THREE.Vector3().copy(v3(b));
        const dir = B.clone().sub(A);
        const len = dir.length();
        if (len < 1e-5) return this;
        _q.setFromUnitVectors(UP, dir.normalize());
        _m.compose(_p.addVectors(A, B).multiplyScalar(0.5), _q, _s.set(1, 1, 1));
        return this.put(new THREE.CylinderGeometry(r, r, len, seg, 1), color, _m, mat);
    }

    // A bent bar through the points.
    tube(points, r, color, seg = 16, radial = 6, mat = 'paint') {
        const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
        return this.put(new THREE.TubeGeometry(curve, seg, r, radial, false), color, _m.identity(), mat);
    }

    // A box with its edges cut off a little, which reads as rounded in toon light.
    block(w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0, bevel = 0.25) {
        const geo = new THREE.BoxGeometry(w, h, d);
        if (bevel > 0) {
            // Pull the corners in: a cheap rounding that keeps eight corners.
            const p = geo.attributes.position;
            for (let i = 0; i < p.count; i++) {
                const ax = Math.abs(p.getX(i)) / (w / 2);
                const ay = Math.abs(p.getY(i)) / (h / 2);
                const az = Math.abs(p.getZ(i)) / (d / 2);
                const corner = Math.min(ax, ay, az) > 0.99 ? 1 - bevel * 0.35 : 1;
                p.setXYZ(i, p.getX(i) * corner, p.getY(i) * corner, p.getZ(i) * corner);
            }
            geo.computeVertexNormals();
        }
        return this.add(geo, color, x, y, z, rx, ry, rz);
    }

    build(name = '') {
        const group = new THREE.Group();
        group.name = name;
        for (const [key, list] of Object.entries(this.lists)) {
            const geo = mergeGeometries(list, false);
            if (!geo) continue;
            geo.computeBoundingSphere();
            const mesh = new THREE.Mesh(geo, material(key));
            mesh.name = `${name}:${key}`;
            group.add(mesh);
        }
        return group;
    }
}

// ------------------------------------------------------------------ wheels

// A car or tractor wheel: tyre, hub and (for the tractor) lugs. Spins about x.
const roadWheel = (r, w, { tyre = '#222327', hub = '#b9bec4', lugs = 0 } = {}) => {
    const k = new Kit();
    k.add(new THREE.CylinderGeometry(r, r, w, 18), tyre, 0, 0, 0, 0, 0, Math.PI / 2);
    k.add(new THREE.CylinderGeometry(r * 0.52, r * 0.52, w + 0.02, 12), hub, 0, 0, 0, 0, 0, Math.PI / 2);
    k.add(new THREE.CylinderGeometry(r * 0.16, r * 0.16, w + 0.06, 8), '#5b5f66', 0, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < lugs; i++) {
        const a = (i / lugs) * Math.PI * 2;
        // Chevron treads, left and right halves slanted.
        for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(w * 0.48, 0.07, 0.12), tyre, s * w * 0.24, Math.cos(a) * r, Math.sin(a) * r, a, s * 0.45, 0);
    }
    const g = k.build('wheel');
    g.rotation.order = 'YXZ';
    return g;
};

// A bicycle or moped wheel: tyre, rim, spokes, hub. Spins about x.
const spokeWheel = (r, { tyre = '#25272b', rim = '#cfd3d8', spokes = 12, fat = 0.026 } = {}) => {
    const k = new Kit();
    k.add(new THREE.TorusGeometry(r - fat, fat, 6, 28), tyre, 0, 0, 0, 0, Math.PI / 2, 0);
    k.add(new THREE.TorusGeometry(r - fat * 2.1, fat * 0.45, 4, 28), rim, 0, 0, 0, 0, Math.PI / 2, 0);
    for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        const side = i % 2 ? 0.025 : -0.025;
        k.rod([side, 0, 0], [0, Math.cos(a) * (r - fat * 2.2), Math.sin(a) * (r - fat * 2.2)], 0.0045, rim, 3);
    }
    k.add(new THREE.CylinderGeometry(0.032, 0.032, 0.1, 10), '#b9bec4', 0, 0, 0, 0, 0, Math.PI / 2);
    const g = k.build('wheel');
    g.rotation.order = 'YXZ';
    return g;
};

// A frame that turns about a tilted steering axis: parts inside are placed in body coordinates.
const steering = (body, pivot, tilt) => {
    const outer = new THREE.Group();
    outer.position.copy(v3(pivot));
    outer.rotation.x = tilt;
    const turn = new THREE.Group();
    outer.add(turn);
    const inner = new THREE.Group();
    outer.updateMatrix();
    inner.matrixAutoUpdate = false;
    inner.matrix.copy(outer.matrix).invert();
    turn.add(inner);
    body.add(outer);
    return { turn, inner };
};

// ------------------------------------------------------------------ the kei truck

export const truckModel = ({ paint = '#f4f4f0' } = {}) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const k = new Kit();
    const P = paint;
    const dark = '#2a2d33';
    const glass = '#7fb0d8';
    k.add(new THREE.BoxGeometry(1.48, 0.25, 3.4), dark, 0, 0.45, 0);
    // Cab.
    k.block(1.48, 0.9, 1.25, P, 0, 1.0, 1.0, 0, 0, 0, 0.15);
    k.block(1.4, 0.6, 1.1, P, 0, 1.72, 0.92, 0, 0, 0, 0.15);
    k.add(new THREE.BoxGeometry(1.32, 0.48, 0.05), glass, 0, 1.68, 1.48, -0.22, 0, 0, 1, 1, 1, 'glass');
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.05, 0.4, 0.75), glass, s * 0.71, 1.72, 0.92, 0, 0, 0, 1, 1, 1, 'glass');
    k.add(new THREE.BoxGeometry(1.3, 0.18, 0.06), '#d4d8dc', 0, 0.72, 1.64);
    for (const s of [-1, 1]) {
        k.add(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12), '#fff7d6', s * 0.52, 0.95, 1.64, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
        k.add(new THREE.BoxGeometry(0.06, 0.12, 0.16), dark, s * 0.82, 1.55, 1.4);
    }
    // Flat bed with folding sides, and a few crates of vegetables.
    k.add(new THREE.BoxGeometry(1.48, 0.08, 2.0), P, 0, 0.84, -0.75);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.06, 0.36, 2.0), P, s * 0.72, 1.04, -0.75);
    k.add(new THREE.BoxGeometry(1.48, 0.36, 0.06), P, 0, 1.04, -1.74);
    k.add(new THREE.BoxGeometry(1.48, 0.5, 0.06), dark, 0, 1.12, 0.26);
    for (let i = 0; i < 2; i++) {
        k.add(new THREE.BoxGeometry(0.55, 0.32, 0.45), '#a77a4f', -0.3 + i * 0.6, 1.04, -0.9 - i * 0.3);
        k.add(new THREE.SphereGeometry(0.2, 8, 6), i ? '#e8742c' : '#4f9a34', -0.3 + i * 0.6, 1.24, -0.9 - i * 0.3, 0, 0, 0, 1.1, 0.5, 0.9);
    }
    // Number plate and tail lamps.
    k.add(new THREE.BoxGeometry(0.34, 0.17, 0.02), '#f3eccd', 0, 0.62, -1.71);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.16, 0.1, 0.03), '#d23a2c', s * 0.6, 0.62, -1.71, 0, 0, 0, 1, 1, 1, 'glow');
    body.add(k.build('truck'));
    const wheels = [];
    for (const [x, z] of [
        [-0.66, 1.05],
        [0.66, 1.05],
        [-0.66, -1.1],
        [0.66, -1.1],
    ]) {
        const w = roadWheel(0.34, 0.24);
        w.position.set(x, 0.34, z);
        g.add(w);
        wheels.push({ node: w, r: 0.34, steer: z > 0, y: 0.34 });
    }
    return { group: g, body, wheels, seat: new THREE.Vector3(-0.3, 0.62, 0.95), eye: new THREE.Vector3(-0.3, 1.7, 0.95) };
};

// ------------------------------------------------------------------ the motor boat

export const boatModel = () => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const k = new Kit();
    const shape = new THREE.Shape();
    shape.moveTo(-0.85, -1.9);
    shape.lineTo(0.85, -1.9);
    shape.quadraticCurveTo(1.0, 0.4, 0, 2.2);
    shape.quadraticCurveTo(-1.0, 0.4, -0.85, -1.9);
    const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
    hullGeo.rotateX(-Math.PI / 2);
    hullGeo.translate(0, -0.35, 0);
    k.add(hullGeo, '#9b6a42');
    k.add(hullGeo, '#6e4a2e', 0, 0.08, 0, 0, 0, 0, 0.86, 0.9, 0.9);
    k.add(hullGeo, '#e9e2d0', 0, 0.32, 0, 0, 0, 0, 1.02, 0.12, 1.02);
    for (const z of [-0.9, 0.5]) k.add(new THREE.BoxGeometry(1.5, 0.08, 0.35), '#c3915e', 0, 0.25, z);
    body.add(k.build('boat'));
    const motor = new THREE.Group();
    const mk = new Kit();
    mk.add(new THREE.BoxGeometry(0.4, 0.45, 0.5), '#d8402f', 0, 0.55, 0);
    mk.add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), '#33363b', 0, 0.05, 0);
    motor.add(mk.build('motor'));
    motor.position.set(0, 0, -2.05);
    body.add(motor);
    return { group: g, body, motor, wheels: [], seat: new THREE.Vector3(0, 0.05, -1.2), eye: new THREE.Vector3(0, 1.15, -1.0) };
};

// ------------------------------------------------------------------ the bicycle

/*
 * A mamachari: the step-through town bicycle with a basket on the front, a rack on the
 * back, mudguards, a chain guard, a dynamo lamp and a bell. 26-inch wheels, 1.08 m apart.
 */
export const bicycleModel = ({ paint = '#8fd3c1' } = {}) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const k = new Kit();
    const P = paint;
    const steel = '#c9cdd2';
    const black = '#26282c';
    const R = 0.33;
    const rear = [0, R, -0.54];
    const front = [0, R, 0.54];
    const bb = [0, 0.29, -0.06];
    const seatTop = [0, 0.84, -0.26];
    const headTop = [0, 0.93, 0.37];
    const headBot = [0, 0.71, 0.44];
    // The frame: one big curved tube down from the head and back up as the seat tube.
    k.tube([headBot, [0, 0.52, 0.36], [0, 0.34, 0.16], [0, 0.29, 0.0]], 0.026, P, 14);
    k.rod(bb, seatTop, 0.024, P);
    k.rod(headTop, headBot, 0.03, P);
    for (const s of [-1, 1]) {
        k.rod([s * 0.012, bb[1], bb[2]], [s * 0.055, rear[1], rear[2]], 0.012, P, 5);
        k.rod([s * 0.01, 0.8, -0.25], [s * 0.055, rear[1] + 0.02, rear[2]], 0.011, P, 5);
    }
    // Saddle on its springs, and the seat post.
    k.rod(seatTop, [0, 0.9, -0.29], 0.014, steel);
    k.add(new THREE.SphereGeometry(0.13, 12, 8), '#3b2a22', 0, 0.935, -0.31, 0.06, 0, 0, 0.95, 0.32, 1.25);
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 6), steel, s * 0.06, 0.89, -0.4);
    // Rear rack over the mudguard.
    for (const s of [-1, 1]) {
        k.rod([s * 0.08, 0.8, -0.24], [s * 0.08, 0.8, -0.8], 0.009, steel, 4);
        k.rod([s * 0.08, 0.8, -0.78], [s * 0.06, rear[1], rear[2]], 0.008, steel, 4);
    }
    for (let i = 0; i < 4; i++) k.rod([-0.08, 0.8, -0.3 - i * 0.16], [0.08, 0.8, -0.3 - i * 0.16], 0.008, steel, 4);
    k.add(new THREE.TorusGeometry(R + 0.035, 0.024, 4, 20, 2.3), P, 0, rear[1], rear[2], 0, Math.PI / 2, 0.5);
    k.add(new THREE.BoxGeometry(0.06, 0.035, 0.02), '#e0412f', 0, 0.62, -0.92);
    // Chain guard over the chain on the right, and the chainring.
    k.add(new THREE.BoxGeometry(0.02, 0.11, 0.58), P, -0.085, 0.31, -0.3, 0.06, 0, 0);
    k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 20), '#8c9096', -0.07, bb[1], bb[2], 0, 0, Math.PI / 2);
    k.add(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), steel, 0, bb[1], bb[2], 0, 0, Math.PI / 2);
    body.add(k.build('bicycle'));

    // Small moving parts, only drawn close up: the kickstand (down while parked), the
    // cranks and the pedals.
    const detail = new THREE.Group();
    body.add(detail);
    const sk = new Kit();
    sk.rod([0.05, 0.3, -0.42], [0.2, 0.0, -0.5], 0.011, steel, 4);
    const stand = sk.build('stand');
    detail.add(stand);

    // Steering: fork, front mudguard, handlebars, basket, lamp and bell turn together.
    const st = steering(body, headBot, -0.31);
    const f = new Kit();
    for (const s of [-1, 1]) f.rod([s * 0.03, headBot[1], headBot[2]], [s * 0.05, front[1], front[2]], 0.013, P, 5);
    f.add(new THREE.TorusGeometry(R + 0.035, 0.024, 4, 20, 2.1), P, 0, front[1], front[2], 0, Math.PI / 2, 1.0);
    f.rod(headTop, [0, 1.0, 0.4], 0.016, steel);
    f.tube([[-0.29, 1.03, 0.25], [-0.2, 1.04, 0.36], [0, 1.0, 0.41], [0.2, 1.04, 0.36], [0.29, 1.03, 0.25]], 0.012, steel, 16);
    for (const s of [-1, 1]) f.add(new THREE.CylinderGeometry(0.019, 0.019, 0.11, 8), black, s * 0.3, 1.03, 0.24, 0, 0.45 * s, Math.PI / 2);
    f.add(new THREE.SphereGeometry(0.03, 10, 6), steel, 0.2, 1.065, 0.34, 0, 0, 0, 1, 0.6, 1);
    // The wire basket, with a paper bag of shopping and two leeks.
    const bx = 0.19;
    const by0 = 0.86;
    const by1 = 1.12;
    const bz0 = 0.5;
    const bz1 = 0.8;
    for (const [x, z] of [
        [-bx, bz0],
        [bx, bz0],
        [-bx, bz1],
        [bx, bz1],
    ])
        f.rod([x, by0, z], [x, by1, z], 0.006, '#3a3d42', 3);
    for (const y of [by0, (by0 + by1) / 2, by1]) {
        f.rod([-bx, y, bz0], [bx, y, bz0], 0.006, '#3a3d42', 3);
        f.rod([-bx, y, bz1], [bx, y, bz1], 0.006, '#3a3d42', 3);
        f.rod([-bx, y, bz0], [-bx, y, bz1], 0.006, '#3a3d42', 3);
        f.rod([bx, y, bz0], [bx, y, bz1], 0.006, '#3a3d42', 3);
    }
    for (let i = 1; i < 4; i++) f.rod([-bx + (i * bx) / 2, by0, bz1], [-bx + (i * bx) / 2, by1, bz1], 0.005, '#3a3d42', 3);
    f.add(new THREE.BoxGeometry(bx * 2, 0.01, bz1 - bz0), '#3a3d42', 0, by0, (bz0 + bz1) / 2);
    f.rod([0, 1.0, 0.4], [0, by0 + 0.06, bz0], 0.01, steel, 4);
    f.rod([0, by0, (bz0 + bz1) / 2], [0, 0.6, 0.56], 0.01, steel, 4);
    f.add(new THREE.BoxGeometry(0.22, 0.2, 0.18), '#d9c39a', -0.04, by0 + 0.1, 0.63, 0, 0.2, 0);
    for (let i = 0; i < 2; i++) {
        f.rod([0.07 + i * 0.04, by0 + 0.05, 0.6 + i * 0.05], [0.09 + i * 0.05, by1 + 0.18, 0.55 + i * 0.02], 0.016, '#f3f1e4', 6);
        f.rod([0.09 + i * 0.05, by1 + 0.18, 0.55 + i * 0.02], [0.1 + i * 0.06, by1 + 0.36, 0.5], 0.014, '#4f9a34', 6);
    }
    f.add(new THREE.CylinderGeometry(0.035, 0.03, 0.07, 10), '#fff7d6', 0.06, 0.56, 0.56, Math.PI / 2, 0, 0);
    st.inner.add(f.build('bars'));
    const fw = spokeWheel(R);
    fw.position.set(...front);
    st.inner.add(fw);
    const rw = spokeWheel(R);
    rw.position.set(...rear);
    body.add(rw);

    // Cranks: they turn about the bottom bracket; the pedals stay level.
    const crank = new THREE.Group();
    crank.position.set(...bb);
    const ck = new Kit();
    for (const s of [-1, 1]) ck.add(new THREE.BoxGeometry(0.016, 0.17, 0.03), '#9ea3a9', s * 0.1, s * 0.085, 0);
    crank.add(ck.build('cranks'));
    detail.add(crank);
    const pedals = [-1, 1].map(() => {
        const pk = new Kit();
        pk.add(new THREE.BoxGeometry(0.09, 0.022, 0.06), black, 0, 0, 0);
        pk.add(new THREE.BoxGeometry(0.1, 0.012, 0.01), '#e8a33a', 0, 0, 0.032);
        const p = pk.build('pedal');
        detail.add(p);
        return p;
    });

    return {
        group: g,
        body,
        steer: st.turn,
        wheels: [
            { node: fw, r: R, front: true },
            { node: rw, r: R },
        ],
        crank,
        crankLen: 0.17,
        crankAt: new THREE.Vector3(...bb),
        pedalX: 0.135,
        pedals,
        stand,
        detail,
        seat: new THREE.Vector3(0, 1.04, -0.3),
        eye: new THREE.Vector3(0, 1.72, -0.18),
        hands: [new THREE.Vector3(0.29, 1.03, 0.25), new THREE.Vector3(-0.29, 1.03, 0.25)],
    };
};

// ------------------------------------------------------------------ the moped

/*
 * A red step-through moped, the kind the post is delivered on: a leg shield, a big front
 * basket, a box on the back carrier with the postal mark, 17-inch wheels 1.2 m apart.
 */
export const mopedModel = ({ paint = '#cf2f2a' } = {}) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const k = new Kit();
    const P = paint;
    const cream = '#efe8d8';
    const steel = '#c3c7cc';
    const black = '#25272b';
    const R = 0.29;
    const rear = [0, R, -0.6];
    const front = [0, R, 0.6];
    const headBot = [0, 0.72, 0.46];
    // Backbone under the step, engine and exhaust.
    k.tube([[0, 0.9, 0.42], [0, 0.55, 0.3], [0, 0.4, 0.05], [0, 0.48, -0.25]], 0.04, P, 14);
    k.block(0.24, 0.22, 0.34, '#7d8288', 0, 0.36, -0.06, 0, 0, 0, 0.3);
    k.add(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 10), '#9ba0a6', 0, 0.4, 0.14, 1.1, 0, 0);
    k.tube([[-0.04, 0.32, 0.1], [-0.12, 0.24, -0.1], [-0.15, 0.3, -0.42]], 0.022, '#8a8e94', 10);
    k.add(new THREE.CylinderGeometry(0.055, 0.05, 0.36, 10), '#9a9ea4', -0.15, 0.32, -0.6, Math.PI / 2 - 0.12, 0, 0);
    // The step and the leg shield.
    k.add(new THREE.BoxGeometry(0.32, 0.03, 0.34), black, 0, 0.36, 0.12);
    k.block(0.46, 0.5, 0.06, cream, 0, 0.66, 0.4, -0.2, 0, 0, 0.3);
    // Seat, the body under it, the rear mudguard and tail lamp.
    k.block(0.3, 0.3, 0.62, P, 0, 0.62, -0.36, 0, 0, 0, 0.35);
    k.block(0.27, 0.1, 0.6, black, 0, 0.82, -0.32, 0, 0, 0, 0.4);
    k.add(new THREE.TorusGeometry(R + 0.04, 0.05, 4, 18, 2.0), P, 0, rear[1], rear[2], 0, Math.PI / 2, 0.6);
    k.add(new THREE.BoxGeometry(0.12, 0.06, 0.05), '#d8382c', 0, 0.68, -0.98, 0, 0, 0, 1, 1, 1, 'glow');
    // The back carrier and its box, with the postal mark (〒) on each side.
    k.add(new THREE.BoxGeometry(0.34, 0.03, 0.42), black, 0, 0.84, -0.78);
    k.block(0.42, 0.34, 0.44, P, 0, 1.03, -0.8, 0, 0, 0, 0.2);
    for (const s of [-1, 1]) {
        const x = s * 0.213;
        k.add(new THREE.BoxGeometry(0.01, 0.025, 0.2), '#ffffff', x, 1.12, -0.8);
        k.add(new THREE.BoxGeometry(0.01, 0.025, 0.2), '#ffffff', x, 1.07, -0.8);
        k.add(new THREE.BoxGeometry(0.01, 0.12, 0.025), '#ffffff', x, 1.01, -0.8);
    }
    for (const s of [-1, 1]) k.rod([s * 0.08, 0.36, -0.06], [s * 0.24, 0.3, 0.02], 0.015, black, 5);
    // Footrests for the rider.
    k.rod([-0.26, 0.3, 0.02], [0.26, 0.3, 0.02], 0.016, black, 6);
    body.add(k.build('moped'));

    const sk = new Kit();
    sk.rod([0.06, 0.34, -0.2], [0.2, 0.0, -0.28], 0.014, steel, 4);
    const stand = sk.build('stand');
    const detail = new THREE.Group();
    detail.add(stand);
    body.add(detail);

    // Steering: forks, front mudguard, handlebar cowl with the headlamp, the front basket.
    const st = steering(body, headBot, -0.42);
    const f = new Kit();
    for (const s of [-1, 1]) f.rod([s * 0.06, headBot[1] + 0.1, headBot[2] - 0.04], [s * 0.06, front[1], front[2]], 0.022, steel, 6);
    f.add(new THREE.TorusGeometry(R + 0.03, 0.045, 4, 18, 1.8), P, 0, front[1], front[2], 0, Math.PI / 2, 1.0);
    f.rod([0, 0.75, 0.43], [0, 1.0, 0.36], 0.028, P);
    f.block(0.46, 0.13, 0.2, P, 0, 1.05, 0.4, 0, 0, 0, 0.35);
    f.add(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), '#fff7d6', 0, 1.04, 0.51, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
    f.rod([-0.33, 1.06, 0.36], [0.33, 1.06, 0.36], 0.013, steel, 6);
    for (const s of [-1, 1]) {
        f.add(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), black, s * 0.33, 1.06, 0.36, 0, 0, Math.PI / 2);
        f.add(new THREE.SphereGeometry(0.03, 8, 6), steel, s * 0.24, 1.17, 0.36, 0, 0, 0, 1, 1.4, 0.3);
        f.rod([s * 0.21, 1.08, 0.37], [s * 0.24, 1.15, 0.36], 0.005, black, 3);
    }
    // The big front basket.
    const bx = 0.2;
    for (const [x, z] of [
        [-bx, 0.58],
        [bx, 0.58],
        [-bx, 0.88],
        [bx, 0.88],
    ])
        f.rod([x, 0.8, z], [x, 1.04, z], 0.007, '#33363b', 3);
    for (const y of [0.8, 0.92, 1.04]) {
        f.rod([-bx, y, 0.58], [bx, y, 0.58], 0.007, '#33363b', 3);
        f.rod([-bx, y, 0.88], [bx, y, 0.88], 0.007, '#33363b', 3);
        f.rod([-bx, y, 0.58], [-bx, y, 0.88], 0.007, '#33363b', 3);
        f.rod([bx, y, 0.58], [bx, y, 0.88], 0.007, '#33363b', 3);
    }
    f.add(new THREE.BoxGeometry(bx * 2, 0.012, 0.3), '#33363b', 0, 0.8, 0.73);
    f.add(new THREE.BoxGeometry(0.3, 0.06, 0.22), '#f3ecd9', 0, 0.84, 0.72, 0, 0.1, 0);
    f.add(new THREE.BoxGeometry(0.26, 0.05, 0.2), '#e9dcc0', 0.02, 0.89, 0.72, 0, -0.15, 0);
    st.inner.add(f.build('bars'));
    const fw = spokeWheel(R, { fat: 0.04, spokes: 16 });
    fw.position.set(...front);
    st.inner.add(fw);
    const rw = spokeWheel(R, { fat: 0.04, spokes: 16 });
    rw.position.set(...rear);
    body.add(rw);
    return {
        group: g,
        body,
        steer: st.turn,
        wheels: [
            { node: fw, r: R, front: true },
            { node: rw, r: R },
        ],
        stand,
        detail,
        footrests: [new THREE.Vector3(0.21, 0.34, 0.04), new THREE.Vector3(-0.21, 0.34, 0.04)],
        seat: new THREE.Vector3(0, 0.95, -0.28),
        eye: new THREE.Vector3(0, 1.66, -0.16),
        hands: [new THREE.Vector3(0.33, 1.06, 0.36), new THREE.Vector3(-0.33, 1.06, 0.36)],
    };
};

// ------------------------------------------------------------------ the tractor

/*
 * A small farm tractor, the kind that ploughs the paddies: big lugged back wheels, small
 * front ones, a roll bar, an upright exhaust, and a rotary tiller carried at the back.
 */
export const tractorModel = ({ paint = '#e8772e' } = {}) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const k = new Kit();
    const P = paint;
    const dark = '#33363b';
    const steel = '#a7acb2';
    const RR = 0.6;
    const FR = 0.34;
    const rz = -0.72;
    const fz = 0.84;
    // Chassis and engine.
    k.add(new THREE.BoxGeometry(0.5, 0.3, 1.7), dark, 0, 0.58, 0.25);
    k.block(0.62, 0.52, 1.1, P, 0, 0.98, 0.62, 0, 0, 0, 0.35);
    k.block(0.6, 0.2, 0.5, P, 0, 1.22, 0.86, 0.12, 0, 0, 0.5);
    k.add(new THREE.BoxGeometry(0.5, 0.38, 0.04), '#2a2c30', 0, 0.95, 1.18);
    for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(0.46, 0.025, 0.02), '#777b81', 0, 0.82 + i * 0.09, 1.2);
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 12), '#fff7d6', s * 0.22, 1.12, 1.17, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
    k.add(new THREE.BoxGeometry(0.02, 0.12, 0.7), '#2a2c30', 0.315, 1.0, 0.62);
    k.add(new THREE.BoxGeometry(0.02, 0.12, 0.7), '#2a2c30', -0.315, 1.0, 0.62);
    // Exhaust stack.
    k.rod([0.2, 1.2, 0.98], [0.2, 1.78, 0.98], 0.035, '#55595f', 8);
    k.add(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 8), '#3d4045', 0.2, 1.8, 0.98);
    // Front axle.
    k.rod([-0.5, FR, fz], [0.5, FR, fz], 0.04, dark, 6);
    k.add(new THREE.BoxGeometry(0.2, 0.3, 0.2), dark, 0, 0.45, fz);
    // Rear axle housing, platform, fenders.
    k.rod([-0.6, RR, rz], [0.6, RR, rz], 0.06, dark, 8);
    k.add(new THREE.BoxGeometry(0.62, 0.5, 0.6), dark, 0, 0.66, rz);
    k.add(new THREE.BoxGeometry(1.0, 0.04, 0.62), '#4a4e54', 0, 0.84, -0.32);
    for (const s of [-1, 1]) {
        k.add(new THREE.CylinderGeometry(RR + 0.08, RR + 0.08, 0.36, 18, 1, true, -Math.PI * 0.1, Math.PI * 0.75), P, s * 0.72, RR, rz, 0, 0, Math.PI / 2);
        k.add(new THREE.BoxGeometry(0.06, 0.05, 1.0), P, s * 0.55, RR + 0.63, rz + 0.05);
    }
    // Seat, steering column and wheel, levers.
    k.add(new THREE.BoxGeometry(0.42, 0.08, 0.36), '#2b2d31', 0, 1.18, -0.6);
    k.add(new THREE.BoxGeometry(0.42, 0.34, 0.08), '#2b2d31', 0, 1.36, -0.8, -0.15, 0, 0);
    k.rod([0, 0.92, -0.6], [0, 1.15, -0.6], 0.05, dark, 6);
    k.rod([0, 1.05, 0.12], [0, 1.42, -0.12], 0.03, dark, 6);
    k.add(new THREE.TorusGeometry(0.19, 0.018, 6, 22), '#2b2d31', 0, 1.44, -0.14, -0.9, 0, 0);
    k.rod([0, 1.44, -0.14], [0.18, 1.45, -0.12], 0.01, '#2b2d31', 4);
    k.rod([0.2, 0.9, -0.3], [0.26, 1.25, -0.36], 0.012, '#d8402f', 4);
    k.add(new THREE.SphereGeometry(0.03, 8, 6), '#d8402f', 0.26, 1.26, -0.36);
    // Roll bar.
    for (const s of [-1, 1]) k.rod([s * 0.5, 0.84, -0.98], [s * 0.5, 2.05, -0.98], 0.035, '#26282c', 8);
    k.rod([-0.5, 2.05, -0.98], [0.5, 2.05, -0.98], 0.035, '#26282c', 8);
    // The rotary tiller, carried up on its hitch.
    k.rod([0, 0.7, -1.0], [0, 0.78, -1.28], 0.035, dark, 6);
    for (const s of [-1, 1]) k.rod([s * 0.3, 0.55, -1.02], [s * 0.4, 0.62, -1.3], 0.03, dark, 6);
    k.add(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 14, 1, true, 0, Math.PI), P, 0, 0.62, -1.48, 0, 0, Math.PI / 2, 1, 1, 1);
    k.add(new THREE.BoxGeometry(1.32, 0.04, 0.3), P, 0, 0.9, -1.48);
    k.rod([-0.62, 0.55, -1.48], [0.62, 0.55, -1.48], 0.03, steel, 6);
    for (let i = 0; i < 7; i++) {
        const x = -0.54 + i * 0.18;
        k.add(new THREE.BoxGeometry(0.02, 0.2, 0.05), steel, x, 0.48, -1.48, i % 2 ? 0.8 : -0.8, 0, 0);
    }
    body.add(k.build('tractor'));
    const wheels = [];
    for (const s of [-1, 1]) {
        const w = roadWheel(RR, 0.32, { lugs: 14, hub: '#f0c64a' });
        w.position.set(s * 0.72, RR, rz);
        g.add(w);
        wheels.push({ node: w, r: RR, y: RR });
        const f = roadWheel(FR, 0.17, { lugs: 10, hub: '#f0c64a' });
        f.position.set(s * 0.6, FR, fz);
        g.add(f);
        wheels.push({ node: f, r: FR, steer: true, y: FR });
    }
    return {
        group: g,
        body,
        wheels,
        exhaust: new THREE.Vector3(0.2, 1.86, 0.98),
        seat: new THREE.Vector3(0, 1.3, -0.62),
        eye: new THREE.Vector3(0, 2.0, -0.5),
    };
};

// ------------------------------------------------------------------ the swan boat

/*
 * A swan pedal boat, the kind every Japanese park lake has: a white hull with folded wings,
 * a long neck, an orange beak, a bench for two and a paddle wheel turning at the stern.
 */
export const swanModel = ({ seatColor = '#6fb0d8' } = {}) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const k = new Kit();
    const white = '#f7f5ef';
    const shade = '#e5e0d4';
    // Hull: the lower part of a stretched ball, with a deck rim.
    k.add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), white, 0, 0.42, 0, 0, 0, 0, 0.82, 0.78, 1.45);
    k.add(new THREE.SphereGeometry(0.98, 20, 6, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.12), '#5d8fb3', 0, 0.36, 0, 0, 0, 0, 0.76, 0.5, 1.38);
    k.add(new THREE.TorusGeometry(1, 0.05, 6, 32), shade, 0, 0.62, 0, Math.PI / 2, 0, 0, 0.8, 1.42, 1);
    // Bench and backrest.
    k.block(1.05, 0.1, 0.42, seatColor, 0, 0.48, -0.25, 0, 0, 0, 0.3);
    k.block(1.05, 0.42, 0.08, seatColor, 0, 0.72, -0.48, -0.18, 0, 0, 0.3);
    // Folded wings along the sides and up at the back, and the tail.
    for (const s of [-1, 1]) {
        k.add(new THREE.SphereGeometry(1, 16, 10), white, s * 0.76, 0.66, -0.5, 0, s * 0.12, s * -0.25, 0.14, 0.26, 0.95);
        k.add(new THREE.SphereGeometry(1, 12, 8), shade, s * 0.78, 0.98, -1.0, 0.5, s * 0.1, s * -0.2, 0.1, 0.3, 0.5);
    }
    k.add(new THREE.ConeGeometry(0.28, 0.7, 10), white, 0, 0.82, -1.42, -1.1, 0, 0);
    // Neck, head, beak and eyes.
    k.tube(
        [
            [0, 0.55, 0.98],
            [0, 0.95, 1.22],
            [0, 1.45, 1.22],
            [0, 1.85, 1.02],
            [0, 2.08, 1.02],
        ],
        0.13,
        white,
        20,
        10
    );
    k.add(new THREE.SphereGeometry(0.21, 14, 10), white, 0, 2.12, 1.12, 0, 0, 0, 0.8, 0.85, 1.15);
    k.add(new THREE.ConeGeometry(0.08, 0.3, 10), '#f08a2c', 0, 2.06, 1.42, Math.PI / 2 - 0.25, 0, 0);
    k.add(new THREE.SphereGeometry(0.06, 8, 6), '#2b2b2f', 0, 2.1, 1.3, 0, 0, 0, 0.9, 0.9, 0.7);
    for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.03, 8, 6), '#1d1d22', s * 0.13, 2.17, 1.2);
    body.add(k.build('swan'));
    // The paddle wheel at the stern.
    const paddle = new THREE.Group();
    const pk = new Kit();
    pk.add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), '#8a8e94', 0, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pk.add(new THREE.BoxGeometry(0.44, 0.02, 0.2), '#f2b33d', 0, Math.cos(a) * 0.17, Math.sin(a) * 0.17, a, 0, 0);
    }
    paddle.add(pk.build('paddle'));
    paddle.position.set(0, 0.08, -1.56);
    body.add(paddle);
    return {
        group: g,
        body,
        wheels: [],
        paddle,
        detail: paddle,
        seat: new THREE.Vector3(0.26, 0.6, -0.22),
        eye: new THREE.Vector3(0.26, 1.34, -0.12),
    };
};

// ------------------------------------------------------------------ the hot-air balloon

// The envelope's shape, as (radius, height) from the mouth up to the crown.
const ENVELOPE = [
    [1.05, 4.5],
    [1.35, 5.2],
    [2.3, 6.3],
    [3.6, 7.6],
    [4.9, 9.2],
    [5.95, 11.0],
    [6.6, 12.9],
    [6.8, 14.6],
    [6.5, 16.3],
    [5.7, 17.8],
    [4.4, 19.0],
    [2.7, 19.85],
    [0.9, 20.2],
    [0.02, 20.25],
];

/*
 * A hot-air balloon: a wicker basket, two fuel cylinders, the burner on its frame, the
 * flying wires, and a 2,200 m³ envelope of twelve coloured panels. The flame shows while
 * the burner fires.
 */
export const balloonModel = ({ colors = ['#e8473c', '#f6efe2'], band = '#2e5f9e' } = {}) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const k = new Kit();
    const wicker = '#b58b55';
    const weave = '#8f6a3d';
    // The basket: walls, a padded rim, and woven bands.
    k.block(1.3, 1.05, 1.1, wicker, 0, 0.53, 0, 0, 0, 0, 0.12);
    k.add(new THREE.BoxGeometry(1.2, 0.04, 1.0), '#6b4e2c', 0, 0.1, 0);
    for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(1.32, 0.04, 1.12), weave, 0, 0.22 + i * 0.22, 0);
    k.add(new THREE.TorusGeometry(0.85, 0.06, 6, 4), '#5a3a22', 0, 1.06, 0, Math.PI / 2, 0, Math.PI / 4, 0.77, 0.65, 1);
    // Fuel cylinders in two corners.
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 12), '#9fb2c3', s * 0.42, 0.52, 0.34);
    // Uprights to the burner frame, the burner, and the flying wires up to the envelope.
    const frameY = 2.55;
    for (const [x, z] of [
        [-0.55, -0.45],
        [0.55, -0.45],
        [-0.55, 0.45],
        [0.55, 0.45],
    ]) {
        k.rod([x, 1.05, z], [x * 0.55, frameY, z * 0.55], 0.022, '#3b3d42', 5);
        k.rod([x * 0.55, frameY, z * 0.55], [x * 1.6, ENVELOPE[0][1], z * 1.75], 0.012, '#4a4d52', 3);
    }
    k.add(new THREE.BoxGeometry(0.66, 0.05, 0.56), '#55595f', 0, frameY, 0);
    k.add(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 12), '#b9bec4', -0.12, frameY + 0.18, 0);
    k.add(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 12), '#b9bec4', 0.12, frameY + 0.18, 0);
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        k.rod([Math.cos(a) * 0.4, frameY + 0.05, Math.sin(a) * 0.36], [Math.cos(a) * ENVELOPE[0][0], ENVELOPE[0][1], Math.sin(a) * ENVELOPE[0][0]], 0.008, '#4a4d52', 3);
    }
    body.add(k.build('basket'));

    // The envelope: coloured panels, a band, the crown and the skirt.
    const pts = ENVELOPE.map(([r, y]) => new THREE.Vector2(r, y));
    const lathe = new THREE.LatheGeometry(pts, 36).toNonIndexed();
    const pos = lathe.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const cols = colors.map((x) => new THREE.Color(x));
    const bandC = new THREE.Color(band);
    for (let t = 0; t < pos.count; t += 3) {
        let x = 0;
        let y = 0;
        let z = 0;
        for (let j = 0; j < 3; j++) {
            x += pos.getX(t + j) / 3;
            y += pos.getY(t + j) / 3;
            z += pos.getZ(t + j) / 3;
        }
        const a = (Math.atan2(x, z) + Math.PI * 2) % (Math.PI * 2);
        const gore = Math.floor((a / (Math.PI * 2)) * 12);
        if (y > 12.4 && y < 13.6) c.copy(bandC);
        else if (y < 5.4 || y > 19.6) c.copy(bandC);
        else c.copy(cols[gore % cols.length]);
        for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (t + j) * 3);
    }
    lathe.setAttribute('color', new THREE.BufferAttribute(col, 3));
    lathe.deleteAttribute('uv');
    const ek = new Kit();
    ek.put(lathe, null, _m.identity(), 'cloth');
    const envelope = ek.build('envelope');
    body.add(envelope);

    // The flame, and its glow, drawn over everything like light.
    const flame = new THREE.Group();
    const flameMat = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const coreMat = new THREE.MeshBasicMaterial({ color: '#fff2c2', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.7, 12, 1, true).translate(0, 0.85, 0), flameMat);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.0, 10, 1, true).translate(0, 0.5, 0), coreMat);
    flame.add(outer, core);
    flame.position.set(0, frameY + 0.34, 0);
    flame.visible = false;
    body.add(flame);
    const pilot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), coreMat);
    pilot.position.set(0, frameY + 0.36, 0);
    body.add(pilot);
    return {
        group: g,
        body,
        wheels: [],
        flame,
        envelope,
        floor: 0.12,
        seat: new THREE.Vector3(0, 0.12, -0.18),
        eye: new THREE.Vector3(0, 1.76, -0.1),
    };
};
