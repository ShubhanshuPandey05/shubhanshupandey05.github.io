import { doll } from '../auto';
import { ball, block, cap, cyl, fitWord, outline, place, rod, slab, turn } from '../kit';
import { cotton, glass } from '../material';
import { many, part } from '../place';
import { ashoka, bush, door, gear, marigolds, tree, windowPane } from '../toys';

/*
 * Alpha Production & QC: the recycling plant. Bottles ride the belt under a yellow arch
 * that checks every one of them; the bad ones are knocked into a bin, the rest go on to
 * be pressed into bales.
 */
export const SPAN = 10;
export const view = {
    wide: { x: 0.35, y: 1.95, z: -2, w: 8.2, h: 5.2, pitch: 10, yaw: -4, car: -3.3 },
    tall: { x: 0.35, y: 1.8, z: -2, w: 7.4, h: 4.6, pitch: 11, yaw: 0, car: -2.8 },
};
export const close = {
    wide: { x: 0.6, y: 1.75, z: -1.6, w: 6.8, h: 4.8, pitch: 11, yaw: -14, car: -3.9 },
    tall: { x: 0.6, y: 1.7, z: -1.6, w: 6.8, h: 4.4, pitch: 11, yaw: -8, car: -3.2 },
};

const bottle = (body, lid) => turn(
    [
        [0, 0, body],
        [0.12, 0],
        [0.13, 0.05],
        [0.118, 0.12],
        [0.13, 0.18],
        [0.118, 0.24],
        [0.13, 0.3],
        [0.12, 0.38],
        [0.05, 0.5],
        [0.05, 0.54, lid],
        [0.062, 0.54],
        [0.062, 0.62],
        [0, 0.62],
    ],
    { seg: 14, round: 0.02, arc: 2 }
);
const BELT_Y = 0.78;
const BELT_Z = -1.62;
const FROM = -3.3;
const TO = 3.15;
const ARCH = 0.45;
const ARM = 1.75;
const COUNT = 10;

