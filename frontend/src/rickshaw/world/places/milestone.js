import { doll } from '../auto';
import { block, cyl, outline, place, rod, slab, turn } from '../kit';
import { FACE, PLAIN, breakLines, fit } from '../signs';
import { ashoka, bench, bush, cow, flag, house, lamp, LAMP_AT, marigolds, palm, pot, tree } from '../toys';

/*
 * Experience: every job is a milestone, painted yellow and white like the ones beside an
 * Indian highway. The stone says where, the plaque underneath says when.
 */
export const SPAN = 6;
export const drift = 0.35;
export const beam = 0.3; // the headlight is dipped, or the stone cannot be read
export const region = 'read'; // long texts: the auto stays out of the left column
export const view = {
    wide: { x: 0.05, y: 1.85, z: -1.9, w: 7.1, h: 4.7, pitch: 8, yaw: 3, car: -1.55 },
    tall: { x: 0.2, y: 1.55, z: -1.9, w: 5.8, h: 3.9, pitch: 9, yaw: 0, car: -2.1 },
};

const STONE_W = 2.25;
const STONE_H = 3.0;

const stoneOutline = () => {
    const pts = [
        [STONE_W / 2, 0],
        [STONE_W / 2, STONE_H - STONE_W / 2],
    ];
    for (let i = 1; i < 18; i++) {
        const a = (i / 18) * Math.PI;
        pts.push([(Math.cos(a) * STONE_W) / 2, STONE_H - STONE_W / 2 + (Math.sin(a) * STONE_W) / 2]);
    }
    pts.push([-STONE_W / 2, STONE_H - STONE_W / 2], [-STONE_W / 2, 0]);
    return pts;
};

const year = (s) => String(s || '').match(/\d{4}/)?.[0] || '';

