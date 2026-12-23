import * as THREE from 'three';
import { Avatar, STYLE, loadVrm } from './avatar';
import { locomotion, newMotion, newPose } from './character';
import { MASKS, blendPose, loadMotions } from './motion';
import { layout, WATER } from './world';

/*
 * The people of the valley, each at their own work: planting rice in the paddies,
 * hoeing the skills farm, sweeping the shrine, fishing off the lake dock, and carrying
 * vegetables along the village road. Walk up to one and press E to talk; they stop,
 * turn to you, smile and say something, and go back to work when you leave.
 *
 * Their bodies are VRoid Hub characters whose creators allow this use (see
 * public/village/models/README.md). They stand, walk and talk with motion-library clips
 * (see motion.js); the parts of their work no clip covers, like the hoe, the broom and
 * the rod, are posed in code over the clips.
 */
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => x * x * (3 - 2 * x);

const lerpPose = (a, b, t, out = newPose()) => {
    for (let i = 0; i < 2; i++) {
        for (const k of ['hip', 'knee', 'hipZ']) out.legs[i][k] = lerp(a.legs[i][k], b.legs[i][k], t);
        for (const k of ['sh', 'out', 'el', 'grip', 'twist', 'wrist']) out.arms[i][k] = lerp(a.arms[i][k] ?? (k === 'wrist' ? 0.08 : 0), b.arms[i][k] ?? (k === 'wrist' ? 0.08 : 0), t);
    }
    for (const k of ['hipsY', 'spineX', 'spineY', 'spineZ', 'bodyX', 'bodyZ', 'neckX', 'neckY']) out[k] = lerp(a[k] || 0, b[k] || 0, t);
    return out;
};

// Standing at ease, breathing, now and then shifting weight.
const idlePose = (t, P = newPose()) => {
    const br = Math.sin(t * 1.7) * 0.015;
    const shift = Math.sin(t * 0.35) * 0.04;
    P.legs[0].hip = 0.02 + shift;
    P.legs[1].hip = 0.02 - shift;
    P.legs[0].knee = 0.05 + Math.max(0, shift) * 2;
    P.legs[1].knee = 0.05 + Math.max(0, -shift) * 2;
    P.legs[0].hipZ = -0.04;
    P.legs[1].hipZ = 0.04;
    for (const A of P.arms) {
        A.sh = 0.05 + br;
        A.out = 0.12;
        A.el = -0.15;
        A.grip = 0.35;
    }
    P.spineX = br;
    P.hipsY = -0.01;
    return P;
};

// ---------------------------------------------------------------- props held or worn

const toonMat = (c) => new THREE.MeshToonMaterial({ color: c });
const stick = (len, r, color) => {
    const g = new THREE.CylinderGeometry(r, r, len, 6);
    return new THREE.Mesh(g, toonMat(color));
};

const props = {
    hat() {
        const g = new THREE.Group();
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.02, 20), toonMat('#d8bf7a'));
        const top = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.14, 18), toonMat('#e2cb8a'));
        top.position.y = 0.07;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.155, 0.03, 18), toonMat('#a8432f'));
        band.position.y = 0.025;
        g.add(brim, top, band);
        return g;
    },
    hoe() {
        const g = new THREE.Group();
        const s = stick(1.35, 0.018, '#9b7449');
        s.position.y = 0.35;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.012), toonMat('#6f7479'));
        blade.position.set(0, 1.0, 0.06);
        blade.rotation.x = 1.2;
        g.add(s, blade);
        return g;
    },
    broom() {
        const g = new THREE.Group();
        const s = stick(1.3, 0.017, '#b48a55');
        s.position.y = -0.25;
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 10, 1, true), toonMat('#c9a75a'));
        head.position.y = -1.05;
        g.add(s, head);
        return g;
    },
    rod() {
        const g = new THREE.Group();
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.018, 2.6, 6), toonMat('#3d2a1e'));
        s.position.y = 1.1;
        g.add(s);
        g.userData.tip = new THREE.Object3D();
        g.userData.tip.position.y = 2.4;
        g.add(g.userData.tip);
        return g;
    },
    basket() {
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.17, 12, 1, true), toonMat('#b8894f'));
        b.material.side = THREE.DoubleSide;
        const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12).rotateX(-Math.PI / 2), toonMat('#9a6f3e'));
        bottom.position.y = -0.085;
        const veg = new THREE.Group();
        const cols = ['#d9572b', '#5f9c3a', '#e8d6a8', '#8b3a62'];
        for (let i = 0; i < 6; i++) {
            const v = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), toonMat(cols[i % 4]));
            v.position.set(Math.cos(i * 1.1) * 0.07, 0.04 + (i % 2) * 0.03, Math.sin(i * 1.1) * 0.07);
            veg.add(v);
        }
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.01, 4, 16, Math.PI), toonMat('#9a6f3e'));
        handle.position.y = 0.06;
        g.add(b, bottom, veg, handle);
        return g;
    },
    bundle() {
        const g = new THREE.Group();
        for (let i = 0; i < 7; i++) {
            const s = stick(0.32, 0.006, '#6fa23c');
            s.position.set((i % 3) * 0.012 - 0.012, -0.08, Math.floor(i / 3) * 0.012);
            s.rotation.z = (i - 3) * 0.04;
            g.add(s);
        }
        return g;
    },
};

