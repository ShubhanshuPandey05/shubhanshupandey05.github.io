import * as THREE from 'three';
import { layout, WATER } from './world';
import { toonGradient } from './shared';

/*
 * The animals: Pochi the Shiba, who waits on the square and follows you once you have
 * made friends; Mochi the cat, napping by Shubhanshu's door; cows grazing in a fenced
 * pasture past the wheat; and goats picking their way over the shrine hill.
 *
 * Every animal is built here from rounded shapes on a skeleton of joints, and walks
 * with a real four-legged gait (each leg a quarter of a stride after the last, a trot
 * when hurrying), so nothing is downloaded and nothing needs a licence. Walk up and
 * press E to pet one.
 */
const mat = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), ...extra });
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const spotsTexture = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#f4f1ea';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#2a2523';
    let s = 9;
    const r = () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
    };
    for (let i = 0; i < 9; i++) {
        const x = r() * 128;
        const y = r() * 128;
        g.beginPath();
        for (let k = 0; k < 9; k++) {
            const a = (k / 9) * Math.PI * 2;
            const rr = 9 + r() * 12;
            g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8);
        }
        g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
};

const SPECIES = {
    dog: {
        label: 'Pochi · Shiba dog',
        verb: 'Pet Pochi',
        len: 0.5,
        bodyR: 0.14,
        leg: 0.34,
        legR: 0.04,
        head: 0.12,
        neck: 0.14,
        coat: '#c9763a',
        belly: '#f3e4c8',
        ears: 'pointy',
        snout: 0.1,
        tail: 'curl',
        walk: 1.4,
        run: 6.5,
        r: 0.35,
    },
    cat: {
        label: 'Mochi · cat',
        verb: 'Pet Mochi',
        len: 0.34,
        bodyR: 0.085,
        leg: 0.2,
        legR: 0.025,
        head: 0.085,
        neck: 0.07,
        coat: '#8d8780',
        belly: '#efe8de',
        stripes: true,
        ears: 'cat',
        snout: 0.03,
        tail: 'long',
        walk: 0.8,
        run: 3.5,
        r: 0.25,
    },
    cow: {
        label: 'Cow',
        verb: 'Pat the cow',
        len: 1.35,
        bodyR: 0.4,
        leg: 0.72,
        legR: 0.075,
        head: 0.22,
        neck: 0.3,
        coat: '#ffffff',
        spots: true,
        belly: '#f4f1ea',
        ears: 'side',
        snout: 0.2,
        muzzle: '#e9b8a8',
        horns: 'short',
        tail: 'cow',
        udder: true,
        walk: 0.8,
        run: 2.5,
        r: 0.95,
    },
    goat: {
        label: 'Goat',
        verb: 'Pat the goat',
        len: 0.68,
        bodyR: 0.2,
        leg: 0.48,
        legR: 0.04,
        head: 0.13,
        neck: 0.2,
        coat: '#ece5d4',
        belly: '#f6f1e6',
        ears: 'side',
        snout: 0.13,
        muzzle: '#d9c7b3',
        horns: 'curved',
        beard: true,
        tail: 'short',
        walk: 0.9,
        run: 3.5,
        r: 0.45,
    },
};

