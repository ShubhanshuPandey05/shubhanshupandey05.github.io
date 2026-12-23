import { doll } from '../auto';
import { ball, block, fitWord, outline, place, rod, slab, tube, turn } from '../kit';
import { many, part } from '../place';
import { ashoka, bush, palm, tree } from '../toys';

/*
 * Prime Analyst: the accountant's abacus. Its beads slide along their rods until they
 * read as a chart, and the same numbers rise as bars on a phone the size of a door.
 */
export const SPAN = 10;
export const view = {
    wide: { x: 0.55, y: 2.15, z: -2, w: 8.0, h: 5.4, pitch: 9, yaw: 4, car: -3.2 },
    tall: { x: 0.5, y: 1.95, z: -2, w: 7.2, h: 4.8, pitch: 10, yaw: 0, car: -2.7 },
};
export const close = {
    wide: { x: 0.7, y: 2.2, z: -2.2, w: 7, h: 5, pitch: 7, yaw: 14, car: -3.9 },
    tall: { x: 0.6, y: 2.1, z: -2.2, w: 7, h: 4.6, pitch: 8, yaw: 8, car: -3.2 },
};

const ROWS = 5;
const PER = 8;
const TONES = ['red', 'marigold', 'green', 'blue', 'rani'];
const W = 4.3;
const X = -0.75;
const Z = -2.7;
const BEAD = turn(
    [
        [0, -0.135],
        [0.1, -0.135],
        [0.215, -0.02],
        [0.215, 0.02],
        [0.1, 0.135],
        [0, 0.135],
    ],
    { seg: 18, round: 0.05 }
);
const rowY = (r) => 0.92 + (ROWS - 1 - r) * 0.56;

const SETS = [
    [7, 5, 3, 6, 2],
    [2, 4, 6, 7, 5],
    [5, 7, 4, 2, 6],
    [3, 2, 5, 4, 7],
    [6, 3, 7, 5, 4],
];