// Puts a prop in a hand bone (raw bone, so it follows the skinned mesh), given how it sits in a T-pose.
const holdIn = (avatar, boneName, obj, place) => {
    const vrm = avatar.vrm;
    const bone = vrm.humanoid.getRawBoneNode(boneName);
    if (!bone) return;
    avatar.root.updateMatrixWorld(true);
    const at = bone.getWorldPosition(new THREE.Vector3());
    obj.position.copy(at).add(place.offset || new THREE.Vector3());
    if (place.rot) obj.rotation.set(place.rot[0], place.rot[1], place.rot[2], 'XYZ');
    avatar.root.add(obj);
    obj.updateMatrixWorld(true);
    bone.attach(obj);
};

const wearHat = (avatar, hat) => {
    const head = avatar.vrm.humanoid.getRawBoneNode('head');
    avatar.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(avatar.vrm.scene);
    const hp = head.getWorldPosition(new THREE.Vector3());
    hat.position.set(hp.x, box.max.y - 0.07, hp.z - 0.01);
    hat.rotation.x = -0.12;
    avatar.root.add(hat);
    hat.updateMatrixWorld(true);
    head.attach(hat);
};

// ---------------------------------------------------------------- the people

const PEOPLE = (game) => {
    const paddy = layout.farms.find((f) => f.kind === 'paddy');
    const skills = layout.farms.find((f) => f.name === 'Skills farm');
    const shrine = layout.shrine;
    const dockPlace = game.places.find((p) => p.id === 'dock');
    const dock = layout.dock;
    let fishAt = null;
    if (dock && dockPlace) {
        const dir = new THREE.Vector2(Math.sin(dock.rot), Math.cos(dock.rot));
        fishAt = { x: dockPlace.x + dir.x * 7.6, z: dockPlace.z + dir.y * 7.6, yaw: dock.rot, y: 0.85 };
    }
    // In front of the shrine, on the path, a little to one side of the bell.
    const bell = game.places.find((p) => p.id === 'shrine');
    let shrineFront = { x: shrine.x - 9, z: shrine.z + 8 };
    if (bell) {
        const dx = (bell.x - shrine.x) / 4.6;
        const dz = (bell.z - shrine.z) / 4.6;
        shrineFront = { x: shrine.x + dx * 8 + dz * 2.5, z: shrine.z + dz * 8 - dx * 2.5 };
    }
    return [
        {
            id: 'mei',
            name: 'Mei',
            role: 'rice farmer',
            model: 'neo',
            job: 'plant',
            hat: true,
            from: { x: paddy.x0 + 14, z: paddy.z0 + 10 },
            to: { x: paddy.x0 + 40, z: paddy.z0 + 10 },
            lines: [
                'Mind the mud in the paddies, it likes to keep shoes. The rice goes in one handful at a time.',
                'Shubhanshu’s house is the thatched one by the square. He leaves the door open for visitors.',
                'If you spot a paper crane, take it. There are ten hidden around the valley.',
            ],
        },
        {
            id: 'rin',
            name: 'Rin',
            role: 'works the skills farm',
            model: 'infosec',
            job: 'hoe',
            from: { x: skills.x0 + 12, z: skills.z0 + 9 },
            to: { x: skills.x0 + 30, z: skills.z0 + 9 },
            lines: [
                'This is the skills farm. Every row is something Shubhanshu has learned to grow.',
                'The shed at the end holds all his tools, each one labelled. Have a look.',
                'Good soil this year. The rain comes in the afternoons and goes as quickly.',
            ],
        },
        {
            id: 'shino',
            name: 'Shino',
            role: 'keeps the shrine',
            model: 'shino',
            job: 'sweep',
            from: shrineFront,
            lines: [
                'Welcome up the hill. Ring the bell at the shrine and you’ll find Shubhanshu’s notes.',
                'The cherry trees up here flower first. I sweep the petals every morning, and every afternoon.',
                'From the summit trail you can see the whole valley, and the clouds below you.',
            ],
        },
        fishAt && {
            id: 'haru',
            name: 'Haru',
            role: 'fishing off the dock',
            model: 'gakuran',
            job: 'fish',
            from: fishAt,
            lines: [
                'Shh, they’re biting today.',
                'There’s a boat tied up by the dock. Row out to the island if you like, it’s quiet there.',
                'They call it Mirror lake. Come at noon when the wind drops and you’ll see why.',
            ],
        },
        {
            id: 'aiko',
            name: 'Aiko',
            role: 'on the way to market',
            model: 'maid',
            job: 'walk',
            path: [
                [-30, -12],
                [-4, 2],
                [28, -18],
                [60, -38],
                [96, -56],
            ],
            lines: [
                'Fresh vegetables from the plots by Willow pond. Off to the square with them.',
                'The workshops on the east road each hold one of Shubhanshu’s projects. Go and look inside.',
                'The little trucks are free to borrow. Just bring them back in one piece.',
            ],
        },
    ].filter(Boolean);
};

