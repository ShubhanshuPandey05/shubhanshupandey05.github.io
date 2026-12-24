import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BONES, BONE_INDEX as B, PARENT, presentParent, referencePose } from './retarget';

/*
 * Motion-library clips on the village people. The clips come from Quaternius's Universal
 * Animation Library (CC0) and are baked by scripts/bake-village-motions.mjs into
 * public/village/anim/motions.glb, as turns of each humanoid bone away from a reference
 * T-pose. Here they are fitted to each VRM character as it loads, blended (standing,
 * walking, jogging and sprinting in step with one another), and finished with what a
 * clip can't know: leaning into turns, looking about, and feet that find the ground on a
 * slope (two-bone leg IK).
 */
const NB = BONES.length;
const LEFT = BONES.map((b) => b.startsWith('left'));
const MIRROR = BONES.map((b) => (b.startsWith('left') ? B[`right${b.slice(4)}`] : b.startsWith('right') ? B[`left${b.slice(5)}`] : B[b]));

export class Clip {
    constructor(name, info, rot, hips) {
        this.name = name;
        this.info = info;
        this.loop = !!info.loop;
        this.duration = Math.max(1 / 30, info.duration || 1);
        this.frames = hips.length / 3;
        this.rot = rot; // per bone: null (stays in the reference pose), 4 numbers (held) or 4 per frame
        this.hips = hips; // per frame: offset of the hips from rest, in hips heights
        this.speed = info.speed || info.rootSpeed || 0; // ground speed on the library's body, m/s
        this.contacts = info.contacts || null; // when each foot is down: [[from, to], ...] as parts of the loop
    }

    // The same movement on the other side of the body.
    mirrored() {
        if (this._mirror) return this._mirror;
        const rot = BONES.map((_, i) => {
            const r = this.rot[MIRROR[i]];
            if (!r) return null;
            const m = new Float32Array(r.length);
            for (let k = 0; k < r.length; k += 4) {
                m[k] = r[k];
                m[k + 1] = -r[k + 1];
                m[k + 2] = -r[k + 2];
                m[k + 3] = r[k + 3];
            }
            return m;
        });
        const hips = this.hips.slice();
        for (let k = 0; k < hips.length; k += 3) hips[k] = -hips[k];
        const info = { ...this.info, contacts: this.contacts && { left: this.contacts.right, right: this.contacts.left } };
        this._mirror = new Clip(`${this.name}~`, info, rot, hips);
        return this._mirror;
    }

    /*
     * Adds this clip at time t (seconds, wrapped if it loops) into a pose being blended:
     * acc holds 4 numbers per bone, hips 3.
     */
    addTo(t, w, acc, hips) {
        if (w <= 0) return;
        const n = this.frames - 1;
        let u = t / this.duration;
        if (this.loop) u -= Math.floor(u);
        else u = Math.max(0, Math.min(1, u));
        const f = u * n;
        const i0 = Math.min(n, Math.floor(f));
        const i1 = Math.min(n, i0 + 1);
        const a = f - i0;
        for (let b = 0; b < NB; b++) {
            const r = this.rot[b];
            let x = 0;
            let y = 0;
            let z = 0;
            let q = 1;
            if (r && r.length === 4) {
                x = r[0];
                y = r[1];
                z = r[2];
                q = r[3];
            } else if (r) {
                const o = i0 * 4;
                const p = i1 * 4;
                const s = r[o] * r[p] + r[o + 1] * r[p + 1] + r[o + 2] * r[p + 2] + r[o + 3] * r[p + 3] < 0 ? -1 : 1;
                x = r[o] + (r[p] * s - r[o]) * a;
                y = r[o + 1] + (r[p + 1] * s - r[o + 1]) * a;
                z = r[o + 2] + (r[p + 2] * s - r[o + 2]) * a;
                q = r[o + 3] + (r[p + 3] * s - r[o + 3]) * a;
            }
            const o = b * 4;
            const k = acc[o] * x + acc[o + 1] * y + acc[o + 2] * z + acc[o + 3] * q < 0 ? -w : w;
            acc[o] += x * k;
            acc[o + 1] += y * k;
            acc[o + 2] += z * k;
            acc[o + 3] += q * k;
        }
        const h = this.hips;
        hips[0] += (h[i0 * 3] + (h[i1 * 3] - h[i0 * 3]) * a) * w;
        hips[1] += (h[i0 * 3 + 1] + (h[i1 * 3 + 1] - h[i0 * 3 + 1]) * a) * w;
        hips[2] += (h[i0 * 3 + 2] + (h[i1 * 3 + 2] - h[i0 * 3 + 2]) * a) * w;
    }
}

