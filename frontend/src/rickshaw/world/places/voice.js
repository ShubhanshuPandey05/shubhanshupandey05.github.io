import { doll } from '../auto';
import { ball, block, cyl, outline, place, rod, slab, torus, tube, turn } from '../kit';
import { many, part } from '../place';
import { ashoka, bush, door, marigolds, tree, windowPane } from '../toys';

/*
 * The conversational engine: a telephone the size of a house. Calls, texts and web chat
 * arrive along the wires as pulses, the handset jumps in its cradle, and the answer comes
 * out as a speech bubble. One telephone, every channel.
 */
export const SPAN = 10;
export const view = {
    wide: { x: 0.3, y: 2.35, z: -2, w: 8.4, h: 5.8, pitch: 8, yaw: -3, car: -3.9 },
    tall: { x: 0.3, y: 2.2, z: -2, w: 7.0, h: 5.2, pitch: 9, yaw: 0, car: -2.9 },
};
export const close = {
    wide: { x: 0.6, y: 2.3, z: -2.2, w: 6.2, h: 5.2, pitch: 6, yaw: -12, car: -4.1 },
    tall: { x: 0.6, y: 2.2, z: -2.2, w: 6.2, h: 5, pitch: 7, yaw: -8, car: -3.4 },
};

const X = 0.6;
const Z = -2.9;

