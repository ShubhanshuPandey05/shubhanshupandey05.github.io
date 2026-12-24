import * as THREE from 'three';
import { groundTypeAt } from './world';
import { WATER, EDGE } from './world';
import { clamp, damp, angleDamp } from './noise';

/*
 * How the player moves. Walking and running accelerate and slow with friction, gravity is
 * the real 9.81 m/s², slopes steeper than about 45° can't be climbed and you slide back
 * down them, and you can't walk through trunks, walls or posts. Deep water lifts you
 * until you float with your head out (buoyancy, with drag); shallow water slows you.
 * Flying is the one thing no person can do: it ignores gravity, but keeps momentum
 * and drag, and the wind pushes you.
 */
const GRAVITY = 9.81;
const WALK = 4.2;
const RUN = 8.2;
const SWIM = 2.1;
const SWIM_FAST = 3.4;
const FLY = 14;
const FLY_FAST = 38;
const RADIUS = 0.35;
const HEIGHT = 1.76;
const FLOAT_AT = WATER - 1.32; // where the feet hang when floating with the head out

export class Player {
    constructor(game) {
        this.game = game;
        this.pos = new THREE.Vector3(0, 6, 12);
        this.vel = new THREE.Vector3();
        this.yaw = Math.PI;
        this.mode = 'walk';
        this.grounded = false;
        this.groundKind = 'grass';
        this.speed = 0;
        this.turn = 0;
        this.climb = 0;
        this.stepDist = 0;
        this.coyote = 0;
        this.lastJump = 0;
        this.inWater = 0;
        this.depth = 0;
        this.airTime = 0;
        this.stats = { walked: 0, grassWalked: 0, swam: 0, flown: 0, maxAlt: 0 };
        this.normal = { x: 0, y: 1, z: 0 };
    }

    // The ground under (x, z) for something at height y: terrain, or a bridge or dock deck.
    ground(x, z, y = 1e9) {
        const g = this.game;
        let h = g.world.heightAt(x, z);
        let kind = null;
        for (const d of g.decks) {
            const dx = x - d.x;
            const dz = z - d.z;
            const lx = dx * d.cos - dz * d.sin;
            const lz = dx * d.sin + dz * d.cos;
            if (Math.abs(lx) > d.hw + 0.3 || Math.abs(lz) > d.hd) continue;
            const dy = d.y(lz);
            if (y >= dy - 0.7 && dy > h) {
                h = dy;
                kind = 'wood';
            }
        }
        return { h, kind };
    }

    surface(x, z) {
        const g = this.game;
        const m = g.maskAt(x, z);
        const t = groundTypeAt(x, z);
        if (t === 'stone' || t === 'road') return t;
        if (m.kind >= 225) return 'mud'; // the flooded paddies
        if (m.kind >= 130) return 'soil';
        if (m.grass > 0.25) return 'grass';
        if (t) return t;
        // Bare rock high on the mountains.
        if (g.world.heightAt(x, z) > 45 && m.grass < 0.1) return 'stone';
        return 'path';
    }

    teleport(x, z, y) {
        const g = this.ground(x, z);
        this.pos.set(x, y ?? Math.max(g.h, FLOAT_AT) + 0.05, z);
        this.vel.set(0, 0, 0);
        if (y == null && g.h < FLOAT_AT + 0.3) this.mode = 'swim';
        else if (this.mode === 'swim') this.mode = 'walk';
    }