// ------------------------------------------------------------------ the library

let library = null;

// Loads the clips once for everyone. Resolves to null if they can't be had (the people then pose in code).
export const loadMotions = () => {
    library ||= new GLTFLoader()
        .loadAsync(`${import.meta.env.BASE_URL}village/anim/motions.glb`)
        .then((gltf) => {
            const clips = {};
            for (const a of gltf.animations) {
                const info = a.userData || {};
                const rot = BONES.map(() => null);
                let hips = null;
                for (const t of a.tracks) {
                    const [bone, prop] = t.name.split('.');
                    if (prop === 'quaternion' && B[bone] != null) rot[B[bone]] = t.values;
                    else if (prop === 'position' && bone === 'hips') hips = t.values;
                }
                if (hips) clips[a.name] = new Clip(a.name, info, rot, hips);
            }
            return { clips, hipsHeight: gltf.userData.hipsHeight || 0.95, credits: gltf.userData.credits };
        })
        .catch((e) => {
            console.warn('village: no motion clips, posing people in code', e);
            return null;
        });
    return library;
};

// ------------------------------------------------------------------ pose arithmetic

export const newPoseBuffer = () => ({ q: new Float32Array(NB * 4), hips: new Float32Array(3) });

export const clearPose = (P) => {
    P.q.fill(0);
    P.hips.fill(0);
};

export const normalizePose = (P, total) => {
    const q = P.q;
    for (let o = 0; o < NB * 4; o += 4) {
        const l = Math.hypot(q[o], q[o + 1], q[o + 2], q[o + 3]);
        if (l < 1e-6) {
            q[o] = q[o + 1] = q[o + 2] = 0;
            q[o + 3] = 1;
        } else {
            q[o] /= l;
            q[o + 1] /= l;
            q[o + 2] /= l;
            q[o + 3] /= l;
        }
    }
    if (total > 1e-6) for (let j = 0; j < 3; j++) P.hips[j] /= total;
};

// Moves bone b of pose A towards pose S by w (0..1).
export const blendBone = (A, S, b, w) => {
    if (w <= 0) return;
    const a = A.q;
    const s = S.q;
    const o = b * 4;
    const k = a[o] * s[o] + a[o + 1] * s[o + 1] + a[o + 2] * s[o + 2] + a[o + 3] * s[o + 3] < 0 ? -1 : 1;
    let x = a[o] + (s[o] * k - a[o]) * w;
    let y = a[o + 1] + (s[o + 1] * k - a[o + 1]) * w;
    let z = a[o + 2] + (s[o + 2] * k - a[o + 2]) * w;
    let q = a[o + 3] + (s[o + 3] * k - a[o + 3]) * w;
    const l = Math.hypot(x, y, z, q) || 1;
    a[o] = x / l;
    a[o + 1] = y / l;
    a[o + 2] = z / l;
    a[o + 3] = q / l;
};

export const blendPose = (A, S, w, mask = null) => {
    if (w <= 0) return;
    for (let b = 0; b < NB; b++) blendBone(A, S, b, mask ? w * mask[b] : w);
    if (!mask || mask[B.hips] > 0) {
        const m = mask ? w * mask[B.hips] : w;
        for (let j = 0; j < 3; j++) A.hips[j] += (S.hips[j] - A.hips[j]) * m;
    }
};

const _qa = new THREE.Quaternion();
const _qb = new THREE.Quaternion();
const _e = new THREE.Euler();

export const getBone = (P, b, out) => out.fromArray(P.q, b * 4);
export const setBone = (P, b, q) => q.toArray(P.q, b * 4);

// Turns bone b by q, about the axes of its parent's frame (q · bone).
export const preTurn = (P, b, q) => setBone(P, b, getBone(P, b, _qa).premultiply(q));

// The same, from Euler angles.
export const turnBy = (P, b, x, y, z) => preTurn(P, b, _qb.setFromEuler(_e.set(x, y, z)));

