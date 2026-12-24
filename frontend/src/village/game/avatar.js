import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { locomotion, newMotion } from './character';
import { Animator, BONE, MASKS, MotionRig, blendPose, getBone, newPoseBuffer, preTurn, setBone, turnBy } from './motion';

/*
 * Anime-style people. The models are VRoid characters whose creators allow this use:
 * see public/village/models/README.md for each one and its creator.
 * They come as VRM files: a skinned glTF with a humanoid skeleton, toon materials,
 * blinking and smiling shapes, and spring bones that let hair and clothes swing.
 *
 * They move with clips from Quaternius's Universal Animation Library (CC0; see
 * public/village/anim/README.md), fitted to each body as it loads (motion.js): standing,
 * walking, jogging and sprinting blend by speed, and jumps, swimming and driving have
 * clips of their own. On top of the clips the body leans into turns and into speeding
 * up, the head looks where it should, planted feet stay where they landed and find the
 * ground on a slope, and left standing a while they fold their arms. Flying, which no
 * clip covers, and everything if the clips fail to load are posed in code.
 */

/*
 * Several villagers can be made from one model file, each dressed in their own colours
 * (dress.js). The file is fetched once, and the copies share its textures: the colours
 * change in each copy's shaders, so a copy costs no more texture memory or decoding.
 */
let sharing = null; // while a shared copy is being parsed: its model's texture cache
class ShareTextures {
    constructor(parser) {
        this.name = 'VILLAGE_share_textures';
        this.parser = parser;
        this.cache = sharing;
    }

    loadTexture(index) {
        if (!this.cache) return null;
        if (!this.cache.has(index)) this.cache.set(index, this.parser.loadTexture(index));
        return this.cache.get(index);
    }
}

let loader = null;
const getLoader = () => {
    if (!loader) {
        loader = new GLTFLoader();
        loader.register((parser) => new VRMLoaderPlugin(parser));
        loader.register((parser) => new ShareTextures(parser));
    }
    return loader;
};

export const modelUrl = (name) => `${import.meta.env.BASE_URL}village/models/${name}.vrm`;

const files = new Map();
const textureCaches = new Map();
const fetchModel = (name) => {
    if (!files.has(name)) {
        const p = new THREE.FileLoader().setResponseType('arraybuffer').loadAsync(modelUrl(name));
        p.catch(() => files.delete(name));
        files.set(name, p);
    }
    return files.get(name);
};

// opts.share: fetch the file once and share its textures with every other copy loaded so.
export const loadVrm = async (name, opts = {}) => {
    let gltf;
    if (opts.share) {
        const data = await fetchModel(name);
        if (!textureCaches.has(name)) textureCaches.set(name, new Map());
        // The loader makes its plugins as parsing starts, before this returns.
        sharing = textureCaches.get(name);
        let parsed;
        try {
            parsed = getLoader().parseAsync(data, modelUrl(name).replace(/[^/]*$/, ''));
        } finally {
            sharing = null;
        }
        gltf = await parsed;
    } else gltf = await getLoader().loadAsync(modelUrl(name));
    const vrm = gltf.userData.vrm;
    if (!vrm) throw new Error(`${name} is not a VRM`);
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.combineSkeletons?.(gltf.scene);
    VRMUtils.rotateVRM0(vrm);
    vrm.scene.traverse((o) => {
        if (o.isMesh) {
            o.frustumCulled = false;
            o.castShadow = false;
        }
    });
    return vrm;
};

const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'];
const JOINTS = ['Proximal', 'Intermediate', 'Distal'];
const FINGER_BONES = { left: [], right: [] };
for (const side of ['left', 'right']) {
    for (const f of FINGERS) {
        for (const j of f === 'Thumb' ? ['Metacarpal', 'Proximal', 'Distal'] : JOINTS) FINGER_BONES[side].push({ b: BONE[`${side}${f}${j}`], thumb: f === 'Thumb' });
    }
}

