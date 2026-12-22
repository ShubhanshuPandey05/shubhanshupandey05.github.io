import { ball, block, fitWord, outline, place, rod, slab, turn } from '../kit';
import { part } from '../place';
import { ashoka, bush, door, flag, gear, marigolds, palm, tree, windowPane } from '../toys';

/*
 * A project the world has no toy for yet (added in the CMS) gets a workshop: a tower
 * turned on the lathe, whose bands, roof and gears come from the letters of its title, so
 * it is always the same tower for the same project and never the same for two.
 */
export const SPAN = 10;
export const view = {
    wide: { x: 0.35, y: 2.3, z: -2, w: 7.8, h: 5.8, pitch: 9, yaw: 4, car: -3.3 },
    tall: { x: 0.35, y: 2.1, z: -2, w: 6.8, h: 5.2, pitch: 10, yaw: 0, car: -2.8 },
};
export const close = {
    wide: { x: 0.6, y: 2.4, z: -2.4, w: 6, h: 5.4, pitch: 7, yaw: 14, car: -4.0 },
    tall: { x: 0.6, y: 2.3, z: -2.4, w: 6, h: 5.2, pitch: 8, yaw: 8, car: -3.4 },
};

const PAINTS = [
    ['teal', 'yellow', 'red'],
    ['blue', 'white', 'marigold'],
    ['rani', 'yellow', 'blue'],
    ['orange', 'white', 'teal'],
    ['violet', 'yellow', 'pink'],
    ['green', 'white', 'red'],
];

