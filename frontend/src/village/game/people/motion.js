import { newPose } from '../character';

/*
 * How a body moves, worked out every frame from how fast it is going and what it is
 * doing, then blended so one way of moving flows into the next.
 *
 * Walking follows a real gait: each foot strikes heel first, rolls flat, lifts the heel
 * and pushes off from the toes, then swings through with the knee bent; the pelvis rises
 * over the standing leg, drops and turns toward the swinging one, the shoulders turn
 * against the hips, the arms swing opposite the legs with the elbows bending more on
 * the forward swing, and the head stays level. Running leans in, pumps the arms and has
 * a moment in the air in every step.
 *
 * Standing still is never still: breathing, the weight moving from one foot to the
 * other, glances around, and now and then a stretch, a scratch of the head, hands on
 * hips or a look at the watch.
 */
const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (x) => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
};
// A bump that rises from a to b and falls from c to d.
const bump = (t, a, b, c, d) => (t < a || t > d ? 0 : t < b ? smooth((t - a) / (b - a)) : t <= c ? 1 : 1 - smooth((t - c) / (d - c)));

// Piecewise-smooth curve through [t, v] keys over 0..1, wrapping round.
const curve = (keys, t) => {
    t = ((t % 1) + 1) % 1;
    for (let i = 0; i < keys.length; i++) {
        const [t0, v0] = keys[i];
        const [t1raw, v1] = keys[(i + 1) % keys.length];
        const t1 = t1raw <= t0 ? t1raw + 1 : t1raw;
        let tt = t;
        if (tt < t0) tt += 1;
        if (tt >= t0 && tt <= t1) return lerp(v0, v1, smooth((tt - t0) / (t1 - t0)));
    }
    return keys[0][1];
};

// One leg through a stride, t from 0 (heel strike) to 1. Values: hip flex, knee, foot pitch (+ toes down), toe bend.
const WALK = {
    hip: [
        [0, 0.36],
        [0.5, -0.12],
        [0.62, -0.24],
        [0.9, 0.38],
    ],
    knee: [
        [0, 0.05],
        [0.12, 0.2],
        [0.4, 0.06],
        [0.6, 0.42],
        [0.74, 1.05],
        [0.95, 0.04],
    ],
    foot: [
        [0, -0.22],
        [0.1, 0],
        [0.45, 0.05],
        [0.62, 0.5],
        [0.78, 0.05],
        [0.94, -0.18],
    ],
    toes: [
        [0, 0],
        [0.45, 0.05],
        [0.6, 0.55],
        [0.7, 0],
    ],
};
const RUN = {
    hip: [
        [0, 0.5],
        [0.36, -0.42],
        [0.5, -0.5],
        [0.85, 0.75],
    ],
    knee: [
        [0, 0.25],
        [0.14, 0.55],
        [0.36, 0.3],
        [0.62, 1.95],
        [0.85, 1.0],
        [0.97, 0.3],
    ],
    foot: [
        [0, -0.1],
        [0.12, 0.05],
        [0.36, 0.6],
        [0.6, 0.35],
        [0.9, -0.1],
    ],
    toes: [
        [0, 0],
        [0.25, 0.1],
        [0.36, 0.55],
        [0.45, 0],
    ],
};

export const newMotion2 = () => ({
    phase: 0,
    blend: { walk: 0, run: 0, swim: 0, fly: 0, air: 0, sit: 0 },
    bodyX: 0,
    bodyZ: 0,
    t: Math.random() * 100,
    look: { yaw: 0, pitch: 0, ty: 0, tp: 0, next: 1 },
    shift: { v: 0, target: 0, next: 2 },
    fidget: null,
    fidgetIn: 8 + Math.random() * 6,
    land: 0,
    still: 0,
    lastGrounded: true,
    stroke: 0,
});

// Things people do when standing about.
const FIDGETS = {
    stretch: { dur: 3.2 },
    scratch: { dur: 2.4 },
    hips: { dur: 4.5 },
    watch: { dur: 2.8 },
    look: { dur: 3.0 },
};

