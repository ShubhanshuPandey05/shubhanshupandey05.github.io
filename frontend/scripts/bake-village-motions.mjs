/*
 * Bakes the Village characters' motion clips from Quaternius's Universal Animation Library
 * (the free "Standard" downloads, CC0) into frontend/public/village/anim/motions.glb.
 *
 * The clips are moved off the library's own skeleton onto a canonical VRM humanoid (see
 * src/village/game/retarget.js), sampled at 30 frames a second, and stored as small
 * rotations per humanoid bone, so the game can fit them to any VRM character as it loads.
 * Walking, jogging and sprinting are made to start on the same footfall and turned into
 * treadmill loops, and the speed each one covers the ground at is measured, so the game can
 * play them at the speed the character is actually moving and the feet don't slide.
 *
 * Usage:
 *   node scripts/bake-village-motions.mjs <library .glb> [<library .glb> ...] [--out <file>]
 *   node scripts/bake-village-motions.mjs <library .glb> [...] --set activities   (the player's work and play, to activities.glb)
 *   node scripts/bake-village-motions.mjs <library .glb> --list   (the clips and bones in a file)
 *   node scripts/bake-village-motions.mjs <library .glb> --all    (every clip, under its own name, for checking)
 *   BAKE_DEBUG=<clip> node scripts/bake-village-motions.mjs ...     (prints that clip's hips and feet, frame by frame)
 *
 * The files used, and their licence (CC0), are listed in public/village/anim/README.md.
 *
 * Nothing in the source files is run: they are read as data.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { BONES, PARENT, presentParent, referencePose } from '../src/village/game/retarget.js';

const FPS = 30;

// The clips the game uses, and the names they may have in the library (first match wins).
const WANT = [
    // Standing about, and the gait: walk, jog and sprint are blended by speed.
    { name: 'idle', from: [/^idle_loop$/i, /^idle$/i], loop: true },
    { name: 'walk', from: [/^walk_loop$/i, /^walk_fwd_loop$/i], loop: true, gait: true },
    { name: 'jog', from: [/^jog_fwd_loop$/i, /^jog_loop$/i], loop: true, gait: true },
    { name: 'sprint', from: [/^sprint_loop$/i, /^run_loop$/i], loop: true, gait: true },
    // Off the ground, in the water, at the wheel.
    { name: 'jumpStart', from: [/^jump_start$/i], loop: false },
    { name: 'jumpLoop', from: [/^jump_loop$/i], loop: true },
    { name: 'jumpLand', from: [/^jump_land$/i], loop: false },
    { name: 'swim', from: [/^swim_fwd_loop$/i], loop: true },
    { name: 'swimIdle', from: [/^swim_idle_loop$/i], loop: true },
    { name: 'drive', from: [/^driving_loop$/i], loop: true },
    // The villagers: talking, nodding, idling with folded arms or on the phone, farm work.
    { name: 'talk', from: [/^idle_talking_loop$/i], loop: true },
    { name: 'yes', from: [/^yes$/i], loop: false },
    { name: 'foldArms', from: [/^idle_foldarms_loop$/i], loop: true },
    { name: 'phone', from: [/^idle_talkingphone_loop$/i, /^idle_talking_phone/i], loop: true },
    { name: 'plant', from: [/^farm_plantseed$/i, /^plant_seed$/i], loop: true },
    { name: 'harvest', from: [/^farm_harvest$/i, /^harvest$/i], loop: true },
    { name: 'water', from: [/^farm_watering$/i], loop: true },
    { name: 'kneel', from: [/^fixing_kneeling$/i], loop: true },
    { name: 'carryWalk', from: [/^walk_carry_loop$/i, /^walk_carry$/i], loop: true, gait: true },
];

// What the player does in the valley besides getting about: fishing, chopping wood, sitting,
// eating, dancing. Baked to their own file (public/village/anim/activities.glb), loaded the
// first time they are needed; the farm work (plant, harvest, water, kneel) is in the set above.
const ACTIVITIES = [
    { name: 'cast', from: [/^overhandthrow$/i], loop: false },
    { name: 'holdRod', from: [/^idle_torch_loop$/i], loop: true },
    { name: 'reel', from: [/^sword_idle$/i], loop: true },
    { name: 'chop', from: [/^treechopping_loop$/i], loop: true },
    { name: 'sitDown', from: [/^sitting_enter$/i], loop: false },
    { name: 'sit', from: [/^sitting_idle_loop$/i], loop: true },
    { name: 'standUp', from: [/^sitting_exit$/i], loop: false },
    { name: 'eat', from: [/^consume$/i], loop: false },
    { name: 'dance', from: [/^dance_loop$/i], loop: true },
    { name: 'interact', from: [/^interact$/i], loop: false },
    { name: 'no', from: [/^idle_no_loop$/i], loop: true },
];
const SETS = { motions: WANT, activities: ACTIVITIES };

// ------------------------------------------------------------------ reading glTF

const readGlb = (file) => {
    const b = fs.readFileSync(file);
    if (b.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file} is not a binary glTF (.glb)`);
    let off = 12;
    let json = null;
    let bin = null;
    while (off < b.length) {
        const len = b.readUInt32LE(off);
        const type = b.readUInt32LE(off + 4);
        const chunk = b.subarray(off + 8, off + 8 + len);
        if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8'));
        else if (type === 0x004e4942) bin = chunk;
        off += 8 + len;
    }
    return { json, bin, file };
};

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const readers = {
    5120: (dv, o) => dv.getInt8(o),
    5121: (dv, o) => dv.getUint8(o),
    5122: (dv, o) => dv.getInt16(o, true),
    5123: (dv, o) => dv.getUint16(o, true),
    5125: (dv, o) => dv.getUint32(o, true),
    5126: (dv, o) => dv.getFloat32(o, true),
};
const normalize = { 5120: (v) => Math.max(v / 127, -1), 5121: (v) => v / 255, 5122: (v) => Math.max(v / 32767, -1), 5123: (v) => v / 65535 };

const readAccessor = (g, i) => {
    const a = g.json.accessors[i];
    const n = SIZE[a.type];
    const out = new Float32Array(a.count * n);
    const dv = new DataView(g.bin.buffer, g.bin.byteOffset, g.bin.byteLength);
    const read = (bvIndex, byteOffset, count, componentType, into, map) => {
        const bv = g.json.bufferViews[bvIndex];
        const base = (bv.byteOffset || 0) + (byteOffset || 0);
        const stride = bv.byteStride || n * BYTES[componentType];
        for (let k = 0; k < count; k++) {
            for (let c = 0; c < n; c++) {
                let v = readers[componentType](dv, base + k * stride + c * BYTES[componentType]);
                if (a.normalized) v = normalize[componentType](v);
                into[map(k) * n + c] = v;
            }
        }
    };
    if (a.bufferView != null) read(a.bufferView, a.byteOffset, a.count, a.componentType, out, (k) => k);
    if (a.sparse) {
        const s = a.sparse;
        const idx = new Uint32Array(s.count);
        const ib = g.json.bufferViews[s.indices.bufferView];
        for (let k = 0; k < s.count; k++) idx[k] = readers[s.indices.componentType](dv, (ib.byteOffset || 0) + (s.indices.byteOffset || 0) + k * BYTES[s.indices.componentType]);
        read(s.values.bufferView, s.values.byteOffset, s.count, a.componentType, out, (k) => idx[k]);
    }
    return out;
};

// The node tree as three.js objects, in its rest pose.
const buildNodes = (g) => {
    const nodes = g.json.nodes.map((n, i) => {
        const o = new THREE.Object3D();
        o.name = n.name || `node${i}`;
        if (n.matrix) new THREE.Matrix4().fromArray(n.matrix).decompose(o.position, o.quaternion, o.scale);
        else {
            if (n.translation) o.position.fromArray(n.translation);
            if (n.rotation) o.quaternion.fromArray(n.rotation).normalize();
            if (n.scale) o.scale.fromArray(n.scale);
        }
        o.userData.rest = { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() };
        return o;
    });
    g.json.nodes.forEach((n, i) => (n.children || []).forEach((c) => nodes[i].add(nodes[c])));
    const root = new THREE.Object3D();
    for (const o of nodes) if (!o.parent) root.add(o);
    return { nodes, root };
};

const toRest = (nodes) => {
    for (const o of nodes) {
        const r = o.userData.rest;
        o.position.copy(r.p);
        o.quaternion.copy(r.q);
        o.scale.copy(r.s);
    }
};

// ------------------------------------------------------------------ finding the humanoid bones

const sideOf = (raw) => {
    const n = raw.toLowerCase();
    if (/(^|[^a-z])(l|left)([^a-z]|$)|^left|left$|[._\-\s]l$|^l[._\-\s]/.test(n) || /left/.test(n)) return 'left';
    if (/(^|[^a-z])(r|right)([^a-z]|$)|^right|right$|[._\-\s]r$|^r[._\-\s]/.test(n) || /right/.test(n)) return 'right';
    return null;
};

const stemOf = (raw) =>
    raw
        .toLowerCase()
        .replace(/^.*:/, '') // mixamorig:Hips
        .replace(/^(def|org|mch|j_bip_[clr]|bip0?1|bip|cc_base)[_\-.\s]*/, '')
        .replace(/left|right/g, '')
        .replace(/(^|[_.\-\s])[lr](?=[_.\-\s]|$)/g, '$1')
        .replace(/[_.\-\s]+/g, '_')
        .replace(/^_|_$/g, '');