const sunglasses = () => {
    const g = new THREE.Group();
    const lensMat = new THREE.MeshToonMaterial({ color: '#101318', emissive: '#0c1830', emissiveIntensity: 0.35 });
    const frameMat = new THREE.MeshToonMaterial({ color: '#1d1d1f' });
    const lensGeo = new THREE.CircleGeometry(1, 20);
    lensGeo.scale(0.034, 0.024, 1);
    for (const s of [-1, 1]) {
        const lens = new THREE.Mesh(lensGeo, lensMat);
        lens.position.set(s * 0.034, 0, 0);
        lens.rotation.y = s * 0.12;
        g.add(lens);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 4, 20), frameMat);
        rim.scale.set(0.034, 0.024, 0.03);
        rim.position.copy(lens.position);
        rim.rotation.y = lens.rotation.y;
        g.add(rim);
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.005, 0.1), frameMat);
        temple.position.set(s * 0.07, 0.006, -0.05);
        g.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), frameMat);
    bridge.position.set(0, 0.012, 0.002);
    g.add(bridge);
    return g;
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, x) => {
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
};
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

/*
 * A pose made in code (see newPose in character.js) as rotations of this body's
 * normalized bones, the same way the game has always posed people by hand.
 */
const procedural = (P, out, hipsRest) => {
    const set = (name, x, y, z) => setBone(out, BONE[name], _q.setFromEuler(_e.set(x, y, z)));
    out.q.fill(0);
    for (let o = 3; o < out.q.length; o += 4) out.q[o] = 1;
    const legNames = ['right', 'left'];
    for (let i = 0; i < 2; i++) {
        const L = P.legs[i];
        const n = legNames[i];
        set(`${n}UpperLeg`, -L.hip, 0, L.hipZ);
        set(`${n}LowerLeg`, L.knee, 0, 0);
        set(`${n}Foot`, clamp(L.hip - L.knee, -0.5, 0.6) * 0.6, 0, 0);
        const A = P.arms[i];
        const sgn = i === 0 ? 1 : -1; // the right arm points to -X
        set(`${n}UpperArm`, -A.sh, A.twist || 0, sgn * (1.32 - A.out));
        set(`${n}LowerArm`, 0, -sgn * A.el, 0);
        set(`${n}Hand`, 0, 0, sgn * (A.wrist ?? 0.08));
        set(`${n}Shoulder`, 0, 0, sgn * 0.05);
    }
    grip(out, 'left', P.arms[1].grip ?? 0.3);
    grip(out, 'right', P.arms[0].grip ?? 0.3);
    set('hips', P.bodyX || 0, 0, P.bodyZ || 0);
    set('spine', P.spineX * 0.45, P.spineY * 0.5, (P.spineZ || 0) * 0.5);
    set('chest', P.spineX * 0.35, P.spineY * 0.5, (P.spineZ || 0) * 0.5);
    set('upperChest', P.spineX * 0.2, 0, 0);
    set('neck', P.neckX * 0.45, P.neckY * 0.5, 0);
    set('head', P.neckX * 0.55, P.neckY * 0.5, 0);
    out.hips[0] = 0;
    out.hips[1] = (P.hipsY || 0) / hipsRest;
    out.hips[2] = 0;
    return out;
};

// Curls the fingers of one hand round a handle (g: 0 open .. 1.2 a tight fist).
const grip = (T, side, g) => {
    const s = side === 'left' ? 1 : -1;
    for (const f of FINGER_BONES[side]) setBone(T, f.b, _q.setFromEuler(f.thumb ? _e.set(0, -s * g * 0.5, 0) : _e.set(0, 0, -s * g * 0.9)));
};