const dice = (text) => {
    let h = 2166136261;
    for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return () => {
        h = Math.imul(h ^ (h >>> 15), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    };
};

export const build = (p, { item }) => {
    const roll = dice(item.title);
    const [a, b, c3] = PAINTS[Math.floor(roll() * PAINTS.length)];
    const X = 0.9;
    const Z = -2.9;
    const tiers = 3 + Math.floor(roll() * 2);
    const seed = 0.3;
    let y = 0;
    let r = 1.35;
    const profile = [[0, -0.12, 'ink'], [r + 0.2, -0.12], [r + 0.2, 0.16, a]];
    const decks = [];
    for (let i = 0; i < tiers; i++) {
        const h = 0.95 + roll() * 0.25 - i * 0.06;
        const paint = [a, b, c3][i % 3];
        const next = r * (0.76 + roll() * 0.06);
        profile.push([r, y + 0.16, paint], [r * 0.95, y + 0.16 + h]);
        decks.push({ y: y + 0.16, h, r });
        y += h;
        profile.push([r * 1.1, y + 0.18, [b, c3, a][i % 3]], [r * 1.1, y + 0.34, paint]);
        y += 0.18;
        r = next;
    }
    const pointed = roll() > 0.5;
    if (pointed) profile.push([r * 1.05, y + 0.16, 'red'], [r * 0.4, y + 0.8], [0.1, y + 1.3, 'marigold'], [0.1, y + 1.4], [0, y + 1.5]);
    else profile.push([r, y + 0.16, 'marigold'], [r * 0.95, y + 0.5], [r * 0.7, y + 0.82], [r * 0.3, y + 1.0], [0.08, y + 1.04, 'red'], [0.08, y + 1.3], [0, y + 1.36]);
    p.toy(
        X,
        Z,
        (c) => {
            c.add(turn(profile, { seg: 40, round: 0.05 }));
            door(c, 0, 1.33, { w: 0.6, h: 0.82, colour: c3, frame: 'white' });
            decks.forEach((d, i) => {
                const n = i ? 3 : 2;
                for (let k = 0; k < n; k++) {
                    const ang = i ? (k - 1) * 0.72 : (k ? 1 : -1) * 0.82;
                    c.in(place([0, 0, 0], [0, ang, 0]), () => windowPane(c, 0, d.y + d.h * 0.32, d.r * 0.97, { w: 0.32, h: 0.4, colour: i % 2 ? 'yellow' : 'sky' }));
                }
            });
            // The board with the project's name.
            const name = fitWord(item.title, 0.6, 2.9, 0.12, { round: 0.02, steps: 1 });
            const wide = Math.min(3.3, name.width + 0.6);
            c.in(place([-2.7, 0, 1.0], [0, 0.22, 0]), () => {
                [-0.34, 0.34].forEach((u) => c.add(rod([wide * u, 0, -0.06], [wide * u, 2.2, -0.06], 0.055, { seg: 8 }), { color: 'wood', wood: 1 }));
                c.add(slab(outline.plate(wide, 0.92, 0.14, 5), 0.12, { round: 0.03, steps: 2 }), { color: b === 'white' ? 'red' : b, at: [0, 1.45, 0] });
                c.all(name.parts, { color: b === 'white' ? 'white' : 'ink', at: [0, 1.75, 0.1], glow: 0.8 });
            });
        },
        { seed }
    );
    decks.forEach((d) => p.lamp(X, Z, [0, d.y + d.h * 0.5, d.r + 0.3], { size: 2.6, power: 0.55 }));
    const rig = p.rig(X, Z, { seed });
    const wheels = Array.from({ length: 3 }, (_, i) => {
        const size = 0.62 - i * 0.13;
        const m = part(rig, (c) => gear(c, size, { teeth: 12 - i * 2, colour: ['yellow', 'orange', 'white'][i], hub: ['red', 'blue', 'rani'][i] }));
        m.position.set(1.75 + i * 0.55, 0.62 + i * 0.86, 0.5 - i * 0.2);
        return m;
    });
    p.toy(X, Z, (c) => wheels.forEach((m) => c.add(rod([m.position.x, m.position.y, -0.4], [m.position.x, m.position.y, m.position.z], 0.05, { seg: 8 }), { color: 'steel' })), { seed });
    p.toy(X, Z, (c) => c.add(block(0.24, 2.9, 0.24, 0.05), { color: 'ink', at: [2.3, 0, -0.35] }), { seed });
    const top = part(rig, (c) => {
        c.add(ball(0.22, 16), { color: 'yellow', glow: 2 });
        for (let i = 0; i < 6; i++) c.add(ball(0.07, 10), { color: i % 2 ? 'red' : 'blue', at: [Math.cos((i / 6) * Math.PI * 2) * 0.46, 0, Math.sin((i / 6) * Math.PI * 2) * 0.46] });
    });
    top.position.set(0, y + (pointed ? 1.75 : 1.6), 0);
    let push = 0;
    p.onHonk = () => (push = 6);
    let turnBy = 0;
    p.tick((t, dt) => {
        push *= Math.exp(-dt * 1.4);
        turnBy += dt * (0.8 + push);
        wheels.forEach((m, i) => (m.rotation.z = (i % 2 ? 1 : -1) * turnBy * (12 / (12 - i * 2)) + i * 0.2));
        top.rotation.y = turnBy;
        top.position.y = y + (pointed ? 1.75 : 1.6) + Math.sin(t * 1.6) * 0.06;
    });
    p.toy(-3.6, -3.9, (c) => ashoka(c, { h: 2.9 }));
    p.toy(4.6, -3.6, (c) => palm(c, { h: 3 }));
    p.toy(-4.6, -3.2, (c) => tree(c, { h: 1.9, r: 0.55 }));
    p.toy(4.2, -1.5, (c) => flag(c, { colour: 'red' }));
    p.toy(0.4, 2.3, (c) => marigolds(c, { n: 6, wide: 1.2 }));
    p.toy(3.2, 2.2, (c) => bush(c));
    p.solid(X, Z, 1.6).solid(X - 2.7, -1.9, 1.0);
    p.hot(X, Z, [3.4, y + 1.6, 3], p.id).hot(X - 2.7, -1.9, [3.2, 2.5, 0.5], p.id);
};
