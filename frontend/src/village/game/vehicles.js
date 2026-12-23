import * as THREE from 'three';
import { WATER } from './world';
import { clamp, damp, smoothstep } from './noise';
import { truckModel, boatModel, bicycleModel, mopedModel, tractorModel, swanModel, balloonModel } from './vehicle-models';
import { RideSound } from './vehicle-sound';

/*
 * Things to ride, and how each one moves. None is a full rigid-body simulation; each is
 * the part of one that you can feel.
 *
 * - Kei trucks and the tractor: a bicycle model on four sprung wheels. Engine and brakes,
 *   air drag that grows with the square of speed, rolling resistance that depends on what
 *   is underfoot (a road rolls easily, a paddy bogs a truck down, the tractor's lugs don't
 *   mind), tyre grip that runs out so you slide if you turn hard at speed, gravity on
 *   slopes and free fall off a ledge. The tractor's diesel is governed to 30 km/h and has
 *   the pull to climb what stops the truck.
 * - Bicycles and the moped: two wheels that lean into a turn by as much as the turn needs
 *   (the lean of a real bike is the angle whose tangent is the sideways acceleration over
 *   g). A bicycle goes as fast as your legs' power allows against the tyres, the air and
 *   the slope (force is power over speed), so hills slow you right down and you freewheel
 *   down the other side. The legs are as strong as the rest of the game's (you run at
 *   30 km/h here): 700 W cruising, 1.2 kW standing on the pedals. The moped has a 2.8 kW
 *   engine and three gears. Stopped, the rider puts a foot down; parked, they rest on
 *   their stands.
 * - The motor boat and the swan boats: thrust, water drag, a keel that resists sliding
 *   sideways and a rudder that only steers when water flows past it.
 * - The hot-air balloon: real buoyancy. The burner heats the air in a 2,200 m³ envelope,
 *   hot air is lighter (ideal gas: density falls as temperature rises), and the balloon
 *   rises when the lift is more than its 340 kg. The envelope cools all the time and the
 *   vent lets hot air out. It has no way to steer itself: it goes with the wind, and the
 *   wind turns and strengthens with height, so you steer by finding a height where the
 *   wind blows your way.
 */
const G = 9.81;
const NONE = { x: 0, y: 0, amount: 0, run: false };

// How hard each surface is to roll over (rolling resistance), and how well tyres grip it.
const CRR = { road: 0.008, stone: 0.009, wood: 0.009, path: 0.013, grass: 0.035, soil: 0.06, mud: 0.2, water: 0.05 };
const GRIP = { road: 0.9, stone: 0.8, wood: 0.72, path: 0.76, grass: 0.62, soil: 0.55, mud: 0.38, water: 0.45 };

/*
 * The kinds. shape: circles along the body ([x, z, r], in the vehicle's frame) that people,
 * other vehicles and the player bump into, and tall: how high they reach. cam: how the
 * camera follows. P: what the physics needs.
 */
export const KINDS = {
    truck: {
        label: 'Kei truck',
        verb: 'Drive',
        model: truckModel,
        move: 'car',
        engine: 'truck',
        task: 'drive',
        horn: 'horn',
        reach: 3.2,
        shape: [
            [0, 1.05, 0.82],
            [0, 0, 0.82],
            [0, -1.1, 0.82],
        ],
        tall: 2.2,
        mass: 820,
        cam: { lift: 2.0, dist: 7.5, probe: true },
        grass: { r: 2.4, k: 1.2 },
        stamps: [
            [0.65, 1.0],
            [-0.65, 1.0],
            [0.65, -0.9],
            [-0.65, -0.9],
        ],
        drawDist: 520,
        help: 'W to drive, S to brake and reverse, A and D to steer, Space for the handbrake, H for the horn',
        helpTouch: 'Stick up to drive, down to brake and reverse. Brake is the handbrake',
        P: { mass: 820, engine: 5200, brake: 9000, dragQ: 0.42, dragL: 14, L: 1.08, W: 0.66, wheelbase: 2.2, steer: 0.6, grip: 0.95, collR: 1.5, deep: 1.0, mud: 1, r: 0.34 },
    },
    tractor: {
        label: 'Tractor',
        verb: 'Drive',
        model: tractorModel,
        move: 'car',
        horn: 'honk',
        reach: 3.0,
        shape: [
            [0, 0.8, 0.62],
            [0, -0.55, 0.95],
            [0, -1.45, 0.72],
        ],
        tall: 2.1,
        mass: 1500,
        cam: { lift: 2.2, dist: 7.5, probe: true },
        grass: { r: 2.2, k: 1.4 },
        stamps: [
            [0.72, -0.72],
            [-0.72, -0.72],
            [0.6, 0.84],
            [-0.6, 0.84],
        ],
        drawDist: 460,
        help: 'W to drive (it tops out at 30 km/h, but climbs anything), S to brake and reverse, A and D to steer, H for the horn',
        helpTouch: 'Stick up to drive, down to brake and reverse. It tops out at 30 km/h but climbs anything',
        P: { mass: 1500, engine: 12500, vmax: 8.4, brake: 15000, dragQ: 0.7, dragL: 60, L: 0.78, W: 0.66, wheelbase: 1.56, steer: 0.7, grip: 1.15, collR: 1.4, deep: 1.25, mud: 0.25, r: 0.6, smoke: true },
    },
    bicycle: {
        label: 'Bicycle',
        verb: 'Ride',
        model: bicycleModel,
        move: 'bike',
        task: 'cycle',
        horn: 'bell',
        reach: 2.2,
        shape: [
            [0, 0.45, 0.32],
            [0, -0.45, 0.32],
        ],
        tall: 1.3,
        mass: 85,
        cam: { lift: 1.65, dist: 6.2, probe: true },
        grass: { r: 0.8, k: 1 },
        stamps: [
            [0, 0.54],
            [0, -0.54],
        ],
        drawDist: 160,
        help: 'W to pedal, Shift to stand on the pedals, S or Space to brake, A and D to steer, H for the bell',
        helpTouch: 'Stick up to pedal, all the way up to stand on the pedals. Brake to stop',
        P: { mass: 85, power: 700, sprint: 1200, fmax: 480, drag: 0.27, brake: 5.5, back: 0.9, backMax: 1.1, wheelbase: 1.08, r: 0.33, steer: 0.55, steerFall: 0.5, footLean: -0.1, standLean: -0.17, collR: 0.45, deep: 0.5, pedals: true, bend: 0.3 },
    },
    moped: {
        label: 'Red moped',
        verb: 'Ride',
        model: mopedModel,
        move: 'bike',
        horn: 'beep',
        reach: 2.4,
        shape: [
            [0, 0.55, 0.36],
            [0, -0.5, 0.4],
        ],
        tall: 1.35,
        mass: 150,
        cam: { lift: 1.7, dist: 6.6, probe: true },
        grass: { r: 0.9, k: 1.1 },
        stamps: [
            [0, 0.6],
            [0, -0.6],
        ],
        drawDist: 220,
        help: 'W for the throttle, S or Space to brake, A and D to steer and lean, H for the horn',
        helpTouch: 'Stick up for the throttle. Brake to stop',
        P: { mass: 150, power: 2800, fmax: 640, drag: 0.36, brake: 7, back: 0.8, backMax: 1.0, wheelbase: 1.2, r: 0.29, steer: 0.5, steerFall: 0.6, footLean: -0.09, standLean: -0.15, collR: 0.5, deep: 0.45, gears: [7.5, 12.5, 19.5], bend: 0.12, footrests: true },
    },
    boat: {
        label: 'Boat',
        verb: 'Take the boat',
        model: boatModel,
        move: 'boat',
        engine: 'boat',
        task: 'boat',
        water: true,
        reach: 3.6,
        shape: [
            [0, 1.2, 0.72],
            [0, 0, 0.92],
            [0, -1.2, 0.88],
        ],
        tall: 1.4,
        mass: 380,
        cam: { lift: 1.6, dist: 8 },
        drawDist: 420,
        help: 'W for the motor, A and D to steer',
        helpTouch: 'Stick up for the motor, left and right to steer',
        P: { mass: 380, thrust: 1800, run: 2600, dragQ: 2.8, dragL: 40, keel: 2.2, rudderV: 3, turn: 0.9, bow: 2, draft: 0.45, collR: 1.4, stern: -2.0, spray: 2.2, wind: 0.05 },
    },
    swan: {
        label: 'Swan boat',
        verb: 'Pedal the swan',
        model: swanModel,
        move: 'boat',
        task: 'boat',
        water: true,
        reach: 3.2,
        shape: [
            [0, 0.95, 0.62],
            [0, -0.25, 0.86],
            [0, -1.3, 0.58],
        ],
        tall: 2.3,
        mass: 260,
        cam: { lift: 1.8, dist: 7.5 },
        drawDist: 380,
        help: 'W to pedal, Shift to pedal hard, A and D to steer',
        helpTouch: 'Stick up to pedal, left and right to steer',
        P: { mass: 260, thrust: 170, run: 270, dragQ: 16, dragL: 30, keel: 3.0, rudderV: 1.0, turn: 0.75, bow: 1.7, draft: 0.35, collR: 1.1, stern: -1.6, spray: 0, wind: 0.08, paddle: true },
    },
    balloon: {
        label: 'Hot-air balloon',
        verb: 'Climb in',
        model: balloonModel,
        move: 'balloon',
        task: 'balloon',
        stand: true,
        air: true,
        reach: 2.4,
        shape: [[0, 0, 0.82]],
        tall: 1.15,
        mass: 2000,
        cam: { lift: 3.2, dist: 15, free: true },
        grass: { r: 1.3, k: 0.9 },
        drawDist: 2400,
        help: 'Hold W or Space to fire the burner and rise, S or C to open the vent and sink. The wind carries you, and it turns as you climb',
        helpTouch: 'Hold Burn to rise, Vent to sink. The wind carries you, and it turns as you climb',
        P: { volume: 2200, mass: 340, burn: 5, cool: 0.04, vent: 0.15, maxHeat: 392, rest: 324, dragV: 70, inertia: 0.25, follow: 0.5, ceiling: 1050, collR: 0.9 },
    },
};

