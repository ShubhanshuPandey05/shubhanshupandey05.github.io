import * as THREE from 'three';
import { designFor, fieldFor, materialAt } from './body';
import { surfaceNets } from './mesher';
import { moveBody, newMotion2 } from './motion';

/*
 * A person made in code, in a soft, rounded animated-film style: the figure from body.js
 * is turned into two smooth skinned meshes (the body, and a finer one for the head and
 * hair), given big expressive eyes with eyelids that blink, eyebrows and a mouth that
 * smiles, and moved by a skeleton of 25 bones posed every frame by motion.js.
 */

const BONES = [
    'hips',
    'spine',
    'chest',
    'neck',
    'head',
    ...['left', 'right'].flatMap((s) => ['Shoulder', 'UpperArm', 'LowerArm', 'Hand', 'Fingers', 'UpperLeg', 'LowerLeg', 'Foot', 'Toes'].map((b) => `${s}${b}`)),
];

const hash = (x, y, z) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
};

export const BODY_BOX = [-0.75, 0, -0.3, 0.75, 1.56, 0.34];
export const HEAD_BOX = [-0.2, 1.495, -0.23, 0.2, 1.96, 0.24];

export const buildGeometry = (design, which, box, cell, desc) => {
    const sdf = fieldFor(design, which);
    const { position, normal, index } = surfaceNets(sdf, box, cell);
    const n = position.length / 3;
    const color = new Float32Array(n * 3);
    const skinIndex = new Uint16Array(n * 4);
    const skinWeight = new Float32Array(n * 4);
    const pattern = new Float32Array(n);
    const c = new THREE.Color();
    const skinCol = new THREE.Color(desc.skin);
    const beardCol = new THREE.Color(desc.beardColor || desc.hair);
    for (let v = 0; v < n; v++) {
        const x = position[v * 3];
        const y = position[v * 3 + 1];
        const z = position[v * 3 + 2];
        const m = materialAt(design, which, x, y, z);
        c.set(m.color);
        // A short beard and moustache, as darker stubble on the skin.
        if (which === 'head' && desc.beard && m.color === desc.skin) {
            // Test against the face before it was scaled up.
            const HS = design.headScale;
            const hc = design.headCenter;
            const x0 = x;
            const y0 = y;
            const z0 = z;
            const ux = hc[0] + (x0 - hc[0]) / HS;
            const uy = hc[1] + (y0 - hc[1]) / HS;
            const uz = hc[2] + (z0 - hc[2]) / HS;
            const [xx, yy, zz] = [ux, uy, uz];
            void xx;
            // Smooth masks, so the beard's edge is soft.
            const ss = (e0, e1, v) => {
                const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
                return t * t * (3 - 2 * t);
            };
            const below = 1 - ss(1.6, 1.618, yy); // under the cheekbones
            const front = ss(-0.03, 0.0, zz);
            const lipsAway = 1 - (1 - ss(0.006, 0.011, Math.abs(yy - 1.577))) * (1 - ss(0.026, 0.034, Math.abs(ux)));
            const cheekClear = 1 - (ss(1.59, 1.61, yy) * (1 - ss(0.045, 0.07, Math.abs(ux)))) * ss(0.05, 0.07, zz);
            const sideburn = ss(1.6, 1.61, yy) * (1 - ss(1.655, 1.67, yy)) * ss(0.072, 0.082, Math.abs(ux)) * (1 - ss(0.03, 0.06, zz));
            const moustache = ss(1.581, 1.585, yy) * (1 - ss(1.594, 1.6, yy)) * (1 - ss(0.03, 0.038, Math.abs(ux))) * ss(0.08, 0.09, zz);
            const neckClear = ss(1.525, 1.545, yy);
            let k = Math.max(below * front * lipsAway * cheekClear, sideburn, moustache) * neckClear;
            k *= desc.beard * (0.82 + 0.18 * hash(x * 400, y * 400, z * 400));
            if (k > 0.01) c.copy(skinCol).lerp(beardCol, Math.min(0.92, k));
        }
        if (m.color === desc.top?.color && desc.top?.checks) pattern[v] = 1;
        color[v * 3] = c.r;
        color[v * 3 + 1] = c.g;
        color[v * 3 + 2] = c.b;
        // Bones: the strongest four, and never the other side's limb.
        const w = m.weights;
        if (which === 'head') {
            const toNeck = Math.min(1, Math.max(0, (1.545 - y) / 0.03));
            for (const k of Object.keys(w)) delete w[k];
            w.head = 1 - toNeck;
            w.neck = toNeck;
        } else {
            for (const k of Object.keys(w)) {
                if ((k.startsWith('left') && x < -0.02) || (k.startsWith('right') && x > 0.02)) w[k] = 0;
            }
            // The neck above the collar moves with the neck.
            if (y > 1.47) {
                w.neck = Math.max(w.neck || 0, 1);
            }
        }
        const top = Object.entries(w)
            .filter(([, val]) => val > 0.001)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4);
        let sum = 0;
        for (const [, val] of top) sum += val;
        if (!top.length) top.push(['chest', 1]), (sum = 1);
        top.forEach(([bone, val], i) => {
            skinIndex[v * 4 + i] = BONES.indexOf(bone);
            skinWeight[v * 4 + i] = val / sum;
        });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(position, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    g.setAttribute('color', new THREE.BufferAttribute(color, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
    g.setAttribute('aPattern', new THREE.BufferAttribute(pattern, 1));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    return g;
};

// Soft skin and cloth: standard shading with a warm rim of light, and checks on a checked jacket.
const skinMaterial = () => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0 });
    m.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader
            .replace('#include <common>', '#include <common>\nattribute float aPattern;\nvarying float vPattern;\nvarying vec3 vRest;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPattern = aPattern;\nvRest = position;');
        sh.fragmentShader = sh.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying float vPattern;\nvarying vec3 vRest;')
            .replace(
                '#include <color_fragment>',
                `#include <color_fragment>
                if (vPattern > 0.5) {
                    vec2 q = abs(fract(vec2(vRest.x + vRest.z * 0.3, vRest.y) * 22.0) - 0.5);
                    float line = 1.0 - smoothstep(0.38, 0.46, max(q.x, q.y));
                    diffuseColor.rgb *= 1.0 - (1.0 - line) * 0.28;
                }`
            )
            .replace(
                '#include <emissivemap_fragment>',
                `#include <emissivemap_fragment>
                float rim = pow(1.0 - max(dot(normalize(vViewPosition), normal), 0.0), 3.0);
                totalEmissiveRadiance += diffuseColor.rgb * rim * 0.35 + vec3(1.0, 0.85, 0.7) * rim * 0.06;`
            );
    };
    return m;
};

