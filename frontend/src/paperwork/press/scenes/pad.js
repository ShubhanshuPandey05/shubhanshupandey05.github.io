import { clamp, damp, isDark, readColors, smooth } from '../../lib';
import { pointer } from '../../motion';
import { separate } from '../../kit/separate';
import { chain, rotateX, rotateY, rotateZ, translate } from '../mat';
import { createSheet, createSpring, rollBetween, rollPoint } from '../paper';
import { createPlates } from '../plates';
import { createPress } from '../press';

/*
 * The pad. The top sheet is printed in front of you, one plate at a time, and then behaves
 * like paper: the corner lifts, it curls after the pointer, and past a certain point it
 * comes off along the perforation and falls away, with the next sheet already underneath.
 *
 * Everything on a sheet comes from the page itself (see kit/separate.js), so `flat()` and
 * `next()` return the DOM of the sheet on top and of the one below it.
 */
const COLORS = ['--stock', '--a', '--b', '--c', '--type', '--form'];

// When each plate starts and how long it takes to roll on: ink 3, ink 2, ink 1, type.
const PASSES = [
    [0.62, 0.5],
    [0.34, 0.5],
    [0.05, 0.5],
    [1.02, 0.75],
    [-1, 0.1],
];
// The underside of a sheet is a little cooler and greyer, so a corner shows when it is folded over.
const BACK = [0.89, 0.925, 0.955];
const PRINTED = 1.8;