// Masks of bones, for layering one movement over part of another.
const maskOf = (test) => Float32Array.from(BONES, (b) => (test(b) ? 1 : 0));
export const MASKS = {
    all: maskOf(() => true),
    upper: maskOf((b) => /spine|chest|neck|head|shoulder|arm|hand|thumb|index|middle|ring|little/i.test(b)),
    arms: maskOf((b) => /shoulder|arm|hand|thumb|index|middle|ring|little/i.test(b)),
    leftArm: maskOf((b) => b.startsWith('left') && /shoulder|arm|hand|thumb|index|middle|ring|little/i.test(b)),
    rightArm: maskOf((b) => b.startsWith('right') && /shoulder|arm|hand|thumb|index|middle|ring|little/i.test(b)),
    legs: maskOf((b) => /hips|leg|foot|toes/i.test(b)),
    head: maskOf((b) => /neck|head/i.test(b)),
};
export { B as BONE, NB as BONE_COUNT, LEFT as IS_LEFT };

// ------------------------------------------------------------------ fitting to a VRM

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _n = new THREE.Vector3();
const _m4 = new THREE.Matrix4();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _UP = new THREE.Vector3(0, 1, 0);

/*
 * One character's skeleton, ready to take canonical poses. `frame` is the object whose
 * axes are the character's own (facing +Z): the parent of vrm.scene. hipsHeight is the
 * hips' height above the soles, in the model's units.
 */
export class MotionRig {
    constructor(vrm, frame, hipsHeight) {
        this.vrm = vrm;
        this.frame = frame;
        const h = vrm.humanoid;
        this.nodes = BONES.map((b) => h.getNormalizedBoneNode(b) || null);
        // A VRM 0.x rig is built facing -Z and turned round; its bones' X and Z run the other way.
        this.flip = vrm.meta?.metaVersion === '0';
        frame.updateWorldMatrix(true, true);
        const inv = _m4.copy(frame.matrixWorld).invert();
        const rest = {};
        for (const b of BONES) {
            const raw = h.getRawBoneNode(b);
            if (!raw) continue;
            const p = new THREE.Vector3();
            const q = new THREE.Quaternion();
            new THREE.Matrix4().multiplyMatrices(inv, raw.matrixWorld).decompose(p, q, _v1);
            rest[b] = { p, q };
        }
        this.rest = rest;
        const has = (b) => !!rest[b] && !!this.nodes[B[b]];
        const ref = referencePose(rest);
        // How each bone's rest pose differs from the reference pose (a turn in the character frame).
        this.corr = BONES.map((b) => (has(b) ? ref[b].clone().multiply(rest[b].q.clone().invert()) : null));
        this.corrInv = this.corr.map((c) => c && c.clone().invert());
        this.parent = BONES.map((b) => {
            const p = presentParent(b, has);
            return p ? B[p] : -1;
        });
        // Bones this body lacks are folded into the child below them.
        this.fold = BONES.map((b) => {
            if (!has(b)) return null;
            const chain = [];
            for (let p = PARENT[b]; p && !has(p); p = PARENT[p]) chain.unshift(B[p]);
            return chain.length ? chain : null;
        });
        // Each bone's joint, relative to its parent's, in the rest pose (character frame).
        this.offset = BONES.map((b, i) => (has(b) && this.parent[i] >= 0 ? rest[b].p.clone().sub(rest[BONES[this.parent[i]]].p) : new THREE.Vector3()));
        this.hipsNode = this.nodes[B.hips];
        this.hipsRestLocal = this.hipsNode.position.clone();
        this.hipsHeight = hipsHeight;
        // Legs, for the IK.
        this.legs = ['left', 'right'].map((s) => {
            const up = B[`${s}UpperLeg`];
            const lo = B[`${s}LowerLeg`];
            const ft = B[`${s}Foot`];
            const toes = rest[`${s}Toes`] ? B[`${s}Toes`] : -1;
            const ankleY = rest[`${s}Foot`].p.y;
            const soleY = Math.min(ankleY, toes >= 0 ? rest[`${s}Toes`].p.y : ankleY) - 0.02 * hipsHeight;
            return {
                side: s,
                up,
                lo,
                ft,
                l1: this.offset[lo].length(),
                l2: this.offset[ft].length(),
                ankle: ankleY - (rest.hips.p.y - hipsHeight), // ankle height above the soles
                sole: soleY,
                toes,
                pos: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
                rot: [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()],
                lift: 0,
                tilt: new THREE.Quaternion(),
                // Foot locking: where a planted foot is held in the world, and how far the
                // shown foot is from the clip's (world units, across the ground).
                locked: false,
                lockX: 0,
                lockZ: 0,
                offX: 0,
                offZ: 0,
                wait: 0,
                toe: new THREE.Vector3(),
                shift: new THREE.Vector3(),
            };
        });
        this.T = newPoseBuffer();
        this.ikHips = 0;
    }