export const build = (p, { item }) => {
    // The hall, with a saw-tooth roof that lets the north light in.
    const HX = -1.0;
    const HZ = -3.6;
    const hw = 4.6;
    const hh = 2.0;
    p.toy(
        HX,
        HZ,
        (c) => {
            c.add(block(hw, hh, 1.7, 0.07), { color: 'teal', at: [0, -0.08, 0] });
            c.add(block(hw + 0.16, 0.14, 1.86, 0.04), { color: 'yellow', at: [0, hh - 0.16, 0] });
            c.add(block(hw + 0.2, 0.2, 1.9, 0.05), { color: 'white', at: [0, -0.1, 0] });
            const teeth = 4;
            for (let i = 0; i < teeth; i++) {
                const w = hw / teeth;
                const x = -hw / 2 + i * w;
                c.add(slab([[0.02, 0], [w - 0.02, 0], [w - 0.02, 0.72], [w - 0.12, 0.76]], 1.7, { round: 0.03, steps: 2 }), { color: i % 2 ? 'orange' : 'marigold', at: [x, hh - 0.04, 0] });
                c.add(slab(outline.plate(1.2, 0.42, 0.05, 3), 0.03, { round: 0.01, steps: 1 }), { color: 'sky', at: [x + w - 0.005, hh + 0.14, 0], rot: [0, Math.PI / 2, 0], glow: 2.2 });
            }
            door(c, -1.55, 0.85, { w: 0.62, h: 1.0, colour: 'rani', frame: 'white' });
            [-0.55, 0.3, 1.15].forEach((x) => windowPane(c, x, 1.0, 0.86, { w: 0.42, h: 0.5, colour: 'yellow' }));
            [0, 1].forEach((i) =>
                c.add(
                    turn(
                        [
                            [0, 0, 'red'],
                            [0.27, 0],
                            [0.25, 0.5, 'white'],
                            [0.235, 0.9, 'red'],
                            [0.22, 1.3, 'white'],
                            [0.2, 1.7, 'red'],
                            [0.26, 1.75],
                            [0.26, 1.92, 'ink'],
                            [0.16, 1.92],
                            [0, 1.84],
                        ],
                        { seg: 20, round: 0.03 }
                    ),
                    { at: [1.35 + i * 0.62, hh - 0.1, -0.5 - i * 0.1], scale: i ? 0.82 : 1 }
                )
            );
            const name = fitWord(item.title.split(/\s+/)[0], 0.8, 2.2, 0.16, { round: 0.025, steps: 2, face: 'white', side: 'rani', back: 'white' });
            c.in(place([-1.05, hh + 0.92, 0.7]), () => {
                c.add(slab(outline.plate(2.3, 0.76, 0.12, 4), 0.09, { round: 0.03, steps: 1 }), { color: 'rani', at: [0, -0.18, -0.06] });
                c.all(name.parts, { glow: 1, at: [0, 0, 0.02] });
                [-0.8, 0.8].forEach((x) => c.add(rod([x, -0.7, -0.1], [x, -0.1, -0.1], 0.04, { seg: 8 }), { color: 'ink' }));
            });
        },
        { seed: 0.4 }
    );
    p.lamp(HX, HZ, [-1.05, 3.05, 1.0], { size: 4.2, power: 0.55, colour: '#ff8ab8' });
    [-0.55, 0.3, 1.15].forEach((x) => p.lamp(HX, HZ, [x, 1.2, 1.0], { size: 1.8, power: 0.7 }));

    // Gears on the wall: something is always turning.
    const wall = p.rig(HX, HZ, { seed: 0.4 });
    const g1 = part(wall, (c) => gear(c, 0.52, { teeth: 11, colour: 'yellow', hub: 'red' }));
    g1.position.set(1.95, 1.05, 0.94);
    const g2 = part(wall, (c) => gear(c, 0.34, { teeth: 7, colour: 'orange', hub: 'blue' }));
    g2.position.set(1.28, 0.52, 0.94);
    // Clean white steam.
    const steam = many(wall, 10, (c) => c.add(ball(0.24, 14, 0.9), { color: 'white', gloss: 0.3 }), { cast: false, material: cotton() });

    // The belt.
    const seed = 0.62;
    const long = TO - FROM;
    const mid = (TO + FROM) / 2;
    p.toy(
        mid,
        BELT_Z,
        (c) => {
            c.add(slab(outline.plate(long, 0.2, 0.1, 6), 0.56, { round: 0.03, steps: 1 }), { color: 'ink', at: [0, BELT_Y - 0.2, 0], gloss: 0.5 });
            [-1, 1].forEach((s) => c.add(block(long - 0.2, 0.12, 0.05, 0.02), { color: 'yellow', at: [0, BELT_Y - 0.16, s * 0.31] }));
            for (let i = 0; i < 6; i++) {
                const x = (i / 5 - 0.5) * (long - 0.7);
                [-1, 1].forEach((s) => c.add(rod([x, -0.05, s * 0.26], [x, BELT_Y - 0.18, s * 0.26], 0.05, { seg: 10 }), { color: i % 2 ? 'white' : 'red' }));
            }
        },
        { seed }
    );
    const belt = p.rig(mid, BELT_Z, { seed });
    const rollers = many(belt, 12, (c) => {
        c.add(cyl(0.085, 0.66, { seg: 14, round: 0.015 }), { color: 'steel', at: [0, 0, -0.33], rot: [Math.PI / 2, 0, 0] });
        c.add(ball(0.025, 6), { color: 'red', at: [0.045, 0, 0.335] });
    });

    // The QC arch.
    p.toy(
        ARCH,
        BELT_Z,
        (c) => {
            c.add(
                slab(
                    {
                        o: outline.plate(1.05, 2.0, 0.34, 7).flat(),
                        h: [outline.plate(0.62, 0.9, 0.2, 5).map(([x, y]) => [x, y + 0.74]).flat()],
                    },
                    0.92,
                    { round: 0.05, steps: 2 }
                ),
                { color: 'yellow', at: [0, -0.06, 0] }
            );
            [-0.36, -0.12, 0.12, 0.36].forEach((x) => c.add(slab([[-0.05, 0], [0.05, 0], [0.13, 0.2], [0.03, 0.2]], 0.02, { flat: true }), { color: 'ink', at: [x, 0.1, 0.47] }));
            c.in(place([0, 1.6, 0.47]), () => c.all(fitWord('QC', 0.34, 0.6, 0.05, { flat: true }).parts, { color: 'ink' }));
            c.add(cyl(0.12, 0.12, { seg: 16 }), { color: 'ink', at: [0, 1.92, 0] });
        },
        { seed }
    );
    const arch = p.rig(ARCH, BELT_Z, { seed });
    const good = part(arch, (c) => c.add(cap(0.15, 1.57, { seg: 18 }), { color: 'lime', glow: 4 }));
    const bad = part(arch, (c) => c.add(cap(0.15, 1.57, { seg: 18 }), { color: 'red', glow: 4 }));
    [good, bad].forEach((m) => m.position.set(0, 2.03, 0));
    p.lamp(ARCH, BELT_Z, [0, 2.12, 0.1], { size: 2.4, power: 0.9, colour: '#c8ff6a' });
    const scan = part(arch, (c) => c.add(block(0.03, 0.62, 0.62, 0.01), { color: 'lime', glow: 3 }), { material: glass(), cast: false });
    scan.position.set(0, 0.8, 0);

    // The arm that knocks the bad ones off, and the bin that catches them.
    p.toy(ARM, BELT_Z, (c) => {
        c.add(block(0.4, 0.6, 0.3, 0.06), { color: 'blue', at: [0, 0, -0.62] });
        c.add(cyl(0.15, 0.36, { seg: 16 }), { color: 'yellow', at: [0, 0.56, -0.62] });
    }, { seed });
    const armRig = p.rig(ARM, BELT_Z, { seed });
    const arm = part(armRig, (c) => {
        c.add(rod([0, 0, 0], [0, 0, 0.62], 0.05, { seg: 10 }), { color: 'steel' });
        c.add(block(0.34, 0.3, 0.09, 0.03), { color: 'red', at: [0, -0.15, 0.66] });
    });
    p.toy(ARM, -0.98 + 0.0, (c) => {
        c.add(
            turn(
                [
                    [0, 0, 'red'],
                    [0.24, 0],
                    [0.32, 0.5, 'white'],
                    [0.34, 0.56, 'red'],
                    [0.29, 0.56],
                    [0.22, 0.1],
                    [0, 0.08],
                ],
                { seg: 20, round: 0.02 }
            )
        );
    }, { seed: 0.5 });

    // The press at the end of the belt, and the bales it has made.
    const PX = 3.55;
    p.toy(
        PX,
        BELT_Z,
        (c) => {
            c.add(block(0.95, 1.25, 0.95, 0.08), { color: 'orange' });
            c.add(turn([[0.2, 0, 'white'], [0.52, 0.42], [0.55, 0.48], [0.48, 0.48], [0.18, 0.04]], { seg: 22, round: 0.02 }), { at: [0, 1.24, 0] });
            c.add(slab(outline.plate(0.6, 0.44, 0.06, 3), 0.05, { round: 0.015, steps: 1 }), { color: 'ink', at: [0, 0.14, 0.47] });
            [0, 1, 2].forEach((i) => c.add(ball(0.045, 10), { color: ['lime', 'yellow', 'red'][i], at: [-0.22 + i * 0.22, 0.9, 0.48], glow: 2 }));
        },
        { seed: 0.8 }
    );
    p.toy(PX + 0.1, -0.4 - 0.55, (c) => {
        const bale = (x, y, z, r) => {
            c.add(block(0.42, 0.3, 0.34, 0.05), { color: 'sky', at: [x, y, z], rot: [0, r, 0] });
            [-0.1, 0.1].forEach((k) => c.add(block(0.035, 0.32, 0.36, 0.01), { color: 'ink', at: [x + k * Math.cos(r), y - 0.008, z - k * Math.sin(r)], rot: [0, r, 0] }));
        };
        bale(-0.26, 0, 0, 0.1);
        bale(0.24, 0, 0.04, -0.12);
        bale(0, 0.3, 0, 0.05);
    });

    const bottles = many(belt, COUNT, (c) => c.add(bottle('sky', 'blue')), { material: glass() });
    const fellow = many(belt, COUNT, (c) => c.add(bottle('red', 'ink')));
    const kick = { v: 0 };
    p.tick((t, dt) => {
        g1.rotation.z = -t * 0.7;
        g2.rotation.z = t * 1.1 + 0.2;
        for (let i = 0; i < 12; i++) rollers.set(i, (i / 11 - 0.5) * (long - 0.2), BELT_Y - 0.1, 0, { rz: -t * 5 });
        rollers.done();
        for (let i = 0; i < 10; i++) {
            const u = (t * 0.2 + i / 10) % 1;
            const s = i % 2;
            const size = Math.sin(Math.min(1, u * 1.3) * Math.PI) * (0.9 + s * 0.2);
            steam.set(i, 1.35 + s * 0.62 + Math.sin(u * 5 + i) * 0.14 + u * 0.35, 3.85 - s * 0.3 + u * 1.5, -0.5 - s * 0.1, { s: Math.max(0, size) });
        }
        steam.done();
        // Bottles: one in five fails.
        let inside = 0;
        let hit = 0;
        const speed = 0.13;
        for (let i = 0; i < COUNT; i++) {
            const u = (t * speed + i / COUNT) % 1;
            const lap = Math.floor(t * speed + i / COUNT);
            const fails = (i * 3 + lap * 7) % 5 === 0;
            let x = -long / 2 + 0.15 + u * (long + 0.35);
            let y = BELT_Y;
            let z = 0;
            let rx = 0;
            const world = x + mid;
            if (Math.abs(world - ARCH) < 0.42) inside = fails ? 2 : Math.max(inside, 1);
            if (fails && world > ARM - 0.12) {
                const d = Math.min(1, (world - ARM + 0.12) / 0.5);
                hit = Math.max(hit, d < 0.4 ? d / 0.4 : Math.max(0, 1 - (d - 0.4) / 0.6));
                x = ARM - mid;
                z = d * 0.68;
                y = BELT_Y + Math.sin(Math.min(1, d * 1.2) * Math.PI) * 0.45 - d * d * 0.55;
                rx = d * 2.6;
                if (d >= 1) y = -5;
            } else if (world > TO + 0.05) {
                const d = Math.min(1, (world - TO - 0.05) / 0.3);
                y = BELT_Y + Math.sin(d * Math.PI * 0.5) * 0.75 * (d < 0.95 ? 1 : 0);
                if (d >= 0.95) y = -5;
            }
            const set = fails ? fellow : bottles;
            const other = fails ? bottles : fellow;
            set.set(i, x, y, z, { rx, ry: i * 1.7, s: y < -4 ? 0 : 1 });
            other.hide(i);
        }
        bottles.done();
        fellow.done();
        kick.v += (hit - kick.v) * (1 - Math.exp(-dt * 22));
        arm.position.set(0, 0.92, -0.62 + kick.v * 0.42);
        good.visible = inside !== 2;
        bad.visible = inside === 2;
        scan.position.x = Math.sin(t * 5) * 0.26;
    });

    p.toy(-1.15, -1.05, (c) => doll(c, { body: 'orange', band: 'yellow', scale: 1.5, arms: [[0.2, 0.42, -0.16], [0.24, 0.32, 0.12]] }), { yaw: 1.2 });
    p.toy(-1.15, -1.05, (c) => c.add(cap(0.24, 1.55, { seg: 18 }), { color: 'yellow', at: [0, 0.9, 0] }), { yaw: 1.2, up: 0 });
    p.toy(-4.4, -3.3, (c) => ashoka(c, { h: 3.1 }));
    p.toy(3.0, -4.3, (c) => tree(c, { h: 2.1, r: 0.6 }));
    p.toy(4.6, -3.2, (c) => ashoka(c, { h: 2.6 }));
    p.toy(-0.4, 2.3, (c) => marigolds(c, { n: 6, wide: 1.2 }));
    p.toy(2.6, 2.2, (c) => bush(c));
    p.solid(HX - 1.5, HZ, 1.3).solid(HX, HZ, 1.3).solid(HX + 1.5, HZ, 1.3).solid(-2.2, BELT_Z, 0.6).solid(-0.9, BELT_Z, 0.6).solid(0.4, BELT_Z, 0.7).solid(1.8, BELT_Z, 0.6).solid(PX, BELT_Z, 0.8);
    p.hot(HX, HZ, [hw, 3.4, 1.8], p.id).hot(mid, BELT_Z, [long + 1, 2.1, 0.9], p.id);
};