const surfaceKey = (s) => (s && CRR[s] != null ? s : 'grass');

// ------------------------------------------------------------------ the wind aloft

/*
 * The wind at a height above the ground: the valley's wind near the ground, turning
 * (about 70° by 250 m, more higher up) and strengthening with height. Near the edge of
 * the valley the air turns back in, down the mountainsides, so you never drift out.
 */
const windAt = (game, x, z, above, out) => {
    const W = game.weather;
    const a = W.windAngle + 1.25 * smoothstep(30, 250, above) + 0.55 * smoothstep(280, 750, above);
    const s = clamp(W.windSpeed * (0.45 + 0.9 * smoothstep(0, 300, above)), 1.2, 9);
    out.x = Math.cos(a) * s;
    out.y = Math.sin(a) * s;
    const r = Math.hypot(x, z) || 1;
    const back = smoothstep(380, 560, r) * 6;
    out.x -= (x / r) * back;
    out.y -= (z / r) * back;
    return out;
};

// ------------------------------------------------------------------ four wheels

function moveCar(v, dt, input, P) {
    const game = v.game;
    const { fx, fz, rx, rz } = v.axes();
    const mv = input ? input.move() : NONE;
    const vf = v.vel.x * fx + v.vel.y * fz;
    let vr = v.vel.x * rx + v.vel.y * rz;
    const p = game.player;
    // The ground under each wheel.
    const L = P.L;
    const W = P.W;
    const hFL = p.ground(v.pos.x + fx * L - rx * W, v.pos.z + fz * L - rz * W, v.pos.y + 1).h;
    const hFR = p.ground(v.pos.x + fx * L + rx * W, v.pos.z + fz * L + rz * W, v.pos.y + 1).h;
    const hBL = p.ground(v.pos.x - fx * L - rx * W, v.pos.z - fz * L - rz * W, v.pos.y + 1).h;
    const hBR = p.ground(v.pos.x - fx * L + rx * W, v.pos.z - fz * L + rz * W, v.pos.y + 1).h;
    const ground = (hFL + hFR + hBL + hBR) / 4;
    const slopeF = (hFL + hFR - hBL - hBR) / 2 / (2 * L);
    const slopeR = (hFR + hBR - hFL - hBL) / 2 / (2 * W);
    const wet = WATER - ground;
    const surf = wet > 0.12 ? 'water' : v.surface(dt);
    // Engine and brakes. The tractor's governor eases the engine off near its top speed.
    let force = 0;
    v.throttle = input ? mv.y : 0;
    const gov = P.vmax ? 1 - smoothstep(P.vmax * 0.82, P.vmax, Math.abs(vf)) : 1 - clamp(vf / 30, 0, 1) * 0.6;
    if (input) {
        if (mv.y > 0) force = vf < -0.5 ? P.brake : P.engine * mv.y * (mv.run ? 1.25 : 1) * gov;
        else if (mv.y < 0) force = vf > 0.5 ? -P.brake : P.engine * 0.45 * mv.y * (P.vmax ? 1 - smoothstep(2.5, 3.5, -vf) : 1);
        if (input.is('jump')) force = -Math.sign(vf) * P.brake * 1.2;
    } else {
        force = -Math.sign(vf) * Math.min(P.brake, Math.abs(vf) * P.mass * 3);
    }
    const drag = P.dragQ * vf * Math.abs(vf) + P.dragL * vf;
    let a = 0;
    if (!v.airborne) {
        a = force / P.mass - drag / P.mass - G * Math.sin(Math.atan(slopeF));
        if (wet > 0.1) a -= vf * clamp(wet, 0, 1) * 2.5;
    }
    let nvf = vf + a * dt;
    // Rolling resistance can stop the wheels, but never push them backwards.
    if (!v.airborne) {
        const roll = CRR[surf] * (surf === 'mud' ? P.mud : 1) * G * dt;
        nvf = Math.abs(nvf) <= roll ? 0 : nvf - Math.sign(nvf) * roll;
    }
    if (!input && Math.abs(nvf) < 0.3) nvf = 0;
    // Tyres: sideways grip, up to a limit; beyond it the vehicle slides.
    if (!v.airborne) {
        const maxGrip = G * P.grip * (GRIP[surf] / 0.9) * (1 - game.weather.wet * 0.2) * dt;
        const want = -vr;
        const corr = clamp(want, -maxGrip, maxGrip);
        v.slip = Math.abs(want) > maxGrip ? Math.min(1, (Math.abs(want) - maxGrip) * 4) : v.slip * 0.9;
        vr += corr;
        vr -= G * Math.sin(Math.atan(slopeR)) * dt * 0.6;
    }
    v.vel.set(fx * nvf + rx * vr, fz * nvf + rz * vr);
    // Steering: the front wheels turn, the body follows (bicycle model).
    const steerMax = P.steer / (1 + Math.abs(nvf) * 0.05);
    v.steer = damp(v.steer, input ? mv.x * steerMax : 0, 6, dt);
    const targetRate = v.airborne ? v.yawRate : (nvf * Math.tan(v.steer)) / P.wheelbase;
    v.yawRate = damp(v.yawRate, -targetRate, v.airborne ? 0.5 : 12, dt);
    v.yaw += v.yawRate * dt;
    v.pos.x += v.vel.x * dt;
    v.pos.z += v.vel.y * dt;
    v.settle(ground, dt);
    v.pitch = damp(v.pitch, -Math.atan(slopeF), v.airborne ? 1 : 10, dt) + (v.airborne ? 0 : -a * 0.0025);
    v.roll = damp(v.roll, Math.atan(slopeR) + v.yawRate * nvf * 0.012, v.airborne ? 1 : 10, dt);
    v.dist += nvf * dt;
    v.bumpSolid(P.collR, 0.3, 2, 1.35);
    // Deep water stops it.
    if (wet > P.deep) {
        v.pos.x -= v.vel.x * dt * 1.5;
        v.pos.z -= v.vel.y * dt * 1.5;
        v.vel.multiplyScalar(0.5);
        if (input && Math.random() < 0.05) game.say(`Too deep for the ${v.def.label.toLowerCase()}`);
    }
    if (wet > 0.05 && Math.abs(nvf) > 2 && Math.random() < 0.4) game.fx.splash(v.pos.x + rx * 0.8, WATER, v.pos.z + rz * 0.8, 0.4);
    else if (Math.abs(nvf) > (surf === 'soil' || surf === 'mud' ? 2.5 : 8) && (surf === 'path' || surf === 'road' || surf === 'soil') && Math.random() < 0.3) game.fx.dust(v.pos.x - fx * 1.6, v.pos.y, v.pos.z - fz * 1.6, surf === 'soil' ? 'soil' : 'path', 0.5);
    // A diesel's breath: a puff from the stack, darker and faster when it pulls.
    if (P.smoke && input) {
        v.puffT -= dt * (1 + Math.max(0, mv.y) * 3 + Math.abs(nvf) * 0.2);
        if (v.puffT < 0) {
            v.puffT = 0.35;
            const e = v.model.body.localToWorld(v._tmp.copy(v.model.exhaust));
            const k = mv.y > 0.1 ? 0.3 : 0.5;
            const w = game.weather.windVec;
            game.fx.emit(e.x, e.y, e.z, w.x * 1.5 - v.vel.x * 0.3, 2.4 + Math.random(), w.y * 1.5 - v.vel.y * 0.3, 0.7, 0.18 + Math.max(0, mv.y) * 0.1, k, k, k + 0.02);
        }
    }
    v.keepInValley();
    v.driven += Math.abs(nvf) * dt * (input ? 1 : 0);
}

