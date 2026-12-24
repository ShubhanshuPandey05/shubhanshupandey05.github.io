import * as THREE from 'three';
import { WATER, layout } from '../world';
import { FISH, JUNK } from './items';
import { bobberKit, fishKit, junkKit } from './models';
import { kitMaterial } from './kit';

/*
 * Fishing. Walk up to the river, a pond or the lake and the prompt offers to cast a line.
 * Cast, wait for the bobber to bob, hook the fish when it dips (you have about a second),
 * then reel it in: holding the reel brings it closer but strains the line while the fish
 * is pulling, and a line strained too far snaps; let go too long and it swims off. What
 * bites depends on the water (the mountain stream, the river, the ponds, the lake), on the
 * rain and on the rod; the golden koi lives in Lily pond only.
 */

const LINE_POINTS = 18;
const CAST_TIME = 0.75;

// Which water is at (x, z): the lake, a pond (by name), the mountain stream or the river.
export const waterAt = (x, z) => {
    const L = layout.lake;
    if (Math.hypot(x - L.x, z - L.z) < L.r + 14) return { kind: 'lake', name: L.name };
    for (const p of layout.ponds) if (Math.hypot(x - p.x, z - p.z) < p.r + 6) return { kind: 'pond', name: p.name };
    if (z < -250) return { kind: 'stream', name: 'Mountain stream' };
    return { kind: 'river', name: 'River' };
};

// How far each rod casts, how fast it reels, how much it lets the line strain.
const RODS = {
    1: { reach: 11, reel: 1, strain: 1, rare: 1 },
    2: { reach: 14, reel: 1.15, strain: 0.75, rare: 1.3 },
    3: { reach: 16, reel: 1.3, strain: 0.55, rare: 2 },
};

const rand = (a, b) => a + Math.random() * (b - a);

// What takes the bait this time.
const pickCatch = (water, raining, tier) => {
    if (Math.random() < 0.06) return { junk: JUNK[Math.floor(Math.random() * JUNK.length)] };
    const pool = FISH.filter((f) => f.where.includes(water.kind) && (!f.pond || f.pond === water.name));
    let total = 0;
    const weights = pool.map((f) => {
        let w = f.weight;
        if (raining && f.rain) w *= f.rain;
        if (w <= 1) w *= RODS[tier].rare;
        total += w;
        return w;
    });
    let r = Math.random() * total;
    let fish = pool[0];
    for (let i = 0; i < pool.length; i++) {
        r -= weights[i];
        if (r <= 0) {
            fish = pool[i];
            break;
        }
    }
    // Most fish are on the small side; now and then a big one.
    const u = Math.pow(Math.random(), 1.7);
    const size = Math.round(fish.size[0] + (fish.size[1] - fish.size[0]) * u);
    return { fish, size, u };
};

/*
 * Looks for water in front of the player (or a little to either side) that a line can
 * reach from where they stand. Returns { x, z, yaw, dist, water } or null.
 */
export const findSpot = (game, tier = 1) => {
    const p = game.player;
    if (game.vehicle || p.mode !== 'walk' || !p.grounded) return null;
    const world = game.world;
    // Not while wading.
    if (world.heightAt(p.pos.x, p.pos.z) < WATER - 0.15 && p.pos.y < WATER + 0.3) return null;
    const reach = RODS[tier].reach;
    const base = game.view === 'first' ? game.rig.facing() : p.yaw;
    for (const off of [0, -0.45, 0.45, -0.9, 0.9]) {
        const yaw = base + off;
        const sx = Math.sin(yaw);
        const sz = Math.cos(yaw);
        let edge = -1;
        for (let d = 1; d <= 7; d += 0.5) {
            if (world.heightAt(p.pos.x + sx * d, p.pos.z + sz * d) < WATER - 0.1) {
                edge = d;
                break;
            }
        }
        if (edge < 0) continue;
        // Out past the shallows, as far as the rod reaches.
        for (let d = Math.min(reach, edge + 5); d >= edge + 1.5; d -= 0.75) {
            const x = p.pos.x + sx * d;
            const z = p.pos.z + sz * d;
            if (world.heightAt(x, z) < WATER - 0.55 && world.heightAt(p.pos.x + sx * (d + 1), p.pos.z + sz * (d + 1)) < WATER - 0.3) {
                return { x, z, yaw, dist: d, water: waterAt(x, z) };
            }
        }
    }
    return null;
};