export const moveBody = (M, dt, s, P = newPose()) => {
    M.t += dt;
    const t = M.t;
    const k = 1 - Math.exp(-8 * dt);
    const B = M.blend;
    for (const key in B) if (!Number.isFinite(B[key])) B[key] = 0;
    if (!Number.isFinite(M.phase)) M.phase = 0;
    const speed = Number.isFinite(s.speed) ? s.speed : 0;
    const swim = s.mode === 'swim' ? 1 : 0;
    const fly = s.mode === 'fly' ? 1 : 0;
    const sit = s.mode === 'drive' ? 1 : 0;
    const air = !swim && !fly && !sit && !s.grounded ? 1 : 0;
    const ground = 1 - swim - fly - sit;
    B.swim += (swim - B.swim) * k;
    B.fly += (fly - B.fly) * k;
    B.sit += (sit - B.sit) * k;
    B.air += (air - B.air) * k * 1.5;
    const moving = clamp(speed / 1.2, 0, 1) * ground;
    B.walk += (moving - B.walk) * k;
    const runK = clamp((speed - 3.2) / 2.2, 0, 1) * ground;
    B.run += (runK - B.run) * k;
    const idle = clamp(1 - B.walk - B.swim - B.fly - B.sit - B.air, 0, 1);

    // Landing: a dip that springs back.
    if (s.grounded && !M.lastGrounded && ground) M.land = Math.min(1, M.land + clamp((s.fall || 4) / 8, 0.3, 1));
    M.lastGrounded = !!s.grounded;
    M.land = Math.max(0, M.land - dt * 3.2);

    // Stride: frequency in strides per second rises with speed.
    const freq = lerp(0.5 + speed * 0.2, 0.62 + speed * 0.14, B.run);
    M.phase += dt * freq * TAU * (B.walk > 0.02 ? 1 : 0);
    const ph = M.phase / TAU;
    const G = (i, name) => lerp(curve(WALK[name], ph + i * 0.5), curve(RUN[name], ph + i * 0.5), B.run);
    const walkAmt = B.walk;
    const sw = Math.sin(M.phase);

    // ---------------- idle life
    // Weight from one foot to the other every few seconds.
    M.shift.next -= dt;
    if (M.shift.next < 0) {
        M.shift.target = M.shift.target > 0 ? -1 : 1;
        if (Math.random() < 0.3) M.shift.target = 0;
        M.shift.next = 3 + Math.random() * 5;
    }
    M.shift.v += (M.shift.target - M.shift.v) * Math.min(1, dt * 1.4);
    const wsh = M.shift.v * idle;
    // Glances around.
    M.look.next -= dt;
    if (M.look.next < 0) {
        const away = Math.random() < 0.35;
        M.look.ty = away ? (Math.random() - 0.5) * 1.5 : (Math.random() - 0.5) * 0.4;
        M.look.tp = (Math.random() - 0.5) * 0.25;
        M.look.next = 1.5 + Math.random() * 4;
    }
    M.look.yaw += (M.look.ty - M.look.yaw) * Math.min(1, dt * 3);
    M.look.pitch += (M.look.tp - M.look.pitch) * Math.min(1, dt * 3);
    // Fidgets, only when properly still for a while.
    M.still = idle > 0.95 ? M.still + dt : 0;
    if (!M.fidget && M.still > 2) {
        M.fidgetIn -= dt;
        if (M.fidgetIn < 0) {
            const names = Object.keys(FIDGETS);
            M.fidget = { name: names[Math.floor(Math.random() * names.length)], t: 0 };
            M.fidgetIn = 9 + Math.random() * 10;
        }
    }
    if (M.fidget) {
        M.fidget.t += dt;
        if (M.fidget.t > FIDGETS[M.fidget.name].dur || idle < 0.6) M.fidget = null;
    }
    const breathe = Math.sin(t * 1.55) * 0.5 + 0.5;

    // ---------------- legs
    for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1; // 0 is the right leg (-X)
        const L = P.legs[i];
        let hip = G(i, 'hip') * walkAmt;
        let knee = G(i, 'knee') * walkAmt;
        let foot = G(i, 'foot') * walkAmt;
        let toes = G(i, 'toes') * walkAmt;
        // Standing: the leg taking the weight straightens, the other relaxes.
        const relaxed = Math.max(0, wsh * -side);
        hip += idle * (0.03 + relaxed * 0.06);
        knee += idle * (0.04 + relaxed * 0.2);
        foot += idle * (relaxed * 0.1);
        // Landing.
        knee += M.land * 0.6;
        hip += M.land * 0.35;
        foot -= M.land * 0.15;
        // In the air: knees up on the way up, reaching down as you fall.
        const up = clamp((s.vy || 0) / 4, -1, 1);
        hip = lerp(hip, 0.45 + up * 0.25 - i * 0.2, B.air);
        knee = lerp(knee, 0.8 + up * 0.3 - i * 0.3, B.air);
        foot = lerp(foot, 0.35, B.air);
        // Swimming: a flutter kick from the hips.
        hip = lerp(hip, Math.sin(t * 8.5 + i * Math.PI) * 0.28, B.swim);
        knee = lerp(knee, 0.2 + Math.max(0, Math.sin(t * 8.5 + i * Math.PI + 0.6)) * 0.35, B.swim);
        foot = lerp(foot, 0.7, B.swim);
        // Flying: legs together, one a little bent.
        hip = lerp(hip, 0.05 + i * 0.06, B.fly);
        knee = lerp(knee, 0.15 + i * 0.25 + Math.sin(t * 2 + i) * 0.04, B.fly);
        foot = lerp(foot, 0.5, B.fly);
        // Sitting at the wheel.
        hip = lerp(hip, 1.45, B.sit);
        knee = lerp(knee, 1.5, B.sit);
        foot = lerp(foot, -0.05, B.sit);
        L.hip = hip;
        L.knee = knee;
        L.footPitch = foot;
        L.toes = toes;
        L.hipZ = side * 0.025 * (1 + B.sit * 2) + side * 0.06 * B.fly * 0;
        L.twist = 0;
    }

    // ---------------- pelvis and spine
    const bobWalk = (Math.cos(2 * (M.phase - TAU * 0.3)) * 0.5 - 0.5) * lerp(0.022, 0.05, B.run);
    P.hipsY = bobWalk * walkAmt - 0.012 * idle - M.land * 0.12 - 0.42 * B.sit + breathe * 0.003 * idle;
    P.hipsX = (Math.sin(M.phase + Math.PI / 2) * lerp(0.022, 0.008, B.run)) * walkAmt + wsh * 0.035;
    P.hipsYaw = sw * lerp(0.13, 0.18, B.run) * walkAmt;
    P.hipsRoll = Math.sin(2 * M.phase) * 0.04 * walkAmt * (1 - B.run) + wsh * 0.045;
    P.hipsPitch = lerp(0.02, 0.12, B.run) * walkAmt + M.land * 0.2;
    // Shoulders turn against the hips; the run leans forward.
    P.spineX = 0.03 * walkAmt + 0.18 * B.run + (breathe - 0.5) * 0.02 * idle + M.land * 0.15;
    P.spineY = -sw * lerp(0.08, 0.12, B.run) * walkAmt;
    P.chestY = -sw * lerp(0.1, 0.16, B.run) * walkAmt;
    P.spineZ = -wsh * 0.03 - Math.sin(2 * M.phase) * 0.02 * walkAmt;
    P.chestX = (breathe - 0.5) * 0.025 * idle;
    // The head stays level and looks where it is going, or around when standing.
    P.neckX = -0.9 * B.swim - 0.75 * B.fly * clamp(speed / 14, 0, 1) + (s.look || 0) * 0.4 * ground;
    P.neckY = (P.hipsYaw + P.spineY + P.chestY) * -0.8 + (s.lookYaw || 0) * 0.6 * ground;
    P.headX = M.look.pitch * idle - bobWalk * 2 * walkAmt;
    P.headY = M.look.yaw * idle * 0.7;
    P.headZ = 0;

    // ---------------- arms
    for (let i = 0; i < 2; i++) {
        const A = P.arms[i];
        const legPh = M.phase + (i === 0 ? Math.PI : 0) - 0.25; // opposite the leg on the same side, a touch behind
        const swing = Math.sin(legPh);
        let sh = swing * lerp(0.32, 0.65, B.run) * walkAmt;
        let el = -(lerp(0.2, 1.35, B.run) + Math.max(0, swing) * lerp(0.3, 0.2, B.run)) * walkAmt;
        let out = lerp(0.1, 0.16, B.run);
        let twist = 0;
        let grip = lerp(0.35, 0.9, B.run);
        let wrist = 0.08;
        // Standing: arms hang and breathe.
        sh += idle * (0.02 + (breathe - 0.5) * 0.02);
        el += idle * -0.18;
        // Swimming: front crawl, each arm in turn.
        const stroke = (t * 0.75 + i * 0.5) % 1;
        const crawl = -stroke * TAU;
        sh = lerp(sh, crawl, B.swim);
        el = lerp(el, stroke < 0.5 ? -0.35 : -1.0, B.swim);
        out = lerp(out, 0.25, B.swim);
        // Flying: one fist forward, one back, when fast; both out wide when slow.
        const fast = clamp(speed / 14, 0, 1);
        sh = lerp(sh, i === 0 ? -0.2 * (1 - fast) + 2.85 * fast : 0.35 * fast - 0.2 * (1 - fast), B.fly);
        el = lerp(el, i === 0 ? -0.08 : -0.35, B.fly);
        out = lerp(out, (1 - fast) * 1.25 + 0.05, B.fly);
        grip = lerp(grip, i === 0 ? 1.3 * fast : 0.4, B.fly);
        // In the air: out for balance.
        sh = lerp(sh, 0.4 + (s.vy || 0) * 0.05, B.air);
        out = lerp(out, 0.75, B.air);
        el = lerp(el, -0.5, B.air);
        // Hands on the wheel.
        sh = lerp(sh, 1.0, B.sit);
        el = lerp(el, -0.75, B.sit);
        out = lerp(out, 0.12, B.sit);
        grip = lerp(grip, 1.1, B.sit);
        A.sh = sh;
        A.el = el;
        A.out = out;
        A.twist = twist;
        A.grip = grip;
        A.wrist = wrist;
        A.shrug = 0;
    }

    // ---------------- fidgets
    if (M.fidget) {
        const F = M.fidget;
        const d = FIDGETS[F.name].dur;
        const e = bump(F.t, 0, 0.6, d - 0.6, d) * idle;
        const R = P.arms[0];
        const Lh = P.arms[1];
        if (F.name === 'stretch') {
            for (const A of P.arms) {
                A.sh = lerp(A.sh, 2.9, e);
                A.el = lerp(A.el, -0.3, e);
                A.out = lerp(A.out, 0.35, e);
                A.grip = lerp(A.grip, 0.1, e);
            }
            P.spineX -= 0.15 * e;
            P.headX -= 0.25 * e;
            P.chestX -= 0.1 * e;
        } else if (F.name === 'scratch') {
            R.sh = lerp(R.sh, 2.2, e);
            R.out = lerp(R.out, 0.65, e);
            R.el = lerp(R.el, -2.2 + Math.sin(F.t * 18) * 0.12 * e, e);
            R.twist = lerp(R.twist, -0.5, e);
            P.headZ = -0.12 * e;
            P.headY -= 0.15 * e;
        } else if (F.name === 'hips') {
            for (const A of P.arms) {
                A.sh = lerp(A.sh, -0.25, e);
                A.out = lerp(A.out, 0.65, e);
                A.el = lerp(A.el, -1.7, e);
                A.twist = lerp(A.twist, 0.9, e);
                A.grip = lerp(A.grip, 0.7, e);
            }
            P.spineX -= 0.05 * e;
        } else if (F.name === 'watch') {
            Lh.sh = lerp(Lh.sh, 0.9, e);
            Lh.el = lerp(Lh.el, -1.6, e);
            Lh.out = lerp(Lh.out, 0.15, e);
            Lh.twist = lerp(Lh.twist, -1.1, e);
            P.headX += 0.45 * e;
            P.headY += 0.25 * e;
        } else if (F.name === 'look') {
            const dir = Math.sin(F.t * 1.3) > 0 ? 1 : -1;
            P.spineY += 0.25 * dir * e;
            P.headY += 0.6 * dir * e;
        }
    }

    // ---------------- whole body: pitch for swimming and flying, lean into turns
    const swimPitch = 1.35;
    const flyPitch = 0.3 + clamp(speed / 14, 0, 1) * 1.15 - (s.climb || 0) * 0.4;
    const pitch = swimPitch * B.swim + flyPitch * B.fly;
    M.bodyX += (pitch - M.bodyX) * k;
    M.bodyZ += (-(s.turn || 0) * 0.5 * (B.fly + 0.2 * B.run + 0.06 * B.walk) - M.bodyZ) * k;
    P.bodyX = M.bodyX;
    P.bodyZ = M.bodyZ;
    P.smile = s.smile || 0;
    P.fidget = M.fidget?.name || null;
    return P;
};
