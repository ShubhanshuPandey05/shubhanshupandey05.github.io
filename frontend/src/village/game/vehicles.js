import * as THREE from 'three';
import { WATER } from './world';
import { clamp, damp } from './noise';
import { toon } from './shared';

/*
 * Things to drive. A Japanese kei truck (the little farm pickup every village has) and a
 * wooden boat with an outboard motor.
 *
 * The truck is a bicycle model on four sprung wheels: engine and brake forces, air drag
 * that grows with the square of speed, rolling resistance, tyre grip that runs out (so it
 * slides if you turn hard at speed), gravity pulling it down slopes, and real free fall
 * when it leaves the ground. Each wheel reads the ground under it, which tilts the body.
 * The boat has thrust, water drag, a rudder that only steers when moving, and rocks on
 * the ripples. Neither is a full rigid-body simulation; they are the parts of one that
 * you can feel.
 */
const G = 9.81;

const wheel = () => {
    const g = new THREE.Group();
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16).rotateZ(Math.PI / 2), toon('#222327'));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 10).rotateZ(Math.PI / 2), toon('#b9bec4'));
    g.add(tyre, hub);
    g.rotation.order = 'YXZ';
    return g;
};

const truckModel = (paint) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const P = toon(paint);
    const dark = toon('#2a2d33');
    const glass = toon('#7fb0d8', { emissive: '#1d3550', emissiveIntensity: 0.25 });
    const add = (geo, m, x, y, z) => {
        const mesh = new THREE.Mesh(geo, m);
        mesh.position.set(x, y, z);
        body.add(mesh);
        return mesh;
    };
    add(new THREE.BoxGeometry(1.48, 0.25, 3.4), dark, 0, 0.45, 0);
    // Cab.
    add(new THREE.BoxGeometry(1.48, 0.9, 1.25), P, 0, 1.0, 1.0);
    add(new THREE.BoxGeometry(1.4, 0.6, 1.1), P, 0, 1.72, 0.92);
    add(new THREE.BoxGeometry(1.32, 0.48, 0.05), glass, 0, 1.68, 1.48).rotation.x = -0.22;
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.4, 0.75), glass, s * 0.71, 1.72, 0.92);
    add(new THREE.BoxGeometry(1.3, 0.18, 0.06), toon('#d4d8dc'), 0, 0.72, 1.64);
    for (const s of [-1, 1]) {
        add(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12).rotateX(Math.PI / 2), toon('#fff7d6', { emissive: '#fff2b0', emissiveIntensity: 0.4 }), s * 0.52, 0.95, 1.64);
        add(new THREE.BoxGeometry(0.06, 0.12, 0.16), dark, s * 0.82, 1.55, 1.4);
    }
    // Flat bed with folding sides, and a few crates of vegetables.
    add(new THREE.BoxGeometry(1.48, 0.08, 2.0), P, 0, 0.84, -0.75);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.06, 0.36, 2.0), P, s * 0.72, 1.04, -0.75);
    add(new THREE.BoxGeometry(1.48, 0.36, 0.06), P, 0, 1.04, -1.74);
    add(new THREE.BoxGeometry(1.48, 0.5, 0.06), dark, 0, 1.12, 0.26);
    for (let i = 0; i < 2; i++) {
        add(new THREE.BoxGeometry(0.55, 0.32, 0.45), toon('#a77a4f'), -0.3 + i * 0.6, 1.04, -0.9 - i * 0.3);
        add(new THREE.SphereGeometry(0.2, 8, 6), toon(i ? '#e8742c' : '#4f9a34'), -0.3 + i * 0.6, 1.24, -0.9 - i * 0.3).scale.set(1.1, 0.5, 0.9);
    }
    const wheels = [];
    for (const [x, z] of [
        [-0.66, 1.05],
        [0.66, 1.05],
        [-0.66, -1.1],
        [0.66, -1.1],
    ]) {
        const w = wheel();
        w.position.set(x, 0.34, z);
        g.add(w);
        wheels.push(w);
    }
    return { group: g, body, wheels, seat: new THREE.Vector3(-0.3, 0.62, 0.95), eye: new THREE.Vector3(-0.3, 1.7, 0.95) };
};

