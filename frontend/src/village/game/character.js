import * as THREE from 'three';
import { toon } from './shared';

/*
 * The player: Shubhanshu, drawn from his photos on the site. Thick dark hair swept up
 * and back, sunglasses, a short beard and moustache, a light checked blazer over a dark
 * shirt (or the grey sweatshirt), dark trousers and white trainers.
 *
 * Everything about how he looks is in LOOK below, so a better match (from a colour
 * photo) is a matter of changing a few colours and sizes. He is built from rounded
 * parts on a skeleton of joints, and every pose (walking, running, swimming, flying,
 * driving) is worked out each frame rather than played from a file.
 */
export const LOOK = {
    skin: '#b47b56',
    skinShade: '#8f5c3e',
    hair: '#1b1511',
    beard: '#2a1d16',
    glasses: '#15171c',
    glassesFrame: '#2b2b2b',
    shirt: '#2d3542',
    blazer: '#c9c7c1',
    blazerLines: '#8d8a84',
    sweatshirt: '#b9bcbf',
    trousers: '#2b3140',
    shoes: '#f2f2ef',
    soles: '#c9c9c4',
    height: 1.76,
};

const checkedTexture = (base, lines) => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = base;
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = lines;
    g.globalAlpha = 0.65;
    g.lineWidth = 2;
    for (let i = 0; i <= 64; i += 16) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 64);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i);
        g.lineTo(64, i);
        g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
};

const capsule = (r, len, color) => {
    const g = new THREE.CapsuleGeometry(r, len, 4, 10);
    g.translate(0, -len / 2 - r, 0); // hangs down from its joint
    return new THREE.Mesh(g, color instanceof THREE.Material ? color : toon(color));
};

const joint = (parent, x, y, z) => {
    const j = new THREE.Group();
    j.position.set(x, y, z);
    parent.add(j);
    return j;
};

export class Character {
    constructor(outfit = 'blazer') {
        this.root = new THREE.Group();
        this.body = new THREE.Group(); // pitches and rolls for swimming and flying
        this.root.add(this.body);
        this.outfit = outfit;
        this.phase = 0;
        this.blend = { walk: 0, run: 0, swim: 0, fly: 0, air: 0, sit: 0 };
        this.build();
    }

