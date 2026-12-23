import { doll } from '../auto';
import { ball, block, cyl, place, rod, slab, turn } from '../kit';
import { part } from '../place';
import { FACE, fit } from '../signs';
import { ashoka, bush, door, flag, marigolds, palm, tree, windowPane } from '../toys';

/*
 * Education, where the road starts: a small school on a stack of books, with a bell that
 * rings when the auto pulls in and a graduate's cap for a roof. The spines carry the names
 * of the places he studied at.
 */
export const SPAN = 9;
export const region = 'read'; // long texts: the auto stays out of the left column
export const view = {
    wide: { x: 0.1, y: 2.45, z: -2, w: 8.4, h: 5.8, pitch: 8, yaw: 3, car: -2.9 },
    tall: { x: 0.4, y: 2.2, z: -2, w: 6.6, h: 5.2, pitch: 9, yaw: 0, car: -2.6 },
};

const BOOKS = [
    { w: 4.7, h: 0.62, d: 2.3, colour: 'red', at: 0, yaw: 0 },
    { w: 4.2, h: 0.54, d: 2.1, colour: 'indigo', at: 0.18, yaw: 0.035 },
    { w: 3.8, h: 0.46, d: 1.95, colour: 'green', at: -0.1, yaw: -0.03 },
];

export const build = (p, { content, signs }) => {
    const X = 0.85;
    const Z = -2.9;
    const seed = 0.28;
    const [first, second] = content.education || [];
    const spines = [first?.school, first?.degree, second?.school || 'Computer Science'];
    let y = 0;
    const shelves = BOOKS.map((b) => {
        const s = { ...b, y };
        y += b.h;
        return s;
    });
    const floor = y;
    const W = 2.75;
    const D = 1.15;
    const H = 1.32;

    p.toy(
        X,
        Z,
        (c) => {
            shelves.forEach((b) =>
                c.in(place([b.at, b.y, 0], [0, b.yaw, 0]), () => {
                    c.add(block(b.w, b.h, b.d, 0.09), { color: b.colour });
                    c.add(block(b.w + 0.03, b.h * 0.7, b.d - 0.14, 0.02), { color: 'white', at: [0, b.h * 0.15, -0.06], gloss: 0.25 });
                    [-0.44, -0.41, 0.41, 0.44].forEach((u) => c.add(block(0.045, b.h * 0.98, 0.03, 0.01), { color: 'marigold', at: [b.w * u, b.h * 0.01, b.d / 2 + 0.002] }));
                })
            );
            c.in(place([0, floor, -0.1]), () => {
                c.add(block(W + 0.36, 0.14, D + 0.62, 0.04), { color: 'cream', at: [0, 0, 0.12] });
                c.add(block(W, H, D, 0.05), { color: 'yellow', at: [0, 0.12, 0] });
                c.add(block(W + 0.03, 0.22, D + 0.03, 0.03), { color: 'maroon', at: [0, 0.12, 0] });
                door(c, 0, D / 2 + 0.01, { w: 0.46, h: 0.8, colour: 'blue', frame: 'white' });
                [-1.02, 1.02].forEach((x) => windowPane(c, x, 0.62, D / 2 + 0.02, { w: 0.32, h: 0.44 }));
                // The porch: four turned columns under a gable.
                [-0.72, -0.4, 0.4, 0.72].forEach((x) =>
                    c.add(turn([[0, 0, 'red'], [0.1, 0], [0.1, 0.08, 'white'], [0.065, 0.16], [0.055, 0.94], [0.1, 1.02, 'red'], [0.1, 1.1], [0, 1.1]], { seg: 14, round: 0.015 }), {
                        at: [x, 0.13, D / 2 + 0.3],
                    })
                );
                c.add(block(1.9, 0.12, 0.62, 0.03), { color: 'white', at: [0, 1.22, D / 2 + 0.16] });
                c.add(slab([[-1.0, 0], [1.0, 0], [0, 0.52]], 0.5, { round: 0.03, steps: 2 }), { color: 'red', at: [0, 1.34, D / 2 + 0.16] });
                c.add(cyl(0.13, 0.06, { seg: 20 }), { color: 'yellow', at: [0, 1.52, D / 2 + 0.4], rot: [Math.PI / 2, 0, 0], glow: 1.5 });
                // The flat roof with its parapet, and the bell tower.
                c.add(block(W + 0.24, 0.16, D + 0.24, 0.04), { color: 'red', at: [0, 0.12 + H, 0] });
                [-1, 1].forEach((s) => [-1, 1].forEach((u) => c.add(block(0.13, 0.98, 0.13, 0.03), { color: 'white', at: [s * 0.36, 0.28 + H, u * 0.3 - 0.05] })));
                c.add(block(1.02, 0.14, 0.92, 0.03), { color: 'red', at: [0, 1.26 + H, -0.05] });
                // The cap.
                c.add(turn([[0, 0, 'indigo'], [0.44, 0], [0.42, 0.26], [0, 0.26]], { seg: 24, round: 0.03 }), { at: [0, 1.4 + H, -0.05] });
                c.add(block(1.5, 0.09, 1.5, 0.03), { color: 'indigo', at: [0, 1.64 + H, -0.05], rot: [0, Math.PI / 4, 0] });
                c.add(ball(0.065, 10), { color: 'marigold', at: [0, 1.76 + H, -0.05] });
            });
        },
        { seed }
    );

    shelves.forEach((b, i) => {
        const text = spines[i];
        if (!text) return;
        const panel = signs.paint(760, Math.round((760 * b.h * 0.8) / (b.w * 0.76)), b.w * 0.76, (ctx, w, h) => {
            ctx.fillStyle = '#fff7ea';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `${fit(ctx, text, FACE, Math.min(76, h * 0.8), w * 0.96)}px ${FACE}`;
            ctx.fillText(text, w / 2, h / 2 + 3);
        });
        if (panel) p.sign(X, Z, { ...panel, gloss: 0.8, glow: 0.6 }, place([b.at, b.y + b.h / 2, 0], [0, b.yaw, 0]).multiply(place([0, 0, b.d / 2 + 0.012])), { seed });
    });

    // The bell and the tassel swing.
    const rig = p.rig(X, Z, { seed });
    const bell = part(rig, (c) => {
        c.add(rod([0, 0, 0], [0, -0.12, 0], 0.02, { seg: 6 }), { color: 'ink' });
        c.add(turn([[0, -0.1, 'marigold'], [0.07, -0.12], [0.13, -0.24], [0.17, -0.42], [0.24, -0.52, 'yellow'], [0.24, -0.56], [0.0, -0.5]].reverse(), { seg: 22, round: 0.015 }), { glow: 0.8 });
        c.add(ball(0.055, 10), { color: 'maroon', at: [0, -0.6, 0] });
    });
    bell.position.set(0, floor + 1.26 + H, -0.15);
    const tassel = part(rig, (c) => {
        c.add(rod([0, 0, 0], [0, -0.46, 0], 0.016, { seg: 6 }), { color: 'marigold' });
        c.add(turn([[0, -0.76, 'marigold'], [0.075, -0.76], [0.05, -0.5, 'red'], [0.05, -0.45], [0, -0.44]], { seg: 12, round: 0.01 }), {});
    });
    tassel.position.set(0, floor + 1.69 + H, 0.99);
    p.toy(X, Z, (c) => c.add(rod([0, floor + 1.75 + H, -0.13], [0, floor + 1.7 + H, 1.0], 0.016, { seg: 6 }), { color: 'marigold' }), { seed });
    let ring = 0;
    let was = 0;
    p.onHonk = () => (ring = 1);
    p.tick((t, dt, near) => {
        if (near > 0.6 && was <= 0.6) ring = 1;
        was = near;
        ring *= Math.exp(-dt * 0.7);
        bell.rotation.z = Math.sin(t * 7) * 0.62 * ring;
        tassel.rotation.z = Math.sin(t * 1.7) * 0.1 + Math.sin(t * 6) * 0.22 * ring;
        tassel.rotation.x = Math.sin(t * 1.2 + 1) * 0.06;
    });

    // The class of today, in line and more or less in step.
    const kids = [
        { body: 'white', band: 'red', bun: true },
        { body: 'white', band: 'blue' },
        { body: 'white', band: 'green', topi: true },
        { body: 'white', band: 'rani', bun: true },
    ];
    kids.forEach((look, i) =>
        p.toy(
            -0.7 + i * 0.66,
            1.62 + (i % 2) * 0.14,
            (c) => {
                doll(c, { ...look, scale: 1.02 });
                c.add(block(0.2, 0.26, 0.13, 0.04), { color: ['orange', 'teal', 'rani', 'yellow'][i], at: [-0.17, 0.22, 0], rot: [0, Math.PI / 2, 0] });
            },
            { yaw: 0.12 - i * 0.08 }
        )
    );
    p.toy(3.75, -1.6, (c) => doll(c, { body: 'teal', band: 'yellow', bun: true, scale: 1.6, glasses: true, arms: [[0.2, 0.6, 0.1], [0.1, 0.2, 0.2]] }), { yaw: Math.PI + 0.3 });
    p.lamp(X, Z, [-1.02, floor + 0.85, 0.9], { size: 2, power: 0.7 }).lamp(X, Z, [1.02, floor + 0.85, 0.9], { size: 2, power: 0.7 }).lamp(X, Z, [0, floor + H + 0.7, 0.3], { size: 2.4, power: 0.6 });
    p.toy(-4.0, -3.4, (c) => palm(c, { h: 3.1 }));
    p.toy(-3.1, -4.4, (c) => tree(c, { h: 2.1, r: 0.7 }));
    p.toy(4.5, -3.5, (c) => ashoka(c, { h: 3 }));
    p.toy(3.9, -4.3, (c) => ashoka(c, { h: 2.3 }));
    p.toy(-1.9, -3.4, (c) => flag(c, { colour: 'orange', h: 2.4 }));
    p.toy(3.3, 2.1, (c) => marigolds(c, { n: 6, wide: 1.3 }));
    p.toy(-2.6, 2.4, (c) => bush(c, { r: 0.3 }));
    p.solid(X - 1.4, Z, 1.1).solid(X, Z, 1.2).solid(X + 1.4, Z, 1.1);
    p.hot(X, Z, [4.8, floor + H + 1.9, 2.2], 'school');
};