    // Canonical pose → this body's normalized bone rotations (character frame), into this.T.
    fit(P) {
        const T = this.T;
        const src = P.q;
        for (let b = 0; b < NB; b++) {
            const c = this.corr[b];
            if (!c) continue;
            _q1.fromArray(src, b * 4);
            const f = this.fold[b];
            if (f) for (let k = f.length - 1; k >= 0; k--) _q1.premultiply(_q2.fromArray(src, f[k] * 4));
            const p = this.parent[b];
            if (p >= 0) _q1.premultiply(this.corrInv[p]);
            _q1.multiply(c);
            _q1.toArray(T.q, b * 4);
        }
        T.hips[0] = P.hips[0];
        T.hips[1] = P.hips[1];
        T.hips[2] = P.hips[2];
        return T;
    }

    // Writes a fitted pose to the bones (it's moved on to the skinned mesh by vrm.update).
    write(T = this.T) {
        const flip = this.flip;
        for (let b = 0; b < NB; b++) {
            const n = this.nodes[b];
            if (!n || !this.corr[b]) continue;
            const o = b * 4;
            if (flip) n.quaternion.set(-T.q[o], T.q[o + 1], -T.q[o + 2], T.q[o + 3]);
            else n.quaternion.set(T.q[o], T.q[o + 1], T.q[o + 2], T.q[o + 3]);
        }
        const H = this.hipsHeight;
        const x = T.hips[0] * H;
        const z = T.hips[2] * H;
        this.hipsNode.position.set(this.hipsRestLocal.x + (flip ? -x : x), this.hipsRestLocal.y + T.hips[1] * H, this.hipsRestLocal.z + (flip ? -z : z));
    }

    // World rotation and joint position of a leg's bones under pose T (character frame).
    legFK(T, leg) {
        const hipsQ = _q3.fromArray(T.q, B.hips * 4);
        const hipsP = _v4.copy(this.rest.hips.p).addScaledVector(_v1.fromArray(T.hips), this.hipsHeight);
        const [pu, pl, pf] = leg.pos;
        const [ru, rl, rf] = leg.rot;
        ru.copy(hipsQ).multiply(_q1.fromArray(T.q, leg.up * 4));
        pu.copy(this.offset[leg.up]).applyQuaternion(hipsQ).add(hipsP);
        rl.copy(ru).multiply(_q1.fromArray(T.q, leg.lo * 4));
        pl.copy(this.offset[leg.lo]).applyQuaternion(ru).add(pu);
        rf.copy(rl).multiply(_q1.fromArray(T.q, leg.ft * 4));
        pf.copy(this.offset[leg.ft]).applyQuaternion(rl).add(pl);
    }