export class Fishing {
    constructor(life, spot) {
        this.life = life;
        this.game = life.game;
        this.body = life.body;
        this.spot = spot;
        this.name = 'fish';
        this.tier = life.state.upgrades.rod3 ? 3 : life.state.upgrades.rod2 ? 2 : 1;
        this.rod = RODS[this.tier];
        this.phase = 'cast';
        this.t = 0;
        this.done = false;
        this.tension = 0;
        this.dist = 1;
        this.pulling = false;
        this.fishT = 0;
        this.side = 0;
        this.sideV = 0;
        this.clickT = 0;
        this.splashT = 0;
        this.nibbles = [];
        this.catch = null;
        this.tip = new THREE.Vector3();
        this.bob = new THREE.Vector3(spot.x, WATER, spot.z);
        this.from = new THREE.Vector3();
        this.hook = new THREE.Vector3(spot.x, WATER, spot.z);
        this.makeThings();
    }

    makeThings() {
        const scene = this.game.scene;
        const mat = kitMaterial();
        this.bobber = bobberKit().mesh(mat);
        this.bobber.visible = false;
        scene.add(this.bobber);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LINE_POINTS * 3), 3));
        this.line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#f6f3ea', transparent: true, opacity: 0.85 }));
        this.line.frustumCulled = false;
        this.line.visible = false;
        scene.add(this.line);
        this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#16232a', transparent: true, opacity: 0, depthWrite: false }));
        this.shadow.renderOrder = 2;
        scene.add(this.shadow);
    }

    get prompt() {
        if (this.phase === 'bite') return { label: 'Something bit!', verb: 'Hook it' };
        if (this.phase === 'wait') return { label: this.spot.water.name, verb: 'Reel in the line' };
        return null;
    }

    start() {
        const { body, life } = this;
        life.freeze(true);
        body.busy = true;
        body.face = this.spot.yaw;
        body.hold('rod');
        body.aimRod(Math.sin(this.spot.yaw), Math.cos(this.spot.yaw), 0.85, 0);
        body.play('cast', { layer: 'life2', weight: 0.8, fade: 0.15 });
        life.store.set({ busy: 'fish', fishing: { phase: 'cast', tension: 0, dist: 1 } });
    }

    // E while fishing: hook the fish on a bite, otherwise wind the line in.
    act() {
        if (this.phase === 'bite') return this.hookIt();
        if (this.phase === 'wait') return this.finish(null, 'You wind the line in.');
        return false;
    }

    cancel() {
        if (this.phase === 'reel') return this.lose('You let it go.');
        this.finish(null, null);
    }

    update(dt, input) {
        this.t += dt;
        const { body, life } = this;
        body.rodTip(this.tip);
        const yaw = this.spot.yaw;
        switch (this.phase) {
            case 'cast': {
                // The rod swings over the shoulder, then points out over the water.
                const w = THREE.MathUtils.smoothstep(this.t, 0.28, 0.5);
                body.aimRod(Math.sin(yaw), Math.cos(yaw), 0.85, w);
                if (this.t >= 0.4 && !this.flying) {
                    this.flying = true;
                    this.from.copy(this.tip);
                    this.bobber.visible = true;
                    this.line.visible = true;
                    life.sfx.cast();
                    body.play('holdRod', { layer: 'life', mask: 'rightArm', mirror: true, fade: 0.3 });
                    body.stop('life2', 0.4);
                }
                if (this.flying) {
                    const u = Math.min(1, (this.t - 0.4) / CAST_TIME);
                    this.bob.lerpVectors(this.from, this.hook, u);
                    this.bob.y = THREE.MathUtils.lerp(this.from.y, WATER, u) + Math.sin(Math.PI * u) * (1 + this.spot.dist * 0.12);
                    if (u >= 1) {
                        this.game.fx.splash(this.hook.x, WATER, this.hook.z, 0.25);
                        this.game.ripples?.add(this.hook.x, this.hook.z, 0.8);
                        life.sfx.plop();
                        this.wait();
                    }
                }
                break;
            }
            case 'wait': {
                body.aimRod(Math.sin(yaw), Math.cos(yaw), THREE.MathUtils.lerp(0.85, 0.55, Math.min(1, this.t / 0.8)), 1);
                let dip = 0;
                for (const n of this.nibbles) {
                    if (!n.done && this.t >= n.at) {
                        n.done = true;
                        life.sfx.nibble();
                        this.game.ripples?.add(this.hook.x, this.hook.z, 0.35);
                    }
                    const k = this.t - n.at;
                    if (k > 0 && k < 0.25) dip = Math.max(dip, Math.sin((k / 0.25) * Math.PI) * 0.05);
                }
                this.bob.set(this.hook.x, WATER + 0.01 + Math.sin(this.t * 2.3) * 0.012 - dip, this.hook.z);
                this.showShadow(dt, this.t > this.biteAt - 2.2);
                if (this.t >= this.biteAt) this.bite();
                if (life.wantsMove(input)) this.finish(null, null);
                break;
            }
            case 'bite': {
                body.aimRod(Math.sin(yaw), Math.cos(yaw), 0.55, 1);
                body.bendRod(0.35);
                const k = this.t;
                this.bob.set(this.hook.x + Math.sin(k * 30) * 0.03, WATER - 0.14, this.hook.z);
                this.showShadow(dt, true);
                if (this.t > this.window) {
                    body.bendRod(0);
                    this.game.say('Too slow. It took the bait and swam off.');
                    life.sfx.lost();
                    this.wait();
                }
                break;
            }
            case 'reel':
                this.reel(dt, input);
                break;
            case 'landed': {
                // The catch hangs from the rod tip, swinging, while you show it off.
                body.aimRod(Math.sin(yaw), Math.cos(yaw), 1.05, 1);
                body.bendRod(0.25 + Math.sin(this.t * 6) * 0.04);
                const sway = Math.sin(this.t * 3.1) * 0.12;
                this.bob.set(this.tip.x + sway * Math.cos(yaw), this.tip.y - 0.45, this.tip.z - sway * Math.sin(yaw));
                if (this.fishMesh) {
                    this.fishMesh.position.copy(this.bob);
                    this.fishMesh.position.y -= this.fishLen * 0.45;
                    this.fishMesh.rotation.set(-Math.PI / 2 + Math.sin(this.t * 9) * 0.2 * Math.max(0, 1 - this.t / 1.6), yaw + Math.PI / 2, 0, 'YXZ');
                }
                if (this.t > 2.4) this.finish(this.catch, null);
                break;
            }
            case 'lost':
                body.bendRod(0);
                body.aimRod(Math.sin(yaw), Math.cos(yaw), 0.6, 1);
                if (this.t > 1.6) this.finish(null, null);
                break;
            default:
                break;
        }
        if (this.phase !== 'landed' && this.phase !== 'lost') {
            this.bobber.position.copy(this.bob);
            this.bobber.visible = this.flying;
        }
        this.drawLine();
    }

    wait() {
        this.phase = 'wait';
        this.t = 0;
        const rain = this.game.weather.rain > 0.3;
        this.biteAt = rand(3, 9) * (rain ? 0.65 : 1);
        this.catch = pickCatch(this.spot.water, rain, this.tier);
        this.nibbles = [];
        const n = Math.floor(rand(0, 3.2));
        for (let i = 0; i < n; i++) this.nibbles.push({ at: rand(1, Math.max(1.2, this.biteAt - 0.6)), done: false });
        this.shadow.material.opacity = 0;
        this.shadowA = Math.random() * Math.PI * 2;
        this.life.store.set({ fishing: { phase: 'wait', tension: 0, dist: 1 } });
    }

    bite() {
        this.phase = 'bite';
        this.t = 0;
        const f = this.catch.fish;
        this.window = (f ? f.window : 1.3) * (1 + (this.tier - 1) * 0.12) + 0.15;
        this.game.fx.splash(this.hook.x, WATER, this.hook.z, 0.35);
        this.game.ripples?.add(this.hook.x, this.hook.z, 1.2);
        this.life.sfx.bite();
        this.life.store.set({ fishing: { phase: 'bite', tension: 0, dist: 1 } });
    }

    hookIt() {
        const { body, life } = this;
        this.phase = 'reel';
        this.t = 0;
        this.tension = 0.15;
        this.dist = 1;
        // A moment's surprise before the first run, so a hand still on the key reels it in.
        this.pulling = false;
        this.fishT = rand(0.9, 1.4);
        this.start0 = this.hook.clone();
        body.play('reel', { layer: 'life', fade: 0.25 });
        this.game.audio?.splash?.(0.4);
        life.store.set({ fishing: { phase: 'reel', tension: this.tension, dist: 1, pulling: false } });
        return true;
    }

    reel(dt, input) {
        const { body, life } = this;
        const c = this.catch;
        const pull = c.fish ? c.fish.pull : 0.1;
        // The fish takes turns pulling and resting; while it pulls it swims from side to side.
        this.fishT -= dt;
        if (this.fishT <= 0) {
            this.pulling = !this.pulling;
            this.fishT = this.pulling ? rand(0.6, 1.4) * (0.6 + pull * 0.8) : rand(0.8, 1.6) * (1.3 - pull * 0.5);
            if (this.pulling) this.sideV = (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 1.2);
        }
        const held = life.reelHeld(input);
        if (held) {
            this.dist -= dt * 0.3 * this.rod.reel * (1 - pull * 0.3) * (this.pulling ? 0.3 : 1);
            this.tension += dt * (this.pulling ? 0.3 + pull * 0.6 : 0.06) * this.rod.strain;
            this.clickT -= dt;
            if (this.clickT <= 0) {
                this.clickT = 0.07;
                life.sfx.click(this.tension);
            }
        } else {
            this.tension -= dt * 0.6;
            this.dist += dt * (this.pulling ? 0.02 + pull * 0.06 : 0);
        }
        this.tension = Math.max(0, this.tension);
        if (this.tension > 0.75 && Math.random() < dt * 8) life.sfx.strain((this.tension - 0.75) * 4);
        if (this.pulling) {
            this.side += this.sideV * dt * (0.5 + pull);
            if (Math.abs(this.side) > 1) this.sideV = -Math.sign(this.side) * Math.abs(this.sideV);
            this.splashT -= dt;
            if (this.splashT <= 0) {
                this.splashT = rand(0.25, 0.5);
                this.game.fx.splash(this.hook.x, WATER, this.hook.z, 0.18 + pull * 0.2);
                this.game.ripples?.add(this.hook.x, this.hook.z, 0.6);
            }
        } else this.side *= Math.exp(-dt * 0.8);

        // Where the fish is: from where it bit towards the bank below the rod, swinging sideways.
        const yaw = this.spot.yaw;
        const p = this.game.player.pos;
        const nearX = p.x + Math.sin(yaw) * 1.6;
        const nearZ = p.z + Math.cos(yaw) * 1.6;
        const u = THREE.MathUtils.clamp(1 - this.dist, 0, 1);
        const span = this.spot.dist * 0.35 * Math.min(1, this.dist + 0.2);
        this.hook.set(
            THREE.MathUtils.lerp(this.start0.x, nearX, u) + Math.cos(yaw) * this.side * span,
            WATER - 0.1,
            THREE.MathUtils.lerp(this.start0.z, nearZ, u) - Math.sin(yaw) * this.side * span
        );
        // Keep the hook in the water.
        if (this.game.world.heightAt(this.hook.x, this.hook.z) > WATER - 0.2) this.dist = Math.max(0, this.dist - dt * 0.5);
        this.bob.copy(this.hook);
        const dx = this.hook.x - p.x;
        const dz = this.hook.z - p.z;
        const l = Math.hypot(dx, dz) || 1;
        body.aimRod(dx / l, dz / l, 0.5 + this.tension * 0.45, 1);
        body.bendRod(0.25 + this.tension * 0.75);
        this.showShadow(dt, true);
        life.store.set({ fishing: { phase: 'reel', tension: Math.min(1, this.tension), dist: THREE.MathUtils.clamp(this.dist, 0, 1.2), pulling: this.pulling, held } });

        if (this.tension >= 1) {
            life.sfx.snap();
            return this.lose('The line snapped! Let go of the reel while it pulls.');
        }
        if (this.dist >= 1.2) return this.lose('It got away. Reel while it rests.');
        if (this.dist <= 0) this.land();
    }

    land() {
        const { body, life } = this;
        const c = this.catch;
        this.phase = 'landed';
        this.t = 0;
        this.bobber.visible = false;
        body.stop('life', 0.3);
        body.play('holdRod', { layer: 'life', mask: 'rightArm', mirror: true, fade: 0.3 });
        if (body.has('yes')) body.play('yes', { layer: 'life2', mask: 'leftArm', fade: 0.25 });
        const id = c.fish ? c.fish.id : c.junk.id;
        const len = c.fish ? c.size / 100 : 0.2;
        this.fishLen = len;
        this.fishMesh = (c.fish ? fishKit(id, Math.max(0.12, len)) : junkKit(id)).mesh(kitMaterial());
        this.game.scene.add(this.fishMesh);
        this.game.fx.splash(this.hook.x, WATER, this.hook.z, c.fish ? 0.6 + c.u * 0.6 : 0.3);
        life.sfx.landed(c.fish && c.u > 0.6);
        life.landed(c);
        life.store.set({ fishing: null });
    }

    lose(text) {
        const { body, life } = this;
        this.phase = 'lost';
        this.t = 0;
        this.flying = false;
        this.bobber.visible = false;
        this.line.visible = false;
        this.shadow.material.opacity = 0;
        body.bendRod(0);
        body.play('holdRod', { layer: 'life', mask: 'rightArm', mirror: true, fade: 0.3 });
        if (body.has('no')) body.play('no', { layer: 'life2', mask: 'head', fade: 0.2 });
        life.sfx.lost();
        if (text) this.game.say(text);
        life.store.set({ fishing: null });
        return true;
    }

    // The dark shape of a fish under the water, circling in towards the bobber.
    showShadow(dt, on) {
        const m = this.shadow;
        const f = this.catch?.fish;
        const target = on && f ? 0.32 : 0;
        m.material.opacity += (target - m.material.opacity) * Math.min(1, dt * 2.5);
        m.visible = m.material.opacity > 0.01;
        if (!m.visible) return;
        const len = Math.max(0.25, (this.catch.size || 30) / 100);
        let r = 0;
        if (this.phase === 'wait') r = Math.max(0, (this.biteAt - this.t) / 2.2) * 2.4;
        this.shadowA += dt * 0.7;
        const x = this.hook.x + Math.cos(this.shadowA) * r;
        const z = this.hook.z + Math.sin(this.shadowA) * r;
        m.position.set(x, WATER + 0.025, z);
        m.scale.set(len * 0.22, 1, len * 0.6);
        m.rotation.y = r > 0.05 ? -this.shadowA : Math.atan2(this.hook.x - this.game.player.pos.x, this.hook.z - this.game.player.pos.z);
    }

    // The line from the rod tip to the bobber: sagging while slack, straight under strain.
    drawLine() {
        const line = this.line;
        if (!this.flying || (this.phase === 'landed' && !this.fishMesh)) {
            line.visible = false;
            return;
        }
        line.visible = true;
        const a = this.tip;
        const b = this.bob;
        const sag = this.phase === 'reel' ? (1 - Math.min(1, this.tension)) * 0.7 : this.phase === 'landed' ? 0 : this.phase === 'cast' ? 0.2 : 0.9;
        const pos = line.geometry.attributes.position;
        for (let i = 0; i < LINE_POINTS; i++) {
            const u = i / (LINE_POINTS - 1);
            const x = a.x + (b.x - a.x) * u;
            const z = a.z + (b.z - a.z) * u;
            let y = a.y + (b.y - a.y) * u - Math.sin(Math.PI * u) * sag * Math.min(2, a.distanceTo(b) * 0.12);
            if (u > 0.05 && y < WATER + 0.005 && this.phase !== 'landed') y = Math.max(y, WATER + 0.005);
            pos.setXYZ(i, x, y, z);
        }
        pos.needsUpdate = true;
    }

    finish(caught, text) {
        if (this.done) return true;
        this.done = true;
        const { body, life } = this;
        const scene = this.game.scene;
        scene.remove(this.bobber, this.line, this.shadow);
        this.bobber.geometry.dispose();
        this.line.geometry.dispose();
        this.line.material.dispose();
        this.shadow.geometry.dispose();
        this.shadow.material.dispose();
        if (this.fishMesh) {
            const fm = this.fishMesh;
            this.game.fx.sparkle(fm.position.x, fm.position.y, fm.position.z);
            scene.remove(fm);
            fm.geometry.dispose();
        }
        body.bendRod(0);
        body.release(0.4);
        life.freeze(false);
        life.store.set({ busy: null, fishing: null });
        if (text) this.game.say(text);
        if (caught) life.sfx.collect();
        return true;
    }
}
