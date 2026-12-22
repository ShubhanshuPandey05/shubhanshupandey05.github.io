import { doll } from '../auto';
import { ball, block, cap, cyl, fitWord, outline, rod, slab, tube, turn } from '../kit';
import { many, part } from '../place';
import { ashoka, bush, marigolds, palm, tree } from '../toys';

/*
 * FormsFlow: a post office. Forms from all over the web drop into one red pillar box,
 * come out as letters, and fly to the right pigeonhole. Each time one lands, a bell rings.
 */
export const SPAN = 10;
export const view = {
    wide: { x: 0.5, y: 2.2, z: -2, w: 8.2, h: 5.6, pitch: 9, yaw: 3, car: -3.8 },
    tall: { x: 0.4, y: 2.0, z: -2, w: 7.0, h: 5.0, pitch: 10, yaw: 0, car: -2.9 },
};
export const close = {
    wide: { x: 0.9, y: 2.1, z: -2.2, w: 6.4, h: 4.8, pitch: 7, yaw: 13, car: -4.0 },
    tall: { x: 0.9, y: 2.0, z: -2.2, w: 6.4, h: 4.6, pitch: 8, yaw: 8, car: -3.3 },
};

const BX = -1.15;
const BZ = -2.5;
const CX = 2.25;
const CZ = -2.75;
const COLS = 4;
const ROWS = 3;
const CELL = 0.82;
const CELLS = ['yellow', 'sky', 'pink', 'lime', 'orange', 'white', 'teal', 'yellow', 'rani', 'blue', 'marigold', 'mint'];

const letter = (c) => {
    c.add(slab(outline.plate(0.54, 0.36, 0.03, 2), 0.05, { round: 0.014, steps: 1 }), { color: 'white', at: [0, -0.18, 0] });
    c.add(slab([[-0.25, 0.165], [0.25, 0.165], [0, -0.045]], 0.02, { round: 0.006, steps: 1 }), { color: 'cream', at: [0, 0, 0.03] });
    c.add(cyl(0.05, 0.03, { seg: 12, round: 0.008 }), { color: 'red', at: [0, -0.02, 0.03], rot: [Math.PI / 2, 0, 0] });
};