/*
 * How each job is moved when the motion library is loaded. clip: a library clip for the
 * work itself; proc: which bones keep the pose made in code (over the standing and
 * walking clips); procWithClip: the same when the clip is there; grip: hands closed on
 * a handle.
 */
const JOBS = {
    // With the clips, Mei kneels to plant a seedling, then walks on a little way along the row.
    plant: { clip: 'plant', clipWeight: (v) => (v.planting ? 1 : 0), proc: 'all', procWithClip: 'leftArm', hold: 'leftArm', grip: { left: 0.6 } },
    hoe: { proc: 'upper', grip: { left: 1.1, right: 1.1 } },
    sweep: { proc: 'upper', grip: { left: 1.0, right: 1.1 } },
    fish: { proc: 'arms', grip: { left: 0.9, right: 1.2 } },
    walk: { proc: 'leftArm', hold: 'leftArm', grip: { left: 0.9 } },
};

class Villager {
    constructor(def, game) {
        this.def = def;
        this.game = game;
        this.root = new THREE.Group();
        this.root.visible = false;
        this.avatar = null;
        this.yaw = 0;
        this.t = Math.random() * 10;
        this.motion = newMotion();
        this.talk = 0; // seconds left of attention for the player
        this.talkBlend = 0;
        this.line = 0;
        this.pos = new THREE.Vector3(def.from ? def.from.x : def.path[0][0], 0, def.from ? def.from.z : def.path[0][1]);
        this.along = 0; // where along the row or path
        this.dir = 1;
        this.leg = 0;
        this.wait = 0;
        this.ground();
        if (def.from?.yaw != null) this.yaw = def.from.yaw;
        else if (def.to) this.yaw = Math.atan2(def.to.x - def.from.x, def.to.z - def.from.z) + Math.PI / 2;
        this.pose = newPose();
        this.jobPose = newPose();
        this.idle = newPose();
        this.frame = 0;
        this.since = 0;
        this.last = this.pos.clone();
        this.speed = 0;
        this.lastYaw = this.yaw;
        this.turnRate = 0;
        this.groundFn = (x, z, out) => game.groundAt(x, z, out, this.pos.y);
    }

    ground() {
        const g = this.game;
        if (this.def.from?.y != null) this.pos.y = this.def.from.y;
        else this.pos.y = Math.max(g.world.heightAt(this.pos.x, this.pos.z), WATER - 0.4);
    }