// ------------------------------------------------------------------ two wheels

function moveBike(v, dt, input, P) {
    const game = v.game;
    const pl = game.player;
    const { fx, fz, rx, rz } = v.axes();
    const mv = input ? input.move() : NONE;
    const vf = v.vel.x * fx + v.vel.y * fz;
    let vr = v.vel.x * rx + v.vel.y * rz;
    const L = P.wheelbase / 2;
    const hF = pl.ground(v.pos.x + fx * L, v.pos.z + fz * L, v.pos.y + 1).h;
    const hR = pl.ground(v.pos.x - fx * L, v.pos.z - fz * L, v.pos.y + 1).h;
    const ground = (hF + hR) / 2;
    const slope = (hF - hR) / P.wheelbase;
    const sinA = slope / Math.sqrt(1 + slope * slope);
    const wet = WATER - ground;
    const surf = wet > 0.1 ? 'water' : v.surface(dt);
    // Legs or engine: power over speed, up to what the tyre can push.
    let F = 0;
    let brake = 0;
    v.pedalling = false;
    v.throttle = 0;
    if (input) {
        if (mv.y > 0.05) {
            if (vf < -0.3) brake = P.brake;
            else {
                const power = (mv.run && P.sprint ? P.sprint : P.power) * mv.y;
                F = Math.min(P.fmax * mv.y, power / Math.max(vf, 1));
                v.pedalling = true;
                v.throttle = mv.y;
            }
        } else if (mv.y < -0.05) {
            if (vf > 0.3) brake = P.brake * -mv.y;
            else F = P.back * P.mass * mv.y; // walking it backwards
        }
        if (input.is('jump')) brake = P.brake * 1.3;
    } else brake = P.brake * 0.6;
    v.standing = !!(input && mv.run && P.sprint && v.pedalling);
    v.standK = damp(v.standK || 0, v.standing ? 1 : 0, 6, dt);
    let nv = vf;
    if (!v.airborne) {
        // Driving force and the slope, then everything that resists: brakes, the tyres
        // on this ground, the air, and water if you are wading.
        nv += (F / P.mass - G * sinA) * dt;
        let resist = brake + CRR[surf] * G + (P.drag * vf * vf) / P.mass;
        if (wet > 0.1) resist += clamp(wet, 0, 1) * 5 * Math.abs(vf) + 1.5;
        nv = Math.abs(nv) <= resist * dt ? 0 : nv - Math.sign(nv) * resist * dt;
        if (nv < -P.backMax) nv = -P.backMax;
    }
    // Steering, limited by how much the tyres can grip.
    const sp = Math.abs(nv);
    const steerMax = P.steer / (1 + sp * P.steerFall);
    v.steer = damp(v.steer, input ? mv.x * steerMax : 0, 7, dt);
    let rate = (nv * Math.tan(v.steer)) / P.wheelbase;
    const mu = GRIP[surf] * (1 - game.weather.wet * 0.25);
    const maxRate = (mu * G) / Math.max(sp, 0.5);
    if (Math.abs(rate) > maxRate) {
        v.slip = Math.min(1, v.slip + dt * 4);
        rate = Math.sign(rate) * maxRate;
    } else v.slip = Math.max(0, v.slip - dt * 3);
    if (!v.airborne) v.yawRate = damp(v.yawRate, -rate, 10, dt);
    v.yaw += v.yawRate * dt;
    // A shove from the side (something ran into it) skids out against the tyres' grip.
    if (!v.airborne) {
        const scrub = mu * G * dt;
        vr = Math.abs(vr) <= scrub ? 0 : vr - Math.sign(vr) * scrub;
    }
    const ax = v.axes();
    v.vel.set(ax.fx * nv + ax.rx * vr, ax.fz * nv + ax.rz * vr);
    v.pos.x += v.vel.x * dt;
    v.pos.z += v.vel.y * dt;
    v.settle(ground, dt);
    // Lean into the turn; stopped, a foot goes down; parked, it rests on the stand.
    const lat = -nv * v.yawRate;
    const moving = smoothstep(0.7, 2.4, sp);
    const lean = input || sp > 0.5 ? Math.atan(lat / G) * moving + (1 - moving) * P.footLean : P.standLean;
    v.footDown = damp(v.footDown || 0, input ? 1 - moving : 0, 8, dt);
    v.roll = damp(v.roll, clamp(lean, -0.8, 0.8), input ? 9 : 3, dt);
    v.pitch = damp(v.pitch, -Math.atan(slope), v.airborne ? 1 : 12, dt);
    v.dist += nv * dt;
    // The cranks turn with the back wheel while you pedal (a three-speed hub); coasting,
    // they stay where they are and the freewheel ticks.
    if (P.pedals && v.pedalling) {
        const gear = sp < 4 ? 1.9 : sp < 7.5 ? 2.5 : 3.2;
        v.crank += Math.max(nv / P.r / gear, 2.2 * v.throttle) * dt;
    }
    // The moped's gearbox, for the engine's note.
    if (P.gears) {
        const tops = P.gears;
        let g = v.gear;
        if (g < tops.length - 1 && sp > tops[g] * 0.96) g++;
        else if (g > 0 && sp < tops[g - 1] * 0.55) g--;
        v.gear = g;
        const lo = g ? tops[g - 1] * 0.45 : 0;
        v.rpm = damp(v.rpm, clamp(0.16 + (0.84 * (sp - lo)) / (tops[g] - lo) + v.throttle * 0.08, 0.16, 1), 8, dt);
    }
    v.bumpSolid(P.collR, 0.3, 1.6, 1.25);
    if (wet > P.deep) {
        v.pos.x -= v.vel.x * dt * 1.5;
        v.pos.z -= v.vel.y * dt * 1.5;
        v.vel.multiplyScalar(0.4);
        if (input && Math.random() < 0.05) game.say('Too deep to ride through');
    }
    if (wet > 0.05 && sp > 1.5 && Math.random() < 0.3) game.fx.splash(v.pos.x, WATER, v.pos.z, 0.25);
    else if (sp > 6 && (surf === 'path' || surf === 'soil') && Math.random() < 0.15) game.fx.dust(v.pos.x - fx * 0.7, v.pos.y, v.pos.z - fz * 0.7, surf === 'soil' ? 'soil' : 'path', 0.3);
    v.keepInValley();
    v.driven += sp * dt * (input ? 1 : 0);
}