    build() {
        const L = LOOK;
        const skin = toon(L.skin);
        const jacket = this.outfit === 'blazer' ? toon('#ffffff', { map: checkedTexture(L.blazer, L.blazerLines) }) : toon(L.sweatshirt);
        const trousers = toon(L.trousers);

        this.body.position.y = 0.95;
        const hips = joint(this.body, 0, 0, 0);
        this.hips = hips;
        const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.12, 4, 10).rotateZ(Math.PI / 2), trousers);
        pelvis.scale.set(1, 1, 0.75);
        hips.add(pelvis);

        // Torso: shirt underneath, jacket around it.
        const spine = joint(hips, 0, 0.06, 0);
        this.spine = spine;
        const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.32, 4, 12), toon(this.outfit === 'blazer' ? L.shirt : L.sweatshirt));
        chest.position.y = 0.3;
        chest.scale.set(1.05, 1, 0.68);
        spine.add(chest);
        if (this.outfit === 'blazer') {
            for (const s of [-1, 1]) {
                const panel = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.36, 4, 8), jacket);
                panel.position.set(s * 0.085, 0.29, 0.015);
                panel.scale.set(1, 1, 0.82);
                panel.rotation.z = s * 0.06;
                spine.add(panel);
                const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.02), jacket);
                lapel.position.set(s * 0.06, 0.45, 0.115);
                lapel.rotation.z = -s * 0.35;
                spine.add(lapel);
            }
            const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.34, 4, 12), jacket);
            back.position.set(0, 0.29, -0.02);
            back.scale.set(1.08, 1, 0.62);
            spine.add(back);
        }
        // Neck and head.
        const neck = joint(spine, 0, 0.6, 0);
        neck.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 10).translate(0, 0.04, 0), skin));
        const head = joint(neck, 0, 0.1, 0.005);
        this.head = head;
        this.neck = neck;
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), skin);
        skull.scale.set(0.92, 1.12, 1.0);
        skull.position.y = 0.11;
        head.add(skull);
        // Jaw, a touch narrower, with the beard on it.
        const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), toon(L.beard));
        jaw.position.set(0, 0.075, 0.012);
        jaw.scale.set(0.98, 1.0, 1.02);
        head.add(jaw);
        const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.32), skin);
        mouth.position.set(0, 0.082, 0.028);
        head.add(mouth);
        const moustache = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.045, 2, 6).rotateZ(Math.PI / 2), toon(L.beard));
        moustache.position.set(0, 0.07, 0.1);
        head.add(moustache);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 6).rotateX(Math.PI / 2.3), toon(L.skinShade));
        nose.position.set(0, 0.11, 0.112);
        head.add(nose);
        for (const s of [-1, 1]) {
            const ear = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), skin);
            ear.scale.set(0.5, 1, 0.8);
            ear.position.set(s * 0.105, 0.115, -0.005);
            head.add(ear);
        }
        // Sunglasses.
        const lens = toon(L.glasses, { emissive: '#0d1626', emissiveIntensity: 0.3 });
        const frame = toon(L.glassesFrame);
        for (const s of [-1, 1]) {
            const l = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.038, 0.01), lens);
            l.position.set(s * 0.04, 0.135, 0.112);
            l.rotation.y = s * 0.12;
            head.add(l);
            const temple = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.008, 0.11), frame);
            temple.position.set(s * 0.1, 0.142, 0.06);
            head.add(temple);
        }
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.008, 0.012), frame);
        bridge.position.set(0, 0.153, 0.114);
        head.add(bridge);
        // Hair: thick, wavy, swept up at the front and back over the crown.
        const hair = toon(L.hair);
        const tufts = [
            [0, 0.2, -0.01, 0.112, 1.05, 0.62, 1.05],
            [0, 0.235, 0.045, 0.085, 1.0, 0.7, 0.9],
            [0.035, 0.255, 0.06, 0.06, 1, 0.8, 1],
            [-0.03, 0.25, 0.07, 0.058, 1, 0.75, 1],
            [0.0, 0.26, 0.0, 0.08, 1.1, 0.7, 1],
            [0, 0.17, -0.07, 0.1, 1.05, 0.95, 0.8],
            [0.085, 0.17, -0.01, 0.06, 0.6, 1.1, 1.2],
            [-0.085, 0.17, -0.01, 0.06, 0.6, 1.1, 1.2],
            [0.05, 0.225, -0.05, 0.07, 1, 0.8, 1],
            [-0.05, 0.225, -0.05, 0.07, 1, 0.8, 1],
        ];
        for (const [x, y, z, r, sx, sy, sz] of tufts) {
            const t = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), hair);
            t.position.set(x, y, z);
            t.scale.set(sx, sy, sz);
            head.add(t);
        }
        this.headParts = head;

        // Arms.
        this.arms = [-1, 1].map((s) => {
            const shoulder = joint(spine, s * 0.22, 0.52, 0);
            const upper = capsule(0.055, 0.22, jacket);
            shoulder.add(upper);
            const elbow = joint(shoulder, 0, -0.32, 0);
            const lower = capsule(0.048, 0.2, jacket);
            elbow.add(lower);
            const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 8), toon(this.outfit === 'blazer' ? '#f1f1ee' : L.sweatshirt));
            cuff.position.y = -0.27;
            elbow.add(cuff);
            const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), skin);
            hand.scale.set(0.8, 1.15, 0.6);
            hand.position.y = -0.33;
            elbow.add(hand);
            return { shoulder, elbow, s };
        });

        // Legs.
        this.legs = [-1, 1].map((s) => {
            const hip = joint(hips, s * 0.09, -0.02, 0);
            hip.add(capsule(0.072, 0.3, trousers));
            const knee = joint(hip, 0, -0.44, 0);
            knee.add(capsule(0.06, 0.32, trousers));
            const ankle = joint(knee, 0, -0.44, 0);
            const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 3, 8).rotateX(Math.PI / 2), toon(LOOK.shoes));
            shoe.position.set(0, -0.02, 0.05);
            shoe.scale.set(1.05, 0.8, 1);
            ankle.add(shoe);
            const sole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.24), toon(LOOK.soles));
            sole.position.set(0, -0.055, 0.05);
            ankle.add(sole);
            return { hip, knee, ankle, s };
        });

        this.root.traverse((o) => {
            if (o.isMesh) o.castShadow = false;
        });
        const scale = LOOK.height / 1.78;
        this.root.scale.setScalar(scale);
    }

    setOutfit(outfit) {
        if (outfit === this.outfit) return;
        this.outfit = outfit;
        this.root.remove(this.body);
        this.body = new THREE.Group();
        this.root.add(this.body);
        this.build();
    }

    // Hides the head in first person, so the camera is not inside it.
    setFirstPerson(on) {
        this.head.visible = !on;
    }

    /*
     * Poses the body. `s` holds speed (m/s), mode, whether grounded, vertical speed, turn
     * rate, and for flying the pitch of travel.
     */
    animate(dt, s) {
        const k = 1 - Math.exp(-10 * dt);
        const B = this.blend;
        // A bad frame (a NaN speed, say) must not freeze the pose for good.
        if (!Number.isFinite(this.phase)) this.phase = 0;
        for (const key in B) if (!Number.isFinite(B[key])) B[key] = 0;
        if (!Number.isFinite(s.speed)) s.speed = 0;
        const swim = s.mode === 'swim' ? 1 : 0;
        const fly = s.mode === 'fly' ? 1 : 0;
        const sit = s.mode === 'drive' ? 1 : 0;
        const air = !swim && !fly && !sit && !s.grounded ? 1 : 0;
        const moving = Math.min(1, s.speed / 3.5);
        B.swim += (swim - B.swim) * k;
        B.fly += (fly - B.fly) * k;
        B.sit += (sit - B.sit) * k;
        B.air += (air - B.air) * k;
        B.walk += ((1 - swim - fly - sit) * moving - B.walk) * k;
        B.run += ((1 - swim - fly - sit) * Math.max(0, Math.min(1, (s.speed - 4.5) / 3)) - B.run) * k;

        const cadence = swim ? 1.6 : fly ? 1 : 1.2 + s.speed * 0.55;
        this.phase += dt * cadence * Math.PI;
        const p = this.phase;
        const sw = Math.sin(p);
        const cw = Math.cos(p);
        const t = performance.now() / 1000;
        const breathe = Math.sin(t * 1.8) * 0.012;

        const stride = 0.45 * B.walk + 0.35 * B.run;
        // Legs.
        this.legs.forEach((leg, i) => {
            const side = i === 0 ? 1 : -1;
            const swing = Math.sin(p + (i ? Math.PI : 0));
            let hip = swing * stride;
            let knee = Math.max(0, -Math.cos(p + (i ? Math.PI : 0))) * (0.6 * B.walk + 0.7 * B.run);
            // Swimming: a flutter kick.
            hip = hip * (1 - B.swim) + Math.sin(t * 9 + i * Math.PI) * 0.25 * B.swim;
            knee = knee * (1 - B.swim) + 0.15 * B.swim;
            // Flying: legs together, a little bent.
            hip = hip * (1 - B.fly) + (0.08 + side * 0.02) * B.fly;
            knee = knee * (1 - B.fly) + (0.25 + Math.sin(t * 2 + i) * 0.05) * B.fly;
            // In the air: tucked.
            hip = hip * (1 - B.air) + (-0.5 + i * 0.25) * B.air;
            knee = knee * (1 - B.air) + (0.9 - i * 0.3) * B.air;
            // Sitting.
            hip = hip * (1 - B.sit) - 1.45 * B.sit;
            knee = knee * (1 - B.sit) + 1.5 * B.sit;
            leg.hip.rotation.x = -hip;
            leg.knee.rotation.x = knee;
            leg.hip.rotation.z = side * -0.03;
        });
        // Arms.
        this.arms.forEach((arm, i) => {
            const swing = Math.sin(p + (i ? 0 : Math.PI));
            let sh = swing * (0.4 * B.walk + 0.55 * B.run);
            let el = -(0.25 + 0.9 * B.run) * (B.walk + B.run > 0.05 ? 1 : 0.3);
            let out = 0.08;
            // Swimming: front crawl, each arm in turn.
            const stroke = t * 4.2 + (i ? Math.PI : 0);
            sh = sh * (1 - B.swim) + (stroke % (Math.PI * 2)) * B.swim - Math.PI * B.swim * 0.0;
            el = el * (1 - B.swim) - 0.3 * B.swim;
            // Flying: one fist forward, one arm back, when fast; both out when slow.
            const fast = Math.min(1, s.speed / 14);
            const flySh = i === 0 ? -2.8 * fast + -0.2 * (1 - fast) : 0.3 * fast - 0.2 * (1 - fast);
            const flyOut = (1 - fast) * 1.2;
            sh = sh * (1 - B.fly) + flySh * B.fly;
            el = el * (1 - B.fly) + (i === 0 ? -0.1 : -0.3) * B.fly;
            out = out * (1 - B.fly) + flyOut * B.fly;
            // In the air: arms up for balance.
            sh = sh * (1 - B.air) - 0.9 * B.air;
            out = out * (1 - B.air) + 0.6 * B.air;
            // Hands on the wheel.
            sh = sh * (1 - B.sit) - 1.0 * B.sit;
            el = el * (1 - B.sit) - 0.6 * B.sit;
            out = out * (1 - B.sit) + 0.1 * B.sit;
            arm.shoulder.rotation.x = -sh;
            arm.shoulder.rotation.z = arm.s * out;
            arm.elbow.rotation.x = el;
        });
        // Body: bob, lean, and the pitch for swimming and flying.
        const bob = Math.abs(cw) * (0.03 * B.walk + 0.06 * B.run);
        this.hips.position.y = bob - 0.42 * B.sit + breathe * 0.3;
        this.spine.rotation.x = 0.06 * B.walk + 0.18 * B.run + breathe;
        this.spine.rotation.y = sw * 0.06 * (B.walk + B.run);
        const swimPitch = 1.35;
        const flyPitch = 0.3 + Math.min(1, s.speed / 14) * 1.15 - (s.climb || 0) * 0.4;
        const pitch = swimPitch * B.swim + flyPitch * B.fly;
        this.body.rotation.x += (pitch - this.body.rotation.x) * k;
        this.body.rotation.z += (-(s.turn || 0) * 0.5 * (B.fly + 0.15 * B.run) - this.body.rotation.z) * k;
        // The head looks up when swimming, ahead when flying.
        this.neck.rotation.x = -0.9 * B.swim - 0.8 * B.fly * Math.min(1, s.speed / 14) + (s.look || 0) * (1 - B.swim - B.fly) * 0.4;
        this.neck.rotation.y = (s.lookYaw || 0) * 0.6 * (1 - B.swim - B.fly);
    }
}