    /*
     * Feet on the ground. ground(x, z, out) gives the ground's height and normal in the world.
     * The pose was made for flat ground at the character's feet; each foot is moved up or
     * down by how far the ground under it is above or below that, and the leg is bent to fit
     * (two-bone IK, keeping the knee pointing where the clip had it). Planted feet also tilt
     * to lie on the slope, and are held where they landed (foot locking): a clip played a
     * little faster or slower than its own pace, or two clips blended, or a turn, would
     * otherwise make the planted foot skate. A foot that falls too far behind lets go and
     * catches up while it is in the air; standing, it takes a small step back under the body.
     * The hips come down for the lower foot, or when a held foot would be out of reach.
     * contact: how planted each foot is (0..1), from the clips. moving: 0 standing .. 1 on
     * the move. w: how much of all this to do (0 in the air, in water...). dt smooths it.
     */
    plantFeet(T, ground, w, dt, contact = null, moving = 1) {
        const frame = this.frame;
        frame.updateWorldMatrix(true, false);
        const M = frame.matrixWorld;
        const scale = _v1.setFromMatrixScale(M).x || 1;
        const inv = _m4.copy(M).invert();
        const base = _v2.set(0, 0, 0).applyMatrix4(M);
        const g = this._ground || (this._ground = { h: 0, nx: 0, ny: 1, nz: 0 });
        // The character's own ground: straight below the frame's origin.
        const rootGround = ground(base.x, base.z, g).h;
        const k = Math.min(1, dt * 14);
        const H = this.hipsHeight;
        // How far a held foot may trail the clip's (world units) before it lets go.
        const slack = (moving > 0.5 ? 0.45 : 0.12) * H * scale;
        const lifts = [0, 0];
        let reach = 0;
        this.legs.forEach((leg, i) => {
            const other = this.legs[1 - i];
            this.legFK(T, leg);
            const planted = contact ? contact[i] : 1;
            // The ball of the foot, where the weight is held.
            const toe = leg.toe;
            if (leg.toes >= 0) toe.copy(this.offset[leg.toes]).applyQuaternion(leg.rot[2]).add(leg.pos[2]);
            else toe.copy(leg.pos[2]);
            const at = _v3.copy(toe).applyMatrix4(M);
            leg.wait = Math.max(0, leg.wait - dt);
            // Moved somewhere else at once (a teleport): start afresh.
            if (Math.hypot(leg.offX, leg.offZ) > 2 * H * scale || (leg.locked && Math.hypot(leg.lockX - at.x, leg.lockZ - at.z) > 2 * H * scale)) {
                leg.locked = false;
                leg.offX = 0;
                leg.offZ = 0;
            }
            const hold = w > 0.5 && planted > 0.5 && leg.wait <= 0;
            if (hold && !leg.locked) {
                // Plant where the foot is shown now.
                leg.locked = true;
                leg.lockX = at.x + leg.offX;
                leg.lockZ = at.z + leg.offZ;
            } else if (!hold) leg.locked = false;
            if (leg.locked) {
                leg.offX = leg.lockX - at.x;
                leg.offZ = leg.lockZ - at.z;
                // Too far behind (a sharp turn, a stop): let go, and step back under the body,
                // one foot at a time when standing.
                if (Math.hypot(leg.offX, leg.offZ) > slack && (moving > 0.5 || !other.stepping)) {
                    leg.locked = false;
                    leg.wait = moving > 0.5 ? 0.12 : 0.3;
                }
            }
            if (!leg.locked) {
                const f = Math.max(0, 1 - dt * (moving > 0.5 ? 12 : 9));
                leg.offX *= f;
                leg.offZ *= f;
            }
            const off = Math.hypot(leg.offX, leg.offZ);
            leg.stepping = !leg.locked && off > 0.01 * H * scale;
            // Into the character frame.
            const t = _v4.set(at.x + leg.offX * w, at.y, at.z + leg.offZ * w).applyMatrix4(inv);
            leg.shift.set(t.x - toe.x, 0, t.z - toe.z);
            // The ground under where the foot goes.
            const foot = _v3.copy(leg.pos[2]).add(leg.shift).applyMatrix4(M);
            ground(foot.x, foot.z, g);
            // Up or down by how far this foot's ground is from the character's, in model units;
            // a foot stepping back into place while standing comes up off the ground a little.
            const step = moving > 0.5 ? 0 : Math.min(0.08 * H, (off / scale) * 0.5);
            const want = ((g.h - rootGround) / scale) * w + step;
            leg.lift += (want - leg.lift) * k;
            lifts[i] = leg.lift;
            // The slope under a planted foot, as a turn in the character frame.
            _v3.set(g.nx, g.ny, g.nz).transformDirection(inv);
            _q1.setFromUnitVectors(_UP, _v3);
            _q2.identity().slerp(_q1, w * planted * 0.85);
            leg.tilt.slerp(_q2, k);
            // For later: how far across the foot is from the hip.
            const hip = leg.pos[0];
            const ax = leg.pos[2].x + leg.shift.x - hip.x;
            const az = leg.pos[2].z + leg.shift.z - hip.z;
            leg.reach2 = ax * ax + az * az;
        });
        // The hips come down for the lower foot, and further if a held foot is still out of reach.
        const slope = Math.min(0, lifts[0], lifts[1]);
        for (const leg of this.legs) {
            const L = (leg.l1 + leg.l2) * 0.985;
            if (leg.reach2 < L * L) reach = Math.max(reach, leg.pos[0].y + slope - (leg.pos[2].y + leg.lift + Math.sqrt(L * L - leg.reach2)));
        }
        const drop = Math.max(-0.4 * H, slope - Math.min(0.12 * H, Math.max(0, reach)) * w);
        this.ikHips += (drop - this.ikHips) * k;
        T.hips[1] += this.ikHips / H;
        for (const leg of this.legs) this.solveLeg(T, leg, leg.lift - this.ikHips);
    }