export const padScene =
    ({ root, flat, next, stub, spill, onReady, onPrinted, onTorn, onMove }) =>
    (canvas, { still, invalidate }) => {
        const press = createPress(canvas);
        if (!press) return null;

        let W = 1;
        let H = 1;
        let dpr = 1;
        // The sheet: below the stub that stays on the pad, and above the strip of canvas that
        // hangs over the next sheet, which is only there to catch the shadow.
        let S = { w: 1, h: 1, y: 0 };
        let clock = 0;
        let grabbed = null; // { x, y } where the corner is being held
        let hover = 0;
        let pull = 0;
        let torn = false;
        const at = { x: createSpring(0, { stiffness: 210, damping: 21 }), y: createSpring(0, { stiffness: 210, damping: 21 }) };
        const slip = { x: createSpring(0, { stiffness: 120, damping: 13 }), y: createSpring(0, { stiffness: 120, damping: 13 }) };
        const sun = { x: 0, y: 0 };
        const flying = [];

        const sheet = () => ({ mesh: createSheet(press, 56, 40), plates: null, born: -1, stamped: false });
        let top = sheet();
        let under = sheet();

        const tint = (s, el) => {
            const [stock, a, b, c, type, form] = readColors(el, COLORS);
            Object.assign(s, { stock, backStock: stock.map((v, i) => v * (isDark() ? 1.25 : BACK[i])), inks: [a, b, c, type, form] });
        };

        const print = (s, el) => {
            if (!el || S.w < 2) return;
            press.scrap(s.plates);
            s.plates = createPlates(S.w, S.h, dpr, Math.min(4096, press.maxTexture));
            separate(el, s.plates, { late: still || s.stamped });
            s.size = [S.w, S.h];
            tint(s, el);
        };

        const passes = (s) => {
            if (still) return new Float32Array([1, 1, 1, 1, 1]);
            const age = s.born < 0 ? -1 : clock - s.born;
            return new Float32Array(PASSES.map(([from, time]) => clamp((age - from) / time)));
        };

        const flatten = (roll) => (u, v, out) => rollPoint((u - 0.5) * S.w, (v - 0.5) * S.h, roll, out);
        const corner = () => [S.w / 2, -S.h / 2];

        // The top sheet is off the pad: let it fall, and carry on with the one below.
        const release = (velocity) => {
            const s = top;
            flying.push({ s, t: 0, v: velocity, from: [at.x.value, at.y.value], spin: 0.5 + Math.random() * 0.5 });
            top = under;
            top.born = clock;
            under = sheet();
            grabbed = null;
            torn = false;
            at.x.set(0);
            at.y.set(0);
            slip.x.set(still ? 0 : 26);
            slip.y.set(still ? 0 : -9);
            onTorn?.();
        };

        const api = {
            resize(w, h, d, cssW, cssH) {
                press.resize(w, h, cssW, cssH);
                const changed = Math.abs(cssW - W) > 0.5 || Math.abs(cssH - H) > 0.5 || Math.abs(d - dpr) > 0.01;
                W = cssW;
                H = cssH;
                dpr = d;
                const [above, below] = [stub(), spill()];
                S = { w: W, h: H - above - below, y: (below - above) / 2 };
                if (changed) {
                    print(top, flat());
                    print(under, next());
                    if (top.plates && top.born < 0) {
                        top.born = clock;
                        slip.x.set(still ? 0 : 34);
                        slip.y.set(still ? 0 : -12);
                        slip.x.target = 0;
                        slip.y.target = 0;
                        onReady?.();
                    }
                }
            },
            retint() {
                if (flat()) tint(top, flat());
                if (next()) tint(under, next());
            },
            // The page has set the next sheet; get it on the plates.
            prepare() {
                print(under, next());
                invalidate();
            },
            // The rubber stamp has come down: ink it on the sheet, and shake everything a little.
            stamp(el) {
                if (!top.plates || !flat()) return;
                separate(flat(), top.plates, { only: el });
                top.stamped = true;
                slip.x.velocity += 110;
                slip.y.velocity -= 80;
                invalidate();
            },
            grab(x, y) {
                grabbed = { x, y, x0: x, y0: y };
                invalidate();
            },
            drag(x, y) {
                if (!grabbed) return;
                grabbed.x = x;
                grabbed.y = y;
                invalidate();
            },
            // Let go: far enough and it tears, otherwise it lies down again.
            drop(vx = 0, vy = 0) {
                if (!grabbed) return;
                grabbed = null;
                if (pull > 0.4) release([vx, vy]);
                invalidate();
            },
            tearOff() {
                if (still) {
                    release([0, 0]);
                    flying.length = 0;
                } else torn = true;
                invalidate();
            },
            hover(on) {
                hover = on ? 1 : 0;
                invalidate();
            },
            frame(seconds, dt, passed) {
                const el = root();
                if (!el) return false; // the page is being taken down
                clock += passed;
                const box = el.getBoundingClientRect();
                const scrolled = clamp(-box.top / Math.max(1, box.height));
                const k = corner();

                /* The corner: held, on its way off, or lifting a little to be noticed */
                if (grabbed) {
                    at.x.target = grabbed.x - W / 2 - k[0];
                    at.y.target = H / 2 - grabbed.y - S.y - k[1];
                    at.x.stiffness = at.y.stiffness = 420;
                    at.x.damping = at.y.damping = 34;
                } else if (torn) {
                    at.x.stiffness = at.y.stiffness = 60;
                    at.x.damping = at.y.damping = 13;
                    at.x.target = -S.w * 0.62;
                    at.y.target = S.h * 0.92;
                } else {
                    at.x.stiffness = at.y.stiffness = 210;
                    at.x.damping = at.y.damping = 21;
                    const age = top.born < 0 ? 0 : clock - top.born;
                    const invite = still ? 0 : smooth(PRINTED, PRINTED + 0.5, age) * (1 - smooth(PRINTED + 0.9, PRINTED + 1.5, age)) * 0.7;
                    const lift = Math.max(invite, hover) * Math.min(150, S.w * 0.16) * (1 - scrolled) + Math.min(46, S.w * 0.07);
                    at.x.target = -lift * 0.95;
                    at.y.target = lift * 0.8;
                }
                at.x.step(dt);
                at.y.step(dt);
                const reach = Math.hypot(at.x.value, at.y.value);
                pull = reach / Math.hypot(S.w, S.h);
                onMove?.(pull);
                if (torn && pull > 0.5) release([-900, 700]);

                /* The whole pad lifts from its bottom edge as the page scrolls on */
                const liftBy = smooth(0, 1, scrolled) * S.h * 0.2;
                const edge = liftBy > 1 ? rollBetween([0, -S.h / 2], [0, -S.h / 2 + liftBy], 26 + scrolled * 60) : null;
                const cornerRoll =
                    reach > 1 ? rollBetween(k, [k[0] + at.x.value, k[1] + at.y.value], clamp(reach * 0.15, 7, Math.min(96, S.w * 0.085))) : null;
                const lifted = !!edge && scrolled > 0.02;
                top.mesh.shape(flatten(lifted ? edge : cornerRoll));
                const placed = translate(0, S.y, 0);
                top.model = placed;

                /* Plates drift a hair out of register with the pointer, like a loose pin */
                const px = pointer.active ? pointer.x / window.innerWidth - 0.5 : 0;
                const py = pointer.active ? pointer.y / window.innerHeight - 0.5 : 0;
                slip.x.target = still ? 0 : px * 5.5;
                slip.y.target = still ? 0 : -py * 4;
                slip.x.step(dt);
                slip.y.step(dt);
                sun.x = damp(sun.x, px, 5, dt);
                sun.y = damp(sun.y, py, 5, dt);
                top.reg = new Float32Array([0, 0, slip.x.value, slip.y.value, -slip.x.value * 0.6, -slip.y.value * 0.6]);
                top.pass = passes(top);
                if (!still && !top.stamped && !top.called && top.born >= 0 && clock - top.born > PRINTED + 0.25 && !grabbed && !torn) {
                    top.called = true;
                    onPrinted?.();
                }

                const sheets = [];
                const needUnder = !lifted && under.plates && (reach > 1 || flying.length > 0);
                if (needUnder) {
                    under.mesh.shape(flatten(null));
                    under.model = translate(0, S.y, -2);
                    under.pass = still ? passes(under) : new Float32Array([0, 0, 0, 0, 1]);
                    under.casts = false;
                    sheets.push(under);
                }
                if (top.plates) sheets.push(top);

                /* Sheets in the air */
                for (let i = flying.length - 1; i >= 0; i--) {
                    const f = flying[i];
                    f.t += dt;
                    const t = f.t;
                    if (t > 1.5) {
                        press.scrap(f.s.plates);
                        f.s.mesh.free();
                        flying.splice(i, 1);
                        continue;
                    }
                    // It relaxes out of the curl it was torn with, then flutters.
                    const ease = 1 - Math.exp(-t * 3.2);
                    const pullX = f.from[0] * (1 - ease * 0.75);
                    const pullY = f.from[1] * (1 - ease * 0.75);
                    const roll = Math.hypot(pullX, pullY) > 2 ? rollBetween(k, [k[0] + pullX, k[1] + pullY], 90 + ease * 220) : null;
                    const wave = Math.min(1, t * 2.4) * S.w * 0.045;
                    const base = flatten(roll);
                    f.s.mesh.shape((u, v, out) => {
                        base(u, v, out);
                        out[2] += Math.sin(u * 5.2 + v * 2.4 - t * 9) * wave + 14;
                        return out;
                    });
                    const vx = clamp(f.v[0], -2600, 2600) * 0.55 - 260;
                    const vy = clamp(f.v[1], -2600, 2600) * 0.45 + 520;
                    f.s.model = chain(
                        translate(vx * t, S.y + vy * t - 2300 * t * t, 60 + 420 * t),
                        rotateZ(-0.55 * t * f.spin + 0.2 * t * t),
                        rotateX(-1.5 * t * f.spin),
                        rotateY(-0.7 * t)
                    );
                    f.s.pass = new Float32Array([1, 1, 1, 1, 1]);
                    f.s.fade = 1 - smooth(1.25, 1.5, t);
                    sheets.push(f.s);
                }

                const moving = reach > 1 || lifted || flying.length > 0;
                press.render({
                    sheets,
                    distance: Math.max(W, H) * 1.5,
                    sun: [-0.46 + sun.x * 0.5, 0.62 - sun.y * 0.4, 1],
                    center: [0, S.y, 0],
                    radius: Math.hypot(S.w, S.h) * 0.62 + 60,
                    shadow: moving ? 1 : 0,
                    softness: 0.62,
                    floorZ: -4,
                    floorShade: isDark() ? [0, 0, 0] : [0.05, 0.12, 0.1],
                    dark: isDark(),
                });

                const printing = top.born >= 0 && clock - top.born < PRINTED + 1.8;
                return !still && (printing || grabbed || torn || flying.length > 0 || at.x.moving() || at.y.moving() || slip.x.moving() || slip.y.moving() || Math.abs(sun.x - px) + Math.abs(sun.y - py) > 0.002);
            },
            destroy() {
                press.destroy();
            },
        };
        return api;
    };