const FINGER_WORDS = { thumb: 'Thumb', index: 'Index', middle: 'Middle', ring: 'Ring', pinky: 'Little', little: 'Little' };

const mapHumanoid = (nodes) => {
    const map = {};
    const take = (bone, o) => {
        if (!map[bone]) map[bone] = o;
    };
    const spines = [];
    for (const o of nodes) {
        const side = sideOf(o.name);
        const s = stemOf(o.name);
        const S = side === 'left' ? 'left' : 'right';
        if (/^(hips|pelvis)$/.test(s)) take('hips', o);
        else if (/^spine_?\d*$|^chest$|^upper_?chest$/.test(s) && !side) spines.push(o);
        else if (/^neck_?\d*$/.test(s) && !side) take('neck', o);
        else if (/^head$/.test(s) && !side) take('head', o);
        else if (!side) continue;
        else if (/^(clavicle|shoulder|collar)$/.test(s)) take(`${S}Shoulder`, o);
        else if (/^(upper_?arm|arm|up_?arm)$/.test(s)) take(`${S}UpperArm`, o);
        else if (/^(lower_?arm|fore_?arm|elbow)$/.test(s)) take(`${S}LowerArm`, o);
        else if (/^(hand|wrist)$/.test(s)) take(`${S}Hand`, o);
        else if (/^(thigh|upper_?leg|up_?leg|hip)$/.test(s)) take(`${S}UpperLeg`, o);
        else if (/^(calf|shin|lower_?leg|leg|knee)$/.test(s)) take(`${S}LowerLeg`, o);
        else if (/^(foot|ankle)$/.test(s)) take(`${S}Foot`, o);
        else if (/^(ball|toes?|toe_?base)$/.test(s)) take(`${S}Toes`, o);
        else {
            // Fingers: thumb_01_l, index_02_l, mixamorig:LeftHandIndex1, ...
            const m = s.match(/(thumb|index|middle|ring|pinky|little)_?(\d+)/);
            if (m && !/meta/.test(s)) {
                const f = FINGER_WORDS[m[1]];
                const k = Number(m[2]);
                const joints = f === 'Thumb' ? ['Metacarpal', 'Proximal', 'Distal'] : ['Proximal', 'Intermediate', 'Distal'];
                if (k >= 1 && k <= 3) take(`${S}${f}${joints[k - 1]}`, o);
            }
        }
    }
    // The spine: order the spine bones from the hips up, then spread them over spine, chest and upper chest.
    const depth = (o) => {
        let d = 0;
        for (let p = o.parent; p; p = p.parent) d++;
        return d;
    };
    spines.sort((a, b) => depth(a) - depth(b));
    const named = (re) => spines.find((o) => re.test(stemOf(o.name)));
    if (named(/^chest$/) || named(/^upper_?chest$/)) {
        take('spine', spines.find((o) => /^spine/.test(stemOf(o.name))));
        take('chest', named(/^chest$/));
        take('upperChest', named(/^upper_?chest$/));
    } else if (spines.length) {
        const n = spines.length;
        take('spine', spines[0]);
        if (n >= 2) take('chest', spines[Math.round((n - 1) / 2)] === spines[0] ? spines[1] : spines[Math.round((n - 1) / 2)]);
        if (n >= 3) take('upperChest', spines[n - 1]);
    }
    for (const k of Object.keys(map)) if (!map[k]) delete map[k];
    return map;
};