    // Puts each ankle on a point in the world (left, then right), such as a pedal or a
    // footrest, bending the knee the way the clip has it bend. w: how much (0..1).
    reachFeet(T, targets, w = 1) {
        const frame = this.frame;
        frame.updateWorldMatrix(true, false);
        const inv = _m4.copy(frame.matrixWorld).invert();
        for (let i = 0; i < 2; i++) {
            const leg = this.legs[i];
            const t = targets[i];
            if (!t) continue;
            this.legFK(T, leg);
            const local = _v4.copy(t).applyMatrix4(inv);
            const ankle = leg.pos[2];
            leg.shift.set((local.x - ankle.x) * w, 0, (local.z - ankle.z) * w);
            leg.tilt.identity();
            this.solveLeg(T, leg, (local.y - ankle.y) * w);
        }
    }

    // Lets go of the planted feet (after a teleport, or when the clips stop driving the legs).
    releaseFeet() {
        for (const leg of this.legs) {
            leg.locked = false;
            leg.offX = 0;
            leg.offZ = 0;
        }
    }

    // Moves the ankle of one leg up by dy (model units) and across by leg.shift from where pose T
    // has it, bending the knee to suit.
    solveLeg(T, leg, dy) {
        this.legFK(T, leg);
        const [hip, knee, ankle] = leg.pos;
        const [ru, rl, rf] = leg.rot;
        const target = _v1.copy(ankle).add(leg.shift);
        target.y += dy;
        // Keep the foot's own turn in the world, tilted to the ground.
        const footWorld = _q3.copy(rf).premultiply(leg.tilt);
        const l1 = leg.l1;
        const l2 = leg.l2;
        const toT = _v2.subVectors(target, hip);
        let d = toT.length();
        const dMax = (l1 + l2) * 0.999;
        const dMin = Math.abs(l1 - l2) * 1.01 + 1e-4;
        if (d > dMax) {
            toT.multiplyScalar(dMax / d);
            d = dMax;
        } else if (d < dMin) {
            toT.multiplyScalar(dMin / Math.max(d, 1e-6));
            d = dMin;
        }
        const dir = toT.clone().normalize();
        // The plane the leg bends in, from the clip's own knee.
        _n.subVectors(ankle, hip).cross(_v3.subVectors(knee, hip));
        if (_n.lengthSq() < 1e-10) _n.set(-1, 0, 0).applyQuaternion(ru); // a straight leg bends its knee forward
        _n.normalize();
        const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
        const kneeTo = dir.clone().applyAxisAngle(_n, Math.acos(cosA)).multiplyScalar(l1).add(hip);
        // Upper leg: swing its bone onto the new knee.
        const curU = _v3.subVectors(knee, hip).normalize();
        const wantU = _v4.subVectors(kneeTo, hip).normalize();
        const ru2 = _q1.setFromUnitVectors(curU, wantU).multiply(ru);
        // Lower leg: carried by the upper leg, then swung onto the target.
        const rl2 = _q2.copy(ru2).multiply(_qa.copy(ru).invert().multiply(rl));
        const curL = _v3.subVectors(ankle, knee).normalize().applyQuaternion(_qb.copy(ru2).multiply(_qa.copy(ru).invert()));
        const wantL = _v4.copy(hip).add(toT).sub(kneeTo).normalize();
        rl2.premultiply(_qb.setFromUnitVectors(curL, wantL));
        // Back to rotations relative to each parent.
        const hipsQ = _qa.fromArray(T.q, B.hips * 4);
        _qb.copy(hipsQ).invert().multiply(ru2).toArray(T.q, leg.up * 4);
        _qb.copy(ru2).invert().multiply(rl2).toArray(T.q, leg.lo * 4);
        _qb.copy(rl2).invert().multiply(footWorld).toArray(T.q, leg.ft * 4);
    }
}