export class Avatar {
    /*
     * vrm: a loaded VRM. opts.height: how tall to make them in metres. opts.glasses: put
     * sunglasses on (the player). opts.motions: the motion library (from loadMotions), if
     * it loaded. opts.style: how this person carries themselves (see STYLE below).
     */
    constructor(vrm, opts = {}) {
        this.vrm = vrm;
        this.root = new THREE.Group();
        this.body = new THREE.Group(); // pitches and rolls about the hips, like the old model
        this.scaler = new THREE.Group();
        this.root.add(this.body);
        this.body.add(this.scaler);
        this.scaler.add(vrm.scene);
        this.motion = newMotion();
        this.blinkIn = 1 + Math.random() * 3;
        this.blink = 0;
        this.smile = 0;
        this.seed = Math.random() * 100;

        const h = vrm.humanoid;
        this.bone = (name) => h.getNormalizedBoneNode(name);
        // Measure in the rest pose.
        vrm.scene.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(vrm.scene);
        const tall = box.max.y - box.min.y;
        const scale = (opts.height || 1.7) / (tall * 0.98);
        this.scaler.scale.setScalar(scale);
        const hips = new THREE.Vector3();
        h.getRawBoneNode('hips').getWorldPosition(hips);
        this.hipsRest = (hips.y - box.min.y) * scale;
        this.body.position.y = this.hipsRest;
        vrm.scene.position.y = -hips.y;
        this.scale = scale;

        this.headMeshes = [];
        vrm.scene.traverse((o) => {
            if (o.isMesh && /face|hair/i.test(o.name + (o.parent?.name || ''))) this.headMeshes.push(o);
        });
        if (opts.glasses) this.addGlasses();
        this.fingers = [];
        for (const side of ['left', 'right']) {
            for (const f of FINGERS) {
                for (const j of JOINTS) {
                    const b = this.bone(`${side}${f}${j}`);
                    if (b) this.fingers.push({ b, side: side === 'left' ? 1 : -1, thumb: f === 'Thumb' });
                }
            }
        }
        this.firstPerson = false;
        this.flip = vrm.meta?.metaVersion === '0' ? -1 : 1;
        this.procT = newPoseBuffer();

        // Clips, if the library loaded.
        this.lib = opts.motions?.clips.idle ? opts.motions : null;
        if (this.lib) {
            this.root.updateMatrixWorld(true);
            this.rig = new MotionRig(vrm, this.scaler, this.hipsRest / scale);
            this.anim = new Animator(this.lib, opts.clips);
            this.style = { ...STYLE.plain, ...(opts.style || {}) };
            const gait = this.anim.gait;
            gait.idleRate = this.style.idleRate;
            gait.cadence = this.style.cadence;
            if (this.style.mirrorIdle && gait.idle) gait.idle = gait.idle.mirrored();
            this.glanceState = { yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, wait: 1 + Math.random() * 3 };
            this.state = { air: false, fall: 0, procW: 0, lean: 0, pitch: 0, ik: 0, lastSpeed: 0, accel: 0, look: 0, lookYaw: 0, still: 0 };
        }
    }

    // Steps are heard where the feet land, when the clips say where that is.
    get stepsByFeet() {
        return !!this.anim?.gait.ok;
    }

    addGlasses() {
        const h = this.vrm.humanoid;
        const head = h.getRawBoneNode('head');
        const le = h.getRawBoneNode('leftEye');
        const re = h.getRawBoneNode('rightEye');
        if (!head || !le || !re) return;
        this.root.updateMatrixWorld(true);
        const a = le.getWorldPosition(new THREE.Vector3());
        const b = re.getWorldPosition(new THREE.Vector3());
        const mid = a.clone().add(b).multiplyScalar(0.5);
        // The eye bones sit deep in the head; the glasses go just behind the tip of the nose.
        let front = mid.z + 0.08 * this.scale;
        for (const m of this.headMeshes) {
            if (!/face/i.test(m.name + (m.parent?.name || ''))) continue;
            const box = new THREE.Box3().setFromObject(m);
            if (Number.isFinite(box.max.z)) front = Math.max(front, box.max.z);
        }
        const g = sunglasses();
        // Anime faces have big eyes set wide, so the glasses are sized to the head, not the eye bones.
        const k = 1.2 * (this.scale / 1.0);
        g.scale.setScalar(k);
        g.position.set(mid.x, mid.y + 0.004 * k, front - 0.02 * k);
        this.root.add(g);
        g.updateMatrixWorld(true);
        head.attach(g);
        this.glasses = g;
        this.headMeshes.push(...g.children);
    }