const boatModel = () => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const wood = toon('#9b6a42');
    const woodLight = toon('#c3915e');
    const shape = new THREE.Shape();
    shape.moveTo(-0.85, -1.9);
    shape.lineTo(0.85, -1.9);
    shape.quadraticCurveTo(1.0, 0.4, 0, 2.2);
    shape.quadraticCurveTo(-1.0, 0.4, -0.85, -1.9);
    const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
    hullGeo.rotateX(-Math.PI / 2);
    hullGeo.translate(0, -0.35, 0);
    const hull = new THREE.Mesh(hullGeo, wood);
    hull.scale.set(1, 1, 1);
    body.add(hull);
    const inner = new THREE.Mesh(hullGeo.clone().scale(0.86, 0.9, 0.9), toon('#6e4a2e'));
    inner.position.y = 0.08;
    body.add(inner);
    const stripe = new THREE.Mesh(hullGeo.clone().scale(1.02, 0.12, 1.02), toon('#e9e2d0'));
    stripe.position.y = 0.32;
    body.add(stripe);
    for (const z of [-0.9, 0.5]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.35), woodLight);
        seat.position.set(0, 0.25, z);
        body.add(seat);
    }
    const motor = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.5), toon('#d8402f'));
    top.position.y = 0.55;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), toon('#33363b'));
    shaft.position.y = 0.05;
    motor.add(top, shaft);
    motor.position.set(0, 0, -2.05);
    body.add(motor);
    return { group: g, body, motor, wheels: [], seat: new THREE.Vector3(0, 0.05, -1.2), eye: new THREE.Vector3(0, 1.15, -1.0) };
};

class Vehicle {
    constructor(game, kind, x, z, yaw, paint) {
        this.game = game;
        this.kind = kind;
        this.model = kind === 'truck' ? truckModel(paint) : boatModel();
        this.pos = new THREE.Vector3(x, 0, z);
        this.vel = new THREE.Vector2();
        this.vy = 0;
        this.yaw = yaw;
        this.yawRate = 0;
        this.steer = 0;
        this.pitch = 0;
        this.roll = 0;
        this.spin = 0;
        this.airborne = false;
        this.slip = 0;
        this.driven = 0;
        this.throttle = 0;
        const g = game.player.ground(x, z);
        this.pos.y = kind === 'boat' ? WATER : g.h;
        game.scene.add(this.model.group);
        this.sync();
    }

    get speed() {
        return this.vel.length();
    }

    // Forward and right in the ground plane.
    axes() {
        return { fx: Math.sin(this.yaw), fz: Math.cos(this.yaw), rx: Math.cos(this.yaw), rz: -Math.sin(this.yaw) };
    }

    update(dt, input) {
        if (this.kind === 'truck') this.updateTruck(dt, input);
        else this.updateBoat(dt, input);
        this.sync();
    }