// ------------------------------------------------------------------ animation sampling

const channelsOf = (g, anim) =>
    anim.channels
        .map((c) => {
            const s = anim.samplers[c.sampler];
            return { node: c.target.node, path: c.target.path, times: readAccessor(g, s.input), values: readAccessor(g, s.output), interp: s.interpolation || 'LINEAR' };
        })
        .filter((c) => c.node != null && c.path !== 'weights');

const _qa = new THREE.Quaternion();
const _qb = new THREE.Quaternion();
const sampleChannel = (c, t, target) => {
    const { times, values, interp } = c;
    const n = c.path === 'rotation' ? 4 : 3;
    const cubic = interp === 'CUBICSPLINE';
    const at = (k, out) => {
        const o = cubic ? (k * 3 + 1) * n : k * n;
        for (let j = 0; j < n; j++) out[j] = values[o + j];
        return out;
    };
    const last = times.length - 1;
    let a = [0, 0, 0, 0];
    if (t <= times[0] || last === 0) a = at(0, a);
    else if (t >= times[last]) a = at(last, a);
    else {
        let k = 0;
        while (k < last - 1 && times[k + 1] < t) k++;
        const t0 = times[k];
        const t1 = times[k + 1];
        const u = (t - t0) / (t1 - t0);
        if (interp === 'STEP') a = at(k, a);
        else if (cubic) {
            const d = t1 - t0;
            const u2 = u * u;
            const u3 = u2 * u;
            const v0 = (k * 3 + 1) * n;
            const b0 = (k * 3 + 2) * n;
            const v1 = ((k + 1) * 3 + 1) * n;
            const a1 = (k + 1) * 3 * n;
            for (let j = 0; j < n; j++) a[j] = (2 * u3 - 3 * u2 + 1) * values[v0 + j] + (u3 - 2 * u2 + u) * d * values[b0 + j] + (-2 * u3 + 3 * u2) * values[v1 + j] + (u3 - u2) * d * values[a1 + j];
            if (n === 4) a = _qa.fromArray(a).normalize().toArray();
        } else if (n === 4) {
            _qa.fromArray(at(k, [0, 0, 0, 0]));
            _qb.fromArray(at(k + 1, [0, 0, 0, 0]));
            a = _qa.slerp(_qb, u).toArray();
        } else {
            const p = at(k, [0, 0, 0]);
            const q = at(k + 1, [0, 0, 0]);
            for (let j = 0; j < 3; j++) a[j] = p[j] + (q[j] - p[j]) * u;
        }
    }
    if (c.path === 'rotation') target.quaternion.fromArray(a);
    else if (c.path === 'translation') target.position.fromArray(a);
    else if (c.path === 'scale') target.scale.fromArray(a);
};