// ------------------------------------------------------------------ boats

function moveBoat(v, dt, input, P) {
    const game = v.game;
    const { fx, fz, rx, rz } = v.axes();
    const mv = input ? input.move() : NONE;
    const vf = v.vel.x * fx + v.vel.y * fz;
    let vr = v.vel.x * rx + v.vel.y * rz;
    const thrust = input ? mv.y * (mv.run ? P.run : P.thrust) * (mv.y < 0 ? 0.5 : 1) : 0;
    v.throttle = input ? Math.abs(mv.y) : 0;
    const drag = P.dragQ * vf * Math.abs(vf) + P.dragL * vf;
    const nvf = vf + ((thrust - drag) / P.mass) * dt;
    vr *= Math.exp(-P.keel * dt); // the keel resists sideways motion
    const wind = game.weather.windVec;
    v.vel.set(fx * nvf + rx * vr + wind.x * P.wind * dt, fz * nvf + rz * vr + wind.y * P.wind * dt);
    // A rudder steers only when water flows past it.
    v.steer = damp(v.steer, input ? mv.x : 0, 5, dt);
    v.yawRate = damp(v.yawRate, -v.steer * clamp(nvf / P.rudderV, -1, 1) * P.turn, 4, dt);
    v.yaw += v.yawRate * dt;
    const nx = v.pos.x + v.vel.x * dt;
    const nz = v.pos.z + v.vel.y * dt;
    // The shore: the bow grounds where it's too shallow.
    const dir = Math.sign(nvf || 1);
    const bowDepth = WATER - game.world.heightAt(nx + fx * P.bow * dir, nz + fz * P.bow * dir);
    if (bowDepth < P.draft) {
        v.vel.multiplyScalar(-0.2);
        if (Math.abs(nvf) > 1.2) game.audio.thud(0.3);
    } else {
        v.pos.x = nx;
        v.pos.z = nz;
    }
    v.bumpSolid(P.collR, -1, 1.5, 1.3);
    const t = performance.now() / 1000;
    v.pos.y = WATER + Math.sin(t * 1.6 + v.pos.x * 0.2) * 0.06;
    v.pitch = damp(v.pitch, Math.sin(t * 1.3) * 0.03 - clamp(nvf / 8, -0.3, 0.3) * 0.25, 4, dt);
    v.roll = damp(v.roll, Math.sin(t * 1.1 + 1) * 0.04 + v.yawRate * nvf * 0.05, 4, dt);
    if (P.spray && Math.abs(nvf) > 1.5 && Math.random() < 0.5) game.fx.splash(v.pos.x - fx * P.spray, WATER, v.pos.z - fz * P.spray, 0.3 + Math.abs(nvf) * 0.03);
    if (P.paddle) {
        v.crank += (thrust / P.run) * 9 * dt + nvf * 0.4 * dt;
        if (v.throttle > 0.1 && Math.random() < 0.25) game.fx.splash(v.pos.x + fx * P.stern, WATER, v.pos.z + fz * P.stern, 0.12);
    }
    // The wake: rings left behind the stern, wider the faster you go.
    v.wakeT -= dt;
    if ((Math.abs(nvf) > 0.5 || (P.paddle && v.throttle > 0.1)) && v.wakeT < 0) {
        v.wakeT = 0.18;
        game.ripples?.add(v.pos.x + fx * P.stern, v.pos.z + fz * P.stern, 0.5 + Math.min(1.2, Math.abs(nvf) * 0.12));
    }
    v.dist += nvf * dt;
    v.driven += Math.abs(nvf) * dt * (input ? 1 : 0);
}

// ------------------------------------------------------------------ the balloon

const _wind = new THREE.Vector2();