// Builds one animal: a body, four two-part legs, a neck and head, a tail.
const buildBody = (sp) => {
    const coat = sp.spots ? mat('#ffffff', { map: spotsTexture() }) : mat(sp.coat);
    const belly = mat(sp.belly);
    const dark = mat('#1a1614');
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);
    const hipH = sp.leg + sp.bodyR * 0.3;
    body.position.y = hipH;

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(sp.bodyR, sp.len, 6, 14).rotateX(Math.PI / 2), coat);
    torso.scale.set(0.9, 1, 1);
    body.add(torso);
    const under = new THREE.Mesh(new THREE.CapsuleGeometry(sp.bodyR * 0.8, sp.len * 0.8, 4, 10).rotateX(Math.PI / 2), belly);
    under.position.y = -sp.bodyR * 0.28;
    under.scale.set(0.85, 0.8, 1);
    body.add(under);
    if (sp.stripes) {
        for (let i = 0; i < 4; i++) {
            const st = new THREE.Mesh(new THREE.TorusGeometry(sp.bodyR * 0.98, sp.bodyR * 0.09, 4, 16, Math.PI), mat('#5e5852'));
            st.position.z = -sp.len * 0.35 + i * sp.len * 0.22;
            st.scale.set(0.92, 1.02, 1);
            body.add(st);
        }
    }
    if (sp.udder) {
        const u = new THREE.Mesh(new THREE.SphereGeometry(sp.bodyR * 0.32, 10, 8), mat('#eaa9a0'));
        u.position.set(0, -sp.bodyR * 0.92, -sp.len * 0.3);
        body.add(u);
    }

    const legs = [];
    const lx = sp.bodyR * 0.62;
    const lz = sp.len * 0.46;
    // Front left, front right, back left, back right.
    for (const [x, z] of [
        [lx, lz],
        [-lx, lz],
        [lx, -lz],
        [-lx, -lz],
    ]) {
        const hip = new THREE.Group();
        hip.position.set(x, -sp.bodyR * 0.2, z);
        body.add(hip);
        const upLen = (hipH - sp.bodyR * 0.2) * 0.5;
        const up = new THREE.Mesh(new THREE.CapsuleGeometry(sp.legR * 1.25, upLen, 3, 8).translate(0, -upLen / 2, 0), coat);
        hip.add(up);
        const knee = new THREE.Group();
        knee.position.y = -upLen;
        hip.add(knee);
        const lowLen = upLen;
        const low = new THREE.Mesh(new THREE.CapsuleGeometry(sp.legR, lowLen, 3, 8).translate(0, -lowLen / 2, 0), sp.spots ? belly : coat);
        knee.add(low);
        const foot = new THREE.Mesh(new THREE.SphereGeometry(sp.legR * 1.15, 8, 6), sp.horns ? dark : belly);
        foot.scale.set(1, 0.7, 1.3);
        foot.position.set(0, -lowLen - sp.legR * 0.2, sp.legR * 0.3);
        knee.add(foot);
        legs.push({ hip, knee, front: z > 0, len: upLen * 2 });
    }

    // Neck and head.
    const neck = new THREE.Group();
    neck.position.set(0, sp.bodyR * 0.35, sp.len * 0.5 + sp.bodyR * 0.4);
    body.add(neck);
    const neckMesh = new THREE.Mesh(new THREE.CapsuleGeometry(sp.bodyR * 0.55, sp.neck, 4, 10).translate(0, sp.neck / 2, 0), coat);
    neckMesh.rotation.x = 0.55;
    neck.add(neckMesh);
    const head = new THREE.Group();
    head.position.set(0, Math.cos(0.55) * sp.neck + sp.head * 0.4, Math.sin(0.55) * sp.neck + sp.head * 0.2);
    neck.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(sp.head, 14, 12), coat);
    skull.scale.set(0.95, 0.92, 1.05);
    head.add(skull);
    if (sp.snout) {
        const sn = new THREE.Mesh(new THREE.CapsuleGeometry(sp.head * 0.45, sp.snout, 4, 10).rotateX(Math.PI / 2), sp.muzzle ? mat(sp.muzzle) : belly);
        sn.position.set(0, -sp.head * 0.3, sp.head * 0.7 + sp.snout * 0.4);
        head.add(sn);
        const nose = new THREE.Mesh(new THREE.SphereGeometry(sp.head * 0.16, 8, 6), dark);
        nose.position.set(0, -sp.head * 0.2, sp.head * 0.85 + sp.snout * 0.95);
        head.add(nose);
    }
    for (const s of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(sp.head * 0.11, 8, 6), dark);
        eye.position.set(s * sp.head * 0.45, sp.head * 0.18, sp.head * 0.82);
        head.add(eye);
        const shine = new THREE.Mesh(new THREE.SphereGeometry(sp.head * 0.035, 6, 4), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }));
        shine.position.set(s * sp.head * 0.47, sp.head * 0.23, sp.head * 0.91);
        head.add(shine);
        let ear;
        if (sp.ears === 'pointy' || sp.ears === 'cat') {
            ear = new THREE.Mesh(new THREE.ConeGeometry(sp.head * 0.32, sp.head * (sp.ears === 'cat' ? 0.55 : 0.7), 4), coat);
            ear.position.set(s * sp.head * 0.5, sp.head * 0.85, -sp.head * 0.05);
            ear.rotation.z = -s * 0.25;
        } else {
            ear = new THREE.Mesh(new THREE.CapsuleGeometry(sp.head * 0.14, sp.head * 0.45, 3, 6).rotateZ(Math.PI / 2), coat);
            ear.position.set(s * sp.head * 1.05, sp.head * 0.3, -sp.head * 0.1);
            ear.rotation.z = s * 0.4;
        }
        head.add(ear);
        if (sp.horns === 'short') {
            const h = new THREE.Mesh(new THREE.ConeGeometry(sp.head * 0.1, sp.head * 0.45, 6), mat('#efe3c2'));
            h.position.set(s * sp.head * 0.6, sp.head * 0.75, -sp.head * 0.1);
            h.rotation.z = -s * 0.9;
            head.add(h);
        } else if (sp.horns === 'curved') {
            const h = new THREE.Mesh(new THREE.TorusGeometry(sp.head * 0.35, sp.head * 0.07, 5, 10, Math.PI * 0.9), mat('#9c8b70'));
            h.position.set(s * sp.head * 0.3, sp.head * 0.75, -sp.head * 0.35);
            h.rotation.set(0, Math.PI / 2, 0.4);
            head.add(h);
        }
    }
    if (sp.beard) {
        const b = new THREE.Mesh(new THREE.ConeGeometry(sp.head * 0.18, sp.head * 0.6, 6).rotateX(Math.PI), mat('#d9cdb4'));
        b.position.set(0, -sp.head * 0.8, sp.head * 0.75);
        head.add(b);
    }

    // Tail.
    const tail = new THREE.Group();
    tail.position.set(0, sp.bodyR * 0.45, -sp.len * 0.5 - sp.bodyR * 0.6);
    body.add(tail);
    if (sp.tail === 'curl') {
        const t = new THREE.Mesh(new THREE.TorusGeometry(sp.bodyR * 0.45, sp.bodyR * 0.22, 6, 12, Math.PI * 1.4), coat);
        t.rotation.set(0, Math.PI / 2, 0.3);
        t.position.set(0, sp.bodyR * 0.45, 0.02);
        tail.add(t);
    } else if (sp.tail === 'long') {
        let parent = tail;
        tail.userData.segs = [];
        for (let i = 0; i < 5; i++) {
            const seg = new THREE.Group();
            seg.position.y = i ? sp.len * 0.16 : 0;
            parent.add(seg);
            seg.add(new THREE.Mesh(new THREE.CapsuleGeometry(sp.legR * 0.8, sp.len * 0.14, 3, 6).translate(0, sp.len * 0.08, 0), i % 2 ? mat('#5e5852') : coat));
            tail.userData.segs.push(seg);
            parent = seg;
        }
        tail.rotation.x = -0.6;
    } else if (sp.tail === 'cow') {
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, sp.leg * 0.85, 5).translate(0, -sp.leg * 0.42, 0), coat);
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), dark);
        tuft.position.y = -sp.leg * 0.85;
        tail.add(t, tuft);
    } else {
        const t = new THREE.Mesh(new THREE.ConeGeometry(sp.bodyR * 0.25, sp.bodyR * 0.7, 6), coat);
        t.rotation.x = -0.9;
        t.position.y = sp.bodyR * 0.2;
        tail.add(t);
    }
    root.traverse((o) => {
        if (o.isMesh) o.castShadow = false;
    });
    return { root, body, legs, neck, head, tail, hipH };
};