    // In first person the body is hidden: a camera inside a skinned anime model sees the
    // inside of its collar and hair whichever way it turns.
    setFirstPerson(on) {
        this.firstPerson = on;
        this.vrm.scene.visible = !on;
        if (this.glasses) this.glasses.visible = !on;
    }

    setOutfit() {
        /* one outfit for now */
    }

    /*
     * The player. `s` holds mode (walk, swim, fly, drive), speed (m/s), grounded, vertical
     * speed (vy), turn rate (-1..1), climb, look (head pitch), and ground(x, z, out), which
     * gives the ground's height and normal for the feet. Riding, it may also hold feet (two
     * world points for the ankles: pedals or footrests) and bend (leaning forward to the
     * handlebars, radians). Returns the footfalls this frame (0 left, 1 right) when the
     * clips are in charge of the feet.
     */
    animate(dt, s) {
        if (!this.anim) {
            this.pose(dt, locomotion(this.motion, dt, { ...s, seed: this.seed }), s);
            return null;
        }
        const A = this.anim;
        const st = this.state;
        const mode = s.mode;
        const onFoot = mode === 'walk';
        const grounded = onFoot && s.grounded;
        // Speed on the library's body, which is a different height.
        const k = this.lib.hipsHeight / this.hipsRest;
        A.gait.update(dt, grounded ? s.speed * k : 0);
        A.setGait(grounded ? 1 : 0, 0.18);

        // Jumping and falling.
        const air = onFoot && !s.grounded;
        // The take-off clip starts crouched; the jump has already left the ground, so skip that.
        if (air && !st.air && (s.vy || 0) > 1.5) A.want('jumpStart', 'jumpStart', 1, { layer: 'over', restart: true, once: true, fade: 0.08, at: 0.12 });
        if (air) st.fall = Math.max(st.fall, -(s.vy || 0));
        A.want('air', 'jumpLoop', air ? 1 : 0, { fade: air ? 0.3 : 0.12 });
        if (!air && st.air && onFoot && st.fall > 3.5) A.want('land', 'jumpLand', Math.min(1, st.fall / 7), { layer: 'over', restart: true, once: true, fade: 0.1, rate: 1.15, mask: st.fall > 6 ? null : MASKS.upper });
        if (!air) st.fall = 0;
        st.air = air;

        // Swimming: treading water, or the stroke when moving.
        const swim = mode === 'swim';
        const sw = smooth(0.3, 1.6, s.speed);
        const hasSwim = A.has('swim') && A.has('swimIdle');
        A.want('swim', 'swim', swim && hasSwim ? sw : 0, { fade: 0.35, rate: clamp(0.6 + s.speed * 0.25, 0.7, 1.4) });
        A.want('swimIdle', 'swimIdle', swim && hasSwim ? 1 - sw : 0, { fade: 0.35 });
        // At the wheel or the tiller.
        const sit = mode === 'drive';
        const sitClip = A.has('drive') ? 'drive' : 'sit';
        const hasSit = A.has(sitClip);
        A.want('sit', sitClip, sit && hasSit ? 1 : 0, { fade: 0.3 });

        // Left standing for a while, they fold their arms.
        st.still = grounded && !air && A.gait.moving < 0.05 ? st.still + dt : 0;
        const bored = st.still > 9 ? 1 : 0;
        A.want('fidget', 'foldArms', bored, { layer: 'over', mask: MASKS.arms, fade: bored ? 0.9 : 0.3 });

        // What the clips can't do is posed in code: flying, and anything without a clip.
        const procWant = mode === 'fly' || (swim && !hasSwim) || (sit && !hasSit) || (air && !A.has('jumpLoop')) ? 1 : 0;
        st.procW += clamp(procWant - st.procW, -dt / 0.3, dt / 0.3);
        const P = A.update(dt);
        const T = this.rig.fit(P);
        // Seated where the seats were made for: hips straight down, not back.
        const seated = A.weight('sit');
        if (seated > 0.001) {
            T.hips[0] *= 1 - seated;
            T.hips[1] += (-0.42 / this.hipsRest - T.hips[1]) * seated;
            T.hips[2] *= 1 - seated;
        }
        if (st.procW > 0.001) {
            const legacy = locomotion(this.motion, dt, { ...s, seed: this.seed });
            blendPose(T, procedural(legacy, this.procT, this.hipsRest), st.procW);
        }

        // Lean into turns (as far as a runner would at that speed and turn) and into speeding up.
        const g = 9.81;
        const turnRate = (s.turn || 0) * 3;
        const ground = grounded ? 1 - st.procW : 0;
        const lean = clamp(Math.atan2(s.speed * turnRate, g) * 0.75, -0.32, 0.32) * ground;
        st.lean += (lean - st.lean) * Math.min(1, dt * 6);
        st.accel += ((s.speed - st.lastSpeed) / Math.max(dt, 1e-3) - st.accel) * Math.min(1, dt * 5);
        st.lastSpeed = s.speed;
        const pitch = clamp(st.accel / g, -0.25, 0.3) * 0.5 * ground * smooth(0.5, 2.5, s.speed + Math.abs(st.accel) * 0.3);
        st.pitch += (pitch - st.pitch) * Math.min(1, dt * 5);
        this.leanBody(T, -st.lean, st.pitch);
        // Into a turn the head leads, and looks where the camera looks; standing, it looks about.
        const look = (s.look || 0) * (1 - st.procW);
        const still = (1 - A.gait.moving) * ground;
        const gl = this.glance(dt, still);
        this.lookBy(T, clamp(turnRate * 0.12, -0.35, 0.35) * ground + gl.yaw, look * 0.4 + gl.pitch);
        this.carry(T, 1 - st.procW);
        // On a bicycle or a moped: bent to the handlebars, feet on the pedals or footrests.
        if (sit && s.bend) {
            turnBy(T, BONE.spine, s.bend * 0.55 * seated, 0, 0);
            turnBy(T, BONE.chest, s.bend * 0.45 * seated, 0, 0);
        }
        if (sit && s.feet && seated > 0.01 && !this.firstPerson) this.rig.reachFeet(T, s.feet, seated);

        // Feet on the ground.
        st.ik += ((grounded && s.ground ? 1 : 0) - st.ik) * Math.min(1, dt * 8);
        if (st.ik > 0.01 && s.ground && !this.firstPerson) this.rig.plantFeet(T, s.ground, st.ik, dt, A.gait.planted, A.gait.moving);
        this.finish(dt, T, s);
        return A.gait.footfalls;
    }