    updateTruck(dt, input) {
        const game = this.game;
        const { fx, fz, rx, rz } = this.axes();
        const mv = input ? input.move() : { x: 0, y: 0, amount: 0 };
        const vf = this.vel.x * fx + this.vel.y * fz;
        let vr = this.vel.x * rx + this.vel.y * rz;
        const mass = 820;
        const engine = 5200;
        const brake = 9000;
        let force = 0;
        this.throttle = mv.y;
        if (input) {
            if (mv.y > 0) force = vf < -0.5 ? brake : engine * mv.y * (mv.run ? 1.25 : 1) * (1 - clamp(vf / 30, 0, 1) * 0.6);
            else if (mv.y < 0) force = vf > 0.5 ? -brake : engine * 0.45 * mv.y;
            if (input.is('jump')) force = -Math.sign(vf) * brake * 1.2;
        } else {
            force = -Math.sign(vf) * Math.min(brake, Math.abs(vf) * mass * 3);
        }
        const drag = 0.42 * vf * Math.abs(vf) + 14 * vf;
        // The ground under each wheel.
        const L = 1.08;
        const W = 0.66;
        const p = this.game.player;
        const hFL = p.ground(this.pos.x + fx * L - rx * W, this.pos.z + fz * L - rz * W, this.pos.y + 1).h;
        const hFR = p.ground(this.pos.x + fx * L + rx * W, this.pos.z + fz * L + rz * W, this.pos.y + 1).h;
        const hBL = p.ground(this.pos.x - fx * L - rx * W, this.pos.z - fz * L - rz * W, this.pos.y + 1).h;
        const hBR = p.ground(this.pos.x - fx * L + rx * W, this.pos.z - fz * L + rz * W, this.pos.y + 1).h;
        const ground = (hFL + hFR + hBL + hBR) / 4;
        const slopeF = (hFL + hFR - hBL - hBR) / 2 / (2 * L);
        const slopeR = (hFR + hBR - hFL - hBL) / 2 / (2 * W);
        const wet = WATER - ground;
        let a = 0;
        if (!this.airborne) {
            a = force / mass - drag / mass - G * Math.sin(Math.atan(slopeF));
            if (wet > 0.1) a -= vf * clamp(wet, 0, 1) * 2.5;
        }
        let nvf = vf + a * dt;
        if (!input && Math.abs(nvf) < 0.3) nvf = 0;
        // Tyres: lateral grip, up to a limit; beyond it the truck slides.
        if (!this.airborne) {
            const maxGrip = G * 0.95 * dt;
            const want = -vr;
            const corr = clamp(want, -maxGrip, maxGrip);
            this.slip = Math.abs(want) > maxGrip ? Math.min(1, (Math.abs(want) - maxGrip) * 4) : this.slip * 0.9;
            vr += corr;
            vr -= G * Math.sin(Math.atan(slopeR)) * dt * 0.6;
        }
        this.vel.set(fx * nvf + rx * vr, fz * nvf + rz * vr);
        // Steering: the front wheels turn, the truck follows (bicycle model).
        const steerMax = 0.6 / (1 + Math.abs(nvf) * 0.05);
        this.steer = damp(this.steer, input ? mv.x * steerMax : 0, 6, dt);
        const targetRate = this.airborne ? this.yawRate : (nvf * Math.tan(this.steer)) / 2.2;
        this.yawRate = damp(this.yawRate, -targetRate, this.airborne ? 0.5 : 12, dt);
        this.yaw += this.yawRate * dt;
        this.pos.x += this.vel.x * dt;
        this.pos.z += this.vel.y * dt;
        // Suspension and flight.
        const rest = ground;
        if (this.pos.y > rest + 0.12 && (this.airborne || this.vy > 0.5 || this.pos.y - rest > 0.5)) {
            this.airborne = true;
            this.vy -= G * dt;
            this.pos.y += this.vy * dt;
            if (this.pos.y <= rest) {
                if (this.vy < -4) {
                    game.audio.thud(Math.min(1, -this.vy / 10));
                    game.fx.dust(this.pos.x, rest, this.pos.z, 'path', 1);
                }
                this.pos.y = rest;
                this.vy = 0;
                this.airborne = false;
            }
        } else {
            const prevY = this.pos.y;
            this.pos.y = damp(this.pos.y, rest, 18, dt);
            this.vy = (this.pos.y - prevY) / Math.max(dt, 1e-4);
            this.airborne = false;
        }
        this.pitch = damp(this.pitch, -Math.atan(slopeF), this.airborne ? 1 : 10, dt) + (this.airborne ? 0 : -a * 0.0025);
        this.roll = damp(this.roll, Math.atan(slopeR) + this.yawRate * nvf * 0.012, this.airborne ? 1 : 10, dt);
        this.spin += (nvf / 0.34) * dt;
        // Walls, trees and posts.
        const hit = game.colliders.resolve(this.pos, 1.5, this.pos.y + 0.3, this.pos.y + 2);
        if (hit) {
            const vn = this.vel.x * hit.nx + this.vel.y * hit.nz;
            if (vn < 0) {
                this.vel.x -= hit.nx * vn * 1.35;
                this.vel.y -= hit.nz * vn * 1.35;
                if (vn < -3) game.audio.thud(Math.min(1, -vn / 12));
            }
        }
        // Deep water stops it: trucks don't swim.
        if (wet > 1.0) {
            this.pos.x -= this.vel.x * dt * 1.5;
            this.pos.z -= this.vel.y * dt * 1.5;
            this.vel.multiplyScalar(0.5);
            if (input && Math.random() < 0.05) game.say('Too deep for the truck');
        }
        if (wet > 0.05 && Math.abs(nvf) > 2 && Math.random() < 0.4) game.fx.splash(this.pos.x + rx * 0.8, WATER, this.pos.z + rz * 0.8, 0.4);
        else if (Math.abs(nvf) > 8 && game.player.surface(this.pos.x, this.pos.z) === 'path' && Math.random() < 0.3) game.fx.dust(this.pos.x - fx * 1.6, this.pos.y, this.pos.z - fz * 1.6, 'path', 0.5);
        const r = Math.hypot(this.pos.x, this.pos.z);
        if (r > 620) {
            this.pos.x *= 620 / r;
            this.pos.z *= 620 / r;
            this.vel.multiplyScalar(0.5);
        }
        this.driven += Math.abs(nvf) * dt * (input ? 1 : 0);
    }

