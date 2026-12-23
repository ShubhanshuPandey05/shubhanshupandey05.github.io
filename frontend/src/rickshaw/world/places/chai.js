import { doll } from '../auto';
import { ball, block, cyl, outline, place, rod, slab, tube, turn } from '../kit';
import { cotton } from '../material';
import { many } from '../place';
import { FACE } from '../signs';
import { ashoka, bench, bush, marigolds, palm, pot } from '../toys';

/*
 * Notes: the chai stall. Anything worth writing down was first said over a cup of tea, so
 * the notes live here. The board says ચા: chai, in Gujarati.
 */
export const SPAN = 8;
export const view = {
    wide: { x: 0.5, y: 1.9, z: -1.9, w: 7.3, h: 4.9, pitch: 9, yaw: 3, car: -2.45 },
    tall: { x: 0.4, y: 1.7, z: -1.9, w: 6.0, h: 4.2, pitch: 10, yaw: 0, car: -2.4 },
};

export const build = (p, { signs }) => {
    const X = 0.8;
    const Z = -2.5;
    const seed = 0.3;
    p.toy(
        X,
        Z,
        (c) => {
            // The cart: a counter on two wheels, four posts and a striped awning.
            c.add(block(3.0, 0.82, 1.1, 0.07), { color: 'blue', at: [0, 0.28, 0] });
            c.add(block(3.2, 0.1, 1.32, 0.04), { color: 'wood', wood: 1, at: [0, 1.08, 0] });
            for (let i = 0; i < 6; i++) c.add(slab(outline.plate(0.34, 0.5, 0.06, 3), 0.03, { round: 0.01, steps: 1 }), { color: ['yellow', 'rani', 'teal'][i % 3], at: [-1.2 + i * 0.48, 0.42, 0.56] });
            [-1.05, 1.05].forEach((x) =>
                c.add(turn([[0, -0.05, 'red'], [0.1, -0.05, 'yellow'], [0.34, -0.03, 'ink'], [0.42, -0.05], [0.42, 0.05], [0.34, 0.03, 'yellow'], [0.1, 0.05, 'red'], [0, 0.05]], { seg: 24, round: 0.02 }), { at: [x, 0.4, 0.66], rot: [Math.PI / 2, 0, 0] })
            );
            [-1.42, 1.42].forEach((x) => [-0.52, 0.52].forEach((z) => c.add(rod([x, 1.1, z], [x, 2.75, z], 0.05, { seg: 10 }), { color: 'red' })));
            for (let i = 0; i < 9; i++) {
                const w = 3.5 / 9;
                const x = -1.75 + w * (i + 0.5);
                c.add(slab([[0.95, 2.52], [0.9, 2.66], [-0.75, 3.12], [-0.85, 3.08], [-0.85, 2.98], [0.86, 2.5]], w * 0.99, { round: 0.02, steps: 1 }), { color: i % 2 ? 'white' : 'red', at: [x, 0, 0], rot: [0, -Math.PI / 2, 0] });
                c.add(slab(outline.disc(w / 2, 14).filter(([, y]) => y <= 0.001), 0.05, { round: 0.015, steps: 1 }), { color: i % 2 ? 'white' : 'red', at: [x, 2.52, 0.93] });
            }
            // Kettle, stove, jars and glasses.
            c.add(cyl(0.3, 0.12, { seg: 20 }), { color: 'ink', at: [-0.75, 1.17, 0.05] });
            c.add(turn([[0, 0, 'steel'], [0.22, 0], [0.32, 0.14], [0.3, 0.3], [0.16, 0.42], [0.16, 0.45], [0, 0.48], [0.04, 0.48, 'ink'], [0.05, 0.55], [0, 0.57]], { seg: 24, round: 0.03 }), { at: [-0.75, 1.29, 0.05] });
            c.add(tube([[-0.47, 1.42, 0.05], [-0.3, 1.5, 0.05], [-0.2, 1.68, 0.05]], 0.045, { seg: 10 }), { color: 'steel' });
            c.add(tube([[-0.98, 1.64, 0.05], [-0.75, 2.0, 0.05], [-0.52, 1.64, 0.05]], 0.028, { seg: 8 }), { color: 'ink' });
            [0.55, 0.86, 1.17].forEach((x, i) => {
                c.add(cyl(0.13, 0.32, { seg: 16 }), { color: ['orange', 'sky', 'pink'][i], at: [x, 1.17, -0.15] });
                c.add(cyl(0.14, 0.07, { seg: 16 }), { color: 'red', at: [x, 1.49, -0.15] });
            });
            [0.05, 0.27, 0.49].forEach((x) => c.add(cyl(0.055, 0.15, { top: 0.075, seg: 12 }), { color: 'orange', at: [x, 1.17, 0.42] }));
        },
        { seed }
    );
    p.toy(X - 0.2, Z - 0.75, (c) => doll(c, { body: 'yellow', band: 'red', topi: true, scale: 1.75, arms: [[0.24, 0.52, -0.2], [0.28, 0.42, 0.16]] }), { yaw: -1.7, up: 0.82 });
    const board = signs.paint(420, 300, 1.7, (ctx, w, h) => {
        ctx.fillStyle = '#e2186c';
        ctx.beginPath();
        ctx.roundRect(4, 4, w - 8, h - 8, 44);
        ctx.fill();
        ctx.strokeStyle = '#ffd02e';
        ctx.lineWidth = 12;
        ctx.stroke();
        ctx.fillStyle = '#fff7ea';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `210px ${FACE}`;
        ctx.fillText('ચા', w / 2, h / 2 + 12);
    });
    p.toy(X, Z, (c) => [-0.5, 0.5].forEach((x) => c.add(rod([x, 2.9, -0.2], [x, 3.4, -0.2], 0.04, { seg: 8 }), { color: 'ink' })), { seed });
    if (board) p.sign(X, Z, { ...board, glow: 0.9 }, place([0, 3.75, -0.14]), { seed });
    p.lamp(X, Z, [0, 3.7, 0.3], { size: 4, power: 0.5, colour: '#ff8ab8' }).lamp(X, Z, [-0.6, 2.3, 0.5], { size: 3.2, power: 0.7 }).lamp(X, Z, [0.8, 2.3, 0.5], { size: 3.2, power: 0.7 });

    const rig = p.rig(X, Z, { seed });
    const steam = many(rig, 9, (c) => c.add(ball(0.12, 12, 0.9), { color: 'white', gloss: 0 }), { cast: false, material: cotton() });
    p.tick((t) => {
        for (let i = 0; i < 9; i++) {
            const u = (t * 0.3 + i / 9) % 1;
            const s = Math.sin(Math.min(1, u * 1.25) * Math.PI);
            steam.set(i, -0.16 + Math.sin(u * 7 + i) * 0.1 + u * 0.15, 1.74 + u * 1.0, 0.1 + Math.cos(u * 6 + i) * 0.06, { s: Math.max(0, s) * (0.5 + u) });
        }
        steam.done();
    });

    p.toy(3.5, -1.55, (c) => bench(c, { colour: 'teal', w: 1.5 }), { yaw: -0.3 });
    p.toy(3.2, -1.68, (c) => {
        doll(c, { body: 'green', band: 'white', scale: 1.4, arms: [[0.24, 0.3, -0.12], [0.24, 0.3, 0.12]] });
        c.add(slab(outline.plate(0.5, 0.36, 0.02, 2), 0.02, { round: 0.006, steps: 1 }), { color: 'white', at: [0.42, 0.3, 0], rot: [0, Math.PI / 2, 0] });
    }, { yaw: -1.7, up: 0.36 });
    p.toy(3.85, -1.5, (c) => doll(c, { body: 'orange', band: 'yellow', bun: true, scale: 1.35 }), { yaw: -2.2, up: 0.36 });
    p.toy(-2.4, -3.2, (c) => palm(c, { h: 2.9 }));
    p.toy(4.5, -3.5, (c) => ashoka(c, { h: 2.8 }));
    p.toy(-1.45, -1.55, (c) => pot(c, { colour: 'rani' }));
    p.toy(1.4, 2.1, (c) => marigolds(c));
    p.toy(3.4, 2.2, (c) => bush(c));
    p.solid(X, Z, 1.7);
    p.hot(X, Z, [3.4, 3.9, 1.6], 'notes');
};