    // Tips the whole body about the feet: roll (to its left, positive) and pitch (forward, positive).
    leanBody(T, roll, pitch) {
        if (Math.abs(roll) < 1e-4 && Math.abs(pitch) < 1e-4) return;
        _q.setFromEuler(_e.set(pitch, 0, roll));
        preTurn(T, BONE.hips, _q);
        // Pivot at the soles rather than the hips: move the hips over.
        const h = 1 + T.hips[1];
        T.hips[0] += -Math.sin(roll) * h;
        T.hips[2] += Math.sin(pitch) * h;
        T.hips[1] += (Math.cos(roll) * Math.cos(pitch) - 1) * h;
        // The head stays a little more level than the body.
        turnBy(T, BONE.neck, -pitch * 0.3, 0, -roll * 0.35);
    }

    // Now and then a look somewhere else, while standing (w: how much).
    glance(dt, w) {
        const G = this.glanceState;
        G.wait -= dt;
        if (G.wait < 0) {
            const away = Math.random() < 0.55;
            G.toYaw = away ? (Math.random() * 2 - 1) * 0.55 : 0;
            G.toPitch = away ? (Math.random() * 2 - 1) * 0.12 : 0;
            G.wait = 1.5 + Math.random() * 4;
        }
        const k = Math.min(1, dt * 3);
        G.yaw += (G.toYaw * w - G.yaw) * k;
        G.pitch += (G.toPitch * w - G.pitch) * k;
        return G;
    }

