import { doll } from '../auto';
import { ball, block, outline, slab, turn, word } from '../kit';
import { ashoka, bench, bush, lamp, LAMP_AT, marigolds, palm } from '../toys';

/*
 * Contact: the auto stand at the end of the road, where drivers wait for the next fare.
 * Every meter here says the same thing as the driver does: for hire.
 */
export const SPAN = 11;
export const view = {
    wide: { x: 0.6, y: 2.0, z: -2, w: 8.0, h: 5.0, pitch: 9, yaw: 3, car: -2.95 },
    tall: { x: 0.5, y: 1.8, z: -2, w: 7.0, h: 4.4, pitch: 10, yaw: 0, car: -2.7 },
};

export const build = (p, { auto }) => {
    const X = 0.9;
    const Z = -2.75;
    const seed = 0.25;
    p.toy(
        X,
        Z,
        (c) => {
            c.add(slab(outline.plate(5.4, 0.2, 0.08, 4), 2.3, { round: 0.05, steps: 2 }), { color: 'white', at: [0, -0.1, 0], gloss: 0.6 });
            [-2.4, 2.4].forEach((x) =>
                [-0.75, 0.75].forEach((z) =>
                    c.add(
                        turn(
                            [
                                [0, 0, 'ink'],
                                [0.17, 0],
                                [0.17, 0.16, 'yellow'],
                                [0.09, 0.3, 'red'],
                                [0.09, 1.2, 'white'],
                                [0.09, 1.45, 'red'],
                                [0.09, 2.5],
                                [0, 2.5],
                            ],
                            { seg: 14, round: 0.03 }
                        ),
                        { at: [x, 0.1, z] }
                    )
                )
            );
            // A pitched roof in two colours, and the board on top of it.
            for (let i = 0; i < 12; i++) {
                const w = 5.6 / 12;
                c.add(slab([[1.25, 0], [1.25, 0.1], [0, 0.72], [-1.25, 0.1], [-1.25, 0], [0, 0.6]], w * 0.995, { round: 0.02, steps: 1 }), { color: i % 2 ? 'yellow' : 'green', at: [-2.8 + w * (i + 0.5), 2.55, 0], rot: [0, Math.PI / 2, 0] });
            }
            c.add(slab(outline.plate(4.5, 1.12, 0.2, 6), 0.18, { round: 0.05, steps: 2, face: 'red', side: 'yellow', back: 'red' }), { at: [0, 3.18, 0.72] });
            const text = word('For hire', 0.88, 0.14, { round: 0.03, steps: 2, face: 'white', side: 'yellow', back: 'white' });
            c.all(text.parts, { at: [0, 3.5, 0.86], glow: 1.4 });
            c.add(block(4.4, 0.9, 0.1, 0.03), { color: 'teal', at: [0, 0.1, -0.85] });
        },
        { seed }
    );
    [-1.4, 0, 1.4].forEach((x) => p.lamp(X, Z, [x, 3.7, 1.1], { size: 3.6, power: 0.45, colour: '#ff8a4c' }));
    [-1.5, 1.5].forEach((x) => p.lamp(X, Z, [x, 2.3, 0.2], { size: 3.4, power: 0.6 }));

    // Two more autos, waiting their turn.
    const rig = p.rig(X, Z, { seed });
    [-1.25, 1.35].forEach((x, i) => {
        const g = auto.copy();
        g.scale.setScalar(1.12);
        g.position.set(x, 0.1, -0.05);
        g.rotation.y = i ? 0.06 : -0.05;
        rig.add(g);
    });
    // Bulbs round the board.
    const bulbs = [];
    for (let i = 0; i < 14; i++) bulbs.push([-2.12 + (i / 13) * 4.24, 4.22], [-2.12 + (i / 13) * 4.24, 3.26]);
    p.toy(X, Z, (c) => bulbs.forEach(([x, y]) => c.add(ball(0.05, 8), { color: 'yellow', at: [x, y, 0.83], glow: 3.4 })), { seed });

    p.toy(-2.5, -1.5, (c) => doll(c, { body: 'white', band: 'green', topi: true, scale: 1.6, arms: [[0.14, 0.66, -0.2], [0.2, 0.26, 0.14]] }), { yaw: -0.6 });
    p.toy(4.5, -1.55, (c) => bench(c, { colour: 'rani', w: 1.3 }), { yaw: -0.3 });
    p.toy(4.4, -1.65, (c) => doll(c, { body: 'indigo', band: 'yellow', turban: 'rani', scale: 1.4 }), { yaw: -2.0, up: 0.36 });
    p.toy(-3.6, -3.7, (c) => palm(c, { h: 3.1, lean: 0.14 }));
    p.toy(5.4, -3.4, (c) => palm(c, { h: 2.8, lean: -0.12 }));
    p.toy(-4.6, -3.2, (c) => ashoka(c, { h: 2.6 }));
    p.toy(-1.9, -1.35, (c) => lamp(c, { colour: 'red' }), { yaw: Math.PI / 2 });
    p.lamp(-1.9, -1.35, LAMP_AT, { yaw: Math.PI / 2, size: 2.6 });
    p.toy(0.4, 2.2, (c) => marigolds(c, { n: 7, wide: 1.5 }));
    p.toy(3.2, 2.3, (c) => bush(c));
    p.solid(X - 1.4, Z, 1.4).solid(X + 1.4, Z, 1.4);
    p.hot(X, Z, [5.4, 4.3, 2], 'contact');
};