    attach(vrm, motions) {
        const d = this.def;
        const a = new Avatar(vrm, { height: 1.6 + (d.id === 'haru' ? 0.12 : 0), motions, style: STYLE[d.id] });
        this.avatar = a;
        this.root.add(a.root);
        this.root.visible = true;
        if (d.hat) wearHat(a, props.hat());
        // Props sit in the right hand, made for a fist in the T-pose (arm along -X, palm down).
        if (d.job === 'hoe') holdIn(a, 'rightHand', props.hoe(), { offset: new THREE.Vector3(-0.05, -0.03, 0), rot: [Math.PI / 2, 0, 0] });
        if (d.job === 'sweep') holdIn(a, 'rightHand', props.broom(), { offset: new THREE.Vector3(-0.05, -0.03, 0), rot: [-Math.PI / 2, 0, 0] });
        if (d.job === 'fish') {
            const rod = props.rod();
            holdIn(a, 'rightHand', rod, { offset: new THREE.Vector3(-0.05, -0.03, 0), rot: [Math.PI / 2 + 0.75, 0, 0] });
            this.rod = rod;
            this.makeLine();
        }
        if (d.job === 'walk') holdIn(a, 'leftHand', props.basket(), { offset: new THREE.Vector3(0.07, -0.17, 0) });
        if (d.job === 'plant') holdIn(a, 'leftHand', props.bundle(), { offset: new THREE.Vector3(0.06, -0.03, 0), rot: [Math.PI / 2, 0, 0] });
    }

