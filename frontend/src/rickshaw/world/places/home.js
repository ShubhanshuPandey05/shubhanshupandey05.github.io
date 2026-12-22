import { block, lettering, slab, word } from '../kit';
import { part } from '../place';
import { ashoka, bush, cow, lamp, LAMP_AT, marigolds, palm, tree } from '../toys';

/*
 * Home: the driver's first name in letters taller than a house, standing along the
 * horizon. Each letter is a toy of its own on a spring: it drops in, wobbles when it is
 * touched, and rocks when the auto runs into it.
 */
export const SPAN = 15;
const WIDEST = 11.9; // the name always fills the same stretch of road
const X = 1.6; // and leaves room for the auto on its left
const LINE = -2.5;

export const region = 'hero';
export const drift = 0.2;
export const view = {
    wide: { x: 0, y: 1.0, z: -1.6, w: 15.7, h: 4.6, pitch: 12, yaw: 0, car: -5.65 },
    tall: { x: 0.28, y: 0.9, z: -1.6, w: 14.35, h: 5, pitch: 14, yaw: 0, car: -5.6 },
};

export const build = (p, { content }) => {
    const size = Math.min(4.2, WIDEST / lettering(content.name, 1).width);
    const { glyphs, width } = lettering(content.name, size);
    const letters = [];
    glyphs.forEach((g, i) => {
        const mid = X + g.x + g.w / 2 - width / 2;
        const rig = p.rig(mid, LINE, { seed: 0, up: -0.05 });
        const shift = (l) => l.map((v, j) => (j % 2 ? v : v - g.x - g.w / 2));
        const mesh = part(rig, (c) =>
            g.solids.forEach((s) => c.add(slab({ o: shift(s.o), h: s.h.map(shift) }, 0.66, { round: 0.075, steps: 3, face: 'red', side: 'maroon', back: 'red' }), { glow: 0.55 }))
        );
        const state = { mesh, tilt: 0, spin: 0, roll: 0, rollSpin: 0, drop: 0, i, x: mid };
        letters.push(state);
        p.solid(
            mid,
            LINE,
            Math.max(0.55, g.w * 0.42),
            (power) => {
                state.spin -= power;
                state.rollSpin += (i % 2 ? 1 : -1) * power * 0.4;
            },
            i
        );
        p.hot(mid, LINE, [g.w * 0.96, 2.5, 0.8], `letter:${i}`);
    });

    // Surname, in front of the road, on a wooden rail: tails (the y) hang over the front.
    const S = -0.45;
    p.toy(
        S,
        4.15,
        (c) => {
            const { parts, width } = word(content.last, 1.36, 0.34, { round: 0.035, steps: 2 });
            c.add(block(width + 0.3, 0.62, 0.3, 0.07), { at: [0, -0.32, -0.32], color: 'teak', wood: 1, gloss: 0.7 });
            parts.forEach((part) => c.add(part, { at: [0, 0.3, 0], color: 'white', glow: 0.22 }));
        },
        { seed: 0.2 }
    );
    p.solid(S, 4.15, 1.5);

    p.toy(-7.3, -4.4, (c) => palm(c, { h: 3.4, lean: 0.16 }));
    p.toy(-5.4, -5.4, (c) => palm(c, { h: 2.7, lean: 0.1 }));
    p.toy(8.5, -4.6, (c) => palm(c, { h: 3.1, lean: -0.18 }));
    p.toy(9.1, -3.2, (c) => ashoka(c));
    p.toy(-8.6, -3.3, (c) => tree(c));
    p.toy(-6.9, 2.6, (c) => bush(c, { r: 0.36 }));
    p.toy(-4.2, 2.2, (c) => marigolds(c, { n: 7, wide: 1.5 }));
    p.toy(-3.5, 3.5, (c) => bush(c, { r: 0.3, colour: 'forest' }));
    p.toy(5.9, 2.1, (c) => marigolds(c, { n: 7, wide: 1.5 }));
    p.toy(3.3, 2.25, (c) => cow(c), { yaw: 2.75 });
    p.solid(3.3, 2.25, 0.6);
    [
        [-4.6, -4.3],
        [8.3, -1.75],
    ].forEach(([x, z]) => {
        p.toy(x, z, (c) => lamp(c), { yaw: Math.PI / 2 });
        p.lamp(x, z, LAMP_AT, { yaw: Math.PI / 2, size: 3 });
        p.solid(x, z, 0.3);
    });
    [-1.6, 1.4, 4.4].forEach((x) => p.lamp(X + x, LINE, [0, 1.1, 0.2], { size: 7, power: 0.16, colour: '#ff5a3c' }));

    p.letters = {
        poke(i, power = 2.6) {
            const l = letters[i];
            if (!l) return;
            l.spin -= power;
            [i - 1, i + 1].forEach((k) => letters[k] && (letters[k].spin -= power * 0.35));
        },
        // 0: high in the sky, 1: landed. The intro moves this, letter by letter.
        fall(i, v) {
            if (letters[i]) letters[i].drop = 1 - v;
        },
        land(i) {
            if (letters[i]) letters[i].spin += (i % 2 ? 1 : -1) * 1.1;
        },
        count: letters.length,
    };

    p.tick((t, dt) => {
        letters.forEach((l) => {
            // A stiff spring back to upright, for falling over backward and for rolling.
            l.spin += (-l.tilt * 95 - l.spin * 5.5) * dt;
            l.tilt += l.spin * dt;
            l.rollSpin += (-l.roll * 80 - l.rollSpin * 5) * dt;
            l.roll += l.rollSpin * dt;
            const idle = Math.sin(t * 1.3 + l.i * 0.7) * 0.012;
            l.mesh.rotation.set(l.tilt + idle, 0, l.roll);
            l.mesh.position.y = l.drop * 16;
            l.mesh.visible = l.drop < 0.999;
        });
    });
};
