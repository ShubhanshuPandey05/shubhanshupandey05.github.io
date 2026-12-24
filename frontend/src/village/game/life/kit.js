import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toon } from '../shared';
import { paintSign } from '../village';

/*
 * Small things made in code, each as a single mesh: every part is coloured per vertex and
 * the parts are merged, so a fish, a bench or a whole market stall costs one draw.
 */
const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const P = new THREE.Vector3();
const S = new THREE.Vector3();
const C = new THREE.Color();

export class Kit {
    constructor() {
        this.parts = [];
    }

    // Adds a part: a geometry in a colour, moved to `at`, turned by `rot` (radians, about Y,
    // then X, then Z) and scaled (a number or [x, y, z]).
    add(geo, color, at = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        E.set(rot[0] || 0, rot[1] || 0, rot[2] || 0, 'YXZ');
        if (typeof scale === 'number') S.setScalar(scale);
        else S.set(scale[0], scale[1], scale[2]);
        M.compose(P.set(at[0] || 0, at[1] || 0, at[2] || 0), Q.setFromEuler(E), S);
        g.applyMatrix4(M);
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        if (!g.attributes.normal) g.computeVertexNormals();
        C.set(color);
        const n = g.attributes.position.count;
        const col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            col[i * 3] = C.r;
            col[i * 3 + 1] = C.g;
            col[i * 3 + 2] = C.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        this.parts.push(g);
        return this;
    }

    // Everything from another kit, moved and turned as one.
    addKit(kit, at = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
        E.set(rot[0] || 0, rot[1] || 0, rot[2] || 0, 'YXZ');
        if (typeof scale === 'number') S.setScalar(scale);
        else S.set(scale[0], scale[1], scale[2]);
        M.compose(P.set(at[0] || 0, at[1] || 0, at[2] || 0), Q.setFromEuler(E), S);
        for (const g of kit.parts) this.parts.push(g.clone().applyMatrix4(M));
        return this;
    }

    get empty() {
        return this.parts.length === 0;
    }

    geometry() {
        if (!this.parts.length) return new THREE.BufferGeometry();
        const g = mergeGeometries(this.parts, false);
        g.computeBoundingSphere();
        g.computeBoundingBox();
        return g;
    }

    mesh(mat = kitMaterial()) {
        return new THREE.Mesh(this.geometry(), mat);
    }
}

// One material for everything made with a kit: the village's toon shading, coloured per vertex.
let shared = null;
export const kitMaterial = () => (shared ||= toon('#ffffff', { vertexColors: true }));

// A material that glows a little: paper lanterns, embers, a stone lantern's window.
let glowing = null;
export const glowMaterial = () => (glowing ||= new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));

// Shapes, centred on the origin unless said otherwise.
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rTop, rBottom, h, seg = 8) => new THREE.CylinderGeometry(rTop, rBottom, h, seg);
export const cone = (r, h, seg = 8) => new THREE.ConeGeometry(r, h, seg);
export const ball = (r, w = 10, h = 7) => new THREE.SphereGeometry(r, w, h);
export const ring = (r, tube, rs = 6, ts = 16, arc = Math.PI * 2) => new THREE.TorusGeometry(r, tube, rs, ts, arc);
// A flat disc lying on the ground.
export const disc = (r, seg = 16) => new THREE.CircleGeometry(r, seg).rotateX(-Math.PI / 2);
// Half a ball, flat side down.
export const dome = (r, w = 10, h = 5) => new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, Math.PI / 2);

// Turns a kit's merged geometry into a mesh that casts nothing and is never culled by mistake.
export const solid = (kit, mat) => {
    const m = kit.mesh(mat);
    m.frustumCulled = true;
    return m;
};

// A painted sign board that reads the right way round from both sides (w x h metres).
export const signBoard = (title, sub, w = 1.3, h = 0.6) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = Math.round((256 * h) / w);
    paintSign(canvas, title, sub);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const geo = new THREE.PlaneGeometry(w, h);
    const group = new THREE.Group();
    const front = new THREE.Mesh(geo, mat);
    const back = new THREE.Mesh(geo, mat);
    back.rotation.y = Math.PI;
    back.position.z = -0.004;
    group.add(front, back);
    return group;
};