// ------------------------------------------------------------------ one source file

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

const loadSource = (file) => {
    const g = readGlb(file);
    const { nodes, root } = buildNodes(g);
    const map = mapHumanoid(nodes);
    const has = (b) => !!map[b];
    for (const need of ['hips', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'rightUpperLeg', 'rightLowerLeg', 'rightFoot', 'leftUpperArm', 'rightUpperArm', 'head']) {
        if (!has(need)) throw new Error(`${path.basename(file)}: could not find the ${need} bone`);
    }
    // World transforms of the mapped bones, turned into the character frame (facing +Z).
    const facing = new THREE.Quaternion();
    const world = () => {
        root.updateMatrixWorld(true);
        const out = {};
        for (const b of BONES) {
            const o = map[b];
            if (!o) continue;
            const q = new THREE.Quaternion();
            const p = new THREE.Vector3();
            o.matrixWorld.decompose(p, q, _s);
            out[b] = { q: q.premultiply(facing), p: p.applyQuaternion(facing) };
        }
        return out;
    };
    toRest(nodes);
    let rest = world();
    // Which way does it face? The toes are ahead of the ankles.
    const toe = (s) => rest[`${s}Toes`]?.p || rest[`${s}Foot`].p.clone().add(new THREE.Vector3(0, -0.05, 0.1));
    const ahead = toe('left').z - rest.leftFoot.p.z + toe('right').z - rest.rightFoot.p.z;
    if (ahead < 0) {
        facing.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
        rest = world();
    }
    if (rest.leftUpperLeg.p.x < rest.rightUpperLeg.p.x) console.warn(`${path.basename(file)}: the left leg is on the right; are the bone names mirrored?`);
    const ground = Math.min(rest.leftFoot.p.y, rest.rightFoot.p.y, rest.leftToes?.p.y ?? 1e9, rest.rightToes?.p.y ?? 1e9);
    const hipsHeight = rest.hips.p.y - Math.min(0, ground);
    const reference = referencePose(rest);
    // Exporters may write "Armature|Walk_Loop" or "Walk_Loop.001"; match on the plain name.
    const clips = (g.json.animations || []).map((a, i) => ({
        name: (a.name || `clip${i}`).replace(/^.*\|/, '').replace(/\.\d{3}$/, '').trim(),
        index: i,
    }));
    return { g, nodes, root, map, has, world, rest, reference, hipsHeight, clips, file };
};