export const build = (p, { item, index, signs }) => {
    const X = 0.75;
    const Z = -2.15;
    const seed = 0.25;
    const top = STONE_H - STONE_W / 2;
    const line = 1.72; // where the yellow meets the white
    p.toy(
        X,
        Z,
        (c) => {
            c.add(slab(stoneOutline(), 0.62, { round: 0.09, steps: 3, face: 'white', side: 'white' }));
            // The yellow cap: the same outline, a hair larger, from the line up.
            const capped = stoneOutline().filter(([, y]) => y >= top - 0.001);
            const grow = capped.map(([x, y]) => [x * 1.018, top + (y - top) * 1.018]);
            c.add(slab([[(STONE_W / 2) * 1.018, line], ...grow, [(-STONE_W / 2) * 1.018, line]], 0.645, { round: 0.09, steps: 3 }), { color: 'yellow' });
            c.add(block(STONE_W * 1.022, 0.085, 0.66, 0.02), { color: 'ink', at: [0, line - 0.05, 0] });
            c.add(block(STONE_W + 0.5, 0.3, 1.05, 0.06), { color: 'grey', at: [0, -0.14, 0], gloss: 0.4 });
            c.add(block(STONE_W + 0.2, 0.16, 0.82, 0.05), { color: 'white', at: [0, 0.12, 0] });
        },
        { seed }
    );
    const tall = 2.62;
    const face = signs.paint(520, Math.round((520 * tall) / (STONE_W * 0.97)), STONE_W * 0.97, (ctx, w, h) => {
        const at = (y) => h * (1 - y / tall); // height on the stone → pixels
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#27121d';
        // On the yellow: the years. On the white: the company, then the town.
        const from = year(item.start);
        const to = /present|now|current/i.test(item.end || '') ? 'now' : year(item.end);
        const years = from && to && from !== to ? [from, `to ${to}`] : [from || to || ''];
        const px = years.length > 1 ? 88 : 104;
        ctx.font = `${px}px ${FACE}`;
        years.forEach((l, i) => ctx.fillText(l, w / 2, at(years.length > 1 ? 2.4 - i * 0.37 : 2.2)));
        const lines = breakLines(item.company, 2);
        const size = Math.min(...lines.map((l) => fit(ctx, l, FACE, lines.length > 1 ? 96 : 112, w * 0.9)));
        ctx.font = `${size}px ${FACE}`;
        ctx.fillStyle = '#c4200f';
        lines.forEach((l, i) => ctx.fillText(l, w / 2, at(lines.length > 1 ? 1.2 : 1.02) + i * size * 1.0));
        ctx.fillStyle = '#27121d';
        const spot = String(item.place || '').split(',')[0];
        ctx.font = `750 ${fit(ctx, spot, PLAIN, 48, w * 0.8, 750)}px ${PLAIN}`;
        ctx.fillText(spot, w / 2, at(0.42));
    });
    if (face) p.sign(X, Z, { ...face, gloss: 0.8, glow: 0.5 }, place([0, tall / 2, 0.335]), { seed });
    // The glow stands behind the stone: in front of it, it would veil the lettering.
    p.lamp(X, Z, [0, 1.5, -0.8], { size: 6.5, power: 0.75, colour: '#ffcf85' });
    p.solid(X, Z, 1.3);

    // A little scene of its own beside each stone.
    const scene = index % 4;
    if (scene === 0) {
        // Remote work: a laptop, a headset and a cup of chai under a tree.
        p.toy(2.95, -1.9, (c) => {
            c.add(block(1.1, 0.08, 0.6, 0.03), { color: 'wood', wood: 1, at: [0, 0.46, 0] });
            [-0.45, 0.45].forEach((x) => c.add(rod([x, 0, 0], [x, 0.48, 0], 0.045, { seg: 8 }), { color: 'red' }));
            c.add(block(0.42, 0.03, 0.28, 0.01), { color: 'steel', at: [0, 0.54, 0] });
            c.add(slab(outline.plate(0.42, 0.26, 0.03, 3), 0.03, { round: 0.01, steps: 1 }), { color: 'indigo', at: [0, 0.56, 0.14], rot: [0.3, 0, 0] });
            c.add(cyl(0.05, 0.1, { top: 0.065, seg: 12 }), { color: 'orange', at: [0.4, 0.54, 0.02] });
        });
        p.toy(2.95, -2.6, (c) => doll(c, { body: 'blue', band: 'white', quiff: true, glasses: true, scale: 1.75 }), { yaw: -Math.PI / 2, up: 0.2 });
        p.toy(4.1, -3.0, (c) => tree(c, { h: 2.4, r: 0.75 }));
        p.toy(-2.4, -3.2, (c) => palm(c, { h: 2.9 }));
    } else if (scene === 1) {
        // Working for oneself: a small house with its door open.
        p.toy(3.3, -3.1, (c) => house(c, { wall: 'pink', trim: 'white', doorway: 'teal', awning: 'yellow', h: 1.7, w: 1.7 }), { yaw: -0.25 });
        p.lamp(3.3, -3.1, [0.4, 0.6, 0.8], { size: 1.8, power: 0.8 });
        p.toy(2.35, -1.5, (c) => pot(c));
        p.toy(-2.3, -3.0, (c) => ashoka(c, { h: 2.8 }));
        p.toy(-3.0, -2.6, (c) => ashoka(c, { h: 2.2 }));
    } else if (scene === 2) {
        p.toy(3.0, -1.7, (c) => bench(c, { colour: 'teal', w: 1.4 }), { yaw: -0.15 });
        p.toy(2.7, -1.85, (c) => doll(c, { body: 'green', band: 'yellow', turban: 'red', scale: 1.4 }), { yaw: -1.2, up: 0.36 });
        p.toy(3.3, -1.8, (c) => doll(c, { body: 'rani', band: 'white', bun: true, scale: 1.35 }), { yaw: -1.9, up: 0.36 });
        p.toy(4.0, -3.0, (c) => tree(c, { h: 2.5, r: 0.8, colours: ['green', 'green', 'lime'] }));
        p.toy(-2.4, -3.1, (c) => palm(c, { h: 2.7, lean: -0.12 }));
    } else {
        p.toy(3.0, -1.9, (c) => cow(c, { patch: 'walnut' }), { yaw: 2.7 });
        p.toy(4.0, -3.1, (c) => {
            // A haystack with its pole.
            c.add(turn([[0, 0, 'marigold'], [0.75, 0], [0.8, 0.4, 'yellow'], [0.6, 0.95, 'marigold'], [0.3, 1.35], [0, 1.45]], { seg: 22, round: 0.12 }), { gloss: 0.2, wood: 0.6 });
            c.add(rod([0, 1.2, 0], [0, 1.8, 0], 0.03, { seg: 6 }), { color: 'teak' });
        });
        p.toy(-2.3, -3.0, (c) => flag(c, { colour: 'teal', h: 2.2 }));
        p.toy(-2.9, -2.8, (c) => tree(c, { h: 1.7 }));
    }
    p.toy(1.8, 1.9, (c) => (index % 2 ? marigolds(c) : bush(c, { r: 0.3 })));
    p.toy(-1.0, -1.45, (c) => lamp(c, { colour: ['blue', 'red', 'teal', 'rani'][scene] }), { yaw: Math.PI / 2 });
    p.lamp(-1.0, -1.45, LAMP_AT, { yaw: Math.PI / 2, size: 2.6 });
    p.hot(X, Z, [STONE_W, STONE_H, 0.8], p.id);
};