    updateBoat(dt, input) {
        const game = this.game;
        const { fx, fz, rx, rz } = this.axes();
        const mv = input ? input.move() : { x: 0, y: 0, amount: 0 };
        const vf = this.vel.x * fx + this.vel.y * fz;
        let vr = this.vel.x * rx + this.vel.y * rz;
        const mass = 380;
        const thrust = input ? mv.y * (mv.run ? 2600 : 1800) * (mv.y < 0 ? 0.5 : 1) : 0;
        this.throttle = Math.abs(mv.y);
        const drag = 2.8 * vf * Math.abs(vf) + 40 * vf;
        let nvf = vf + ((thrust - drag) / mass) * dt;
        vr *= Math.exp(-2.2 * dt); // the keel resists sideways motion
        const wind = game.weather.windVec;
        this.vel.set(fx * nvf + rx * vr + wind.x * 0.05 * dt, fz * nvf + rz * vr + wind.y * 0.05 * dt);
        // A rudder steers only when water flows past it.
        this.steer = damp(this.steer, input ? mv.x : 0, 5, dt);
        this.yawRate = damp(this.yawRate, -this.steer * clamp(nvf / 3, -1, 1) * 0.9, 4, dt);
        this.yaw += this.yawRate * dt;
        const nx = this.pos.x + this.vel.x * dt;
        const nz = this.pos.z + this.vel.y * dt;
        // The shore: the bow grounds where it's too shallow.
        const bowDepth = WATER - game.world.heightAt(nx + fx * 2 * Math.sign(nvf || 1), nz + fz * 2 * Math.sign(nvf || 1));
        if (bowDepth < 0.45) {
            this.vel.multiplyScalar(-0.2);
            if (Math.abs(nvf) > 1.5) game.audio.thud(0.3);
        } else {
            this.pos.x = nx;
            this.pos.z = nz;
        }
        const hit = game.colliders.resolve(this.pos, 1.4, -1, 1.5);
        if (hit) {
            const vn = this.vel.x * hit.nx + this.vel.y * hit.nz;
            if (vn < 0) {
                this.vel.x -= hit.nx * vn * 1.3;
                this.vel.y -= hit.nz * vn * 1.3;
            }
        }
        const t = performance.now() / 1000;
        this.pos.y = WATER + Math.sin(t * 1.6 + this.pos.x * 0.2) * 0.06;
        this.pitch = damp(this.pitch, Math.sin(t * 1.3) * 0.03 - clamp(nvf / 8, -0.3, 0.3) * 0.25, 4, dt);
        this.roll = damp(this.roll, Math.sin(t * 1.1 + 1) * 0.04 + this.yawRate * nvf * 0.05, 4, dt);
        if (Math.abs(nvf) > 1.5 && Math.random() < 0.5) game.fx.splash(this.pos.x - fx * 2.2, WATER, this.pos.z - fz * 2.2, 0.3 + Math.abs(nvf) * 0.03);
        // The wake: rings left behind the stern, wider the faster you go.
        this.wakeT = (this.wakeT || 0) - dt;
        if (Math.abs(nvf) > 0.5 && this.wakeT < 0) {
            this.wakeT = 0.18;
            game.ripples?.add(this.pos.x - fx * 2.0, this.pos.z - fz * 2.0, 0.5 + Math.min(1.2, Math.abs(nvf) * 0.12));
        }
        this.driven += Math.abs(nvf) * dt * (input ? 1 : 0);
    }

    sync() {
        const m = this.model;
        m.group.position.copy(this.pos);
        m.group.rotation.set(0, this.yaw, 0);
        m.body.rotation.set(this.pitch, 0, this.roll);
        m.wheels.forEach((w, i) => {
            w.rotation.x = this.spin;
            if (i < 2) w.rotation.y = -this.steer;
            w.position.y = 0.34 + Math.sin(this.spin * 0.1 + i) * 0.005;
        });
        if (m.motor) m.motor.rotation.y = -this.steer * 0.5;
    }

    // Where the driver sits, in the world.
    seatWorld(out, eye = false) {
        out.copy(eye ? this.model.eye : this.model.seat);
        this.model.body.localToWorld(out);
        return out;
    }
}

export const spawnVehicles = (game, layout) => {
    const list = [];
    const at = (x, z) => game.player.ground(x, z).h;
    list.push(new Vehicle(game, 'truck', 18, -30, 2.2, '#f4f4f0'));
    list.push(new Vehicle(game, 'truck', 140, 40, -1.6, '#d9493a'));
    list.push(new Vehicle(game, 'truck', -230, 255, 1.4, '#6fa3d0'));
    if (layout.dock) list.push(new Vehicle(game, 'boat', layout.dock.x, layout.dock.z, layout.dock.rot + 0.4));
    // A boat on the river, by the arched bridge.
    const br = layout.bridges[0];
    let bx = br.x;
    let bz = br.z + 26;
    for (let i = 0; i < 40 && WATER - at(bx, bz) < 1.2; i++) bz += 2;
    list.push(new Vehicle(game, 'boat', bx, bz, 0));
    return list;
};