// ------------------------------------------------------------------ baking one clip

const _d = new THREE.Quaternion();

const bakeClip = (src, clipIndex, want) => {
    const anim = src.g.json.animations[clipIndex];
    const chans = channelsOf(src.g, anim);
    const nodeOf = (i) => src.nodes[i];
    let t0 = Infinity;
    let t1 = -Infinity;
    for (const c of chans) {
        t0 = Math.min(t0, c.times[0]);
        t1 = Math.max(t1, c.times[c.times.length - 1]);
    }
    const duration = Math.max(1 / FPS, t1 - t0);
    const n = want.loop ? Math.max(2, Math.round(duration * FPS)) : Math.max(1, Math.ceil(duration * FPS - 1e-6));
    const frames = n + 1;
    const rot = BONES.map(() => new Float32Array(frames * 4));
    const hips = new Float32Array(frames * 3);
    const feet = { left: [], right: [] };
    const inv = {};
    for (const b of BONES) if (src.reference[b]) inv[b] = src.reference[b].clone().invert();

    for (let k = 0; k < frames; k++) {
        const t = t0 + (want.loop ? (k / n) * duration : Math.min(duration, k / FPS));
        toRest(src.nodes);
        for (const c of chans) sampleChannel(c, t, nodeOf(c.node));
        const w = src.world();
        // How far each bone has turned from the reference pose, in the character frame.
        const delta = {};
        for (const b of BONES) {
            if (w[b]) delta[b] = w[b].q.clone().multiply(inv[b]);
            else {
                const p = presentParent(b, (x) => !!delta[x]);
                delta[b] = p ? delta[p] : new THREE.Quaternion();
            }
        }
        BONES.forEach((b, i) => {
            const parent = PARENT[b];
            const q = parent ? _d.copy(delta[parent]).invert().multiply(delta[b]) : _d.copy(delta[b]);
            // Keep each track on one side of the quaternion sphere, so it interpolates the short way.
            if (k > 0) {
                const o = (k - 1) * 4;
                const r = rot[i];
                if (r[o] * q.x + r[o + 1] * q.y + r[o + 2] * q.z + r[o + 3] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
            }
            q.toArray(rot[i], k * 4);
        });
        w.hips.p.toArray(hips, k * 3);
        for (const s of ['left', 'right']) feet[s].push({ ankle: w[`${s}Foot`].p.clone(), toe: (w[`${s}Toes`] || w[`${s}Foot`]).p.clone() });
    }

    const H = src.hipsHeight;
    const info = { from: `${path.basename(src.file)}: ${anim.name}`, loop: !!want.loop, duration: want.loop ? duration : n / FPS };
    if (want.loop) {
        // A loop must end where it starts. Take out any drift across the ground (root motion),
        // and note how fast it went: that is the speed the clip is meant to be played at.
        const dx = hips[n * 3] - hips[0];
        const dz = hips[n * 3 + 2] - hips[2];
        const drift = Math.hypot(dx, dz);
        for (let k = 0; k <= n; k++) {
            hips[k * 3] -= (dx * k) / n;
            hips[k * 3 + 2] -= (dz * k) / n;
            for (const s of ['left', 'right']) {
                feet[s][k].ankle.x -= (dx * k) / n;
                feet[s][k].ankle.z -= (dz * k) / n;
                feet[s][k].toe.x -= (dx * k) / n;
                feet[s][k].toe.z -= (dz * k) / n;
            }
        }
        if (drift > 0.05 * H) info.rootSpeed = drift / duration;
    }
    // Hips relative to the rest pose, in units of hips height, so it fits any body.
    const rh = src.rest.hips.p;
    for (let k = 0; k < frames; k++) {
        hips[k * 3] = (hips[k * 3] - rh.x) / H;
        hips[k * 3 + 1] = (hips[k * 3 + 1] - rh.y) / H;
        hips[k * 3 + 2] = (hips[k * 3 + 2] - rh.z) / H;
    }

    if (want.gait) Object.assign(info, gaitOf(src, feet, n, duration));
    if (process.env.BAKE_DEBUG === want.name) {
        for (let k = 0; k <= n; k++) {
            const f = (s) => `${feet[s][k].ankle.y.toFixed(3)} ${feet[s][k].toe.y.toFixed(3)} z${feet[s][k].ankle.z.toFixed(3)}/${feet[s][k].toe.z.toFixed(3)}`;
            console.log(`${k} hips y${(hips[k * 3 + 1] * H + rh.y).toFixed(3)} z${(hips[k * 3 + 2] * H + rh.z).toFixed(3)} | L ${f('left')} | R ${f('right')}`);
        }
    }
    let start = 0;
    if (want.gait && info.contacts) start = Math.round(info.contacts.left[0][0] * n) % n;
    if (start) {
        // Start on the left foot's footfall, so walk, jog and sprint can be blended in step.
        const turn = (arr, size) => {
            const copy = arr.slice(0, n * size);
            for (let k = 0; k < n; k++) for (let j = 0; j < size; j++) arr[k * size + j] = copy[((k + start) % n) * size + j];
            for (let j = 0; j < size; j++) arr[n * size + j] = arr[j];
        };
        rot.forEach((r) => turn(r, 4));
        turn(hips, 3);
        // Sign continuity across the new seam.
        for (const r of rot) {
            for (let k = 1; k <= n; k++) {
                const o = k * 4;
                if (r[o] * r[o - 4] + r[o + 1] * r[o - 3] + r[o + 2] * r[o - 2] + r[o + 3] * r[o - 1] < 0) for (let j = 0; j < 4; j++) r[o + j] = -r[o + j];
            }
        }
        const shift = start / n;
        for (const s of ['left', 'right']) info.contacts[s] = info.contacts[s].map(([a, b]) => [(a - shift + 1) % 1, (b - shift + 1) % 1]);
    }
    if (want.loop) {
        // Close the loop exactly.
        for (const r of rot) {
            const sign = r[0] * r[n * 4] + r[1] * r[n * 4 + 1] + r[2] * r[n * 4 + 2] + r[3] * r[n * 4 + 3] < 0 ? -1 : 1;
            for (let j = 0; j < 4; j++) r[n * 4 + j] = r[j] * sign;
        }
        for (let j = 0; j < 3; j++) hips[n * 3 + j] = hips[j];
    }
    return { name: want.name, info, frames, rot, hips };
};

// When each foot is on the ground, and how fast the ground goes by under it.
const gaitOf = (src, feet, n, duration) => {
    const H = src.hipsHeight;
    const out = { contacts: {} };
    const speeds = [];
    for (const s of ['left', 'right']) {
        const restA = src.rest[`${s}Foot`].p.y;
        const restT = (src.rest[`${s}Toes`] || src.rest[`${s}Foot`]).p.y;
        const lift = feet[s].map((f) => Math.min(f.ankle.y - restA, f.toe.y - restT));
        const low = Math.min(...lift);
        const on = lift.map((h) => h < low + 0.04 * H);
        // Ground speed: how fast the planted foot slides back under the treadmill.
        for (let k = 0; k < n; k++) {
            if (on[k] && on[k + 1]) {
                const f0 = feet[s][k];
                const f1 = feet[s][k + 1];
                const a = f0.ankle.y - restA < f0.toe.y - restT ? 'ankle' : 'toe';
                speeds.push((f0[a].z - f1[a].z) / (duration / n));
            }
        }
        const spans = [];
        for (let k = 0; k < n; k++) {
            if (on[k] && !on[(k - 1 + n) % n]) {
                let e = k;
                while (on[(e + 1) % n] && e - k < n) e++;
                spans.push([k / n, ((e + 1) % n) / n]);
            }
        }
        out.contacts[s] = spans.length ? spans : [[0, 0]];
    }
    speeds.sort((a, b) => a - b);
    const median = speeds.length ? speeds[Math.floor(speeds.length / 2)] : 0;
    out.speed = median > 0.05 ? median : 0;
    return out;
};

// ------------------------------------------------------------------ writing the result

const writeGlb = (file, clips, rest, hipsHeight, credits) => {
    const json = {
        asset: { version: '2.0', generator: 'frontend/scripts/bake-village-motions.mjs' },
        scene: 0,
        scenes: [{ nodes: [0] }],
        nodes: [],
        animations: [],
        accessors: [],
        bufferViews: [],
        buffers: [],
        extras: { hipsHeight, credits, clips: {} },
    };
    const chunks = [];
    let length = 0;
    const view = (bytes) => {
        while (length % 4) {
            chunks.push(Buffer.alloc(1));
            length++;
        }
        json.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.length });
        chunks.push(bytes);
        length += bytes.length;
        return json.bufferViews.length - 1;
    };
    const accessor = (a) => {
        json.accessors.push(a);
        return json.accessors.length - 1;
    };
    // A skeleton to hang the animations on: the canonical humanoid in its T-pose (for viewers).
    BONES.forEach((b) => {
        const p = PARENT[b];
        const at = rest[b]?.p || new THREE.Vector3();
        const from = p && rest[p] ? rest[p].p : new THREE.Vector3();
        json.nodes.push({ name: b, translation: at.clone().sub(from).toArray().map((v) => +v.toFixed(5)) });
    });
    BONES.forEach((b, i) => {
        const p = PARENT[b];
        if (p != null) (json.nodes[BONES.indexOf(p)].children ||= []).push(i);
    });

    for (const c of clips) {
        const n = c.frames;
        const times = new Float32Array(n);
        for (let k = 0; k < n; k++) times[k] = c.info.loop ? (k / (n - 1)) * c.info.duration : Math.min(c.info.duration, k / FPS);
        const input = accessor({ bufferView: view(Buffer.from(times.buffer)), componentType: 5126, count: n, type: 'SCALAR', min: [times[0]], max: [times[n - 1]] });
        const one = accessor({ bufferView: view(Buffer.from(new Float32Array([0]).buffer)), componentType: 5126, count: 1, type: 'SCALAR', min: [0], max: [0] });
        const anim = { name: c.name, channels: [], samplers: [] };
        c.rot.forEach((r, i) => {
            let constant = true;
            for (let k = 1; k < n && constant; k++) for (let j = 0; j < 4; j++) if (Math.abs(r[k * 4 + j] - r[j]) > 2e-4) constant = false;
            if (constant && Math.abs(Math.abs(r[3]) - 1) < 1e-4) return; // never turns: leave it out
            const count = constant ? 1 : n;
            const q = new Int16Array(count * 4);
            for (let k = 0; k < count * 4; k++) q[k] = Math.round(Math.max(-1, Math.min(1, r[k])) * 32767);
            const output = accessor({ bufferView: view(Buffer.from(q.buffer)), componentType: 5122, normalized: true, count, type: 'VEC4' });
            anim.samplers.push({ input: constant ? one : input, output, interpolation: 'LINEAR' });
            anim.channels.push({ sampler: anim.samplers.length - 1, target: { node: i, path: 'rotation' } });
        });
        const hp = new Float32Array(c.hips);
        const output = accessor({ bufferView: view(Buffer.from(hp.buffer)), componentType: 5126, count: n, type: 'VEC3' });
        anim.samplers.push({ input, output, interpolation: 'LINEAR' });
        anim.channels.push({ sampler: anim.samplers.length - 1, target: { node: 0, path: 'translation' } });
        anim.extras = c.info;
        json.animations.push(anim);
        json.extras.clips[c.name] = c.info;
    }
    const bin = Buffer.concat(chunks);
    const padded = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
    json.buffers.push({ byteLength: padded.length });
    let js = Buffer.from(JSON.stringify(json));
    js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
    const head = Buffer.alloc(12);
    head.writeUInt32LE(0x46546c67, 0);
    head.writeUInt32LE(2, 4);
    head.writeUInt32LE(12 + 8 + js.length + 8 + padded.length, 8);
    const jh = Buffer.alloc(8);
    jh.writeUInt32LE(js.length, 0);
    jh.writeUInt32LE(0x4e4f534a, 4);
    const bh = Buffer.alloc(8);
    bh.writeUInt32LE(padded.length, 0);
    bh.writeUInt32LE(0x004e4942, 4);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.concat([head, jh, js, bh, padded]));
};