export const build = (p, { item }) => {
    const seed = 0.22;
    p.toy(
        X,
        Z,
        (c) => {
            [-1, 1].forEach((s) => {
                c.add(
                    turn(
                        [
                            [0, -0.1, 'walnut'],
                            [0.36, -0.1],
                            [0.36, 0.14, 'yellow'],
                            [0.24, 0.26, 'red'],
                            [0.17, 0.5, 'wood'],
                            [0.17, 3.35, 'red'],
                            [0.22, 3.42],
                            [0.22, 3.6, 'yellow'],
                            [0.12, 3.7, 'red'],
                            [0.17, 3.86],
                            [0.1, 4.02],
                            [0, 4.06],
                        ],
                        { seg: 22, round: 0.04 }
                    ),
                    { at: [(s * W) / 2, 0, 0], wood: 0.6 }
                );
            });
            c.add(block(W, 0.24, 0.32, 0.07), { color: 'walnut', at: [0, 3.36, 0], wood: 0.5 });
            c.add(block(W, 0.2, 0.32, 0.07), { color: 'walnut', at: [0, 0.4, 0], wood: 0.5 });
            for (let r = 0; r < ROWS; r++) c.add(rod([-W / 2, rowY(r), 0], [W / 2, rowY(r), 0], 0.035, { seg: 8 }), { color: 'steel' });
            // The name over the shop.
            const name = fitWord(item.title, 0.86, 3.5, 0.2, { round: 0.03, steps: 2, face: 'yellow', side: 'red', back: 'yellow' });
            c.add(slab(outline.plate(3.9, 0.12, 0.05, 3), 0.3, { round: 0.03, steps: 1 }), { color: 'red', at: [0, 3.58, 0] });
            c.in(place([0, 3.75 + name.size * 0.06, 0]), () => c.all(name.parts, { glow: 0.9 }));
        },
        { seed }
    );
    [-1.1, 0.9].forEach((x) => p.lamp(X, Z, [x, 4.0, 0.2], { size: 3, power: 0.55, colour: '#ffc04d' }));

    // Beads. A row's value is how many of its beads sit on the left.
    const rig = p.rig(X, Z, { seed });
    const beads = many(rig, ROWS * PER, (c) => c.add(BEAD, { color: 'white' }));
    for (let r = 0; r < ROWS; r++) for (let i = 0; i < PER; i++) beads.tint(r * PER + i, TONES[r]);
    const pitch = 0.285;
    const left = -W / 2 + 0.38;
    const right = W / 2 - 0.38;
    const spot = (i, value) => (i < value ? left + i * pitch : right - (PER - 1 - i) * pitch);
    const at = Array.from({ length: ROWS * PER }, (_, k) => spot(k % PER, SETS[0][Math.floor(k / PER)]));
    const vel = new Float32Array(ROWS * PER);

    // The phone: the same numbers, as a customer sees them.
    const PX = 3.0;
    const PZ = -2.35;
    const pseed = 0.7;
    const yaw = -0.2;
    p.toy(
        PX,
        PZ,
        (c) => {
            c.add(slab(outline.plate(1.9, 3.5, 0.3, 7), 0.26, { round: 0.07, steps: 3 }), { color: 'indigo', at: [0, 0.02, 0] });
            c.add(slab(outline.plate(1.66, 3.2, 0.2, 6), 0.05, { round: 0.015, steps: 1 }), { color: 'white', at: [0, 0.17, 0.12], glow: 0.55 });
            c.add(slab(outline.plate(0.5, 0.1, 0.05, 4), 0.04, { round: 0.012, steps: 1 }), { color: 'indigo', at: [0, 3.18, 0.145] });
            // Header, a line of small print, the axis.
            c.add(slab(outline.plate(1.42, 0.5, 0.1, 4), 0.04, { round: 0.012, steps: 1 }), { color: 'green', at: [0, 2.5, 0.145] });
            c.add(slab(outline.plate(0.72, 0.09, 0.04, 3), 0.03, { round: 0.01, steps: 1 }), { color: 'white', at: [-0.26, 2.77, 0.17] });
            c.add(slab(outline.plate(0.46, 0.07, 0.03, 3), 0.03, { round: 0.01, steps: 1 }), { color: 'lime', at: [-0.39, 2.62, 0.17] });
            c.add(slab(outline.plate(1.42, 0.05, 0.02, 2), 0.04, { round: 0.01, steps: 1 }), { color: 'indigo', at: [0, 0.72, 0.145] });
            [-0.52, 0, 0.52].forEach((x, i) => c.add(slab(outline.plate(0.42, 0.24, 0.07, 3), 0.04, { round: 0.012, steps: 1 }), { color: ['yellow', 'pink', 'sky'][i], at: [x, 0.36, 0.145] }));
            c.add(ball(0.09, 12, 0.5), { color: 'steel', at: [0.94, 2.3, 0], rot: [0, 0, Math.PI / 2] });
        },
        { seed: pseed, yaw }
    );
    p.lamp(PX, PZ, [0, 1.8, 0.4], { size: 4.6, power: 0.4, colour: '#ffe9c2', yaw });
    const screen = p.rig(PX, PZ, { seed: pseed, yaw });
    const bars = TONES.map((color, i) => {
        const m = part(screen, (c) => c.add(slab(outline.plate(0.21, 1, [0.07, 0.07, 0.01, 0.01], 4), 0.09, { round: 0.02, steps: 1 }), { color, glow: 0.8 }));
        m.position.set((i - 2) * 0.285, 0.78, 0.16);
        return m;
    });
    const heights = new Float32Array(ROWS).fill(0.2);

    // The connector dials out: pulses run from the books to the phone, never the other way.
    const wire = [
        [X + W / 2 + 0.1, 0.62, 0.05],
        [1.75, 0.2, 0.35],
        [2.15, 0.3, 0.3],
        [PX - 0.98, 0.72, 0.36],
    ];
    p.toy(0, Z, (c) => c.add(tube(wire, 0.035, { seg: 8, steps: 8 }), { color: 'ink' }), { seed });
    const flow = p.rig(0, Z, { seed });
    const pulses = many(flow, 4, (c) => c.add(ball(0.085, 12), { color: 'yellow', glow: 3 }), { cast: false });
    const along = (u) => {
        const n = wire.length - 1;
        const i = Math.min(n - 1, Math.floor(u * n));
        const f = u * n - i;
        const get = (k) => wire[Math.min(n, Math.max(0, k))];
        return [0, 1, 2].map((k) => {
            const [a, b, c, d] = [get(i - 1)[k], get(i)[k], get(i + 1)[k], get(i + 2)[k]];
            return 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
        });
    };

    let set = 0;
    let clock = 0;
    p.onHonk = () => (clock = 9);
    p.tick((t, dt, near) => {
        if (near > 0.15) clock += dt;
        if (clock > 3.6) {
            clock = 0;
            set = (set + 1) % SETS.length;
        }
        for (let r = 0; r < ROWS; r++) {
            const value = SETS[set][r];
            for (let i = 0; i < PER; i++) {
                const k = r * PER + i;
                const go = clock > r * 0.09 + (PER - i) * 0.02 ? spot(i, value) : at[k];
                vel[k] += ((go - at[k]) * 130 - vel[k] * 17) * Math.min(dt, 0.033);
                at[k] += vel[k] * Math.min(dt, 0.033);
                beads.set(k, at[k], rowY(r), 0, { rz: Math.PI / 2, rx: at[k] * 3 });
            }
            const h = 0.16 + value * 0.21;
            heights[r] += (h - heights[r]) * (1 - Math.exp(-dt * 5));
            bars[r].scale.set(1, heights[r], 1);
        }
        beads.done();
        for (let i = 0; i < 4; i++) {
            const u = (t * 0.42 + i / 4) % 1;
            const [x, y, z] = along(u);
            pulses.set(i, x, y, z, { s: Math.sin(u * Math.PI) * 0.6 + 0.5 });
        }
        pulses.done();
    });

    // Red cloth ledgers, tied with string: how a shop kept its books before all this.
    p.toy(-3.45, -1.45, (c) => {
        [0, 1, 2].forEach((i) => {
            c.add(block(0.82 - i * 0.06, 0.17, 0.56, 0.04), { color: i === 1 ? 'maroon' : 'red', at: [i * 0.03, i * 0.18, 0], rot: [0, i * 0.22 - 0.2, 0] });
            c.add(block(0.76 - i * 0.06, 0.1, 0.57, 0.01), { color: 'cream', at: [i * 0.03 + 0.05, i * 0.18 + 0.035, 0], rot: [0, i * 0.22 - 0.2, 0] });
        });
        c.add(block(0.05, 0.56, 0.6, 0.01), { color: 'white', at: [0.03, 0, 0], rot: [0, 0, 0] });
    });
    p.toy(-3.5, -2.5, (c) => doll(c, { body: 'white', band: 'red', topi: true, scale: 1.7, arms: [[0.28, 0.42, -0.12], [0.26, 0.36, 0.14]] }), { yaw: 0.5 });
    p.toy(-4.4, -3.9, (c) => palm(c, { h: 2.9 }));
    p.toy(4.6, -3.7, (c) => ashoka(c, { h: 2.9 }));
    p.toy(-0.9, 2.3, (c) => bush(c, { r: 0.32 }));
    p.toy(3.6, 2.0, (c) => tree(c, { h: 1.2, r: 0.42 }));
    p.solid(X - 1.5, Z, 0.8).solid(X, Z, 0.8).solid(X + 1.5, Z, 0.8).solid(PX, PZ, 1.0).solid(-3.5, -2.1, 0.7);
    p.hot(X, Z, [W + 0.5, 4.4, 0.8], p.id).hot(PX, PZ, [2, 3.6, 0.6], p.id, { yaw });
};