const eyeTexture = (iris) => {
    const s = 256;
    const cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const g = cv.getContext('2d');
    g.fillStyle = '#fbf9f6';
    g.fillRect(0, 0, s, s);
    // The iris and pupil sit at the front of the eyeball (the texture's centre maps to +Z).
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.2;
    const grd = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    grd.addColorStop(0, iris);
    grd.addColorStop(0.75, iris);
    grd.addColorStop(1, '#1c120c');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#0b0807';
    g.beginPath();
    g.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
    g.fill();
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
};

// A sphere whose texture's centre faces +Z.
const eyeballGeometry = (r) => {
    const g = new THREE.SphereGeometry(r, 24, 18);
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / r;
        const y = p.getY(i) / r;
        const z = p.getZ(i) / r;
        // Project from the front: a dome mapping that keeps the iris round.
        const a = Math.acos(Math.max(-1, Math.min(1, z))) / Math.PI; // 0 at the front
        const l = Math.hypot(x, y) || 1;
        uv.setXY(i, 0.5 + (x / l) * a * 0.9, 0.5 + (y / l) * a * 0.9);
    }
    return g;
};

const sunglasses = () => {
    const g = new THREE.Group();
    const lensMat = new THREE.MeshStandardMaterial({ color: '#cfe6f2', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#17181b', roughness: 0.4 });
    for (const s of [-1, 1]) {
        const lens = new THREE.Mesh(new THREE.CircleGeometry(1, 24), lensMat);
        lens.scale.set(0.031, 0.024, 1);
        lens.position.set(s * 0.04, 0, 0.002);
        g.add(lens);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 5, 24), frameMat);
        rim.scale.set(0.031, 0.024, 0.02);
        rim.position.set(s * 0.04, 0, 0.003);
        g.add(rim);
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.005, 0.11), frameMat);
        temple.position.set(s * 0.083, 0.008, -0.052);
        g.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.005, 0.005), frameMat);
    bridge.position.set(0, 0.01, 0.004);
    g.add(bridge);
    return g;
};

