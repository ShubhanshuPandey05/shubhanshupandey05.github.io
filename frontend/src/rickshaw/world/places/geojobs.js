import { doll } from '../auto';
import { ball, block, cyl, fitWord, outline, place, rod, slab, torus, turn } from '../kit';
import { glass } from '../material';
import { many, part } from '../place';
import { ashoka, bush, marigolds, palm, tree } from '../toys';

/*
 * GeoJobs: a city laid out on a tilted table. Pins fall onto the streets where the jobs
 * are, a little crawler does its rounds, and a magnifying glass drifts from pin to pin.
 */
export const SPAN = 10;
export const view = {
    wide: { x: 0.45, y: 2.1, z: -2, w: 8.0, h: 5.5, pitch: 13, yaw: 3, car: -3.5 },
    tall: { x: 0.4, y: 1.9, z: -2, w: 7.0, h: 4.8, pitch: 14, yaw: 0, car: -2.9 },
};
export const close = {
    wide: { x: 0.5, y: 2.3, z: -2.4, w: 6.8, h: 4.8, pitch: 24, yaw: 8, car: -4.1 },
    tall: { x: 0.5, y: 2.2, z: -2.4, w: 6.8, h: 4.5, pitch: 24, yaw: 4, car: -3.4 },
};

const W = 6.0;
const H = 4.0;
const TILT = -0.98; // the table leans back, so the streets can be read from the road
const X = 0.75;
const Z = -2.35;
const UP = 0.62;

// Streets divide the table into blocks: [u, v, w, h, height, colour]
const BLOCKS = [
    [-2.35, 1.3, 0.9, 0.75, 0.62, 'pink'],
    [-1.25, 1.35, 0.8, 0.7, 0.95, 'yellow'],
    [-0.15, 1.4, 0.95, 0.6, 0.5, 'teal'],
    [1.6, 1.4, 0.8, 0.6, 1.05, 'orange'],
    [2.45, 1.35, 0.55, 0.7, 0.55, 'blue'],
    [-2.35, 0.25, 0.9, 0.8, 0.42, 'blue'],
    [-1.2, 0.2, 0.75, 0.75, 0.6, 'red'],
    [1.75, 0.35, 1.1, 0.7, 0.45, 'rani'],
    [-2.4, -1.0, 0.8, 0.8, 0.75, 'orange'],
    [-1.25, -1.05, 0.8, 0.7, 0.38, 'mint'],
    [0.95, -1.15, 0.7, 0.75, 0.85, 'yellow'],
    [2.2, -1.05, 0.85, 0.8, 0.5, 'violet'],
];
const PINS = [
    [-1.78, 0.78],
    [0.62, 0.86],
    [2.05, 0.86],
    [-0.62, -0.42],
    [1.45, -0.42],
    [-1.8, -0.42],
    [0.35, -0.42],
];
const TONES = ['red', 'blue', 'yellow', 'rani', 'green', 'orange', 'violet'];