class Animal {
    constructor(kind, game, home, opts = {}) {
        this.kind = kind;
        this.sp = SPECIES[kind];
        this.game = game;
        this.home = home;
        this.homeR = opts.homeR || 6;
        this.label = opts.label || this.sp.label;
        this.verb = this.sp.verb;
        Object.assign(this, buildBody(this.sp));
        const sc = opts.scale || 1;
        this.root.scale.setScalar(sc);
        this.scale = sc;
        this.pos = new THREE.Vector3(home.x + (Math.random() - 0.5) * 2, 0, home.z + (Math.random() - 0.5) * 2);
        this.yaw = Math.random() * Math.PI * 2;
        this.speed = 0;
        this.phase = Math.random() * 10;
        this.state = opts.state || 'idle';
        this.timer = 1 + Math.random() * 3;
        this.target = null;
        this.happy = 0;
        this.t = Math.random() * 100;
        this.pitch = 0;
        this.follow = false;
        this.ground();
        this.voiceIn = 5 + Math.random() * 20;
    }

    ground() {
        const g = this.game;
        this.pos.y = g.world.heightAt(this.pos.x, this.pos.z);
    }

    landAt(x, z) {
        const g = this.game;
        const h = g.world.heightAt(x, z);
        return h > WATER + 0.35 && !g.colliders.blocked(x, z, this.sp.r * 0.6 * this.scale, h);
    }

