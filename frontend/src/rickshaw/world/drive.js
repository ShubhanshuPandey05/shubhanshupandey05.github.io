import { Quaternion, Vector3 } from 'three';

/*
 * Driving anywhere. The auto never leaves the top of the world: the planet rolls under
 * it, like a ball under a circus bear. `q` is how the planet has been rolled so far, and
 * `heading` is the way the auto points (0 is along the road, turning left adds).
 *
 * Input comes as `gas` and `turn` (keys: -1, 0 or 1) or as `aim`, the direction of a
 * thumb on a joystick, which the auto then follows by itself.
 */
const DEG = Math.PI / 180;
const FAST = 8.4; // units a second, flat out
const ROOM = 0.95; // how much space the auto takes up
const REACH = 4.4; // close enough to a place to look inside

const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export const createDrive = ({ R, angle, lean, face, solids, stops, onNear, onBump }) => {
    const q = new Quaternion().setFromAxisAngle(Z, angle + lean);
    const _axis = new Vector3();
    const _p = new Vector3();
    const _q = new Quaternion();
    // Roll the ground by `far` along the horizontal direction (x, z).
    const roll = (x, z, far) => {
        _axis.set(z, 0, -x);
        const l = _axis.length();
        if (l < 1e-6 || !far) return;
        q.premultiply(_q.setFromAxisAngle(_axis.divideScalar(l), far / R));
    };
    let home = null; // on the way back to the road
    let dizzy = 0;

    const d = {
        input: { gas: 0, turn: 0, aim: null },
        q,
        heading: face > 0.5 ? Math.PI : 0,
        look: 0, // where the camera looks, in degrees; follows the heading with some lag
        carry: lean, // the lean of the whole scene that is left from the tour, easing to nothing
        lift: 0,
        v: 0,
        tilt: 0,
        near: null,

        step(dt, goal) {
            const { input } = d;
            if (home) {
                home.t = Math.min(1, home.t + dt / home.time);
                const e = smoother(home.t);
                _q.setFromAxisAngle(Z, goal.angle + goal.car / R);
                q.copy(home.q).slerp(_q, e);
                d.heading = mix(home.heading, 0, e);
                d.carry = (goal.car / R) * e;
                d.lift = Math.sin(home.t * Math.PI) * home.height;
                d.v *= Math.exp(-dt * 5);
                d.tilt *= Math.exp(-dt * 6);
                return home.t < 1;
            }
            d.carry *= Math.exp(-dt * 4);
            dizzy = Math.max(0, dizzy - dt);
            let gas = input.gas;
            let turn = input.turn;
            if (input.aim) {
                const { x, y } = input.aim;
                const far = Math.min(1, Math.hypot(x, y));
                const want = (d.look + 90) * DEG - Math.atan2(x, y);
                const off = wrap(want - d.heading);
                turn = -clamp(off * 1.6, -1, 1);
                gas = far * (Math.abs(off) > 2.2 ? 0.35 : 1);
            }
            const top = gas < 0 ? FAST * 0.45 : FAST;
            d.v += (gas * top - d.v) * damp(gas ? 1.9 : 1.5, dt);
            if (dizzy > 0) d.v *= Math.exp(-dt * 3);
            const bite = clamp(Math.abs(d.v) / 2.6, input.aim ? 0.5 : 0, 1) * (d.v < -0.05 ? -1 : 1);
            d.heading -= turn * bite * 2.3 * dt;
            d.tilt += (turn * bite * 0.13 * Math.min(1, Math.abs(d.v) / 5) - d.tilt) * damp(6, dt);
            const dx = Math.cos(d.heading);
            const dz = -Math.sin(d.heading);
            roll(-dx, -dz, d.v * dt);

            // Bump into things: be pushed out, and give them a knock.
            for (const s of solids()) {
                _p.copy(s.at).applyQuaternion(q);
                if (_p.y < 0.6) continue;
                const far = Math.acos(clamp(_p.y, -1, 1)) * R;
                const room = s.r + ROOM;
                if (far >= room) continue;
                const l = Math.hypot(_p.x, _p.z) || 1;
                const nx = _p.x / l;
                const nz = _p.z / l;
                const into = (dx * nx + dz * nz) * d.v;
                roll(nx, nz, room - far);
                if (into > 1.2) {
                    const power = clamp(into * 0.42, 0.9, 3.4);
                    s.bump?.(power);
                    onBump?.(power, s);
                    d.v *= -0.38;
                    dizzy = 0.25;
                } else if (into > 0) d.v *= 1 - clamp(into / (Math.abs(d.v) + 0.01), 0, 1) * 0.5;
            }
            q.normalize();

            const want = d.heading / DEG - 90;
            d.look += (want - d.look) * damp(2.6, dt);

            // Which place is this?
            let best = null;
            let least = REACH / R;
            stops.forEach((s) => {
                if (!s.place || s.make.whole) return;
                const away = Math.acos(clamp(_p.copy(s.place.up).applyQuaternion(q).y, -1, 1));
                if (away < least) {
                    least = away;
                    best = s.id;
                }
            });
            if (best !== d.near) {
                d.near = best;
                onNear?.(best);
            }
            return true;
        },

        // The stop closest to where the auto is now.
        nearest() {
            _p.copy(Y).applyQuaternion(_q.copy(q).invert());
            const a = Math.atan2(_p.x, _p.y);
            let best = stops[0];
            let least = 9;
            stops.forEach((s) => {
                if (s.make.whole) return;
                const off = Math.abs(wrap(s.angle - a));
                if (off < least) {
                    least = off;
                    best = s;
                }
            });
            return best.id;
        },

        // Hop back to the road, to wherever the tour is now.
        leave(goal) {
            if (home) return;
            const to = _q.setFromAxisAngle(Z, goal.angle + goal.car / R);
            const far = q.angleTo(to) * R;
            // However many times it went round in circles, the camera unwinds the short way.
            d.look -= Math.round((d.heading - wrap(d.heading)) / (Math.PI * 2)) * 360;
            if (d.look < -180) d.look += 360;
            home = { t: 0, q: q.clone(), heading: wrap(d.heading), time: clamp(0.85 + far * 0.03, 0.85, 1.9), height: clamp(0.6 + far * 0.14, 0.6, 5) };
            onNear?.(null);
        },
        get leaving() {
            return !!home;
        },
    };
    return d;
};