function moveBalloon(v, dt, input, P) {
    const game = v.game;
    const mv = input ? input.move() : NONE;
    const burn = !!input && (mv.y > 0.3 || input.is('jump'));
    const vent = !!input && (mv.y < -0.3 || input.is('down'));
    const groundH = game.player.ground(v.pos.x, v.pos.z, v.pos.y + 0.5).h;
    // On water the basket floats, a little sunk.
    const floor = Math.max(groundH, WATER - 0.45);
    const above = v.pos.y - floor;
    // The air outside: cooler and thinner with height (6.5 K and about 12% per km).
    const h = Math.max(0, v.pos.y);
    const tOut = 288.15 - 0.0065 * h;
    const rhoOut = 1.225 * Math.exp(-h / 8500);
    const floatHeat = tOut / (1 - P.mass / (P.volume * rhoOut));
    // The burner heats, the envelope loses heat all the time, and the vent dumps it.
    v.burner = burn ? Math.min(1, v.burner + dt * 7) : Math.max(0, v.burner - dt * 6);
    if (burn && !v.wasBurning) game.rideSound?.burnerOn();
    v.wasBurning = burn;
    let dT = v.burner * P.burn - (v.heat - tOut) * P.cool - (vent ? (v.heat - tOut) * P.vent : 0);
    let lowest = vent ? tOut + 18 : floatHeat - 6; // the pilot light keeps a floor under a slow descent
    if (!input) {
        // Nobody aboard: it comes gently down and rests where it lands.
        const want = above > 1.5 ? -1.4 : -0.3;
        dT = clamp((want - v.vy) * 3 + (floatHeat - 0.5 - v.heat) * 0.4, -3, 3);
        lowest = tOut + 10;
    }
    v.heat = clamp(v.heat + dT * dt, Math.min(v.heat, lowest), P.maxHeat);
    const rhoIn = (rhoOut * tOut) / v.heat;
    const lift = P.volume * G * (rhoOut - rhoIn);
    const weight = P.mass * G;
    const inertia = P.mass + P.inertia * P.volume * rhoIn;
    const drag = P.dragV * rhoOut * v.vy * Math.abs(v.vy);
    v.vy += ((lift - weight - drag) / inertia) * dt;
    v.pos.y += v.vy * dt;
    if (v.pos.y > P.ceiling) {
        v.pos.y = P.ceiling;
        v.vy = Math.min(v.vy, 0);
        if (input && Math.random() < 0.03) game.say('The air is too thin to climb any higher');
    }
    if (v.pos.y <= floor) {
        if (v.vy < -2.6) {
            game.audio.thud(Math.min(1, -v.vy / 6));
            if (floor > WATER) game.fx.dust(v.pos.x, floor, v.pos.z, 'grass', 1.2);
            else game.fx.splash(v.pos.x, WATER, v.pos.z, 1);
            if (input) game.say(v.vy < -4 ? 'Bump! A hard landing' : 'A firm landing');
        }
        v.pos.y = floor;
        if (v.vy < 0) v.vy = 0;
    }
    v.airborne = v.pos.y > floor + 0.05;
    // Across the ground: with the wind when flying; on the ground the basket drags, less so
    // the closer the envelope is to lifting it.
    windAt(game, v.pos.x, v.pos.z, above, _wind);
    if (v.airborne) {
        v.vel.x = damp(v.vel.x, _wind.x, P.follow, dt);
        v.vel.y = damp(v.vel.y, _wind.y, P.follow, dt);
    } else {
        const light = clamp((lift - weight * 0.82) / (weight * 0.18), 0, 1);
        v.vel.x = damp(v.vel.x, _wind.x * light * 0.6, 3, dt);
        v.vel.y = damp(v.vel.y, _wind.y * light * 0.6, 3, dt);
    }
    v.pos.x += v.vel.x * dt;
    v.pos.z += v.vel.y * dt;
    // Trees and roofs: the basket and the envelope both bump.
    v.bumpSolid(P.collR, 0, 1.2, 1.0);
    const env = v._tmp.set(v.pos.x, v.pos.y + 12, v.pos.z);
    const hit = game.colliders.resolve(env, 6.2, v.pos.y + 5, v.pos.y + 20);
    if (hit) {
        v.pos.x = env.x;
        v.pos.z = env.z;
        const vn = v.vel.x * hit.nx + v.vel.y * hit.nz;
        if (vn < 0) {
            v.vel.x -= hit.nx * vn;
            v.vel.y -= hit.nz * vn;
        }
    }
    // A turning vent lets you face the basket where you like.
    v.yawRate = damp(v.yawRate, input ? -mv.x * 0.45 : 0, 1.5, dt);
    v.yaw += v.yawRate * dt;
    // The basket sways a little under the envelope with each burn and gust.
    const t = performance.now() / 1000;
    const sway = v.airborne ? 1 : 0.2;
    v.pitch = damp(v.pitch, (Math.sin(t * 0.7) * 0.012 + v.burner * 0.01) * sway, 2, dt);
    v.roll = damp(v.roll, Math.sin(t * 0.53 + 1.3) * 0.012 * sway, 2, dt);
    v.throttle = v.burner;
    v.slip = 0;
    v.keepInValley(1100);
    v.driven += Math.hypot(v.vel.x, v.vel.y) * dt * (input ? 1 : 0);
}

const MOVES = { car: moveCar, bike: moveBike, boat: moveBoat, balloon: moveBalloon };

// ------------------------------------------------------------------ a vehicle

const _a = new THREE.Vector3();

class Vehicle {
    constructor(game, kind, x, z, yaw, opts = {}) {
        this.game = game;
        this.kind = kind;
        this.def = KINDS[kind];
        this.P = this.def.P;
        this.model = this.def.model(opts);
        this.pos = new THREE.Vector3(x, 0, z);
        this.vel = new THREE.Vector2();
        this.vy = 0;
        this.yaw = yaw;
        this.yawRate = 0;
        this.steer = 0;
        this.pitch = 0;
        this.roll = this.def.move === 'bike' ? this.P.standLean : 0;
        this.dist = Math.random() * 10;
        this.crank = Math.random() * 6;
        this.airborne = false;
        this.slip = 0;
        this.driven = 0;
        this.throttle = 0;
        this.rpm = 0.16;
        this.gear = 0;
        this.puffT = 0;
        this.wakeT = 0;
        this.burner = 0;
        this.heat = this.P.rest || 300;
        this.ridden = false;
        this.surf = 'grass';
        this.surfT = 0;
        this._tmp = new THREE.Vector3();
        this.floorFn = (fx, fz, out = {}) => {
            out.h = this.floorY;
            out.nx = 0;
            out.ny = 1;
            out.nz = 0;
            return out;
        };
        this.floorY = 0;
        const g = game.player.ground(x, z);
        this.pos.y = this.def.water ? WATER : g.h;
        this.launchH = this.pos.y;
        game.scene.add(this.model.group);
        this.sync();
    }

    get speed() {
        return this.vel.length();
    }

    // Worth stepping even when nobody is aboard: still rolling, drifting or in the air.
    get restless() {
        return this.vel.lengthSq() > 0.0025 || this.airborne || (this.kind === 'balloon' && Math.abs(this.vy) > 0.01);
    }

    // Forward and right in the ground plane.
    axes() {
        return { fx: Math.sin(this.yaw), fz: Math.cos(this.yaw), rx: Math.cos(this.yaw), rz: -Math.sin(this.yaw) };
    }

    // What the wheels are on, looked up a few times a second.
    surface(dt) {
        this.surfT -= dt;
        if (this.surfT <= 0) {
            this.surfT = 0.12;
            const g = this.game.player.ground(this.pos.x, this.pos.z, this.pos.y + 0.5);
            this.surf = g.kind || surfaceKey(this.game.player.surface(this.pos.x, this.pos.z));
        }
        return this.surf;
    }

    update(dt, input) {
        MOVES[this.def.move](this, dt, input, this.P);
        this.bumpVehicles(dt);
        if (input || this.speed > 0.5) this.bumpCreatures();
        this.sync();
    }