    makeLine() {
        const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        this.line3 = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#f4f4f4', transparent: true, opacity: 0.7 }));
        this.line3.frustumCulled = false;
        this.bobber = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), toonMat('#e0412c'));
        const f = this.def.from;
        this.bobberHome = new THREE.Vector3(f.x + Math.sin(f.yaw) * 5.5, WATER + 0.02, f.z + Math.cos(f.yaw) * 5.5);
        this.bobber.position.copy(this.bobberHome);
        this.game.scene.add(this.line3, this.bobber);
        this.tug = 0;
        this.tugIn = 6 + Math.random() * 8;
    }

    // The job, as a pose, and any moving about it involves.
    work(dt, t) {
        const d = this.def;
        const P = this.jobPose;
        const g = this.game;
        const clips = this.avatar?.anim;
        if (d.job === 'plant' && clips?.has('plant')) {
            // Kneel and plant a seedling (the clip), then walk on along the row and plant again.
            const len = clips.lib.clips.plant.duration;
            idlePose(t, P);
            // The bundle of seedlings stays in her left hand.
            P.arms[1].sh = 0.75;
            P.arms[1].el = -1.1;
            P.arms[1].out = 0.25;
            P.arms[1].grip = 0.6;
            if (this.talk > 0) {
                this.planting = false;
            } else if (this.planting) {
                const before = this.plantT;
                this.plantT += dt;
                // The hand is in the water about halfway through.
                if (before < len * 0.5 && this.plantT >= len * 0.5 && this.near < 18) {
                    g.audio.plop?.(0.4);
                    g.ripples?.add(this.pos.x + Math.sin(this.yaw) * 0.45, this.pos.z + Math.cos(this.yaw) * 0.45, 0.4, this.pos.y + 0.12);
                }
                if (this.plantT >= len - 0.15) {
                    this.planting = false;
                    this.stepLeft = 0.55 + Math.random() * 0.3;
                }
            } else if (this.stepLeft > 0) {
                const v = 0.85;
                this.along += dt * v * this.dir;
                this.stepLeft -= dt * v;
            } else {
                this.planting = true;
                this.plantT = 0;
                this.plantNew = true;
            }
            // Facing along the row, the way she is going.
            this.rowMove(this.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
        } else if (d.job === 'plant') {
            // Bent double in the paddy: reach down, plant, step along the row.
            const cyc = (t % 2.4) / 2.4;
            const reach = cyc < 0.55 ? Math.sin((cyc / 0.55) * Math.PI) : 0;
            idlePose(t, P);
            P.spineX = 0.85 + reach * 0.2;
            P.legs[0].hip = P.legs[1].hip = 0.55;
            P.legs[0].knee = P.legs[1].knee = 0.45;
            P.legs[0].hipZ = -0.12;
            P.legs[1].hipZ = 0.12;
            P.hipsY = -0.07;
            P.arms[0].sh = 0.9 + reach * 0.5;
            P.arms[0].el = -0.2;
            P.arms[0].grip = 0.6;
            P.arms[1].sh = 0.75;
            P.arms[1].el = -1.1;
            P.arms[1].out = 0.25;
            P.neckX = -0.35;
            if (cyc > 0.6 && this.talk <= 0) {
                // A small side step along the row.
                const k = ease((cyc - 0.6) / 0.4);
                P.legs[this.leg].hip += Math.sin(k * Math.PI) * 0.25;
                this.along += dt * 0.28 * this.dir;
            }
            if (cyc < 0.02) this.leg = 1 - this.leg;
            this.rowMove();
            if (reach > 0.95 && this.near < 18 && !this._plopped) {
                this._plopped = true;
                g.audio.plop?.(0.4);
                g.ripples?.add(this.pos.x + Math.sin(this.yaw) * 0.5, this.pos.z + Math.cos(this.yaw) * 0.5, 0.4, this.pos.y + 0.12);
            }
            if (reach < 0.5) this._plopped = false;
        } else if (d.job === 'hoe') {
            // Lift the hoe over the shoulder, bring it down, every few strokes move along.
            const cyc = (t % 1.9) / 1.9;
            const lift = cyc < 0.62 ? ease(cyc / 0.62) : 1 - ease(Math.min(1, (cyc - 0.62) / 0.16));
            idlePose(t, P);
            P.legs[0].hip = 0.35;
            P.legs[1].hip = -0.15;
            P.legs[0].knee = 0.25;
            P.legs[1].knee = 0.1;
            P.spineX = 0.45 - lift * 0.55;
            P.neckX = 0.2 - lift * 0.2;
            for (const A of P.arms) {
                A.sh = 0.55 + lift * 1.75;
                A.el = -0.55 + lift * 0.1;
                A.out = 0.12;
                A.grip = 1.1;
            }
            P.arms[1].el -= 0.3;
            P.arms[1].sh -= 0.15;
            if (cyc > 0.76 && cyc < 0.8 && !this._struck) {
                this._struck = true;
                if (this.near < 30) {
                    g.audio.thunk?.(Math.max(0.1, 1 - this.near / 30));
                    const fx = this.pos.x + Math.sin(this.yaw) * 1.2;
                    const fz = this.pos.z + Math.cos(this.yaw) * 1.2;
                    g.fx.dust(fx, g.world.heightAt(fx, fz) + 0.05, fz, 'soil', 0.35);
                }
                this.strokes = (this.strokes || 0) + 1;
            }
            if (cyc < 0.1) this._struck = false;
            if (this.strokes >= 3 && cyc < 0.3 && this.talk <= 0) {
                this.along += dt * 0.6 * this.dir;
                P.legs[0].hip += Math.sin(cyc * 20) * 0.15;
                if (cyc > 0.28) this.strokes = 0;
            }
            this.rowMove(Math.PI);
        } else if (d.job === 'sweep') {
            // Sweeping petals: the broom swings low from side to side as she edges round.
            const sw = Math.sin(t * 2.6);
            idlePose(t, P);
            P.spineX = 0.3;
            P.spineY = sw * 0.35;
            P.legs[0].hip = 0.2;
            P.legs[1].hip = -0.05;
            P.legs[0].knee = 0.2;
            P.arms[0].sh = 0.75 + sw * 0.1;
            P.arms[0].out = 0.15 + sw * 0.15;
            P.arms[0].el = -0.5;
            P.arms[0].grip = 1.1;
            P.arms[1].sh = 0.95 - sw * 0.1;
            P.arms[1].out = 0.05 - sw * 0.1;
            P.arms[1].el = -0.9;
            P.arms[1].grip = 1.0;
            P.neckX = 0.25;
            if (this.talk <= 0) {
                this.yaw += Math.sin(t * 0.12) * dt * 0.25;
                const f = d.from;
                this.pos.x = f.x + Math.sin(t * 0.09) * 2.2;
                this.pos.z = f.z + Math.cos(t * 0.07) * 1.6;
                this.ground();
            }
            if (Math.abs(sw) > 0.97 && this.near < 14 && !this._swish) {
                this._swish = true;
                g.audio.swish?.(Math.max(0.1, 1 - this.near / 14));
            }
            if (Math.abs(sw) < 0.5) this._swish = false;
        } else if (d.job === 'fish') {
            idlePose(t, P);
            this.tugIn -= dt;
            if (this.tugIn < 0) {
                this.tug = 1;
                this.tugIn = 9 + Math.random() * 12;
                if (this.near < 20) g.audio.plop?.(0.6);
                g.ripples?.add(this.bobberHome.x, this.bobberHome.z, 0.8);
            }
            this.tug = Math.max(0, this.tug - dt * 0.9);
            const jerk = Math.sin(Math.min(1, this.tug) * Math.PI) * this.tug;
            P.arms[0].sh = 0.85 + jerk * 0.5;
            P.arms[0].el = -0.7;
            P.arms[0].out = 0.15;
            P.arms[0].grip = 1.2;
            P.arms[1].sh = 0.7 + jerk * 0.4;
            P.arms[1].el = -1.2;
            P.arms[1].out = 0.05;
            P.arms[1].grip = 0.9;
            P.spineX = -0.05 - jerk * 0.1;
            P.legs[0].hip = 0.15;
            P.legs[1].hip = -0.1;
            P.neckX = 0.15;
            this.dip = jerk;
            if (this.talk <= 0) this.yaw += Math.atan2(Math.sin(d.from.yaw - this.yaw), Math.cos(d.from.yaw - this.yaw)) * Math.min(1, dt * 2);
        } else if (d.job === 'walk') {
            this.walkSpeed = 0;
            if (this.talk > 0) {
                idlePose(t, P);
            } else if (this.wait > 0) {
                this.wait -= dt;
                idlePose(t, P);
                P.neckY = Math.sin(t * 0.6) * 0.5;
            } else {
                const path = d.path;
                const ni = this.leg + this.dir;
                const [tx, tz] = path[ni];
                const dx = tx - this.pos.x;
                const dz = tz - this.pos.z;
                const dist = Math.hypot(dx, dz);
                // Wait for the player if they are standing right in the way.
                const pdx = g.player.pos.x - this.pos.x;
                const pdz = g.player.pos.z - this.pos.z;
                const blocked = Math.hypot(pdx, pdz) < 1.4 && pdx * dx + pdz * dz > 0;
                const speed = blocked ? 0 : 1.25;
                if (dist < 0.4) {
                    this.leg = ni;
                    if (ni === 0 || ni === path.length - 1) {
                        this.dir = -this.dir;
                        this.wait = 3 + Math.random() * 3;
                    }
                } else {
                    this.pos.x += (dx / dist) * speed * dt;
                    this.pos.z += (dz / dist) * speed * dt;
                    const want = Math.atan2(dx, dz);
                    let dy = want - this.yaw;
                    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
                    this.yaw += dy * Math.min(1, dt * 4);
                    this.ground();
                }
                locomotion(this.motion, dt, { mode: 'walk', speed, grounded: true, seed: 3 }, P);
                this.walkSpeed = speed;
                this.stepT = (this.stepT || 0) + speed * dt;
                if (this.stepT > 0.75) {
                    this.stepT = 0;
                    if (this.near < 12) g.audio.step(g.player.surface(this.pos.x, this.pos.z), Math.max(0.05, 0.35 - this.near / 40), true);
                }
            }
            // The basket rides in the crook of her left arm.
            P.arms[1].sh = 0.35;
            P.arms[1].el = -1.55;
            P.arms[1].out = 0.28;
            P.arms[1].grip = 0.9;
        }
        return P;
    }

    // Back and forth along a row (the paddy and the farm).
    rowMove(face = 0) {
        const d = this.def;
        if (!d.to) return;
        const len = Math.hypot(d.to.x - d.from.x, d.to.z - d.from.z);
        if (this.along > len) this.dir = -1;
        if (this.along < 0) this.dir = 1;
        this.along = Math.max(0, Math.min(len, this.along));
        const k = this.along / len;
        this.pos.x = lerp(d.from.x, d.to.x, k);
        this.pos.z = lerp(d.from.z, d.to.z, k);
        if (this.talk <= 0) {
            const across = Math.atan2(d.to.x - d.from.x, d.to.z - d.from.z) + Math.PI / 2 + face;
            let dy = across - this.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            this.yaw += dy * 0.05;
        }
        this.ground();
    }

    update(dt, cam) {
        if (!this.avatar) return;
        const g = this.game;
        this.t += dt;
        const p = g.player.pos;
        this.near = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
        const camD = cam.distanceTo(this.pos);
        this.root.visible = camD < 170;
        if (!this.root.visible) return;
        this.talk = Math.max(0, this.talk - dt);
        if (this.near > 6) this.talk = 0;
        this.talkBlend += ((this.talk > 0 ? 1 : 0) - this.talkBlend) * Math.min(1, dt * 3);

        const job = this.work(dt, this.t);
        if (this.talkBlend > 0.01) {
            idlePose(this.t, this.idle);
            // Turn to face the player, and look at them.
            const want = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
            let dy = want - this.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            if (this.talk > 0) this.yaw += dy * Math.min(1, dt * 3);
            this.idle.neckY = Math.max(-0.6, Math.min(0.6, dy));
            this.idle.neckX = -0.05;
            this.idle.arms[0].sh = 0.1;
            lerpPose(job, this.idle, ease(this.talkBlend), this.pose);
        } else lerpPose(job, job, 0, this.pose);

        this.root.position.copy(this.pos);
        this.root.rotation.y = this.yaw;
        // Far away, move them less often.
        this.frame++;
        this.since += dt;
        const every = camD > 70 ? 4 : camD > 35 ? 2 : 1;
        if (this.frame % every === 0) {
            if (this.avatar.anim) this.perform(this.since, job, camD);
            else this.avatar.pose(this.since, this.pose, { smile: this.talkBlend * 0.7 });
            this.since = 0;
        }

        if (this.rod && this.line3) {
            const tip = this.rod.userData.tip.getWorldPosition(new THREE.Vector3());
            this.bobber.position.y = WATER + 0.02 - (this.dip || 0) * 0.12 + Math.sin(this.t * 2) * 0.01;
            const pos = this.line3.geometry.attributes.position;
            pos.setXYZ(0, tip.x, tip.y, tip.z);
            pos.setXYZ(1, this.bobber.position.x, this.bobber.position.y, this.bobber.position.z);
            pos.needsUpdate = true;
        }
    }

    /*
     * Moves the body with clips: standing or walking as fast as they are actually going,
     * talking when talked to (facing and looking at the player), and the job's own
     * movement, from a clip where the library has one and otherwise posed in code over
     * the standing clip.
     */
    perform(dt, job, camD) {
        const a = this.avatar;
        const A = a.anim;
        const d = this.def;
        const g = this.game;
        // How fast they are really going, and turning.
        const moved = Math.hypot(this.pos.x - this.last.x, this.pos.z - this.last.z);
        this.last.copy(this.pos);
        this.speed += (moved / Math.max(dt, 1e-3) - this.speed) * Math.min(1, dt * 6);
        let dyaw = this.yaw - this.lastYaw;
        dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
        this.lastYaw = this.yaw;
        this.turnRate += (dyaw / Math.max(dt, 1e-3) - this.turnRate) * Math.min(1, dt * 5);
        const talk = this.talkBlend;
        const k = a.lib.hipsHeight / a.hipsRest;
        A.gait.update(dt, this.speed * k);

        // The job: its own clip if there is one, else posed in code over the clips.
        const J = JOBS[d.job] || {};
        const clip = J.clip && A.has(J.clip) ? J.clip : null;
        const busy = 1 - talk;
        if (clip) A.want('job', clip, busy * (J.clipWeight ? J.clipWeight(this) : 1), { fade: 0.4, rate: J.rate || 1, restart: !!this.plantNew });
        this.plantNew = false;
        A.setGait(clip ? Math.max(0.001, 1 - busy * (J.clipWeight ? J.clipWeight(this) : 1)) : 1, 0.4);
        // Talking: a talking clip if there is one.
        A.want('talk', A.has('talk') ? 'talk' : 'idle', talk, { fade: 0.6 });
        if (this.waveNow) {
            // A thumbs up on first meeting (the clip's is the left hand), with a hand that is free.
            this.waveNow = false;
            const mirror = !!J.hold;
            A.want('greet', A.has('yes') ? 'yes' : 'wave', 1, { layer: 'over', mask: MASKS.upper, restart: true, once: true, fade: 0.3, mirror });
        }
        const P = A.update(dt);
        const T = a.rig.fit(P);
        const proc = clip ? J.procWithClip : J.proc;
        if (proc) blendPose(T, a.procedural(job), busy * (J.procWeight ? J.procWeight(this) : 1), MASKS[proc]);
        // A hand that holds something (the basket, the seedlings) keeps hold of it while they talk.
        if (J.hold && talk > 0.001) blendPose(T, a.procedural(job), talk, MASKS[J.hold]);
        a.carry(T, 1);
        // Waiting about, they look around.
        const gl = a.glance(dt, d.job === 'walk' && this.wait > 0 ? busy : 0);
        a.lookBy(T, gl.yaw, gl.pitch);
        // Face the player and look at them; the head turns further than the body.
        if (talk > 0.01) {
            const p = g.player.pos;
            let want = Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw;
            want = Math.atan2(Math.sin(want), Math.cos(want));
            const pitch = Math.atan2((this.pos.y + 1.45) - (p.y + 1.5), Math.max(0.5, this.near)) * 0.6;
            a.lookBy(T, Math.max(-0.9, Math.min(0.9, want)) * talk, pitch * talk);
        }
        // Lean a little into turns when walking.
        const lean = Math.max(-0.2, Math.min(0.2, Math.atan2(this.speed * this.turnRate, 9.81) * 0.7));
        a.leanBody(T, -lean, 0);
        if (camD < 30 && d.from?.y == null) a.rig.plantFeet(T, this.groundFn, 1, dt, A.gait.planted, A.gait.moving);
        a.finish(dt, T, { smile: talk * 0.7, grip: J.grip });
    }

    say() {
        const d = this.def;
        if (!this.talk && this.line === 0) this.waveNow = true;
        const text = d.lines[this.line % d.lines.length];
        this.line++;
        this.talk = 8;
        return { name: d.name, role: d.role, text, n: this.line, total: d.lines.length };
    }
}