    pickTarget() {
        for (let i = 0; i < 12; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.random()) * this.homeR;
            const x = this.home.x + Math.cos(a) * r;
            const z = this.home.z + Math.sin(a) * r;
            if (this.landAt(x, z)) return { x, z };
        }
        return null;
    }

    pet(player) {
        const g = this.game;
        this.happy = 3;
        this.state = 'happy';
        this.timer = 3;
        g.fx.hearts(this.pos.x, this.pos.y + this.hipH * this.scale + 0.3, this.pos.z);
        g.audio.animal?.(this.kind, 1);
        if (this.kind === 'dog') {
            if (!this.follow) g.say('Pochi is following you now. He waits on the shore when you swim.');
            this.follow = true;
        } else if (this.kind === 'cat') g.say('Mochi purrs and leans into your hand.');
        else if (this.kind === 'cow') g.say('The cow looks up, chewing, then goes back to the grass.');
        else g.say('The goat nibbles your sleeve.');
        // Face the player.
        this.faceTo = Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z);
    }

    think(dt) {
        const g = this.game;
        const p = g.player.pos;
        const dp = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
        this.near = dp;
        this.timer -= dt;
        let want = 0;
        let goal = null;
        if (this.state === 'happy') {
            if (this.timer < 0) this.state = this.follow ? 'follow' : 'idle';
        } else if (this.follow && this.kind === 'dog') {
            // Keep a couple of metres behind the player; wait at the water's edge.
            const onFoot = !g.vehicle && g.player.mode !== 'fly';
            const behind = 2.2;
            const bx = p.x - Math.sin(g.player.yaw) * behind;
            const bz = p.z - Math.cos(g.player.yaw) * behind;
            const gap = Math.hypot(bx - this.pos.x, bz - this.pos.z);
            if ((dp > 3 || (dp < 1.3 && gap > 0.6)) && this.landAt(bx, bz)) {
                goal = { x: bx, z: bz };
                want = dp > 9 ? this.sp.run : dp > 5 ? this.sp.run * 0.55 : this.sp.walk * (dp < 1.3 ? 0.7 : 1.2);
                if (!onFoot && dp > 6) want = this.sp.run;
            }
            this.state = goal ? 'follow' : 'sit';
            // Too far behind (a teleport, the truck): catch up out of sight.
            if (dp > 70) this.followTeleport(p);
        } else if (this.kind === 'cat' && this.state === 'sleep') {
            if (dp < 4.5) {
                this.state = 'sit';
                this.timer = 6;
            }
        } else if (this.state === 'idle' || this.state === 'sit' || this.state === 'graze') {
            if (this.timer < 0) {
                const r = Math.random();
                if ((this.kind === 'cow' || this.kind === 'goat') && r < 0.5) {
                    this.state = 'graze';
                    this.timer = 4 + Math.random() * 8;
                } else if (this.kind === 'cat' && dp > 8 && r < 0.4) {
                    this.state = 'sleep';
                    this.timer = 30;
                } else {
                    this.target = this.pickTarget();
                    this.state = this.target ? 'wander' : 'idle';
                    this.timer = 3 + Math.random() * 5;
                }
            }
        } else if (this.state === 'wander') {
            if (this.target) {
                goal = this.target;
                want = this.sp.walk;
                if (Math.hypot(goal.x - this.pos.x, goal.z - this.pos.z) < 0.5 || this.timer < -12) {
                    this.target = null;
                    this.state = this.kind === 'dog' ? 'sit' : 'idle';
                    this.timer = 2 + Math.random() * 5;
                }
            } else this.state = 'idle';
        }
        // A curious dog trots over to say hello before you have met.
        if (this.kind === 'dog' && !this.follow && dp < 9 && dp > 1.6 && this.state !== 'happy') {
            goal = { x: p.x, z: p.z };
            want = this.sp.walk * 1.4;
            this.state = 'wander';
        }
        // Goats and cows step aside when you come right up to them; the cat keeps its distance until petted.
        if ((this.kind === 'goat' || this.kind === 'cow') && dp < 1.2 + this.sp.r && this.state !== 'happy') {
            const a = Math.atan2(this.pos.x - p.x, this.pos.z - p.z);
            goal = { x: this.pos.x + Math.sin(a) * 2, z: this.pos.z + Math.cos(a) * 2 };
            want = this.sp.walk * 1.5;
        }

        if (goal) {
            const dx = goal.x - this.pos.x;
            const dz = goal.z - this.pos.z;
            const want2 = Math.atan2(dx, dz);
            this.yaw += wrap(want2 - this.yaw) * Math.min(1, dt * (this.kind === 'cow' ? 1.5 : 4));
            const facing = Math.cos(wrap(want2 - this.yaw));
            want *= Math.max(0.15, facing);
        } else if (this.faceTo != null && this.state === 'happy') {
            this.yaw += wrap(this.faceTo - this.yaw) * Math.min(1, dt * 4);
        } else if (dp < 6 && (this.state === 'sit' || this.state === 'idle') && this.kind !== 'cow') {
            // Watch the player.
            this.yaw += wrap(Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw) * Math.min(1, dt * 1.5);
        }
        this.speed += (want - this.speed) * Math.min(1, dt * 3);
        if (this.speed > 0.01) {
            const nx = this.pos.x + Math.sin(this.yaw) * this.speed * dt;
            const nz = this.pos.z + Math.cos(this.yaw) * this.speed * dt;
            if (this.landAt(nx, nz) && (this.follow || Math.hypot(nx - this.home.x, nz - this.home.z) < this.homeR + 1.5)) {
                this.pos.x = nx;
                this.pos.z = nz;
                this.ground();
            } else {
                this.speed = 0;
                this.target = null;
                if (this.state === 'wander') this.state = 'idle';
            }
        }
        this.voiceIn -= dt;
        if (this.voiceIn < 0) {
            this.voiceIn = (this.kind === 'cow' ? 25 : this.kind === 'goat' ? 18 : this.kind === 'cat' ? 40 : 30) * (0.6 + Math.random());
            if (dp < 35) g.audio.animal?.(this.kind, Math.max(0.15, 1 - dp / 35));
        }
    }

    followTeleport(p) {
        if (!this.follow) return;
        for (let i = 0; i < 16; i++) {
            const a = Math.random() * Math.PI * 2;
            const x = p.x + Math.cos(a) * 3;
            const z = p.z + Math.sin(a) * 3;
            if (this.landAt(x, z)) {
                this.pos.x = x;
                this.pos.z = z;
                this.ground();
                return;
            }
        }
    }

    // Poses the joints: the gait, the head, the tail.
    animate(dt) {
        const sp = this.sp;
        this.t += dt;
        this.happy = Math.max(0, this.happy - dt);
        const sp1 = this.speed / (this.sp.leg * this.scale * 2.4);
        this.phase += dt * Math.max(0.0, sp1) * Math.PI * 1.6;
        const moving = Math.min(1, this.speed / (sp.walk * 0.5));
        const trot = Math.min(1, Math.max(0, (this.speed - sp.walk * 1.3) / sp.walk));
        // Walk: each leg a quarter stride apart. Trot: diagonal pairs together.
        const walkOff = [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5];
        const trotOff = [0, Math.PI, Math.PI, 0];
        const sitting = this.state === 'sit' ? 1 : 0;
        const lying = this.state === 'sleep' ? 1 : 0;
        this.sitB = lerp(this.sitB || 0, sitting, Math.min(1, dt * 4));
        this.lieB = lerp(this.lieB || 0, lying, Math.min(1, dt * 2));
        const amp = 0.45 + trot * 0.25;
        this.legs.forEach((L, i) => {
            const off = lerp(walkOff[i], trotOff[i], trot);
            const ph = this.phase + off;
            let swing = Math.sin(ph) * amp * moving;
            let bend = Math.max(0, Math.cos(ph)) * (0.7 + trot * 0.4) * moving;
            if (!L.front) bend = -bend * 0.8; // back legs bend the other way at the hock
            // Sitting: back legs folded under, front legs straight.
            if (!L.front) {
                swing = lerp(swing, -1.3, this.sitB);
                bend = lerp(bend, 2.2, this.sitB);
            }
            // Lying: all folded.
            swing = lerp(swing, L.front ? 1.2 : -1.2, this.lieB);
            bend = lerp(bend, L.front ? -2.0 : 2.2, this.lieB);
            L.hip.rotation.x = swing;
            L.knee.rotation.x = bend;
        });
        const bob = Math.abs(Math.sin(this.phase * 2)) * 0.03 * moving * sp.leg;
        this.body.position.y = this.hipH - this.sitB * this.hipH * 0.35 - this.lieB * this.hipH * 0.62 + bob;
        this.body.rotation.x = -this.sitB * 0.55 + this.pitch;
        this.body.rotation.z = this.lieB * 0.15;
        // Head: down to graze, up and about otherwise; pets look up happily.
        const graze = this.state === 'graze' ? 1 : 0;
        this.grazeB = lerp(this.grazeB || 0, graze, Math.min(1, dt * 2));
        const chew = graze ? Math.sin(this.t * 9) * 0.05 : 0;
        this.neck.rotation.x = lerp(-0.1 + Math.sin(this.t * 0.7) * 0.05, 1.25 + chew, this.grazeB) + this.sitB * 0.45 - (this.happy > 0 ? 0.25 : 0) + this.lieB * 0.6;
        this.neck.rotation.y = Math.sin(this.t * 0.4) * 0.25 * (1 - moving) * (1 - this.grazeB);
        this.head.rotation.z = this.happy > 0 ? Math.sin(this.t * 6) * 0.15 : 0;
        // Tail.
        const wag = this.happy > 0 || (this.kind === 'dog' && (this.follow || this.near < 6));
        if (this.kind === 'dog') this.tail.rotation.y = wag ? Math.sin(this.t * 16) * 0.5 : Math.sin(this.t * 2) * 0.1;
        else if (this.kind === 'cat') {
            this.tail.rotation.x = lerp(-0.6, -1.4, this.sitB + this.lieB * 0.5);
            const segs = this.tail.userData.segs || [];
            segs.forEach((s, i) => {
                s.rotation.x = 0.18 + Math.sin(this.t * 1.5 + i * 0.6) * 0.08;
                s.rotation.z = Math.sin(this.t * (this.happy > 0 ? 3 : 1.2) + i * 0.7) * 0.25;
            });
        } else if (this.kind === 'cow') this.tail.rotation.z = Math.sin(this.t * 1.3) * 0.25 + Math.sin(this.t * 4.1) * 0.08;
        else this.tail.rotation.x = Math.sin(this.t * 7) * 0.2;
        // Lean with the slope.
        const fx = Math.sin(this.yaw) * sp.len * 0.5 * this.scale;
        const fz = Math.cos(this.yaw) * sp.len * 0.5 * this.scale;
        const hf = this.game.world.heightAt(this.pos.x + fx, this.pos.z + fz);
        const hb = this.game.world.heightAt(this.pos.x - fx, this.pos.z - fz);
        this.pitch = lerp(this.pitch, -Math.atan2(hf - hb, sp.len * this.scale) * 0.8, Math.min(1, dt * 5));
        // A happy dog hops.
        const hop = this.kind === 'dog' && this.happy > 1.5 ? Math.abs(Math.sin(this.t * 7)) * 0.12 : this.kind === 'goat' && this.happy > 2 ? Math.abs(Math.sin(this.t * 6)) * 0.18 : 0;
        this.root.position.set(this.pos.x, this.pos.y + hop, this.pos.z);
        this.root.rotation.y = this.yaw;
    }

    update(dt, cam) {
        const d = cam.distanceTo(this.pos);
        this.root.visible = d < 160;
        this.think(dt);
        if (this.root.visible) {
            this.animate(dt);
            // Footfalls you can hear when close.
            if (this.speed > 0.3 && this.near < 10) {
                this.stepAcc = (this.stepAcc || 0) + this.speed * dt;
                if (this.stepAcc > this.sp.leg * this.scale * 0.9) {
                    this.stepAcc = 0;
                    this.game.audio.step(this.game.player.surface(this.pos.x, this.pos.z), Math.max(0.03, (this.kind === 'cow' ? 0.45 : 0.15) * (1 - this.near / 10)), true);
                }
            }
        }
    }
}