    // How this person holds themselves: a slight slouch, or very upright, a tilt of the head.
    carry(T, w) {
        const p = this.style.posture;
        if (!p || w <= 0) return;
        if (p.chest) turnBy(T, BONE.chest, p.chest[0] * w, p.chest[1] * w, p.chest[2] * w);
        if (p.head) turnBy(T, BONE.head, p.head[0] * w, p.head[1] * w, p.head[2] * w);
    }

    // Turns the head (yaw left positive, pitch down positive), shared by neck and head.
    lookBy(T, yaw, pitch) {
        if (Math.abs(yaw) < 1e-4 && Math.abs(pitch) < 1e-4) return;
        turnBy(T, BONE.neck, pitch * 0.45, yaw * 0.45, 0);
        turnBy(T, BONE.head, pitch * 0.55, yaw * 0.55, 0);
    }

    // The last steps of every frame: bones, face, hair.
    finish(dt, T, s = {}) {
        if (s.grip) {
            if (s.grip.left != null) grip(T, 'left', s.grip.left);
            if (s.grip.right != null) grip(T, 'right', s.grip.right);
        }
        this.rig.write(T);
        this.body.position.y = this.hipsRest;
        this.body.rotation.set(0, 0, 0);
        this.face(dt, s);
        this.vrm.update(dt);
    }

    // Blinks now and then, smiles when asked to.
    face(dt, s) {
        this.blinkIn -= dt;
        if (this.blinkIn < 0) {
            this.blink = Math.min(1, this.blink + dt * 14);
            if (this.blinkIn < -0.12) this.blinkIn = 2 + Math.random() * 4;
        } else this.blink = Math.max(0, this.blink - dt * 10);
        const em = this.vrm.expressionManager;
        if (em) {
            em.setValue('blink', this.blink);
            this.smile += ((s.smile || 0) - this.smile) * Math.min(1, dt * 4);
            em.setValue('happy', this.smile);
        }
    }

    // A pose made in code, as a fitted pose ready for finish() (or to blend with clips).
    procedural(P) {
        return procedural(P, this.procT, this.hipsRest);
    }