    // Suspension, and flight off a ledge.
    settle(rest, dt) {
        if (this.pos.y > rest + 0.12 && (this.airborne || this.vy > 0.5 || this.pos.y - rest > 0.5)) {
            this.airborne = true;
            this.vy -= G * dt;
            this.pos.y += this.vy * dt;
            if (this.pos.y <= rest) {
                if (this.vy < -4) {
                    this.game.audio.thud(Math.min(1, -this.vy / 10));
                    this.game.fx.dust(this.pos.x, rest, this.pos.z, 'path', 1);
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
    }

    // Walls, trunks, posts and rocks.
    bumpSolid(r, y0, y1, bounce) {
        const hit = this.game.colliders.resolve(this.pos, r, this.pos.y + y0, this.pos.y + y1);
        if (!hit) return;
        const vn = this.vel.x * hit.nx + this.vel.y * hit.nz;
        if (vn < 0) {
            this.vel.x -= hit.nx * vn * bounce;
            this.vel.y -= hit.nz * vn * bounce;
            if (vn < -3) this.game.audio.thud(Math.min(1, -vn / 12));
        }
    }

    // Each of this vehicle's circles in the world, in turn.
    eachCircle(f) {
        const { fx, fz, rx, rz } = this.axes();
        for (const [x, z, r] of this.def.shape) f(this.pos.x + rx * x + fx * z, this.pos.z + rz * x + fz * z, r);
    }

    // Other vehicles: they push each other apart, and pass on some of their momentum.
    bumpVehicles() {
        for (const o of this.game.vehicles) {
            if (o === this || Math.abs(o.pos.x - this.pos.x) > 7 || Math.abs(o.pos.z - this.pos.z) > 7) continue;
            if (Math.abs(o.pos.y - this.pos.y) > Math.max(this.def.tall, o.def.tall)) continue;
            this.eachCircle((ax, az, ar) =>
                o.eachCircle((bx, bz, br) => {
                    const dx = ax - bx;
                    const dz = az - bz;
                    const d = Math.hypot(dx, dz);
                    const min = ar + br;
                    if (d >= min || d < 1e-4) return;
                    const nx = dx / d;
                    const nz = dz / d;
                    const m1 = this.def.mass;
                    const m2 = o.def.mass;
                    const push = min - d;
                    this.pos.x += nx * push * (m2 / (m1 + m2));
                    this.pos.z += nz * push * (m2 / (m1 + m2));
                    o.pos.x -= nx * push * (m1 / (m1 + m2));
                    o.pos.z -= nz * push * (m1 / (m1 + m2));
                    const rel = (this.vel.x - o.vel.x) * nx + (this.vel.y - o.vel.y) * nz;
                    if (rel >= 0) return;
                    const j = (-(1 + 0.25) * rel) / (1 / m1 + 1 / m2);
                    this.vel.x += (j / m1) * nx;
                    this.vel.y += (j / m1) * nz;
                    o.vel.x -= (j / m2) * nx;
                    o.vel.y -= (j / m2) * nz;
                    if (rel < -2.5) this.game.audio.thud(Math.min(1, -rel / 10));
                })
            );
        }
    }

    // Villagers and animals are solid: you can't drive through them.
    bumpCreatures() {
        const game = this.game;
        const hit = (cx, cz, cy, cr) => {
            if (Math.abs(cy - this.pos.y) > 2.2) return;
            this.eachCircle((ax, az, ar) => {
                const dx = ax - cx;
                const dz = az - cz;
                const d = Math.hypot(dx, dz);
                const min = ar + cr;
                if (d >= min || d < 1e-4) return;
                const nx = dx / d;
                const nz = dz / d;
                this.pos.x += nx * (min - d);
                this.pos.z += nz * (min - d);
                const vn = this.vel.x * nx + this.vel.y * nz;
                if (vn < 0) {
                    this.vel.x -= nx * vn * 1.2;
                    this.vel.y -= nz * vn * 1.2;
                    if (vn < -2.5) game.audio.thud(Math.min(0.6, -vn / 12));
                }
            });
        };
        for (const p of game.villagers?.list || []) if (p.avatar && Math.abs(p.pos.x - this.pos.x) < 6 && Math.abs(p.pos.z - this.pos.z) < 6) hit(p.pos.x, p.pos.z, p.pos.y, 0.4);
        for (const a of game.animals?.list || []) if (Math.abs(a.pos.x - this.pos.x) < 6 && Math.abs(a.pos.z - this.pos.z) < 6) hit(a.pos.x, a.pos.z, a.pos.y, (a.sp?.r || 0.5) * (a.scale || 1) * 0.8);
    }

    keepInValley(limit = 620) {
        const r = Math.hypot(this.pos.x, this.pos.z);
        if (r > limit) {
            this.pos.x *= limit / r;
            this.pos.z *= limit / r;
            this.vel.multiplyScalar(0.5);
        }
    }

    sync() {
        const m = this.model;
        m.group.position.copy(this.pos);
        m.group.rotation.set(0, this.yaw, 0);
        m.body.rotation.set(this.pitch, 0, this.roll);
        for (const w of m.wheels) {
            w.node.rotation.x = this.dist / w.r;
            if (w.steer) w.node.rotation.y = -this.steer;
        }
        if (m.steer) m.steer.rotation.y = -this.steer * 1.15;
        if (m.motor) m.motor.rotation.y = -this.steer * 0.5;
        if (m.stand && m.stand.isObject3D) m.stand.visible = !this.ridden && this.speed < 0.3;
        if (m.crank) {
            m.crank.rotation.x = this.crank;
            const c = Math.cos(this.crank) * m.crankLen;
            const s = Math.sin(this.crank) * m.crankLen;
            m.pedals[0].position.set(m.pedalX, m.crankAt.y + c, m.crankAt.z + s);
            m.pedals[1].position.set(-m.pedalX, m.crankAt.y - c, m.crankAt.z - s);
        }
        if (m.paddle) m.paddle.rotation.x = this.crank;
        if (m.flame) {
            m.flame.visible = this.burner > 0.03;
            if (m.flame.visible) {
                const f = 0.55 + this.burner * 0.6 + Math.sin(performance.now() * 0.05) * 0.08 + Math.random() * 0.08;
                m.flame.scale.set(0.8 + this.burner * 0.3, f, 0.8 + this.burner * 0.3);
            }
        }
        if (m.floor != null) {
            m.group.updateMatrixWorld();
            this.floorY = _a.set(0, m.floor, 0).applyMatrix4(m.body.matrixWorld).y;
        }
    }

    // Where the driver sits (or, in the basket, stands), in the world.
    seatWorld(out, eye = false) {
        out.copy(eye ? this.model.eye : this.model.seat);
        this.model.body.localToWorld(out);
        return out;
    }

    // Where the rider's body goes: seated bodies hang 0.6 m below the seat point.
    riderAt(out) {
        this.seatWorld(out);
        if (!this.def.stand) out.y -= 0.6;
        // Standing on the pedals: up off the saddle and forward over the bars.
        if (this.standK > 0.01) {
            const { fx, fz } = this.axes();
            out.x += fx * 0.12 * this.standK;
            out.z += fz * 0.12 * this.standK;
            out.y += 0.17 * this.standK;
        }
        return out;
    }

    // How the rider holds themselves: seated, or standing in the basket; feet on the
    // pedals or the footrests; leaning to the handlebars.
    rider(s) {
        if (this.def.stand) {
            s.mode = 'walk';
            s.speed = 0;
            s.grounded = true;
            s.vy = 0;
            s.turn = 0;
            s.climb = 0;
            s.ground = this.floorFn;
            return s;
        }
        const m = this.model;
        if (m.pedals) {
            const feet = this._feet || (this._feet = [new THREE.Vector3(), new THREE.Vector3()]);
            for (let i = 0; i < 2; i++) {
                const p = m.pedals[i].position;
                feet[i].set(p.x * 1.05, p.y + 0.075, p.z - 0.085);
                m.body.localToWorld(feet[i]);
            }
            s.feet = feet;
        } else if (m.footrests) {
            const feet = this._feet || (this._feet = [new THREE.Vector3(), new THREE.Vector3()]);
            for (let i = 0; i < 2; i++) {
                feet[i].copy(m.footrests[i]);
                feet[i].y += 0.07;
                feet[i].z -= 0.06;
                m.body.localToWorld(feet[i]);
            }
            s.feet = feet;
        }
        // Stopped: the left foot comes off to stand on the ground beside the bike.
        if (s.feet && this.footDown > 0.01) {
            const { rx, rz } = this.axes();
            const f = s.feet[0];
            const gx = this.pos.x + rx * 0.4;
            const gz = this.pos.z + rz * 0.4;
            const gy = this.game.player.ground(gx, gz, this.pos.y + 1).h + 0.08;
            const k = this.footDown;
            f.set(f.x + (gx - f.x) * k, f.y + (gy - f.y) * k, f.z + (gz - f.z) * k);
        }
        if (this.P.bend) s.bend = this.P.bend + 0.14 * (this.standK || 0);
        return s;
    }

    help(touch) {
        return touch ? this.def.helpTouch : this.def.help;
    }

    exitVerb() {
        if (this.def.air && this.airborne) return 'Jump out and fly';
        return this.def.stand ? 'Climb out' : this.def.move === 'bike' ? 'Get off' : 'Get out';
    }

    // How close you are to getting on, or Infinity if out of reach.
    reachFrom(p) {
        if (this.def.air && this.airborne) return Infinity;
        let best = Infinity;
        this.eachCircle((x, z, r) => {
            const d = Math.hypot(x - p.x, z - p.z) - r;
            if (d < best) best = d;
        });
        const centre = Math.hypot(this.pos.x - p.x, this.pos.z - p.z);
        if (Math.abs(this.pos.y - p.y) > (this.def.water ? 3 : 2.5)) return Infinity;
        return Math.min(best + 0.8, centre) < this.def.reach ? centre : Infinity;
    }

    enter(game) {
        this.ridden = true;
        game.quests.mark('rides', this.kind);
        if (this.kind === 'balloon') this.launchH = this.pos.y;
    }

    // Out of the vehicle: on the driver's side, or the other side, or in front; out of a
    // balloon in the air, you glide down.
    leave(game) {
        this.ridden = false;
        const p = game.player;
        if (this.def.air && this.airborne) {
            this.seatWorld(p.pos);
            p.pos.y += 1.2;
            p.vel.set(this.vel.x, 2, this.vel.y);
            p.mode = 'fly';
            game.say(game.touch ? 'You fly out of the basket. Tap Land to glide down' : 'You fly out of the basket. F to glide down');
            return;
        }
        const { rx, rz } = this.axes();
        const side = this.def.stand ? 1.6 : this.def.move === 'bike' ? 1.0 : 1.8;
        const tries = [
            [-rx * side, -rz * side],
            [rx * side, rz * side],
            [Math.sin(this.yaw) * 3.2, Math.cos(this.yaw) * 3.2],
            [-Math.sin(this.yaw) * 3.2, -Math.cos(this.yaw) * 3.2],
        ];
        let done = false;
        for (const [dx, dz] of tries) {
            const x = this.pos.x + dx;
            const z = this.pos.z + dz;
            const g = p.ground(x, z);
            if (!game.colliders.blocked(x, z, 0.4, g.h) && (!this.def.water || g.h > WATER - 0.6)) {
                p.pos.set(x, Math.max(g.h, this.pos.y), z);
                done = true;
                break;
            }
        }
        if (!done) p.pos.set(this.pos.x - rx * side, this.pos.y + 0.2, this.pos.z - rz * side);
        p.vel.set(this.vel.x * 0.3, 0, this.vel.y * 0.3);
        p.mode = 'walk';
        p.grounded = false;
        if (WATER - p.ground(p.pos.x, p.pos.z).h > 1.3) p.mode = 'swim';
    }

    horn() {
        this.game.rideSound?.horn(this.def.horn);
    }

    // The tasks this ride counts towards.
    tasks(quests) {
        const d = this.def;
        if (d.task === 'drive' || d.task === 'boat') quests.progress(d.task, this.driven);
        if (d.task === 'balloon') quests.progress('balloon', Math.max(0, this.pos.y - this.launchH));
        if (d.task === 'cycle' && this.game.layoutInfo().shrine) {
            const s = this.game.layoutInfo().shrine;
            if (Math.hypot(this.pos.x - s.x, this.pos.z - s.z) < 24 && this.pos.y > 25) quests.finish('cycle');
        }
    }

    // What the heads-up display shows while riding.
    hud() {
        if (this.kind !== 'balloon') return null;
        const g = this.game.player.ground(this.pos.x, this.pos.z, this.pos.y).h;
        return { alt: Math.max(0, Math.round(this.pos.y - Math.max(g, WATER))), climb: Math.round(this.vy * 10) / 10, heat: Math.round(this.heat - 273.15) };
    }

    // Presses the grass where the wheels or the basket are.
    trod(T) {
        const d = this.def;
        if (d.stamps && this.speed > 0.5 && !this.airborne) {
            const { fx, fz } = this.axes();
            for (const [a, b] of d.stamps) T.stamp(this.pos.x + fz * a + fx * b, this.pos.z - fx * a + fz * b, d.move === 'bike' ? 0.25 : 0.4, 1, fx, fz);
        }
    }

    // The grass bent around the vehicle.
    grassPush() {
        const d = this.def.grass;
        if (!d || this.airborne || this.def.water) return null;
        return { x: this.pos.x, z: this.pos.z, r: d.r, k: d.k };
    }

    // A good place to arrive next to this vehicle when travelling by the map.
    arrival() {
        const { rx, rz, fx, fz } = this.axes();
        if (this.def.water) {
            // The nearest dry ground, so you can walk on board.
            for (let r = 3; r < 40; r += 2) {
                for (let i = 0; i < 16; i++) {
                    const a = (i / 16) * Math.PI * 2;
                    const x = this.pos.x + Math.cos(a) * r;
                    const z = this.pos.z + Math.sin(a) * r;
                    if (this.game.world.heightAt(x, z) > WATER + 0.15) return { x, z };
                }
            }
        }
        const side = this.def.stand ? 2.6 : 2.2;
        return { x: this.pos.x - rx * side - fx * 0.3, z: this.pos.z - rz * side - fz * 0.3 };
    }
}

// ------------------------------------------------------------------ the whole fleet

// The player can't walk through a parked vehicle.
export const pushOutOfVehicles = (game, pos, r = 0.35) => {
    for (const v of game.vehicles) {
        if (v === game.vehicle || Math.abs(v.pos.x - pos.x) > 6 || Math.abs(v.pos.z - pos.z) > 6) continue;
        if (pos.y < v.pos.y - 1.6 || pos.y > v.pos.y + v.def.tall) continue;
        v.eachCircle((x, z, cr) => {
            const dx = pos.x - x;
            const dz = pos.z - z;
            const d = Math.hypot(dx, dz);
            const min = cr + r;
            if (d >= min || d < 1e-4) return;
            pos.x = x + (dx / d) * min;
            pos.z = z + (dz / d) * min;
        });
    }
};

/*
 * Every frame, after the player's own vehicle has moved: the other vehicles that are still
 * moving, the sounds of riding, and hiding small vehicles far from the camera.
 */
export const updateRides = (game, dt) => {
    for (const v of game.vehicles) if (v !== game.vehicle && v.restless) v.update(dt, null);
    if (!game.rideSound && game.audio) game.rideSound = new RideSound(game.audio);
    game.rideSound?.update(dt, game.vehicle);
    // Far away rides aren't drawn at all, and their small parts (pedals, cranks, stands,
    // the swan's paddle wheel) only close up: each one is a draw call, which phones feel.
    const cam = game.camera.position;
    for (const v of game.vehicles) {
        const far = v.def.drawDist;
        const dx = v.pos.x - cam.x;
        const dz = v.pos.z - cam.z;
        const d2 = dx * dx + dz * dz;
        v.model.group.visible = d2 < far * far;
        if (v.model.detail) v.model.detail.visible = d2 < 1600;
    }
};

// Where each vehicle is, for the map.
export const vehiclesForMap = (game) =>
    game.vehicles.map((v, i) => {
        const a = v.arrival();
        return { id: `ride-${i}`, kind: v.kind, label: v.def.label, x: v.pos.x, z: v.pos.z, ax: a.x, az: a.z, up: v.def.air && v.airborne, ridden: v === game.vehicle };
    });

// The nearest spot to (x, z) with nothing solid within r, on dry ground that isn't steep.
const clearSpot = (game, x, z, r = 1, { trees = 0, water = false } = {}) => {
    const W = game.world;
    const list = game.placed?.trees || [];
    for (let k = 0; k < 80; k++) {
        const a = k * 2.39996;
        const d = k === 0 ? 0 : 1.2 + Math.sqrt(k) * 1.6;
        const cx = x + Math.cos(a) * d;
        const cz = z + Math.sin(a) * d;
        const h = W.heightAt(cx, cz);
        if (water ? WATER - h < 1.0 : h < WATER + 0.3) continue;
        if (!water && W.normalAt(cx, cz).y < 0.95) continue;
        if (game.colliders.blocked(cx, cz, r, water ? WATER - 0.5 : h)) continue;
        if (trees && list.some((t) => Math.abs(t.x - cx) < trees && Math.abs(t.z - cz) < trees && Math.hypot(t.x - cx, t.z - cz) < trees)) continue;
        if (game.vehicles?.some((v) => Math.hypot(v.pos.x - cx, v.pos.z - cz) < r + 1.5)) continue;
        return { x: cx, z: cz };
    }
    return { x, z };
};

// The direction of the nearest road at (x, z), so things park along it.
const roadYaw = (layout, x, z, flip = false) => {
    let best = 1e9;
    let yaw = 0;
    for (const r of layout.roads) {
        for (let i = 0; i < r.pts.length - 1; i++) {
            const [ax, az] = r.pts[i];
            const [bx, bz] = r.pts[i + 1];
            const dx = bx - ax;
            const dz = bz - az;
            const l2 = dx * dx + dz * dz;
            const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
            const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
            if (d < best) {
                best = d;
                yaw = Math.atan2(dx, dz);
            }
        }
    }
    return flip ? yaw + Math.PI : yaw;
};

export const spawnVehicles = (game, layout) => {
    const list = [];
    game.vehicles = list;
    const add = (kind, x, z, yaw, opts) => {
        const v = new Vehicle(game, kind, x, z, yaw, opts);
        list.push(v);
        return v;
    };
    const at = (x, z) => game.player.ground(x, z).h;
    // Kei trucks on the roads, and the motor boats.
    add('truck', 18, -30, 2.2, { paint: '#f4f4f0' });
    add('truck', 140, 40, -1.6, { paint: '#d9493a' });
    add('truck', -230, 255, 1.4, { paint: '#6fa3d0' });
    if (layout.dock) add('boat', layout.dock.x, layout.dock.z, layout.dock.rot + 0.4);
    const br = layout.bridges[0];
    let bx = br.x;
    let bz = br.z + 26;
    for (let i = 0; i < 40 && WATER - at(bx, bz) < 1.2; i++) bz += 2;
    add('boat', bx, bz, 0);

    // Bicycles: by Shubhanshu's house, two by the vending machine, at the foot of the
    // shrine road, by the lake road and over the arched bridge.
    const home = game.places?.find((p) => p.id === 'home');
    const bikes = [
        [home ? home.x + 4 : -24, home ? home.z - 3 : 13, 0.4, '#8fd3c1'],
        [-9, -21, 1.9, '#f2b5c4'],
        [-8.2, -22.6, 1.9, '#efe6cf'],
        [78, -98, null, '#9cc4e4'],
        [205, -142, null, '#f0d36b'],
        [-156, -50, null, '#c7cbd1'],
    ];
    for (const [x, z, yaw, paint] of bikes) {
        const s = clearSpot(game, x, z, 0.5);
        add('bicycle', s.x, s.z, yaw ?? roadYaw(layout, s.x, s.z) + 0.12, { paint });
    }
    // The red moped, by the post box.
    const post = game.places?.find((p) => p.id === 'post');
    const ms = clearSpot(game, post ? post.hx + 3 : 15, post ? post.hz + 3 : 18, 0.7);
    add('moped', ms.x, ms.z, post ? Math.atan2(ms.x - post.hx, ms.z - post.hz) + 0.6 : 0.7);
    // Tractors by the rice paddies and the wheat field.
    const t1 = clearSpot(game, 60, 52, 1.6);
    add('tractor', t1.x, t1.z, roadYaw(layout, t1.x, t1.z));
    const t2 = clearSpot(game, 145, 112, 1.6);
    add('tractor', t2.x, t2.z, roadYaw(layout, t2.x, t2.z, true), { paint: '#d9a23a' });
    // Swan boats beside the lake's dock, and one on Willow pond.
    if (layout.dock) {
        const d = layout.dock;
        const ax = Math.cos(d.rot);
        const az = -Math.sin(d.rot);
        for (const [s, seat] of [
            [1, '#6fb0d8'],
            [-1, '#f2a7b8'],
        ]) {
            const sp = clearSpot(game, d.x + ax * s * 7 - Math.sin(d.rot) * 2, d.z + az * s * 7 - Math.cos(d.rot) * 2, 1, { water: true });
            add('swan', sp.x, sp.z, d.rot + s * 0.5, { seatColor: seat });
        }
    }
    const willow = layout.ponds.find((p) => /willow/i.test(p.name));
    if (willow) {
        const sp = clearSpot(game, willow.x + willow.r * 0.45, willow.z, 1, { water: true });
        add('swan', sp.x, sp.z, -1.2, { seatColor: '#9ad08a' });
    }
    // The balloon, in the open meadow past the workshops.
    const bs = clearSpot(game, 125, -95, 3.5, { trees: 13 });
    add('balloon', bs.x, bs.z, 2.4);
    return list;
};
