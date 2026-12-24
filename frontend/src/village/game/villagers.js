import * as THREE from 'three';
import { Avatar, STYLE, loadVrm } from './avatar';
import { dress } from './dress';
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
const _tip = new THREE.Vector3();
const _sphere = new THREE.Sphere(new THREE.Vector3(), 1.3);
const _view = new THREE.Frustum();
const _m4 = new THREE.Matrix4();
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
    // A tin watering can: the spout runs out along the arm, so it points ahead when the arm does.
    can() {
        const g = new THREE.Group();
        const tin = toonMat('#6f8f96');
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.2, 12), tin);
        body.position.set(-0.02, -0.17, 0);
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 4, 12, Math.PI), tin);
        handle.rotation.x = Math.PI / 2;
        handle.position.set(-0.02, -0.07, 0);
        handle.rotation.z = Math.PI;
        const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.3, 6), tin);
        spout.rotation.z = Math.PI / 2 - 0.55;
        spout.position.set(-0.2, -0.12, 0);
        const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.02, 0.04, 8), toonMat('#5c787e'));
        rose.rotation.z = Math.PI / 2 - 0.55;
        rose.position.set(-0.33, -0.04, 0);
        g.add(body, handle, spout, rose);
        g.userData.tip = new THREE.Object3D();
        g.userData.tip.position.set(-0.36, -0.03, 0);
        g.add(g.userData.tip);
        return g;
    },
    hammer() {
        const g = new THREE.Group();
        const s = stick(0.32, 0.013, '#a5814f');
        s.rotation.x = Math.PI / 2;
        s.position.z = 0.08;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.04), toonMat('#55595e'));
        head.position.z = 0.22;
        g.add(s, head);
        return g;
    },
    phone() {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.012, 0.15), toonMat('#26282d'));
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.135).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#9fc4e8' }));
        screen.position.y = -0.007;
        g.add(body, screen);
        return g;
    },
    crate() {
        const g = new THREE.Group();
        const wood = toonMat('#b98b55');
        const dark = toonMat('#8d6638');
        for (const [w, h, d, x, y, z, m] of [
            [0.46, 0.03, 0.32, 0, -0.12, 0, dark],
            [0.46, 0.2, 0.02, 0, 0, 0.15, wood],
            [0.46, 0.2, 0.02, 0, 0, -0.15, wood],
            [0.02, 0.2, 0.3, 0.22, 0, 0, wood],
            [0.02, 0.2, 0.3, -0.22, 0, 0, wood],
        ]) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
            b.position.set(x, y, z);
            g.add(b);
        }
        const cols = ['#d9572b', '#e8b04a', '#5f9c3a', '#c33a3a'];
        for (let i = 0; i < 8; i++) {
            const v = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), toonMat(cols[i % 4]));
            v.position.set(-0.15 + (i % 4) * 0.1, 0.08 + Math.floor(i / 4) * 0.03, -0.07 + Math.floor(i / 4) * 0.13);
            g.add(v);
        }
        return g;
    },
    satchel() {
        const g = new THREE.Group();
        const leather = toonMat('#7a4f2c');
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.3), leather);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.31), toonMat('#5e3b1f'));
        flap.position.y = 0.08;
        const mail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.22), toonMat('#f2ede0'));
        mail.position.y = 0.13;
        g.add(bag, flap, mail);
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
    // Taro waters one furrow of the vegetable plots, the row on one side and then the other.
    const veg = layout.farms.find((f) => f.name === 'Vegetable plots');
    const furrowX = veg.x0 + 6 * 2.2 + 2.0;
    const furrow = [];
    for (let i = 0; i < 7; i++) furrow.push({ x: furrowX, z: veg.z0 + 12 + i * 4.5, yaw: i % 2 ? -Math.PI / 2 : Math.PI / 2 });
    // Yui brings in the wheat along the field's edge by the road, facing into it.
    const wheat = layout.farms.find((f) => f.kind === 'wheat');
    const wheatEdge = [];
    for (let i = 0; i < 6; i++) wheatEdge.push({ x: wheat.x0 + 1.4, z: wheat.z0 + 24 + i * 6, yaw: Math.PI / 2 });
    // Genji kneels at the pasture fence, on the side facing the village.
    const P = game.animals?.pasture;
    let fence = null;
    if (P) {
        const a0 = Math.atan2(150 - P.z, 150 - P.x);
        fence = [-0.32, -0.1, 0.12, 0.34].map((k) => {
            const a = a0 + k;
            const x = P.x + Math.cos(a) * (P.r + 0.6);
            const z = P.z + Math.sin(a) * (P.r + 0.6);
            return { x, z, yaw: Math.atan2(P.x - x, P.z - z) };
        });
    }
    // Hana walks about by the bench on the square while she talks.
    const phoneSpots = [
        { x: -4.8, z: 14.6, yaw: 0.4 },
        { x: -0.8, z: 12.6, yaw: -2.2 },
        { x: -6.8, z: 11.2, yaw: 1.4 },
    ];
    // Kenji's rounds: the post box, Shubhanshu's door, the notice board and two workshops.
    const at = (id, wait) => {
        const p = game.places.find((q) => q.id === id || (id === 'workshop' && q.kind === 'project' && !q.taken));
        if (!p) return null;
        if (id === 'workshop') p.taken = true;
        return { x: p.x, z: p.z, yaw: Math.atan2(p.hx - p.x, p.hz - p.z), wait };
    };
    // (The corners in between keep him off the well, the bench and the board.)
    const rounds = [at('post', 3), { x: 3, z: 5, wait: 0 }, at('home', 3), { x: -4, z: -3, wait: 0 }, at('board', 3), { x: 10.8, z: -5, wait: 0 }, at('workshop', 2.5), at('workshop', 2.5)].filter(Boolean);
    for (const p of game.places) delete p.taken;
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
        // The people below are copies of the models above, each dressed in their own colours.
        {
            id: 'taro',
            name: 'Taro',
            role: 'waters the vegetable plots',
            model: 'gakuran',
            look: { hair: '#3a2618', top: '#5e6b34', bottoms: '#5b4330', shoes: '#3b2a1e', skin: { s: 1.2, v: 0.94 } },
            height: 1.7,
            hat: true,
            job: 'water',
            stops: furrow,
            from: furrow[0],
            lines: [
                'Every row gets a drink, morning and evening. The ones nearest Willow pond drink the most.',
                'The vegetables Aiko takes to the square come from right here.',
                'If a shower comes over, don’t run. They pass in a few minutes, and there’s often a rainbow after.',
            ],
        },
        {
            id: 'yui',
            name: 'Yui',
            role: 'bringing in the wheat',
            model: 'maid',
            look: { dress: '#2f3a66', sleeves: '#2f3a66', hair: '#6a3f25', eyes: '#6b4a2b', hide: ['headdress'] },
            height: 1.55,
            hat: true,
            job: 'harvest',
            stops: wheatEdge,
            from: wheatEdge[0],
            lines: [
                'I bring a little in every day, so it never all ripens at once.',
                'The cows past the wheat are Genji’s. He’s always mending that fence.',
                'Jump twice and you fly. From up there the fields look like a patchwork quilt.',
            ],
        },
        fence && {
            id: 'genji',
            name: 'Genji',
            role: 'mending the pasture fence',
            model: 'infosec',
            look: { top: '#4d6a99', bottoms: '#4a3a2c', shoes: '#3a2c22', skin: { s: 1.15, v: 0.95 }, hide: ['tie'] },
            height: 1.64,
            job: 'mend',
            speed: 0.85,
            stops: fence,
            from: fence[0],
            lines: [
                'Forty years I’ve mended this fence, and the cows still find the loose post.',
                'Walk up to a cow and press E. They like a scratch behind the ears.',
                'The goats live up on the shrine hill. They climb better than I ever did.',
            ],
        },
        {
            id: 'hana',
            name: 'Hana',
            role: 'on the phone',
            model: 'maid',
            look: { dress: '#6e2433', sleeves: '#6e2433', hair: '#7a3b22' },
            height: 1.6,
            job: 'phone',
            speed: 0.7,
            stops: phoneSpots,
            from: phoneSpots[0],
            lines: [
                'Sorry, that’s my sister. She wants to know if the vending machine still has peach soda. It does.',
                'Have you met Pochi? Pet him once and he’ll follow you all over the valley.',
                'Press M for the map. You can go anywhere in the valley from it, even the summit.',
            ],
        },
        rounds.length > 1 && {
            id: 'kenji',
            name: 'Kenji',
            role: 'the village postman',
            model: 'gakuran',
            look: { top: '#2f5597', bottoms: '#1f2d4d' },
            height: 1.74,
            job: 'post',
            speed: 1.3,
            stops: rounds,
            from: rounds[0],
            lines: [
                'Letters for Shubhanshu go in the red post box on the square. I take them to him myself.',
                'Round the square, past his house, along the workshops and back. Every day, rain or shine.',
                'The notice board on the square lists everywhere he has worked. I pin up the new notices.',
            ],
        },
        {
            id: 'daichi',
            name: 'Daichi',
            role: 'carries the farm’s crates',
            model: 'infosec',
            look: { hair: '#1e1b1a', top: '#2c3e66', bottoms: '#a88f62', shoes: '#2b2b2b', hide: ['tie', 'glasses'] },
            height: 1.75,
            job: 'carry',
            speed: 1.05,
            path: [
                [skills.x0 - 3, skills.z0 + 14.5],
                [33, 17.5],
                [20, 13],
                [6, 6],
            ],
            lines: [
                'Everything from the skills farm goes to the square in this crate. Rin grows it, I carry it.',
                'Lift with your legs, not your back. Genji taught me that.',
                'There’s a kei truck parked by the square. I could drive, but the walk keeps me fit.',
            ],
        },
        {
            id: 'sora',
            name: 'Sora',
            role: 'out for a run',
            model: 'neo',
            look: { dress: '#2a2f45', hair: '#d4708a', shoes: '#8a8f99' },
            height: 1.62,
            job: 'jog',
            speed: 2.7,
            // Along the west road from the square, to where it drops down to the river.
            path: [
                [-16, -6.6],
                [-34, -14.5],
                [-70, -26.5],
                [-80, -29.1],
            ],
            lines: [
                'Out along the west road to where it drops down to the river, and back. Three times. Then breakfast.',
                'Swim out to the island in Mirror lake if you want a real workout.',
                'I passed a paper crane on my run. I’m not telling you where.',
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
    // Going from stop to stop (def.stops) and doing the clip at each, `times` over.
    water: { rounds: true, clip: 'water', times: 1, grip: { right: 1.0 } },
    harvest: { rounds: true, clip: 'harvest', times: 2 },
    mend: { rounds: true, clip: 'kneel', times: 1, grip: { right: 1.1 } },
    // On the phone at each spot, and still holding it to her ear as she walks between them.
    phone: { rounds: true, clip: 'phone', times: 2, over: { clip: 'phone', mask: 'arms' }, grip: { right: 0.8 } },
    post: { rounds: true },
    // Back and forth along def.path: with the crate towards the square, without it back.
    carry: { over: { clip: 'carryWalk', mask: 'upper', when: (v) => v.carrying }, grip: { left: 0.35, right: 0.35 } },
    jog: {},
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
        this.stop = 0; // which of def.stops they are at or going to
        this.stopDir = 1;
        this.doing = null; // the clip (or 'wait') they are doing at a stop
        this.doT = 0;
        this.doLen = 0;
        this.carrying = false;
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
        if (d.look) dress(vrm, d.model, d.look);
        const a = new Avatar(vrm, { height: d.height || 1.6 + (d.id === 'haru' ? 0.12 : 0), motions, style: STYLE[d.id] });
        this.avatar = a;
        this.root.add(a.root);
        this.root.visible = true;
        this.fresh = true;
        // The ink outlines, which are left out far off.
        const outlines = new Set();
        a.root.traverse((o) => {
            if (o.isMesh) for (const m of [].concat(o.material)) if (m?.isOutline) outlines.add(m);
        });
        this.outlines = [...outlines];
        this.outlined = true;
        if (d.hat) wearHat(a, props.hat());
        // Props sit in the right hand, made for a fist in the T-pose (arm along -X, palm down).
        if (d.job === 'hoe') holdIn(a, 'rightHand', props.hoe(), { offset: new THREE.Vector3(-0.05, -0.03, 0), rot: [Math.PI / 2, 0, 0] });
        if (d.job === 'sweep') holdIn(a, 'rightHand', props.broom(), { offset: new THREE.Vector3(-0.05, -0.03, 0), rot: [-Math.PI / 2, 0, 0] });
        if (d.job === 'fish') {
            const rod = props.rod();
            holdIn(a, 'rightHand', rod, { offset: new THREE.Vector3(-0.05, -0.03, 0), rot: [Math.PI / 2 + 0.75, 0, 0] });
            this.rod = rod;
            if (!this.line3) this.makeLine();
            this.line3.visible = this.bobber.visible = true;
        }
        if (d.job === 'walk') holdIn(a, 'leftHand', props.basket(), { offset: new THREE.Vector3(0.07, -0.17, 0) });
        if (d.job === 'plant') holdIn(a, 'leftHand', props.bundle(), { offset: new THREE.Vector3(0.06, -0.03, 0), rot: [Math.PI / 2, 0, 0] });
        if (d.job === 'water') {
            this.can = props.can();
            holdIn(a, 'rightHand', this.can, { offset: new THREE.Vector3(-0.06, -0.02, 0) });
        }
        if (d.job === 'mend') holdIn(a, 'rightHand', props.hammer(), { offset: new THREE.Vector3(-0.06, -0.025, -0.05) });
        if (d.job === 'phone') holdIn(a, 'rightHand', props.phone(), { offset: new THREE.Vector3(-0.07, -0.035, 0.01) });
        if (d.job === 'post') {
            const bag = props.satchel();
            holdIn(a, 'hips', bag, { offset: new THREE.Vector3(0.2 * a.scale, -0.06, 0.02) });
        }
        if (d.job === 'carry') {
            this.crate = props.crate();
            holdIn(a, 'spine', this.crate, { offset: new THREE.Vector3(0, 0.02, 0.3) });
            this.crate.visible = false;
        }
    }

    // Takes the body away again (when far, on a phone), keeping the model's shared textures.
    detach() {
        const a = this.avatar;
        if (!a) return;
        this.root.remove(a.root);
        a.root.traverse((o) => {
            if (!o.isMesh) return;
            o.geometry?.dispose();
            o.skeleton?.dispose();
            for (const m of Array.isArray(o.material) ? o.material : [o.material]) m?.dispose();
        });
        this.avatar = null;
        this.outlines = null;
        this.can = null;
        this.crate = null;
        this.rod = null;
        if (this.line3) this.line3.visible = this.bobber.visible = false;
        this.root.visible = false;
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
        if (JOBS[d.job]?.rounds) {
            this.rounds(dt, t, P);
            return P;
        }
        if (d.job === 'carry' || d.job === 'jog') {
            this.travel(dt, t, P);
            return P;
        }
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
                this.clipNew = true;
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
            this.travel(dt, t, P);
            // The basket rides in the crook of her left arm.
            P.arms[1].sh = 0.35;
            P.arms[1].el = -1.55;
            P.arms[1].out = 0.28;
            P.arms[1].grip = 0.9;
        }
        return P;
    }

    /*
     * Rounds: walk to each of def.stops ({ x, z, yaw }) in turn and do the job's clip
     * there, `times` over, facing yaw. A stop with `wait` is stood at for that many seconds
     * instead (0: only a corner to turn). Back and forth through the stops, or round them
     * if def.loop.
     */
    rounds(dt, t, P) {
        const d = this.def;
        const J = JOBS[d.job];
        const S = d.stops;
        idlePose(t, P);
        this.walkSpeed = 0;
        if (this.talk > 0) {
            this.doing = null;
            return;
        }
        const s = S[this.stop];
        if (this.doing) {
            this.doT += dt;
            if (s.yaw != null) this.turnTo(s.yaw, dt);
            this.jobEffects(dt);
            if (this.doT >= this.doLen) {
                this.doing = null;
                this.nextStop();
            }
            return;
        }
        if (!this.stepToward(s.x, s.z, d.speed || 1.1, dt, P)) return;
        if (s.wait === 0) {
            // Only a corner to turn.
            this.nextStop();
            return;
        }
        const A = this.avatar?.anim;
        const clip = J.clip && A?.has(J.clip) ? J.clip : null;
        this.doing = clip || 'wait';
        this.doLen = s.wait ?? (clip ? A.lib.clips[clip].duration * (J.times || 1) - 0.12 : 2.5 + Math.random() * 2);
        this.doT = 0;
        this.clipNew = true;
    }

    nextStop() {
        const n = this.def.stops.length;
        if (this.def.loop) {
            this.stop = (this.stop + 1) % n;
            return;
        }
        if (this.stop + this.stopDir < 0 || this.stop + this.stopDir >= n) this.stopDir = -this.stopDir;
        this.stop += this.stopDir;
    }

    // Back and forth along def.path, stopping a while at each end.
    travel(dt, t, P) {
        const d = this.def;
        idlePose(t, P);
        this.walkSpeed = 0;
        if (this.talk > 0) return;
        if (this.wait > 0) {
            this.wait -= dt;
            P.neckY = Math.sin(t * 0.6) * 0.5;
            // The crate is picked up at the far end, and put down on the square.
            if (d.job === 'carry' && this.wait <= 0) this.carrying = this.dir > 0;
            return;
        }
        const path = d.path;
        const ni = this.leg + this.dir;
        const [tx, tz] = path[ni];
        if (d.job === 'carry') this.carrying = this.dir > 0;
        if (!this.stepToward(tx, tz, d.speed || 1.25, dt, P)) return;
        this.leg = ni;
        if (ni === 0 || ni === path.length - 1) {
            this.dir = -this.dir;
            this.wait = d.job === 'jog' ? 3 + Math.random() * 2 : 3 + Math.random() * 3;
            if (d.job === 'carry') this.carrying = false;
        }
    }

    // A step towards a point; true once there. They wait if the player is in the way.
    stepToward(tx, tz, speed, dt, P) {
        const g = this.game;
        const dx = tx - this.pos.x;
        const dz = tz - this.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.35) return true;
        const pdx = g.player.pos.x - this.pos.x;
        const pdz = g.player.pos.z - this.pos.z;
        const blocked = Math.hypot(pdx, pdz) < 1.4 && pdx * dx + pdz * dz > 0;
        const v = blocked ? 0 : Math.min(speed, dist / Math.max(dt, 1e-3));
        this.pos.x += (dx / dist) * v * dt;
        this.pos.z += (dz / dist) * v * dt;
        this.turnTo(Math.atan2(dx, dz), dt, 4);
        this.ground();
        locomotion(this.motion, dt, { mode: 'walk', speed: v, grounded: true, seed: 3 }, P);
        this.walkSpeed = v;
        this.stepT = (this.stepT || 0) + v * dt;
        if (this.stepT > (v > 2 ? 1.25 : 0.75)) {
            this.stepT = 0;
            if (this.near < 12) g.audio.step(g.player.surface(this.pos.x, this.pos.z), Math.max(0.05, (v > 2 ? 0.45 : 0.35) - this.near / 40), true);
        }
        return false;
    }

    turnTo(yaw, dt, rate = 3) {
        const dy = Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw));
        this.yaw += dy * Math.min(1, dt * rate);
    }

    // What the work looks and sounds like: water from the can, the hammer, the wheat.
    jobEffects(dt) {
        const g = this.game;
        const d = this.def;
        if (this.near > 40 || !this.root.visible) return;
        const T = this.doT;
        if (d.job === 'water' && this.can && T > 0.7 && T < this.doLen - 0.6) {
            const tip = this.can.userData.tip.getWorldPosition(_tip);
            this._drip = (this._drip || 0) + dt * 40;
            while (this._drip > 1) {
                this._drip--;
                const f = 0.6 + Math.random() * 0.5;
                g.fx.emit(tip.x, tip.y, tip.z, Math.sin(this.yaw) * f + (Math.random() - 0.5) * 0.3, -0.3 - Math.random() * 0.4, Math.cos(this.yaw) * f + (Math.random() - 0.5) * 0.3, 0.45, 0.035 + Math.random() * 0.02, 0.78, 0.88, 1.0);
            }
        } else if (d.job === 'mend' && T > 2.2 && T < this.doLen - 0.4) {
            this._knock = (this._knock ?? 0.5) - dt;
            if (this._knock <= 0) {
                this._knock = 0.55 + Math.random() * 0.25;
                if (this.near < 25) g.audio.thunk?.(Math.max(0.08, 0.7 - this.near / 30));
            }
        } else if (d.job === 'harvest') {
            const len = this.avatar?.anim?.lib.clips.harvest?.duration || 2.5;
            const ph = T % len;
            if (ph > 0.85 && ph < 0.95 && !this._pulled) {
                this._pulled = true;
                if (this.near < 16) g.audio.swish?.(Math.max(0.08, 0.5 - this.near / 30));
            }
            if (ph < 0.5) this._pulled = false;
        }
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

    update(dt, cam, view, far = 170) {
        const g = this.game;
        const p = g.player.pos;
        this.near = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
        if (!this.avatar) return;
        this.t += dt;
        const camD = cam.position.distanceTo(this.pos);
        // Drawn and moved only when in view and near enough to see; their work goes on regardless.
        _sphere.center.set(this.pos.x, this.pos.y + 0.9, this.pos.z);
        const seen = camD < far && (!view || view.intersectsSphere(_sphere));
        this.root.visible = seen;
        // Past 25 m the outline is under a pixel wide: not drawing it saves a quarter of the draw calls.
        const outline = camD < 25;
        if (seen && outline !== this.outlined) {
            this.outlined = outline;
            for (const m of this.outlines) m.visible = outline;
        }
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
        if (!seen) {
            this.away = true;
            return;
        }
        if (this.away) {
            // Back in view: the time away isn't movement to walk off.
            this.away = false;
            this.last.copy(this.pos);
            this.lastYaw = this.yaw;
            this.since = 0;
        }
        // Far away, move them less often.
        this.frame++;
        this.since += dt;
        const every = camD > 70 ? 4 : camD > 35 ? 2 : 1;
        if (this.frame % every === 0 || this.fresh) {
            const step = Math.min(this.since, 0.1);
            if (this.avatar.anim) this.perform(step, job, camD);
            else this.avatar.pose(step, this.pose, { smile: this.talkBlend * 0.7 });
            this.since = 0;
            this.fresh = false;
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

        // The job: its own clip if there is one (on a round, the one for this stop), else
        // posed in code over the clips.
        const J = JOBS[d.job] || {};
        const name = J.rounds ? (this.doing !== 'wait' ? this.doing : null) : J.clip;
        const clip = name && A.has(name) ? name : null;
        const cw = clip ? (J.clipWeight ? J.clipWeight(this) : 1) : 0;
        const busy = 1 - talk;
        if (clip) A.want('job', clip, busy * cw, { fade: 0.4, rate: J.rate || 1, restart: !!this.clipNew });
        else A.stop('job', 0.4);
        this.clipNew = false;
        A.setGait(clip ? Math.max(0.001, 1 - busy * cw) : 1, 0.4);
        // Over standing and walking, the upper body can keep at something: the phone, the crate.
        if (J.over && A.has(J.over.clip)) {
            const on = (J.over.when ? (J.over.when(this) ? 1 : 0) : 1) * (1 - cw);
            A.want('jobOver', J.over.clip, on * (this.carrying ? 1 : busy), { layer: 'over', mask: MASKS[J.over.mask], fade: 0.35 });
        }
        if (this.crate) this.crate.visible = this.carrying;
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
        const gl = a.glance(dt, (d.path && this.wait > 0) || this.doing === 'wait' ? busy : 0);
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

// For each quality setting: how many villagers can have a body at once, and how far away
// (metres) they are drawn. Each body is some 70,000 triangles and 27 draw calls up close.
const BODIES = { low: [5, 100], medium: [9, 140], high: [12, 170] };

export class Villagers {
    constructor(game) {
        this.game = game;
        this.list = PEOPLE(game).map((d) => new Villager(d, game));
        this.group = new THREE.Group();
        for (const v of this.list) this.group.add(v.root);
        game.scene.add(this.group);
        // How many can have a body at once, and how far away they are drawn.
        const [cap, far] = BODIES[game.tier.name] || BODIES.high;
        this.cap = Math.min(cap, this.list.length);
        this.far = far;
        this.ready = false;
        this.loading = false;
    }

    /*
     * Bodies load as the player comes within sight of them, nearest first and one at a
     * time, so the game stays smooth and a phone never holds more than it can draw. Once
     * the cap is reached, a body much farther away than the one waiting is let go to make
     * room: one off screen if there is one, else the farthest.
     */
    async load() {
        this.motions = await loadMotions();
        this.ready = true;
    }

    stream() {
        if (!this.ready || this.loading || this.game.disposed) return;
        const p = this.game.player.pos;
        const reach = this.far + 20;
        let next = null;
        let nd = reach;
        let held = 0;
        for (const v of this.list) {
            if (v.avatar) held++;
            else if (!v.failed && v.near < nd) {
                nd = v.near;
                next = v;
            }
        }
        if (!next) return;
        if (held >= this.cap) {
            let drop = null;
            let best = -Infinity;
            for (const v of this.list) {
                if (!v.avatar || v.talk > 0 || v.near < nd + 25) continue;
                const score = v.near + (v.root.visible ? 0 : 1000);
                if (score > best) {
                    best = score;
                    drop = v;
                }
            }
            if (!drop) return;
            drop.detach();
        }
        this.loading = true;
        loadVrm(next.def.model, { share: true })
            .then((vrm) => {
                if (!this.game.disposed) next.attach(vrm, this.motions);
            })
            .catch((e) => {
                next.failed = true;
                console.warn('village: could not load', next.def.model, e);
            })
            .finally(() => {
                this.loading = false;
            });
    }

    update(dt, camera) {
        camera.updateMatrixWorld();
        _view.setFromProjectionMatrix(_m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        for (const v of this.list) v.update(dt, camera, _view, this.far);
        this.stream();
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