export const build = (p, { item }) => {
    const seed = 0.28;
    const table = place([0, UP + 1.55, 0.1], [TILT, 0, 0]);
    p.toy(
        X,
        Z,
        (c) => {
            // Four turned legs.
            [
                [-2.5, 1.15, 0.75],
                [2.5, 1.15, 0.75],
                [-2.5, -1.35, 2.75],
                [2.5, -1.35, 2.75],
            ].forEach(([x, z, h]) =>
                c.add(
                    turn(
                        [
                            [0, -0.1, 'red'],
                            [0.17, -0.1],
                            [0.12, 0.1, 'yellow'],
                            [0.17, 0.2, 'red'],
                            [0.09, 0.4],
                            [0.09, h],
                            [0, h],
                        ],
                        { seg: 14, round: 0.03 }
                    ),
                    { at: [x, 0, z] }
                )
            );
            c.in(table, () => {
                c.add(slab(outline.plate(W + 0.36, H + 0.36, 0.34, 6), 0.3, { round: 0.08, steps: 3, face: 'wood', side: 'red', back: 'wood' }), { at: [0, -(H + 0.36) / 2, -0.1], wood: 0.6 });
                c.add(slab(outline.plate(W, H, 0.2, 5), 0.06, { round: 0.02, steps: 1 }), { color: 'lime', at: [0, -H / 2, 0.06] });
                // Streets.
                [0.8, -0.42].forEach((v) => c.add(block(W - 0.12, 0.05, 0.27, 0.015), { color: 'white', at: [0, v, 0.08], rot: [Math.PI / 2, 0, 0], gloss: 0.6 }));
                [-1.8, -0.62, 1.42].forEach((u) => c.add(block(0.27, 0.05, H - 0.12, 0.015), { color: 'white', at: [u, 0, 0.081], rot: [Math.PI / 2, 0, 0], gloss: 0.6 }));
                // The Tapi runs through Surat; here it runs through the table.
                const river = outline.smooth([[0.1, 1.98, 1], [0.62, 1.98, 1], [0.86, 0.9], [0.52, 0.0], [0.62, -0.9], [0.3, -1.98, 1], [-0.28, -1.98, 1], [0.06, -0.9], [0.0, 0.0], [0.36, 0.95]], 6);
                c.add(slab(river, 0.05, { round: 0.015, steps: 1 }), { color: 'sky', at: [0, 0, 0.085] });
                [0.8, -0.42].forEach((v) => {
                    c.add(block(0.82, 0.07, 0.34, 0.02), { color: 'marigold', at: [v > 0 ? 0.5 : 0.28, v, 0.1], rot: [Math.PI / 2, 0, 0] });
                });
                BLOCKS.forEach(([u, v, w, h, tall, colour], i) => {
                    c.add(slab(outline.plate(w, h, 0.05, 3), tall, { round: 0.035, steps: 1 }), { color: colour, at: [u, v - h / 2, 0.09 + tall / 2] });
                    c.add(slab(outline.plate(w * 0.5, h * 0.5, 0.03, 2), 0.09, { round: 0.02, steps: 1 }), { color: i % 2 ? 'white' : 'red', at: [u - w * 0.12, v - h * 0.25, 0.1 + tall + 0.03] });
                    // Lit windows along the street side.
                    for (let k = 0; k < 3; k++) for (let f = 0; f < Math.floor(tall / 0.24); f++) c.add(block(0.1, 0.11, 0.02, 0.006), { color: 'yellow', at: [u + (k - 1) * w * 0.27, v - h / 2 - 0.004, 0.2 + f * 0.22], rot: [Math.PI / 2, 0, 0], glow: 3 });
                });
                // Parks.
                [
                    [1.0, 0.18],
                    [-0.35, 0.3],
                    [-0.2, -1.15],
                    [0.85, 1.55],
                    [1.75, -1.6],
                ].forEach(([u, v], i) => {
                    c.add(ball(0.16, 12), { color: i % 2 ? 'green' : 'forest', at: [u, v, 0.22] });
                    c.add(ball(0.12, 12), { color: 'green', at: [u + 0.2, v + 0.1, 0.18] });
                });
            });
            const name = fitWord(item.title, 0.92, 3.6, 0.22, { round: 0.035, steps: 2, face: 'red', side: 'white', back: 'red' });
            c.in(place([0, 4.05, -1.35]), () => c.all(name.parts, { glow: 0.6 }));
            [-1.1, 1.1].forEach((x) => c.add(rod([x, 3.2, -1.4], [x, 4.15, -1.4], 0.05, { seg: 8 }), { color: 'ink' }));
        },
        { seed }
    );
    p.lamp(X, Z, [-1.6, 2.4, 0.6], { size: 4, power: 0.45 }).lamp(X, Z, [1.7, 2.6, 0.4], { size: 4, power: 0.45 }).lamp(X, Z, [0, 4.4, -1.1], { size: 3.4, power: 0.4, colour: '#ff7a5a' });

    const rig = p.rig(X, Z, { seed });
    const board = part(rig, () => {});
    board.matrixAutoUpdate = false;
    board.matrix.copy(table);
    // Everything below lives on the table: x along it, y up its slope, z out of it.
    const pins = PINS.map((_, i) =>
        part(board, (c) => {
            c.in(place([0, 0, 0], [Math.PI / 2, 0, 0]), () => {
                c.add(turn([[0, 0, TONES[i]], [0.045, 0.06], [0.2, 0.5], [0.26, 0.68], [0.24, 0.86], [0.13, 0.98], [0, 1.0]], { seg: 20, round: 0.07 }));
                c.add(ball(0.12, 12, 0.6), { color: 'white', at: [0, 0.76, 0.2], rot: [Math.PI / 2, 0, 0] });
            });
        })
    );
    const ripples = many(board, PINS.length, (c) => c.add(torus(0.3, 0.022, { seg: 26, ring: 6 }), { color: 'white', glow: 1 }), { cast: false });

    const rover = part(board, (c) => {
        c.in(place([0, 0, 0], [Math.PI / 2, 0, 0]), () => {
            c.add(block(0.34, 0.14, 0.2, 0.05), { color: 'ink', at: [0, 0.05, 0] });
            c.add(ball(0.09, 12), { color: 'lime', at: [0.06, 0.22, 0], glow: 3 });
            c.add(rod([-0.1, 0.16, 0], [-0.1, 0.36, 0], 0.012, { seg: 5 }), { color: 'steel' });
            [-0.1, 0.1].forEach((x) => [-0.1, 0.1].forEach((z) => c.add(cyl(0.06, 0.04, { seg: 12, round: 0.01 }), { color: 'yellow', at: [x, 0.06, z - 0.02], rot: [Math.PI / 2, 0, 0] })));
        });
    });
    const dish = part(rover, (c) => c.add(turn([[0.02, 0, 'red'], [0.13, 0.07, 'white'], [0.12, 0.085], [0, 0.03]], { seg: 14, round: 0.008 }), { rot: [0, 0, -0.9] }));
    dish.position.set(-0.1, 0, 0.38);
    // Its rounds, corner to corner along the streets.
    const LOOP = [
        [-1.8, 0.8],
        [1.42, 0.8],
        [1.42, -0.42],
        [-0.62, -0.42],
        [-0.62, 0.8],
        [-1.8, 0.8],
        [-1.8, -0.42],
        [1.42, -0.42],
        [1.42, 0.8],
        [-1.8, 0.8],
    ];
    const lens = part(board, (c) => {
        c.add(torus(0.46, 0.065, { seg: 34, ring: 10 }), { color: 'red' });
        c.add(rod([0.36, -0.36, 0], [0.98, -0.98, 0], 0.075, { seg: 12, end: 0.09 }), { color: 'wood', wood: 0.8 });
    });
    part(lens, (c) => c.add(cyl(0.44, 0.03, { seg: 30, round: 0.01 }), { color: 'sky', rot: [Math.PI / 2, 0, 0] }), { material: glass(), cast: false });

    const DROP = 7.4;
    let extra = 0;
    p.onHonk = () => (extra += DROP * 0.5);
    p.tick((t) => {
        pins.forEach((m, i) => {
            const u = ((t + extra + i * 1.13) % DROP) / DROP;
            const [x, y] = PINS[i];
            // Fall, bounce twice, stand, lift off again.
            let z = 0;
            let ring = 0;
            if (u < 0.09) z = (1 - (u / 0.09) ** 2) * 3.2;
            else if (u < 0.15) {
                const k = (u - 0.09) / 0.06;
                z = k * (1 - k) * 4 * 0.42;
            } else if (u < 0.18) {
                const k = (u - 0.15) / 0.03;
                z = k * (1 - k) * 4 * 0.1;
            } else if (u > 0.93) z = ((u - 0.93) / 0.07) ** 2 * 3.2;
            if (u > 0.09 && u < 0.24) ring = (u - 0.09) / 0.15;
            m.position.set(x, y, 0.1 + z);
            m.scale.setScalar(u < 0.02 ? u / 0.02 : u > 0.98 ? (1 - u) / 0.02 : 1);
            m.rotation.y = Math.sin(t * 1.6 + i) * 0.05;
            if (ring) ripples.set(i, x, y, 0.13, { s: 0.3 + ring * 1.7, sz: Math.max(0.01, 1 - ring) });
            else ripples.hide(i);
        });
        ripples.done();
        const lap = (t * 0.11) % 1;
        const n = LOOP.length - 1;
        const i = Math.min(n - 1, Math.floor(lap * n));
        const f = lap * n - i;
        const e = f * f * (3 - 2 * f);
        const [a, b] = [LOOP[i], LOOP[i + 1]];
        rover.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, 0.11);
        rover.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
        dish.rotation.z = t * 3;
        const look = t * 0.16;
        const k = Math.floor(look) % PINS.length;
        const g = look % 1;
        const s = Math.min(1, Math.max(0, (g - 0.55) / 0.4));
        const h = s * s * (3 - 2 * s);
        const [c, d] = [PINS[k], PINS[(k + 1) % PINS.length]];
        lens.position.set(c[0] + (d[0] - c[0]) * h + 0.1, c[1] + (d[1] - c[1]) * h - 0.05, 1.3 + Math.sin(s * Math.PI) * 0.4 + Math.sin(t * 1.4) * 0.05);
        lens.rotation.set(0.5, 0, Math.sin(t * 0.8) * 0.12);
    });

    p.toy(-3.0, -1.4, (c) => doll(c, { body: 'violet', band: 'yellow', bun: true, scale: 1.55, arms: [[0.26, 0.46, -0.14], [0.2, 0.3, 0.16]] }), { yaw: 0.6 });
    p.toy(4.35, -1.5, (c) => doll(c, { body: 'green', band: 'white', turban: 'orange', scale: 1.6 }), { yaw: 2.5 });
    p.toy(-3.6, -3.6, (c) => palm(c, { h: 3.0, lean: 0.14 }));
    p.toy(4.7, -4.0, (c) => ashoka(c, { h: 3 }));
    p.toy(-4.4, -4.2, (c) => tree(c, { h: 2, r: 0.6 }));
    p.toy(0.6, 2.2, (c) => marigolds(c, { n: 6, wide: 1.2 }));
    p.toy(3.6, 2.1, (c) => bush(c));
    p.solid(X - 2, Z, 1.2).solid(X, Z, 1.3).solid(X + 2, Z, 1.2);
    p.hot(X, Z, [W + 0.4, 4.4, 2.4], p.id);
};