export class Person {
    constructor(desc, opts = {}) {
        this.desc = desc;
        const design = designFor(desc);
        this.design = design;
        const J = design.skeleton.joints;
        this.armAngle = design.skeleton.armAngle;
        const t0 = performance.now();
        // A baked mesh when there is one; otherwise sculpt it here (slow: a few seconds).
        const bodyGeo = opts.geometry?.body || buildGeometry(design, 'body', BODY_BOX, opts.cell || 0.0095, desc);
        const headGeo = opts.geometry?.head || buildGeometry(design, 'head', HEAD_BOX, opts.headCell || 0.005, desc);
        this.buildMs = Math.round(performance.now() - t0);

        // Skeleton, every bone aligned with the world in the rest pose.
        const bones = {};
        for (const name of BONES) {
            const [x, y, z, parent] = J[name];
            const b = new THREE.Bone();
            b.name = name;
            if (parent) {
                const [px, py, pz] = J[parent];
                b.position.set(x - px, y - py, z - pz);
                bones[parent].add(b);
            } else b.position.set(x, y, z);
            bones[name] = b;
        }
        this.bones = bones;
        const skeleton = new THREE.Skeleton(BONES.map((n) => bones[n]));
        const mat = skinMaterial();
        this.material = mat;
        const body = new THREE.SkinnedMesh(bodyGeo, mat);
        const head = new THREE.SkinnedMesh(headGeo, mat);
        this.figure = new THREE.Group();
        this.figure.add(bones.hips);
        body.add(new THREE.Group());
        this.figure.add(body, head);
        this.figure.updateMatrixWorld(true);
        body.bind(skeleton);
        head.bind(skeleton);
        body.frustumCulled = head.frustumCulled = false;
        this.meshes = [body, head];
        this.tris = (bodyGeo.index.count + headGeo.index.count) / 3;

        // Face: eyes that look about, lids that blink, brows and a mouth.
        const H = J.head;
        const rel = (x, y, z) => new THREE.Vector3(x - H[0], y - H[1], z - H[2]);
        this.eyes = [];
        const eyeMat = new THREE.MeshStandardMaterial({ map: eyeTexture(desc.eyes || '#5a3a22'), roughness: 0.25 });
        const lidMat = new THREE.MeshStandardMaterial({ color: desc.skin, roughness: 0.7 });
        const r = design.eyeR;
        for (const [x, y, z] of design.eyes) {
            const eye = new THREE.Mesh(eyeballGeometry(r * 0.97), eyeMat);
            eye.position.copy(rel(x, y, z));
            bones.head.add(eye);
            const shine = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
            shine.position.copy(rel(x + r * 0.32, y + r * 0.38, z + r * 0.88));
            bones.head.add(shine);
            const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), lidMat);
            lid.position.copy(eye.position);
            bones.head.add(lid);
            const lashes = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, r * 0.07, 4, 20, Math.PI), new THREE.MeshStandardMaterial({ color: '#1b1411', roughness: 0.8 }));
            lid.add(lashes);
            lashes.rotation.set(Math.PI / 2, 0, 0);
            this.eyes.push({ eye, lid, shine, x });
        }
        const browMat = new THREE.MeshStandardMaterial({ color: desc.brows || desc.hair, roughness: 0.9 });
        this.brows = design.eyes.map(([x, y, z]) => {
            const g = new THREE.CapsuleGeometry(0.0055 * design.headScale, 0.03 * design.headScale, 3, 8);
            g.rotateZ(Math.PI / 2);
            const m = new THREE.Mesh(g, browMat);
            m.position.copy(rel(x * 1.03, y + r * 1.25, z + r * 0.72));
            m.rotation.set(0, Math.sign(x) * 0.25, Math.sign(x) * -0.1);
            bones.head.add(m);
            m.userData.base = m.position.y;
            return m;
        });
        const mouthCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.019, 0, 0), new THREE.Vector3(0, -0.006, 0.004), new THREE.Vector3(0.019, 0, 0));
        this.mouth = new THREE.Mesh(new THREE.TubeGeometry(mouthCurve, 12, 0.0022, 5, false), new THREE.MeshStandardMaterial({ color: '#6b2e2a', roughness: 0.6 }));
        const HS = design.headScale;
        const hc = design.headCenter;
        const grown = (x, y, z) => rel(hc[0] + (x - hc[0]) * HS, hc[1] + (y - hc[1]) * HS, hc[2] + (z - hc[2]) * HS);
        this.mouth.position.copy(grown(0, 1.574, 0.104));
        this.mouth.scale.setScalar(HS);
        this.mouthScale = HS;
        bones.head.add(this.mouth);
        if (desc.glasses) {
            const gl = sunglasses();
            gl.position.copy(rel(0, design.eyes[0][1] + 0.002, design.eyes[0][2] + r + 0.012));
            gl.scale.setScalar(HS);
            bones.head.add(gl);
            this.glasses = gl;
        }

        // The whole figure is scaled to the asked-for height and pivots at the hips for swimming and flying.
        this.root = new THREE.Group();
        this.body = new THREE.Group();
        const scale = (desc.height || 1.76) / 1.86;
        this.scale = scale;
        this.hipsRest = J.hips[1] * scale;
        this.body.position.y = this.hipsRest;
        this.figure.position.y = -J.hips[1];
        this.figure.scale.setScalar(1);
        const sc = new THREE.Group();
        sc.scale.setScalar(scale);
        sc.add(this.figure);
        this.body.add(sc);
        this.root.add(this.body);
        this.hipsPos = bones.hips.position.clone();

        this.motion = newMotion2();
        this.blink = 0;
        this.blinkIn = 1 + Math.random() * 3;
        this.smile = 0;
        this.lookAt = null;
        this.eyeYaw = 0;
        this.eyePitch = 0;
        this.firstPerson = false;
    }

    setFirstPerson(on) {
        this.firstPerson = on;
        this.root.visible = !on;
    }

    setOutfit() {
        /* one outfit each */
    }

    settle() {
        /* no springs to reset */
    }

    animate(dt, s) {
        this.apply(dt, moveBody(this.motion, dt, s), s);
    }

    // Puts the bones into a pose (the fields of newPose in character.js, plus optional extras).
    apply(dt, P, s = {}) {
        const b = this.bones;
        const set = (bone, x, y, z, order = 'XYZ') => {
            b[bone].rotation.set(x || 0, y || 0, z || 0, order);
        };
        b.hips.position.set(this.hipsPos.x + (P.hipsX || 0) / this.scale, this.hipsPos.y + (P.hipsY || 0) / this.scale, this.hipsPos.z);
        set('hips', P.hipsPitch || 0, P.hipsYaw || 0, P.hipsRoll || 0, 'YXZ');
        set('spine', (P.spineX || 0) * 0.55, (P.spineY || 0) * 0.5, (P.spineZ || 0) * 0.5, 'YXZ');
        set('chest', (P.spineX || 0) * 0.45 + (P.chestX || 0), (P.spineY || 0) * 0.5 + (P.chestY || 0), (P.spineZ || 0) * 0.5, 'YXZ');
        set('neck', (P.neckX || 0) * 0.45, (P.neckY || 0) * 0.5, 0, 'YXZ');
        set('head', (P.neckX || 0) * 0.55 + (P.headX || 0), (P.neckY || 0) * 0.5 + (P.headY || 0), P.headZ || 0, 'YXZ');
        const names = ['right', 'left'];
        for (let i = 0; i < 2; i++) {
            const n = names[i];
            const L = P.legs[i];
            set(`${n}UpperLeg`, -L.hip, L.twist || 0, L.hipZ || 0);
            set(`${n}LowerLeg`, L.knee, 0, 0);
            // Foot pitch in the world (toes down positive), turned into the ankle's own angle.
            const footWorld = L.footPitch ?? 0;
            set(`${n}Foot`, footWorld + L.hip - L.knee, 0, 0);
            set(`${n}Toes`, -(L.toes || 0), 0, 0);
            const A = P.arms[i];
            const sgn = i === 0 ? 1 : -1;
            const lower = 1.36 - this.armAngle;
            set(`${n}UpperArm`, -A.sh, (A.twist || 0) * sgn, sgn * (lower - A.out));
            set(`${n}LowerArm`, 0, -sgn * A.el, 0);
            set(`${n}Hand`, 0, 0, sgn * (A.wrist ?? 0.08) * 0.5);
            set(`${n}Fingers`, 0, 0, sgn * (A.grip ?? 0.35) * 0.9);
            set(`${n}Shoulder`, 0, 0, sgn * -(A.shrug || 0));
        }
        this.body.position.y = this.hipsRest;
        this.body.rotation.x = P.bodyX || 0;
        this.body.rotation.z = P.bodyZ || 0;

        // The face.
        this.blinkIn -= dt;
        if (this.blinkIn < 0) {
            this.blink = Math.min(1, this.blink + dt * 16);
            if (this.blinkIn < -0.1) this.blinkIn = 2 + Math.random() * 4;
        } else this.blink = Math.max(0, this.blink - dt * 12);
        this.smile += ((s.smile ?? P.smile ?? 0) - this.smile) * Math.min(1, dt * 4);
        const happy = this.smile;
        for (const e of this.eyes) {
            // The upper lid rests a little over the eye and closes for a blink.
            e.lid.rotation.x = -0.9 + this.blink * 2.05 + happy * 0.3;
            e.eye.rotation.set(this.eyePitch, this.eyeYaw, 0);
        }
        for (const br of this.brows) br.position.y = br.userData.base + happy * 0.004 + (P.fidget === 'stretch' ? 0.004 : 0);
        this.mouth.scale.set(this.mouthScale * (1 + happy * 0.25), this.mouthScale * (1 + happy * 2.2), this.mouthScale);
        // Eyes drift where the head looks, with little darts.
        this.eyeYaw += ((P.headY || 0) * 0.3 + Math.sin(this.motion.t * 0.7) * 0.06 - this.eyeYaw) * Math.min(1, dt * 6);
        this.eyePitch += ((P.headX || 0) * 0.2 - this.eyePitch) * Math.min(1, dt * 6);
    }

    // Villagers call this with their own job poses.
    pose(dt, P, s = {}) {
        this.apply(dt, P, s);
    }
}