export class Villagers {
    constructor(game) {
        this.game = game;
        this.list = PEOPLE(game).map((d) => new Villager(d, game));
        this.group = new THREE.Group();
        for (const v of this.list) this.group.add(v.root);
        game.scene.add(this.group);
        this.loading = false;
    }

    // Loads the nearest people first, one at a time, so the game stays smooth.
    async load(limit = this.list.length) {
        if (this.loading) return;
        this.loading = true;
        const p = this.game.player.pos;
        const order = [...this.list].sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p)).slice(0, limit);
        const motions = await loadMotions();
        for (const v of order) {
            try {
                const vrm = await loadVrm(v.def.model);
                v.attach(vrm, motions);
            } catch (e) {
                console.warn('village: could not load', v.def.model, e);
            }
        }
    }

    update(dt, cam) {
        for (const v of this.list) v.update(dt, cam);
    }

    // The person in reach, if any.
    nearest(p) {
        let best = null;
        let bd = 2.8;
        for (const v of this.list) {
            if (!v.avatar) continue;
            const d = Math.hypot(v.pos.x - p.x, v.pos.z - p.z);
            if (d < bd && Math.abs(v.pos.y - p.y) < 2.5) {
                bd = d;
                best = v;
            }
        }
        return best;
    }

    // Keeps the player from walking through people.
    pushOut(pos) {
        for (const v of this.list) {
            if (!v.avatar) continue;
            const dx = pos.x - v.pos.x;
            const dz = pos.z - v.pos.z;
            const d = Math.hypot(dx, dz);
            const r = 0.55;
            if (d < r && d > 0.0001 && Math.abs(pos.y - v.pos.y) < 1.6) {
                pos.x = v.pos.x + (dx / d) * r;
                pos.z = v.pos.z + (dz / d) * r;
            }
        }
    }
}