// ------------------------------------------------------------------ walking, jogging, sprinting

const smoothstep = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
};

// Ground speeds to assume if a clip doesn't say (m/s on the library's body).
const DEFAULT_SPEED = { walk: 1.4, walkFormal: 1.3, carryWalk: 1.2, jog: 3.2, sprint: 5.8 };

/*
 * Standing and moving on foot: the idle clip, and walk, jog and sprint blended by speed.
 * The moving clips all begin on the left footfall and share one clock that runs through
 * the stride as a fraction, so blending two of them keeps the feet in step; each is
 * played at the rate that makes its planted foot keep pace with the ground.
 */
export class Gait {
    constructor(lib, names = {}) {
        const pick = (k) => lib.clips[names[k] ?? k];
        this.idle = pick('idle');
        this.steps = ['walk', 'jog', 'sprint']
            .map((k) => {
                const c = pick(k);
                if (!c) return null;
                return { clip: c, speed: c.speed || DEFAULT_SPEED[names[k] ?? k] || DEFAULT_SPEED[k], w: 0 };
            })
            .filter(Boolean)
            .sort((a, b) => a.speed - b.speed);
        this.moving = 0;
        this.phase = 0;
        this.idleT = Math.random() * (this.idle?.duration || 1);
        this.idleRate = 1;
        this.cadence = 1;
        this.footfalls = [];
        this.planted = [1, 1];
    }

    get ok() {
        return this.steps.length > 0;
    }

    // speed: m/s, measured on the library's body (scale it by hips height before calling).
    update(dt, speed) {
        const S = this.steps;
        this.footfalls.length = 0;
        if (!S.length) return;
        const v0 = S[0].speed;
        const k = Math.min(1, dt * 9);
        this.moving += (smoothstep(0.05, 0.5 * v0, speed) - this.moving) * k;
        // Which two clips the speed falls between.
        let i = 0;
        while (i < S.length - 1 && speed > S[i + 1].speed) i++;
        const u = i < S.length - 1 ? Math.max(0, Math.min(1, (speed - S[i].speed) / (S[i + 1].speed - S[i].speed))) : 0;
        S.forEach((s, j) => {
            const want = j === i ? 1 - u : j === i + 1 ? u : 0;
            s.w += (want - s.w) * k;
        });
        // One clock for the stride, at the blended cadence.
        let f = 0;
        let tw = 0;
        let heavy = S[0];
        for (const s of S) {
            // A quicker cadence is a shorter stride at the same speed.
            const rate = Math.max(0.55, Math.min(1.45, speed / s.speed)) * this.cadence;
            f += (s.w * rate) / s.clip.duration;
            tw += s.w;
            if (s.w > heavy.w) heavy = s;
        }
        f /= tw || 1;
        const before = this.phase;
        this.phase = (this.phase + f * dt) % 1;
        this.idleT += dt * this.idleRate;
        // Footfalls from the clip with the most say; which feet are down, from all of them by weight.
        const c = heavy.clip.contacts;
        if (c && this.moving > 0.3) {
            const ph = this.phase;
            const inSpan = ([a, b]) => (a <= b ? ph >= a && ph < b : ph >= a || ph < b);
            ['left', 'right'].forEach((side, n) => {
                for (const [a] of c[side]) {
                    const crossed = before <= ph ? before < a && a <= ph : before < a || a <= ph;
                    if (crossed) this.footfalls.push(n);
                }
                let down = 0;
                let all = 0;
                for (const st of S) {
                    if (st.w < 0.01 || !st.clip.contacts) continue;
                    all += st.w;
                    if (st.clip.contacts[side].some(inSpan)) down += st.w;
                }
                const want = all > 0 ? (down / all > 0.5 ? 1 : 0) : 1;
                this.planted[n] += (want - this.planted[n]) * Math.min(1, dt * 20);
            });
        } else {
            this.planted[0] += (1 - this.planted[0]) * k;
            this.planted[1] += (1 - this.planted[1]) * k;
        }
    }