// A post-and-rail fence round the pasture, with a gap for a gate.
const fence = (game, cx, cz, r, gateAt) => {
    const g = new THREE.Group();
    const wood = mat('#8b6a45');
    const n = Math.round((r * Math.PI * 2) / 2.6);
    const postGeo = new THREE.CylinderGeometry(0.07, 0.08, 1.2, 6);
    const railGeo = new THREE.BoxGeometry(0.06, 0.08, 1);
    const posts = new THREE.InstancedMesh(postGeo, wood, n);
    const rails = new THREE.InstancedMesh(railGeo, wood, n * 2);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let pc = 0;
    let rc = 0;
    const pts = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = cx + Math.cos(a) * r;
        const z = cz + Math.sin(a) * r;
        pts.push([x, z, game.world.heightAt(x, z), a]);
    }
    for (let i = 0; i < n; i++) {
        const [x, z, h, a] = pts[i];
        m.makeTranslation(x, h + 0.55, z);
        posts.setMatrixAt(pc++, m);
        const [x2, z2, h2] = pts[(i + 1) % n];
        const gap = Math.abs(wrap(a + Math.PI / n - gateAt)) < Math.PI / n;
        if (gap) continue;
        const len = Math.hypot(x2 - x, z2 - z);
        const rot = Math.atan2(x2 - x, z2 - z);
        for (const y of [0.45, 0.9]) {
            q.setFromEuler(new THREE.Euler(Math.atan2(h - h2, len), rot, 0, 'YXZ'));
            m.compose(new THREE.Vector3((x + x2) / 2, (h + h2) / 2 + y, (z + z2) / 2), q, new THREE.Vector3(1, 1, len));
            rails.setMatrixAt(rc++, m);
        }
        game.colliders.box((x + x2) / 2, (z + z2) / 2, 0.12, len / 2, rot, Math.min(h, h2) - 1, Math.max(h, h2) + 1.1, 'fence');
    }
    posts.count = pc;
    rails.count = rc;
    g.add(posts, rails);
    return g;
};