    update(dt, input, camYaw, camPitch) {
        // Never let one bad number strand the player in nowhere: put them back on the ground.
        if (![this.pos.x, this.pos.y, this.pos.z, this.vel.x, this.vel.y, this.vel.z, this.yaw].every(Number.isFinite)) {
            this.yaw = 0;
            this.teleport(4, 12);
        }
        if (!Number.isFinite(camYaw)) camYaw = this.yaw;
        const mv = input.move();
        const fwdX = Math.sin(camYaw);
        const fwdZ = Math.cos(camYaw);
        // Camera-relative wish direction.
        const wx = fwdX * mv.y - fwdZ * mv.x;
        const wz = fwdZ * mv.y + fwdX * mv.x;
        const g = this.game;
        const wind = g.weather.windVec;

        if (input.take('fly')) this.toggleFly();

        const ground = this.ground(this.pos.x, this.pos.z, this.pos.y);
        this.depth = WATER - ground.h;
        const before = this.pos.clone();

        if (this.mode === 'fly') {
            const fast = mv.run;
            const top = fast ? FLY_FAST : FLY;
            // Fly where you look: forward follows the camera's pitch.
            const cp = Math.cos(camPitch);
            const sp = Math.sin(-camPitch);
            const target = new THREE.Vector3(fwdX * cp * mv.y - fwdZ * mv.x, sp * mv.y, fwdZ * cp * mv.y + fwdX * mv.x).multiplyScalar(top * mv.amount);
            if (input.is('jump')) target.y += top * 0.6;
            if (input.is('down')) target.y -= top * 0.6;
            const accel = fast ? 2.2 : 3.2;
            this.vel.x = damp(this.vel.x, target.x, accel, dt) + wind.x * 0.35 * dt;
            this.vel.y = damp(this.vel.y, target.y, accel, dt);
            this.vel.z = damp(this.vel.z, target.z, accel, dt) + wind.y * 0.35 * dt;
            this.pos.addScaledVector(this.vel, dt);
            const gh = this.ground(this.pos.x, this.pos.z, this.pos.y);
            // Land when you come down onto the ground.
            if (this.pos.y <= gh.h + 0.05) {
                this.pos.y = gh.h;
                if (this.vel.y < -0.5 || mv.amount < 0.1) this.land();
            }
            if (this.pos.y < FLOAT_AT && WATER - gh.h > 1.4) {
                this.mode = 'swim';
                g.ripples.add(this.pos.x, this.pos.z, 1.6);
                g.fx.splash(this.pos.x, WATER, this.pos.z, 1.2);
                g.audio.splash(1);
            }
            this.pos.y = Math.min(this.pos.y, 1100);
            this.climb = clamp(this.vel.y / top, -1, 1);
            this.stats.flown += Math.hypot(this.vel.x, this.vel.z) * dt;
        } else if (this.mode === 'swim') {
            const top = mv.run ? SWIM_FAST : SWIM;
            this.vel.x = damp(this.vel.x, wx * top * mv.amount, 2.5, dt);
            this.vel.z = damp(this.vel.z, wz * top * mv.amount, 2.5, dt);
            // Buoyancy pulls you up to float, water drag slows you; hold "down" to dive.
            const want = input.is('down') ? Math.max(ground.h + 0.2, FLOAT_AT - 2.2) : FLOAT_AT;
            const lift = (want - this.pos.y) * 7;
            this.vel.y += (lift - this.vel.y * 2.6) * dt;
            if (input.take('jump') && this.pos.y > FLOAT_AT - 0.3) this.vel.y = 3.2;
            this.pos.addScaledVector(this.vel, dt);
            const gh = this.ground(this.pos.x, this.pos.z, this.pos.y);
            if (this.pos.y < gh.h) this.pos.y = gh.h;
            // Walk out where it is shallow enough to stand.
            if (WATER - gh.h < 1.15) {
                this.mode = 'walk';
                this.pos.y = Math.max(this.pos.y, gh.h);
            }
            this.stats.swam += Math.hypot(this.vel.x, this.vel.z) * dt;
            this.stepDist += Math.hypot(this.vel.x, this.vel.z) * dt;
            // A wake of small rings behind you, a bigger one with each stroke; slow rings when floating still.
            this.rippleT = (this.rippleT || 0) - dt;
            const sp = Math.hypot(this.vel.x, this.vel.z);
            if (this.rippleT < 0 && this.pos.y > FLOAT_AT - 0.6) {
                this.rippleT = sp > 0.3 ? 0.28 : 1.4;
                g.ripples.add(this.pos.x - this.vel.x * 0.15, this.pos.z - this.vel.z * 0.15, sp > 0.3 ? 0.45 : 0.25);
            }
            if (this.stepDist > 1.6 && mv.amount > 0.1) {
                this.stepDist = 0;
                g.ripples.add(this.pos.x + this.vel.x * 0.3, this.pos.z + this.vel.z * 0.3, 0.8);
                g.audio.splash(0.35);
                g.fx.splash(this.pos.x + this.vel.x * 0.3, WATER, this.pos.z + this.vel.z * 0.3, 0.35);
            }
        } else {
            // Walking.
            const wade = clamp((this.depth - 0.2) / 1.0, 0, 1);
            let top = (mv.run ? RUN : WALK) * (1 - wade * 0.55);
            const control = this.grounded ? 1 : 0.25;
            const tx = wx * top * mv.amount;
            const tz = wz * top * mv.amount;
            const accel = this.grounded ? (mv.amount > 0.05 ? 9 : 11) : 1.5;
            this.vel.x = damp(this.vel.x, tx, accel * control + (1 - control) * 1.2, dt);
            this.vel.z = damp(this.vel.z, tz, accel * control + (1 - control) * 1.2, dt);

            // Steep ground: you slide down it instead of standing.
            const n = g.world.normalAt(this.pos.x, this.pos.z, this.normal);
            const steep = this.grounded && !ground.kind && n.y < 0.7;
            if (steep) {
                this.vel.x += n.x * GRAVITY * 1.4 * dt;
                this.vel.z += n.z * GRAVITY * 1.4 * dt;
                // And can't push up it.
                const up = -(this.vel.x * n.x + this.vel.z * n.z);
                if (up > 0) {
                    this.vel.x += n.x * up * 0.8;
                    this.vel.z += n.z * up * 0.8;
                }
            }

            this.coyote = this.grounded ? 0.12 : this.coyote - dt;
            const jumpPressed = input.take('jump');
            if (jumpPressed) {
                const now = performance.now();
                if (this.coyote > 0 && !steep) {
                    this.vel.y = 4.9;
                    this.grounded = false;
                    this.coyote = 0;
                    g.audio.step(this.groundKind, 0.6);
                } else if (!this.grounded && now - this.lastJump < 450) {
                    // A second press in the air takes off.
                    this.toggleFly();
                }
                this.lastJump = now;
            }

            this.vel.y -= GRAVITY * dt;
            this.pos.addScaledVector(this.vel, dt);

            const gh = this.ground(this.pos.x, this.pos.z, this.pos.y);
            const wasGrounded = this.grounded;
            if (this.pos.y <= gh.h + 0.001) {
                if (!wasGrounded && this.vel.y < -5) {
                    g.audio.step(this.groundKind, 1);
                    g.fx.dust(this.pos.x, gh.h, this.pos.z, this.groundKind);
                }
                this.pos.y = gh.h;
                this.vel.y = Math.max(0, this.vel.y);
                this.grounded = true;
            } else if (wasGrounded && this.vel.y <= 0 && this.pos.y - gh.h < 0.45) {
                // Follow the ground down a slope instead of hopping off it.
                this.pos.y = gh.h;
                this.vel.y = 0;
            } else {
                this.grounded = false;
            }
            this.groundKind = gh.kind || (WATER - gh.h > 0.15 ? 'water' : this.surface(this.pos.x, this.pos.z));
            // Deep water: start swimming.
            if (WATER - gh.h > 1.3 && this.pos.y < FLOAT_AT + 0.4) {
                this.mode = 'swim';
                g.ripples.add(this.pos.x, this.pos.z, 1.2);
                if (this.vel.y < -3) {
                    g.fx.splash(this.pos.x, WATER, this.pos.z, 1.4);
                    g.audio.splash(1.2);
                }
            }
            // Footsteps: where the feet land, when the body's clips say so; otherwise by distance.
            const horiz = Math.hypot(this.vel.x, this.vel.z);
            if (this.grounded) {
                this.stepDist += horiz * dt;
                const stride = mv.run ? 1.35 : 0.85;
                if (this.stepDist > stride && !this.stepsByFeet) this.footstep();
                // Wading leaves a trail of rings even between steps.
                if (this.groundKind === 'water' && horiz > 0.3) {
                    this.rippleT = (this.rippleT || 0) - dt;
                    if (this.rippleT < 0) {
                        this.rippleT = 0.22;
                        g.ripples.add(this.pos.x, this.pos.z, 0.35);
                    }
                }
                this.stats.walked += horiz * dt;
                if (this.groundKind === 'grass') this.stats.grassWalked += horiz * dt;
            }
        }

        // Walls, trunks and posts.
        if (this.mode !== 'fly' || this.pos.y - ground.h < 12) {
            const hit = g.colliders.resolve(this.pos, RADIUS, this.pos.y + 0.2, this.pos.y + HEIGHT);
            if (hit) {
                const vn = this.vel.x * hit.nx + this.vel.z * hit.nz;
                if (vn < 0) {
                    this.vel.x -= hit.nx * vn;
                    this.vel.z -= hit.nz * vn;
                }
            }
        }
        // The valley's edge: a gentle push back.
        const r = Math.hypot(this.pos.x, this.pos.z);
        const limit = this.mode === 'fly' ? 1150 : EDGE + 40;
        if (r > limit) {
            this.pos.x *= limit / r;
            this.pos.z *= limit / r;
            g.say(this.mode === 'fly' ? 'The wind turns you back towards the valley' : 'The mountains are too steep beyond here');
        }

        // Facing: turn towards the way you are going.
        const vx = this.pos.x - before.x;
        const vz = this.pos.z - before.z;
        const moved = Math.hypot(vx, vz) / Math.max(dt, 1e-4);
        this.speed = this.mode === 'fly' ? this.vel.length() : moved;
        const prevYaw = this.yaw;
        if (g.view === 'first') this.yaw = camYaw;
        else if (moved > 0.4 && mv.amount > 0.05) this.yaw = angleDamp(this.yaw, Math.atan2(vx, vz), 12, dt);
        let dy = this.yaw - prevYaw;
        while (dy > Math.PI) dy -= Math.PI * 2;
        while (dy < -Math.PI) dy += Math.PI * 2;
        this.turn = damp(this.turn, clamp(dy / Math.max(dt, 1e-4) / 3, -1, 1), 6, dt);
        this.stats.maxAlt = Math.max(this.stats.maxAlt, this.pos.y);
    }