// ------------------------------------------------------------------ main

const main = () => {
    const args = process.argv.slice(2);
    const list = args.includes('--list');
    const outAt = args.indexOf('--out');
    const setAt = args.indexOf('--set');
    const set = setAt >= 0 ? args[setAt + 1] : 'motions';
    if (!SETS[set]) {
        console.error(`no set called ${set}: ${Object.keys(SETS).join(', ')}`);
        process.exit(1);
    }
    const out = outAt >= 0 ? args[outAt + 1] : path.join(path.dirname(new URL(import.meta.url).pathname), `../public/village/anim/${set}.glb`);
    const valueAt = new Set([outAt + 1, setAt + 1, args.indexOf('--credit') + 1].filter((i) => i > 0));
    const files = args.filter((a, i) => !a.startsWith('--') && !valueAt.has(i));
    if (!files.length) {
        console.error('usage: node scripts/bake-village-motions.mjs <library .glb> [...] [--set motions|activities] [--out file] [--credit text] [--list] [--all]');
        process.exit(1);
    }
    const sources = files.map(loadSource);
    for (const s of sources) {
        console.log(`\n${path.basename(s.file)}: hips ${s.hipsHeight.toFixed(3)} m above the ground`);
        console.log('  bones:', BONES.filter((b) => s.map[b]).map((b) => `${b}=${s.map[b].name}`).join(', '));
        const missing = BONES.filter((b) => !s.map[b]);
        if (missing.length) console.log('  not found:', missing.join(', '));
        if (list) console.log('  clips:', s.clips.map((c) => c.name).join(', '));
    }
    if (list) return;
    const baked = [];
    const wants = args.includes('--all') ? sources.flatMap((s) => s.clips.map((c) => ({ name: c.name, from: [new RegExp(`^${c.name.replace(/[^\w]/g, '.')}$`)], loop: /loop/i.test(c.name) }))) : SETS[set];
    for (const want of wants) {
        let hit = null;
        for (const re of want.from) {
            for (const s of sources) {
                const c = s.clips.find((x) => re.test(x.name));
                if (c) {
                    hit = { s, c };
                    break;
                }
            }
            if (hit) break;
        }
        if (!hit) {
            console.log(`- ${want.name}: not in these files`);
            continue;
        }
        const clip = bakeClip(hit.s, hit.c.index, want);
        baked.push(clip);
        const i = clip.info;
        console.log(`+ ${want.name} <- ${i.from} (${i.duration.toFixed(2)} s${i.speed ? `, ${i.speed.toFixed(2)} m/s` : ''}${i.rootSpeed ? `, root ${i.rootSpeed.toFixed(2)} m/s` : ''})`);
    }
    const first = sources[0];
    // Credit the packs the clips came from: --credit "..." overrides the guess from the file names.
    const creditAt = args.indexOf('--credit');
    const packs = [...new Set(baked.map((c) => (/(ual|library)[\s_-]*2/i.test(c.info.from.split(':')[0]) ? 'Universal Animation Library 2' : 'Universal Animation Library')))].sort();
    const credits = creditAt >= 0 ? args[creditAt + 1] : `${packs.join(' and ')} (Standard), by Quaternius, CC0 1.0: https://quaternius.com`;
    console.log(`credit: ${credits}`);
    writeGlb(out, baked, first.rest, first.hipsHeight, credits);
    console.log(`\nwrote ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB, ${baked.length} clips)`);
};

main();