export class Animals {
    constructor(game) {
        this.game = game;
        this.group = new THREE.Group();
        this.list = [];
        const add = (kind, home, opts) => {
            const a = new Animal(kind, game, home, opts);
            this.list.push(a);
            this.group.add(a.root);
            return a;
        };
        // Pochi waits by the square; Mochi naps by the house.
        add('dog', { x: 9, z: 7 }, { homeR: 6, state: 'sit' });
        add('cat', { x: -15, z: 9 }, { homeR: 4, state: 'sleep' });
        // The pasture: the flattest grassy spot past the wheat field.
        const pasture = this.findPasture();
        this.pasture = pasture;
        this.group.add(fence(game, pasture.x, pasture.z, pasture.r, Math.atan2(-1, -0.4)));
        game.shortGrass?.(pasture.x, pasture.z, pasture.r + 1.5);
        for (let i = 0; i < 4; i++) add('cow', pasture, { homeR: pasture.r - 2.5, scale: 0.92 + Math.random() * 0.15, state: 'graze' });
        // Goats on the shrine hill.
        const sh = layout.shrine;
        const goatHome = { x: sh.x - 26, z: sh.z - 14 };
        for (let i = 0; i < 3; i++) add('goat', goatHome, { homeR: 14, scale: 0.85 + Math.random() * 0.25, state: 'graze' });
        game.scene.add(this.group);
    }