    // One foot coming down: its sound, and a splash, a ring or a puff of dust to go with it.
    footstep() {
        const g = this.game;
        if (this.mode !== 'walk' || !this.grounded) return;
        this.stepDist = 0;
        const horiz = Math.hypot(this.vel.x, this.vel.z);
        g.audio.step(this.groundKind, clamp(horiz / RUN, 0.25, 1));
        const h = this.pos.y;
        if (this.groundKind === 'water') {
            g.fx.splash(this.pos.x, WATER, this.pos.z, 0.25 + clamp(this.depth, 0, 1) * 0.3);
            g.ripples.add(this.pos.x, this.pos.z, 0.7);
        } else if (this.groundKind === 'mud') {
            g.ripples.add(this.pos.x, this.pos.z, 0.5, h + 0.12);
            g.fx.splash(this.pos.x, h + 0.12, this.pos.z, 0.15);
        } else if (this.groundKind === 'path' && horiz > WALK + 0.5) g.fx.dust(this.pos.x, this.pos.y, this.pos.z, 'path', 0.4);
    }

    toggleFly() {
        const g = this.game;
        if (this.mode === 'drive') return;
        if (this.mode === 'fly') {
            this.mode = 'walk';
            this.grounded = false;
            g.say('Gliding down');
        } else {
            if (this.mode === 'swim') this.pos.y = WATER + 0.3;
            this.mode = 'fly';
            this.vel.y = Math.max(this.vel.y, 5);
            g.audio.whoosh(0.8);
            g.events.emit('flew');
        }
    }

    land() {
        this.mode = 'walk';
        this.grounded = true;
        this.vel.y = 0;
        this.game.audio.step(this.groundKind, 0.9);
    }
}