    addTo(acc, hips, w) {
        if (w <= 0) return 0;
        const m = this.ok ? this.moving : 0;
        if (this.idle) this.idle.addTo(this.idleT, w * (1 - m), acc, hips);
        for (const s of this.steps) s.clip.addTo(this.phase * s.clip.duration, w * m * s.w, acc, hips);
        return w;
    }
}

// ------------------------------------------------------------------ layers of clips

/*
 * Plays clips on one character: a base that is a weighted mix (the gait and any other
 * clips asked for), then layers that take over some bones (one arm, the upper body...).
 * Each clip fades to the weight last asked of it, so moves flow into one another.
 */
export class Animator {
    constructor(lib, names) {
        this.lib = lib;
        this.gait = new Gait(lib, names);
        this.gaitW = 1;
        this.gaitTo = 1;
        this.channels = new Map();
        this.P = newPoseBuffer();
        this.S = newPoseBuffer();
    }

    has(name) {
        return !!this.lib.clips[name];
    }

    /*
     * Ask for clip `name` under `key` at weight `to` (it fades there over `fade` seconds).
     * opts: rate, layer ('base' or 'over'), mask, mirror, restart, at (start time), once
     * (fade out by itself at the end).
     */
    want(key, name, to = 1, opts = {}) {
        let clip = typeof name === 'string' ? this.lib.clips[name] : name;
        if (!clip) return false;
        if (opts.mirror) clip = clip.mirrored();
        let ch = this.channels.get(key);
        if (ch && ch.clip !== clip) {
            // A different clip under the same name: let the old one fade under another key.
            this.channels.delete(key);
            ch.to = 0;
            this.channels.set(`${key}#${Math.random()}`, ch);
            ch = null;
        }
        if (!ch) {
            // Nothing to fade out: don't start a clip at nothing.
            if (to <= 0) return false;
            ch = { clip, t: opts.at ?? 0, w: 0, to, fade: 0.25, rate: 1, layer: 'base', mask: null, once: false };
            this.channels.set(key, ch);
        }
        ch.to = to;
        ch.fade = opts.fade ?? 0.25;
        ch.rate = opts.rate ?? 1;
        ch.layer = opts.layer || 'base';
        ch.mask = opts.mask || null;
        ch.once = !!opts.once;
        if (opts.restart) ch.t = opts.at ?? 0;
        return true;
    }

    stop(key, fade) {
        const ch = this.channels.get(key);
        if (!ch) return;
        ch.to = 0;
        if (fade != null) ch.fade = fade;
    }

    weight(key) {
        return this.channels.get(key)?.w || 0;
    }

    setGait(to, fade = 0.25) {
        this.gaitTo = to;
        this.gaitFade = fade;
    }

    // Advances the clocks and blends everything into one canonical pose.
    update(dt) {
        const gf = Math.max(0.02, this.gaitFade ?? 0.25);
        this.gaitW += Math.max(-dt / gf, Math.min(dt / gf, this.gaitTo - this.gaitW));
        for (const [key, ch] of this.channels) {
            ch.t += dt * ch.rate;
            if (ch.once && ch.t >= ch.clip.duration - ch.fade) ch.to = 0;
            const step = dt / Math.max(0.02, ch.fade);
            ch.w += Math.max(-step, Math.min(step, ch.to - ch.w));
            if (ch.w <= 0 && ch.to <= 0) this.channels.delete(key);
        }
        const P = this.P;
        clearPose(P);
        let total = this.gait.addTo(P.q, P.hips, this.gaitW);
        for (const ch of this.channels.values()) {
            if (ch.layer !== 'base' || ch.w <= 0) continue;
            ch.clip.addTo(ch.t, ch.w, P.q, P.hips);
            total += ch.w;
        }
        normalizePose(P, total);
        for (const ch of this.channels.values()) {
            if (ch.layer !== 'over' || ch.w <= 0) continue;
            const S = this.S;
            clearPose(S);
            ch.clip.addTo(ch.t, 1, S.q, S.hips);
            normalizePose(S, 1);
            blendPose(P, S, Math.min(1, ch.w), ch.mask);
        }
        return P;
    }
}