    findPasture() {
        const g = this.game;
        let best = { x: 215, z: 185, r: 18, score: -1e9 };
        for (const [x, z] of [
            [215, 185],
            [225, 175],
            [205, 195],
            [240, 180],
            [195, 175],
            [270, 160],
            [-60, 120],
            [-80, 140],
        ]) {
            const r = 18;
            let score = 0;
            let minH = 1e9;
            let maxH = -1e9;
            for (let i = 0; i < 24; i++) {
                const a = (i / 24) * Math.PI * 2;
                for (const k of [0.3, 0.7, 1]) {
                    const px = x + Math.cos(a) * r * k;
                    const pz = z + Math.sin(a) * r * k;
                    const h = g.world.heightAt(px, pz);
                    minH = Math.min(minH, h);
                    maxH = Math.max(maxH, h);
                    if (h < WATER + 0.5) score -= 50;
                    if (g.colliders.blocked(px, pz, 1, h)) score -= 20;
                    const m = g.maskAt(px, pz);
                    if (m.kind > 100) score -= 15;
                    score += m.grass * 2;
                }
            }
            score -= (maxH - minH) * 6;
            if (score > best.score) best = { x, z, r, score };
        }
        return best;
    }

    update(dt, cam) {
        for (const a of this.list) a.update(dt, cam);
    }

    nearest(p) {
        let best = null;
        let bd = 1e9;
        for (const a of this.list) {
            const d = Math.hypot(a.pos.x - p.x, a.pos.z - p.z);
            const reach = a.sp.r * a.scale + 1.4;
            if (d < reach && d < bd && Math.abs(a.pos.y - p.y) < 2) {
                bd = d;
                best = a;
            }
        }
        return best;
    }

    pushOut(pos) {
        for (const a of this.list) {
            const r = a.sp.r * a.scale * 0.8 + 0.25;
            const dx = pos.x - a.pos.x;
            const dz = pos.z - a.pos.z;
            const d = Math.hypot(dx, dz);
            if (d < r && d > 0.0001 && Math.abs(pos.y - a.pos.y) < 1.5) {
                pos.x = a.pos.x + (dx / d) * r;
                pos.z = a.pos.z + (dz / d) * r;
            }
        }
    }

    followTeleport(p) {
        for (const a of this.list) if (a.follow) a.followTeleport(p);
    }
}