export const build = (p, { item }) => {
    const seed = 0.24;
    // The pillar box, as it stands on street corners all over India.
    p.toy(
        BX,
        BZ,
        (c) => {
            c.add(
                turn(
                    [
                        [0, -0.12, 'ink'],
                        [0.98, -0.12],
                        [0.98, 0.34],
                        [0.86, 0.42, 'red'],
                        [0.8, 0.5],
                        [0.8, 2.72],
                        [0.9, 2.78],
                        [0.98, 2.9],
                        [0.98, 3.02],
                        [0.88, 3.1],
                        [0.62, 3.34],
                        [0.3, 3.46],
                        [0.14, 3.5, 'marigold'],
                        [0.14, 3.6],
                        [0, 3.68],
                    ],
                    { seg: 44, round: 0.05 }
                )
            );
            // Mouth, notice and door.
            c.add(slab(outline.plate(0.86, 0.24, 0.07, 4), 0.2, { round: 0.03, steps: 2 }), { color: 'ink', at: [0, 2.28, 0.74] });
            c.add(slab(outline.plate(1.02, 0.12, 0.05, 4), 0.34, { round: 0.03, steps: 2 }), { color: 'red', at: [0, 2.52, 0.76] });
            c.add(slab(outline.plate(0.74, 0.62, 0.05, 3), 0.1, { round: 0.02, steps: 1 }), { color: 'white', at: [0, 1.42, 0.77] });
            const w = fitWord('Letters', 0.26, 0.62, 0.03, { flat: true });
            c.all(w.parts, { color: 'red', at: [0, 1.76, 0.835] });
            [0.36, 0.52].forEach((x, i) => c.add(slab(outline.plate(x, 0.05, 0.02, 2), 0.02, { flat: true }), { color: 'ink', at: [0, 1.52 + i * 0.1, 0.83] }));
            c.add(cyl(0.05, 0.05, { seg: 12 }), { color: 'marigold', at: [0.26, 1.08, 0.78], rot: [Math.PI / 2, 0, 0] });
        },
        { seed }
    );

    // The pigeonholes.
    const cw = COLS * CELL + 0.2;
    const ch = ROWS * CELL + 0.2;
    const LOW = 0.55;
    const cseed = 0.55;
    p.toy(
        CX,
        CZ,
        (c) => {
            c.add(block(cw + 0.12, 0.62, 0.9, 0.06), { color: 'walnut', at: [0, -0.1, 0], wood: 0.6 });
            c.add(block(cw, ch, 0.12, 0.03), { color: 'walnut', at: [0, LOW, -0.36], wood: 0.6 });
            for (let i = 0; i <= COLS; i++) c.add(block(0.1, ch, 0.78, 0.025), { color: 'wood', at: [i * CELL - (COLS * CELL) / 2, LOW, 0], wood: 1, gloss: 0.8 });
            for (let i = 0; i <= ROWS; i++) c.add(block(cw - 0.04, 0.1, 0.78, 0.025), { color: 'wood', at: [0, LOW + i * CELL + 0.02, 0], wood: 1, gloss: 0.8 });
            for (let r = 0; r < ROWS; r++)
                for (let k = 0; k < COLS; k++) c.add(block(CELL - 0.08, CELL - 0.08, 0.05, 0.015), { color: CELLS[r * COLS + k], at: [(k - (COLS - 1) / 2) * CELL, LOW + r * CELL + 0.1, -0.27], glow: 0.8 });
            c.add(slab([[-cw / 2 - 0.16, 0], [cw / 2 + 0.16, 0], [cw / 2 - 0.2, 0.5], [-cw / 2 + 0.2, 0.5]], 0.96, { round: 0.05, steps: 2 }), { color: 'red', at: [0, LOW + ch - 0.05, 0] });
            const name = fitWord(item.title, 0.62, cw - 0.9, 0.09, { round: 0.015, steps: 1 });
            c.all(name.parts, { color: 'white', at: [0, LOW + ch + 0.06, 0.52], glow: 1.1 });
            // The bell's post.
            c.add(rod([0, LOW + ch + 0.4, 0], [0, LOW + ch + 1.0, 0], 0.05, { seg: 10 }), { color: 'ink' });
            c.add(tube([[0, LOW + ch + 1.0, 0], [0.12, LOW + ch + 1.2, 0], [0.34, LOW + ch + 1.2, 0]], 0.04, { seg: 8 }), { color: 'ink' });
        },
        { seed: cseed }
    );
    p.lamp(CX, CZ, [-0.8, LOW + 1.3, 0.6], { size: 3.4, power: 0.5 }).lamp(CX, CZ, [0.9, LOW + 1.5, 0.6], { size: 3.4, power: 0.5 }).lamp(BX, BZ, [0, 1.75, 1.0], { size: 2.4, power: 0.5 });
    const desk = p.rig(CX, CZ, { seed: cseed });
    const bell = part(desk, (c) => {
        c.add(turn([[0.02, -0.36, 'marigold'], [0.24, -0.36], [0.2, -0.26], [0.13, -0.12], [0.1, -0.02], [0, 0]], { seg: 20, round: 0.03 }));
        c.add(ball(0.06, 10), { color: 'ink', at: [0, -0.38, 0] });
    });
    bell.position.set(0.34, LOW + ch + 1.18, 0);

    const box = p.rig(BX, BZ, { seed });
    // Letters that have arrived.
    const cells = Array.from({ length: COLS * ROWS }, (_, i) => ({
        x: ((i % COLS) - (COLS - 1) / 2) * CELL,
        y: LOW + Math.floor(i / COLS) * CELL + 0.4,
        hop: 1,
        full: i % 3 !== 0,
    }));
    const home = many(desk, COLS * ROWS, letter);
    // Letters in the air, from the box to a pigeonhole. Worked out in the box's frame.
    const FLY = 4;
    const flying = many(box, FLY, letter);
    const gap = CX - BX;
    const flights = Array.from({ length: FLY }, (_, i) => ({ u: -i * 0.42, to: (i * 5 + 2) % cells.length }));
    // Forms from the web, floating down into the mouth of the box.
    const sheets = many(box, 5, (c) => {
        c.add(slab(outline.plate(0.44, 0.58, 0.04, 3), 0.03, { round: 0.01, steps: 1 }), { color: 'white', at: [0, -0.29, 0] });
        c.add(slab(outline.plate(0.32, 0.08, 0.02, 2), 0.02, { flat: true }), { color: 'blue', at: [0, 0.15, 0.02] });
        [0.02, -0.1].forEach((y) => c.add(slab(outline.plate(0.32, 0.07, 0.02, 2), 0.02, { flat: true }), { color: 'steel', at: [0, y, 0.02] }));
        c.add(slab(outline.plate(0.16, 0.08, 0.03, 2), 0.02, { flat: true }), { color: 'red', at: [-0.08, -0.24, 0.02] });
    });

    let ding = 9;
    let serial = 0;
    p.onHonk = () => cells.forEach((cell, i) => (cell.hop = -i * 0.05));
    p.tick((t, dt) => {
        ding += dt;
        flights.forEach((f, i) => {
            f.u += dt / 1.9;
            const target = cells[f.to];
            if (f.u >= 1) {
                target.hop = 0;
                target.full = true;
                ding = 0;
                f.u = -0.3;
                serial += 1;
                f.to = (serial * 7 + i * 3) % cells.length;
            }
            const u = Math.max(0, f.u);
            if (f.u <= 0) return flying.hide(i);
            const e = u * u * (3 - 2 * u);
            const x0 = 0.1;
            const y0 = 2.45;
            const z0 = 1.0;
            const x = x0 + (gap + target.x - x0) * e;
            const y = y0 + (target.y - y0) * e + Math.sin(u * Math.PI) * 1.25;
            const z = z0 + (CZ - BZ + 0.05 - z0) * e + Math.sin(u * Math.PI) * 0.7;
            return flying.set(i, x, y, z, { rx: Math.sin(u * Math.PI * 2) * 0.5, ry: Math.sin(u * Math.PI) * 0.7, rz: (1 - u) * -0.5 + Math.sin(u * 9) * 0.12, s: Math.min(1, u * 6) });
        });
        flying.done();
        cells.forEach((cell, i) => {
            cell.hop += dt * 2.6;
            const k = Math.min(1, Math.max(0, cell.hop));
            const s = cell.full ? 1 : 0;
            home.set(i, cell.x, cell.y - 0.06 + Math.sin(k * Math.PI) * 0.14, 0.02, { rx: -0.14, rz: ((i * 37) % 7) * 0.03 - 0.09, s: s * (1 + Math.sin(k * Math.PI) * 0.12) });
        });
        home.done();
        for (let i = 0; i < 5; i++) {
            const u = (t * 0.17 + i / 5) % 1;
            const from = [-3.1 - (i % 2) * 0.5, 4.3 + (i % 3) * 0.35, 1.7];
            const e = u * u * (3 - 2 * u);
            const sway = Math.sin(u * 13 + i) * (1 - u);
            sheets.set(i, from[0] * (1 - e) + sway * 0.25, from[1] + (2.62 - from[1]) * e, from[2] * (1 - e) + 0.95 * e, {
                rx: -0.5 * e - 0.5 + sway * 0.3,
                rz: sway * 0.5,
                ry: sway * 0.6,
                s: Math.min(1, u * 8) * (u > 0.93 ? Math.max(0, 1 - (u - 0.93) / 0.07) : 1),
            });
        }
        sheets.done();
        bell.rotation.z = Math.sin(ding * 22) * 0.55 * Math.exp(-ding * 3.2);
    });

    p.toy(-2.95, -1.4, (c) => {
        doll(c, { body: 'marigold', band: 'ink', scale: 1.65, arms: [[0.3, 0.3, -0.12], [0.24, 0.34, 0.16]] });
        c.add(cap(0.235, 1.5, { seg: 18 }), { color: 'ink', at: [-0.01, 0.92, 0] });
        c.add(slab(outline.plate(0.3, 0.05, 0.02, 2), 0.36, { round: 0.02, steps: 1 }), { color: 'ink', at: [0.16, 0.94, 0] });
        c.add(block(0.2, 0.34, 0.42, 0.05), { color: 'maroon', at: [-0.06, 0.18, 0.34] });
    }, { yaw: 0.5 });
    p.toy(-3.8, -3.8, (c) => ashoka(c, { h: 3 }));
    p.toy(-2.9, -4.4, (c) => tree(c, { h: 2.0, r: 0.6 }));
    p.toy(4.75, -3.9, (c) => palm(c, { h: 3, lean: -0.14 }));
    p.toy(1.3, 2.3, (c) => bush(c, { r: 0.32 }));
    p.toy(-0.4, 2.2, (c) => marigolds(c));
    p.solid(BX, BZ, 1.0).solid(CX - 0.9, CZ, 0.9).solid(CX + 0.9, CZ, 0.9);
    p.hot(BX, BZ, [2, 3.6, 2], p.id).hot(CX, CZ, [cw, 4, 1], p.id);
};