    // Applies a pose made in code (see newPose in character.js) to the bones, then lets the hair swing.
    pose(dt, P, s = {}) {
        if (this.rig) {
            const T = this.rig.T;
            const src = procedural(P, this.procT, this.hipsRest);
            T.q.set(src.q);
            T.hips.set(src.hips);
            this.finish(dt, T, s);
            return;
        }
        const b = this.bone;
        // Angles are given for a body facing +Z. A VRM 0.x rig is built facing -Z and
        // turned round, so its bones' own X and Z axes point the other way.
        const fx = this.flip;
        const set = (name, x, y, z) => {
            const n = b(name);
            if (n) n.rotation.set(x * fx, y, z * fx);
        };
        // Legs: index 0 is the right leg (on -X, the model facing +Z).
        const legNames = ['right', 'left'];
        for (let i = 0; i < 2; i++) {
            const L = P.legs[i];
            const n = legNames[i];
            set(`${n}UpperLeg`, -L.hip, 0, L.hipZ);
            set(`${n}LowerLeg`, L.knee, 0, 0);
            // Keep the feet near level with the ground.
            set(`${n}Foot`, Math.max(-0.5, Math.min(0.6, L.hip - L.knee)) * 0.6, 0, 0);
        }
        // Arms: from the T-pose, lowered to the side, then swung.
        for (let i = 0; i < 2; i++) {
            const A = P.arms[i];
            const n = legNames[i];
            const sgn = i === 0 ? 1 : -1; // right arm points to -X
            set(`${n}UpperArm`, -A.sh, A.twist || 0, sgn * (1.32 - A.out));
            set(`${n}LowerArm`, 0, -sgn * A.el, 0);
            set(`${n}Hand`, 0, 0, sgn * (A.wrist ?? 0.08));
            set(`${n}Shoulder`, 0, 0, sgn * 0.05);
        }
        const grips = [P.arms[1].grip ?? 0.3, P.arms[0].grip ?? 0.3];
        for (const f of this.fingers) {
            const g = f.side === 1 ? grips[0] : grips[1];
            if (f.thumb) f.b.rotation.set(0, -f.side * g * 0.5, 0);
            else f.b.rotation.set(0, 0, -f.side * g * 0.9 * fx);
        }
        set('hips', 0, 0, 0);
        set('spine', P.spineX * 0.45, P.spineY * 0.5, (P.spineZ || 0) * 0.5);
        set('chest', P.spineX * 0.35, P.spineY * 0.5, (P.spineZ || 0) * 0.5);
        set('upperChest', P.spineX * 0.2, 0, 0);
        set('neck', P.neckX * 0.45, P.neckY * 0.5, 0);
        set('head', P.neckX * 0.55, P.neckY * 0.5, 0);
        this.body.position.y = this.hipsRest + P.hipsY;
        this.body.rotation.x = P.bodyX;
        this.body.rotation.z = P.bodyZ;
        this.face(dt, s);
        this.vrm.update(dt);
    }

    // After a jump across the map, so the hair does not whip across it.
    settle() {
        this.vrm.springBoneManager?.reset();
    }
}

// How different people carry themselves: small, steady differences so no two move alike.
export const STYLE = {
    plain: { idleRate: 1, cadence: 1, mirrorIdle: false, posture: null },
    // The playable two: the woman stands on the other foot and carries her head a little tilted.
    man: { idleRate: 1, cadence: 1 },
    woman: { idleRate: 0.94, cadence: 1.03, mirrorIdle: true, posture: { head: [0.02, 0, -0.05] } },
    // The villagers.
    mei: { idleRate: 1.08, cadence: 1.04, posture: { head: [0.04, 0, 0.04] } },
    rin: { idleRate: 0.92, mirrorIdle: true, posture: { chest: [0.04, 0, 0] } },
    shino: { idleRate: 0.88, posture: { chest: [-0.03, 0, 0], head: [-0.02, 0, 0] } },
    haru: { idleRate: 1, mirrorIdle: true, cadence: 0.96, posture: { chest: [0.07, 0, 0], head: [0.06, 0, 0] } },
    aiko: { idleRate: 1.05, cadence: 1.05, posture: { chest: [-0.02, 0, 0], head: [0, 0, 0.05] } },
    taro: { idleRate: 0.95, cadence: 0.97, posture: { chest: [0.05, 0, 0] } },
    yui: { idleRate: 1.06, cadence: 1.04, mirrorIdle: true, posture: { head: [0.03, 0, -0.04] } },
    // Genji is the oldest: slower, a little stooped.
    genji: { idleRate: 0.82, cadence: 0.9, posture: { chest: [0.12, 0, 0], head: [0.06, 0, 0] } },
    hana: { idleRate: 1.02, cadence: 1.03, mirrorIdle: true, posture: { chest: [-0.03, 0, 0] } },
    kenji: { idleRate: 1, cadence: 1.02, posture: { chest: [-0.03, 0, 0], head: [-0.02, 0, 0] } },
    daichi: { idleRate: 0.94, cadence: 0.97, mirrorIdle: true, posture: { chest: [0.04, 0, 0] } },
    sora: { idleRate: 1.1, cadence: 1.05, posture: { chest: [-0.02, 0, 0] } },
};

export { getBone, setBone, turnBy, preTurn };