export const build = (p) => {
    const seed = 0.33;
    const BODY = outline.smooth(
        [
            [-1.95, 0, 1],
            [1.95, 0, 1],
            [2.02, 0.4],
            [1.7, 1.0],
            [1.18, 1.72],
            [0.95, 2.22],
            [0.7, 2.36, 1],
            [-0.7, 2.36, 1],
            [-0.95, 2.22],
            [-1.18, 1.72],
            [-1.7, 1.0],
            [-2.02, 0.4],
        ],
        6
    );
    p.toy(
        X,
        Z,
        (c) => {
            c.add(slab(outline.plate(4.3, 0.24, 0.1, 5), 2.3, { round: 0.06, steps: 2 }), { color: 'ink', at: [0, -0.12, 0] });
            c.add(slab(BODY, 1.9, { round: 0.16, steps: 4, crease: 0.9 }), { color: 'red', at: [0, 0.1, 0] });
            // The dial.
            c.in(place([0, 1.32, 0.95]), () => {
                c.add(cyl(0.88, 0.1, { seg: 40, round: 0.04 }), { color: 'white', rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.02], glow: 0.35 });
                for (let i = 0; i < 10; i++) {
                    const a = 0.75 + i * 0.52;
                    c.add(cyl(0.12, 0.03, { seg: 14, round: 0.01 }), { color: 'ink', at: [Math.cos(a) * 0.63, Math.sin(a) * 0.63, 0.075], rot: [Math.PI / 2, 0, 0] });
                }
            });
            // Somebody lives here.
            door(c, -1.32, 0.98, { w: 0.46, h: 0.8, colour: 'blue', frame: 'yellow' });
            windowPane(c, 1.32, 0.42, 0.96, { w: 0.4, h: 0.44, frame: 'yellow', colour: 'sky', arch: false });
            // The cradle.
            [-1, 1].forEach((s) => {
                c.add(slab([[-0.2, 0], [0.2, 0], [0.24, 0.34], [0.12, 0.34], [0.06, 0.16], [-0.06, 0.16], [-0.12, 0.34], [-0.24, 0.34]], 1.1, { round: 0.04, steps: 2 }), { color: 'ink', at: [s * 0.62, 2.42, 0] });
            });
            c.add(torus(0.2, 0.035, { seg: 20, ring: 8 }), { color: 'marigold', at: [0, 2.46, 0.55] });
        },
        { seed }
    );
    p.lamp(X, Z, [1.32, 0.65, 1.1], { size: 1.8, power: 0.8 }).lamp(X, Z, [0, 1.35, 1.3], { size: 3.6, power: 0.5, colour: '#ffe2b0' });

    const rig = p.rig(X, Z, { seed });
    const dial = part(rig, (c) => {
        const holes = Array.from({ length: 10 }, (_, i) => {
            const a = 0.75 + i * 0.52;
            return outline.disc(0.135, 16).map(([x, y]) => [x + Math.cos(a) * 0.63, y + Math.sin(a) * 0.63]).flat();
        });
        c.add(slab({ o: outline.disc(0.85, 44).flat(), h: holes }, 0.07, { round: 0.02, steps: 1 }), { color: 'yellow' });
        c.add(cyl(0.34, 0.06, { seg: 28, round: 0.02 }), { color: 'blue', at: [0, 0, 0.02], rot: [Math.PI / 2, 0, 0] });
        // A little waveform in the middle of the dial.
        [0.1, 0.2, 0.3, 0.17, 0.09].forEach((h, i) => c.add(slab(outline.plate(0.05, h, 0.024, 3), 0.03, { round: 0.008, steps: 1 }), { color: 'white', at: [(i - 2) * 0.085, -h / 2, 0.09], glow: 1.5 }));
    });
    dial.position.set(0, 1.42, 1.08);

    const handset = part(rig, (c) => {
        c.add(tube([[-1.5, -0.1, 0], [-1.1, 0.26, 0], [-0.5, 0.4, 0], [0.5, 0.4, 0], [1.1, 0.26, 0], [1.5, -0.1, 0]], 0.2, { seg: 16, steps: 6 }), { color: 'red' });
        [-1, 1].forEach((s) =>
            c.add(
                turn(
                    [
                        [0, -0.34, 'ink'],
                        [0.36, -0.34],
                        [0.44, -0.22, 'yellow'],
                        [0.44, -0.12, 'red'],
                        [0.36, 0.1],
                        [0.2, 0.22],
                        [0, 0.24],
                    ],
                    { seg: 26, round: 0.05 }
                ),
                { at: [s * 1.42, 0.0, 0], rot: [0, 0, s * 0.24] }
            )
        );
    });
    const HANG = 2.92;
    handset.position.set(0, HANG, 0);

    // Waves of sound off the handset.
    const waves = many(rig, 8, (c) => c.add(tube(Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8 - 0.5) * 1.5), Math.sin((i / 8 - 0.5) * 1.5), 0]), 0.05, { seg: 8, steps: 3 }), { color: 'white', glow: 1 }), { cast: false });

    // Two poles, and the wires between them and the phone.
    const pole = (c) => {
        c.add(
            turn(
                [
                    [0, -0.1, 'walnut'],
                    [0.11, -0.1],
                    [0.075, 3.9, 'white'],
                    [0.085, 3.94],
                    [0, 4.05],
                ],
                { seg: 12, round: 0.02 }
            ),
            { wood: 1, gloss: 0.6 }
        );
        [3.45, 3.0].forEach((y, k) => {
            c.add(block(1.2 - k * 0.3, 0.09, 0.09, 0.02), { color: 'walnut', at: [0, y, 0], wood: 1 });
            [-1, 1].forEach((s) => c.add(turn([[0, 0, 'white'], [0.055, 0], [0.04, 0.06], [0.055, 0.09], [0, 0.14]], { seg: 10, round: 0.01 }), { at: [s * (0.5 - k * 0.15), y + 0.09, 0] }));
        });
    };
    const LEFT = -3.6;
    const RIGHT = 4.7;
    p.toy(LEFT, -3.3, pole, { seed, yaw: 0.9 });
    p.toy(RIGHT, -3.5, pole, { seed, yaw: -0.9 });
    // Each wire leaves an insulator on its pole and hangs down to the phone.
    const tie = (x, z, yaw, at) => p.relate([x, z, yaw], [X, Z], at);
    const hang = (a, b, sag) => [a, ...[0.33, 0.7].map((u) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u - (k === 1 ? sag * Math.sin(u * Math.PI) : 0))), b];
    const wires = [
        hang(tie(LEFT, -3.3, 0.9, [0.5, 3.66, 0]), [-0.98, 2.1, 0.1], 0.32),
        hang(tie(LEFT, -3.3, 0.9, [0.35, 3.21, 0]), [-1.4, 1.45, 0.1], 0.42),
        hang(tie(RIGHT, -3.5, -0.9, [-0.5, 3.66, 0]), [0.98, 2.1, 0.1], 0.32),
    ];
    p.toy(X, Z, (c) => wires.forEach((w) => c.add(tube(w, 0.022, { seg: 6, steps: 8 }), { color: 'ink' })), { seed });
    const pulses = many(rig, 9, (c) => c.add(ball(0.1, 12), { color: 'white', glow: 3 }), { cast: false });
    for (let i = 0; i < 9; i++) pulses.tint(i, ['yellow', 'sky', 'pink'][i % 3]);
    const along = (pts, u) => {
        const n = pts.length - 1;
        const i = Math.min(n - 1, Math.floor(u * n));
        const f = u * n - i;
        const get = (k) => pts[Math.min(n, Math.max(0, k))];
        return [0, 1, 2].map((k) => {
            const [a, b, c, d] = [get(i - 1)[k], get(i)[k], get(i + 1)[k], get(i + 2)[k]];
            return 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
        });
    };

    // Three kinds of answer: a call, a text and a chat.
    const bubble = (c, w, h, colour, tail) => {
        c.add(slab(outline.plate(w, h, 0.24, 6), 0.2, { round: 0.06, steps: 2 }), { color: colour, at: [0, 0, 0], glow: 0.7 });
        c.add(slab([[-0.14, 0.05], [0.16, 0.05], [tail * 0.34, -0.3]], 0.18, { round: 0.03, steps: 1 }), { color: colour, at: [tail * -0.3 * w, 0, 0], glow: 0.7 });
    };
    const bubbles = [
        part(rig, (c) => {
            bubble(c, 1.5, 0.86, 'white', -1);
            [0.16, 0.34, 0.52, 0.3, 0.44, 0.22, 0.12].forEach((h, i) => c.add(slab(outline.plate(0.085, h, 0.04, 3), 0.05, { round: 0.012, steps: 1 }), { color: 'red', at: [(i - 3) * 0.165, 0.43 - h / 2, 0.11] }));
        }),
        part(rig, (c) => {
            bubble(c, 1.36, 0.8, 'lime', 1);
            [0.86, 0.6].forEach((w, i) => c.add(slab(outline.plate(w, 0.11, 0.05, 3), 0.05, { round: 0.012, steps: 1 }), { color: 'forest', at: [-0.43 + w / 2, 0.48 - i * 0.24, 0.11] }));
        }),
        part(rig, (c) => {
            bubble(c, 1.2, 0.72, 'sky', 1);
            [-1, 0, 1].forEach((i) => c.add(ball(0.09, 12), { color: 'indigo', at: [i * 0.28, 0.36, 0.11] }));
        }),
    ];
    const SPOTS = [
        [-2.0, 3.15, 0.5],
        [2.05, 3.3, 0.4],
        [2.5, 2.05, 0.9],
    ];

    let ring = 9;
    let wait = 0;
    let turnTo = 0;
    let dialAt = 0;
    p.onHonk = () => (ring = 0);
    p.tick((t, dt, near) => {
        wait += dt * (near > 0.2 ? 1 : 0);
        ring += dt;
        if (wait > 6.4) {
            wait = 0;
            ring = 0;
        }
        if (ring < dt * 1.5) turnTo -= 1.6 + ((Math.floor(t) * 7) % 5) * 0.5;
        dialAt += (turnTo - dialAt) * (1 - Math.exp(-dt * 3.4));
        dial.rotation.z = dialAt;
        const loud = ring < 1.9 ? Math.abs(Math.sin((ring / 1.9) * Math.PI * 2)) : 0;
        handset.position.y = HANG + loud * 0.2 + Math.abs(Math.sin(t * 34)) * loud * 0.05;
        handset.rotation.z = Math.sin(t * 46) * 0.055 * loud;
        for (let i = 0; i < 8; i++) {
            const s = i % 2 ? 1 : -1;
            const k = Math.floor(i / 2);
            const u = (ring - k * 0.2) / 0.9;
            if (u > 0 && u < 1 && ring < 1.9) waves.set(i, s * (1.75 + u * 0.5), HANG + 0.2, 0, { rz: s > 0 ? 0.25 : Math.PI - 0.25, s: 0.35 + u * 0.75, sz: Math.max(0.02, 1 - u) });
            else waves.hide(i);
        }
        waves.done();
        for (let i = 0; i < 9; i++) {
            const u = (t * 0.34 + i / 9 + (i % 3) * 0.13) % 1;
            const [x, y, z] = along(wires[i % 3], u);
            pulses.set(i, x, y, z, { s: Math.min(1, Math.sin(u * Math.PI) * 2.4) });
        }
        pulses.done();
        bubbles.forEach((m, i) => {
            const u = ((t + i * 2.15) % 6.45) / 6.45;
            const grow = u < 0.07 ? u / 0.07 : u > 0.62 ? Math.max(0, 1 - (u - 0.62) / 0.05) : 1;
            const b = grow - 1;
            const s = grow >= 1 ? 1 : Math.max(0, 1 + 2.7 * b * b * b + 1.7 * b * b);
            m.visible = s > 0.01;
            m.scale.setScalar(Math.max(0.001, s));
            const [x, y, z] = SPOTS[i];
            m.position.set(x, y + Math.sin(t * 1.3 + i * 2) * 0.07 + u * 0.22, z);
            m.rotation.set(0, i ? -0.16 : 0.16, Math.sin(t * 1.1 + i) * 0.04);
        });
    });

    p.toy(3.4, -1.3, (c) => doll(c, { body: 'yellow', band: 'red', bun: true, scale: 1.6, arms: [[0.13, 0.52, -0.15], [0.22, 0.28, 0.14]] }), { yaw: 2.7 });
    p.toy(-2.1, -1.3, (c) => doll(c, { body: 'teal', band: 'white', scale: 1.5, arms: [[0.13, 0.52, -0.15], [0.2, 0.26, 0.14]] }), { yaw: 0.5 });
    p.toy(-4.4, -4.8, (c) => tree(c, { h: 2.1, r: 0.62 }));
    p.toy(4.0, -5.2, (c) => ashoka(c, { h: 3 }));
    p.toy(1.5, 2.3, (c) => marigolds(c, { n: 6, wide: 1.2 }));
    p.toy(-0.6, 2.4, (c) => bush(c, { r: 0.3 }));
    p.solid(X - 1.1, Z, 1.1).solid(X + 1.1, Z, 1.1).solid(LEFT, -3.3, 0.4).solid(RIGHT, -3.5, 0.4);
    p.hot(X, Z, [4.1, 3.5, 2], p.id);
};
