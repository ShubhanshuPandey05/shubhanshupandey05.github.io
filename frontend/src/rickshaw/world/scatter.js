import { BufferAttribute, BufferGeometry, MeshPhysicalMaterial, Mesh } from 'three';
import { doll } from './auto';
import { Place } from './place';
import { ashoka, bench, bush, cow, flag, hill, house, lamp, LAMP_AT, marigolds, palm, pot, tree } from './toys';
import { ball, block, cyl, rod, roughly, turn } from './kit';

/*
 * Everything between the places: villages, groves, hills and people on both sides of the
 * road, all the way to the two ends of the axle. It is packed into a dozen slices, like
 * an orange, so only the slices in view are drawn.
 */
const SLICES = 12;

const random = (seed) => {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const WALLS = ['pink', 'yellow', 'mint', 'sky', 'orange', 'white', 'lime', 'peach'];
const DOORS = ['blue', 'red', 'teal', 'rani', 'violet'];
const PEOPLE = [
    { body: 'rani', band: 'yellow', bun: true },
    { body: 'blue', band: 'white' },
    { body: 'orange', band: 'white', turban: 'red' },
    { body: 'green', band: 'yellow', topi: true },
    { body: 'violet', band: 'pink', bun: true },
    { body: 'yellow', band: 'red' },
];

const windmill = (c) => {
    c.add(turn([[0, 0, 'white'], [0.42, 0], [0.26, 1.7, 'red'], [0.34, 1.74], [0.02, 2.2], [0, 2.2]], { seg: 20, round: 0.04 }));
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        c.add(rod([0, 1.72, 0.36], [Math.cos(a) * 1.0, 1.72 + Math.sin(a) * 1.0, 0.36], 0.04, { seg: 6 }), { color: 'wood' });
        c.add(block(0.62, 0.02, 0.24, 0.008), { color: i % 2 ? 'yellow' : 'red', at: [Math.cos(a) * 0.68, 1.72 + Math.sin(a) * 0.68, 0.38], rot: [Math.PI / 2, a, 0, 'YXZ'] });
    }
    c.add(ball(0.09, 10), { color: 'marigold', at: [0, 1.72, 0.42] });
};
const well = (c) => {
    c.add(turn([[0, 0, 'white'], [0.46, 0], [0.46, 0.42, 'red'], [0.5, 0.42], [0.5, 0.52], [0.36, 0.52, 'sky'], [0.36, 0.4], [0, 0.4]], { seg: 24, round: 0.03 }));
    [-0.42, 0.42].forEach((x) => c.add(rod([x, 0.4, 0], [x, 1.2, 0], 0.045, { seg: 8 }), { color: 'wood' }));
    c.add(rod([-0.5, 1.15, 0], [0.5, 1.15, 0], 0.04, { seg: 8 }), { color: 'wood' });
    c.add(cyl(0.1, 0.16, { top: 0.12, seg: 12 }), { color: 'blue', at: [0, 0.72, 0] });
    c.add(rod([0, 0.88, 0], [0, 1.15, 0], 0.012, { seg: 5 }), { color: 'white' });
};
// Diya lamps on a turned stand; they matter at night.
const lamps = (c) => {
    c.add(turn([[0, 0, 'marigold'], [0.24, 0], [0.08, 0.12], [0.06, 0.8], [0.22, 0.88], [0.05, 0.94], [0.04, 1.3], [0.15, 1.36], [0, 1.44]], { seg: 16, round: 0.02 }));
    for (let i = 0; i < 5; i++) c.add(ball(0.045, 8, 1.4), { color: 'yellow', at: [Math.cos(i * 1.26) * 0.19, 0.95, Math.sin(i * 1.26) * 0.19], glow: 4 });
};

export const scatter = (R, route, firstIndex) => {
    const rnd = random(20261222);
    const pick = (list) => list[Math.floor(rnd() * list.length)];
    const quarter = (Math.PI / 2) * R;
    const slices = Array.from({ length: SLICES }, (_, i) => {
        const p = new Place(R, ((i + 0.5) / SLICES) * Math.PI * 2, `slice:${i}`, firstIndex);
        p.always = true;
        p.wide = true;
        p.reach = (Math.PI * R) / SLICES + 1;
        return p;
    });
    const wide = (Math.PI * 2 * R) / SLICES;
    const taken = [];
    // Places keep their stretch of roadside; scenery starts behind them.
    const free = (a, z, r) => {
        const b = z / R;
        const v = [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)];
        for (const [o, or] of taken) {
            const d = Math.acos(Math.min(1, v[0] * o[0] + v[1] * o[1] + v[2] * o[2])) * R;
            if (d < r + or) return null;
        }
        taken.push([v, r]);
        return true;
    };
    // The page's words stand in the sky to the left of the parked auto: nothing tall there.
    const words = route.stops.flatMap((s) => {
        const kind = s.make.region || 'stop';
        if (kind === 'stop') return [{ a: s.angle - 3.4 / R, half: 1.4 / R, most: 2.0 }];
        if (kind === 'read') return [{ a: s.angle - 6 / R, half: 2.6 / R, most: 1.1 }];
        return [];
    });
    const covers = (a, z, high) => {
        const seen = high - (z * z) / (2 * R); // the ground falls away behind the road
        return z < 0 && words.some((w) => seen > w.most && Math.abs(Math.atan2(Math.sin(a - w.a), Math.cos(a - w.a))) < w.half);
    };
    const put = (z, r, fn, { yaw = 0, solid = r, halo = null, tries = 12, high = 1 } = {}) => {
        for (let k = 0; k < tries; k++) {
            const i = Math.floor(rnd() * SLICES);
            // Slices narrow toward the ends of the axle.
            const narrow = Math.max(0.05, Math.cos(z / R));
            const u = rnd() - 0.5;
            const a = slices[i].a + (u * wide) / R;
            if (r * 1.1 > wide * narrow * SLICES * 0.5 || covers(a, z, high) || !free(a, z, r)) continue;
            const x = (a - slices[i].a) * R;
            slices[i].toy(x, z, (c) => roughly(() => fn(c)), { yaw });
            if (solid) slices[i].solid(x, z, solid);
            if (halo) slices[i].lamp(x, z, halo.at, { yaw, ...halo });
            return;
        }
    };
    const between = (lo, hi) => lo + rnd() * (hi - lo);
    const side = () => (rnd() < 0.5 ? -1 : 1);
    // Behind the places the ground starts further back than in front of the road.
    const far = (lo, hi) => {
        const s = side();
        return s < 0 ? -between(Math.max(lo, 5.4), hi) : between(lo, hi);
    };
    // Tall things stay clear of the camera's line to the road; low ones may come close.
    const tall = (lo, hi) => {
        const s = side();
        return s < 0 ? -between(Math.max(lo, 5.8), hi) : between(12, hi);
    };
    // Nothing grows into the name.
    const home = route.stops[0];
    [-3.5, -0.5, 2.5, 5.5, 8.5].forEach((x) => {
        const a = home.angle + x / R;
        const b = -7.4 / R;
        taken.push([[Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)], 2.6]);
    });
    const density = R / 20;
    const times = (n) => Math.round(n * density * density);

    for (let i = 0; i < times(15); i++) put(tall(8, quarter * 0.86), 1.5, (c) => hill(c, { r: between(1.2, 2.1), bands: rnd() < 0.5 ? ['green', 'lime', 'green', 'forest'] : ['forest', 'green', 'lime', 'yellow'] }), { solid: 1.6, high: 2 });
    for (let i = 0; i < times(26); i++) {
        const look = { wall: pick(WALLS), doorway: pick(DOORS), awning: pick(['red', 'yellow', 'teal', 'orange']), w: between(1.3, 1.9), h: between(1.2, 1.7), floors: rnd() < 0.35 ? 2 : 1 };
        if (look.floors > 1) look.h += 0.8;
        put(tall(6.4, quarter * 0.8), 1.35, (c) => house(c, look), { yaw: between(-0.5, 0.5), high: look.h + 1, halo: { at: [look.w * 0.24, 0.6, 0.85], size: 2, power: 0.7 } });
    }
    for (let i = 0; i < times(4); i++) put(tall(6.5, quarter * 0.7), 1.2, windmill, { yaw: between(-0.4, 0.4), solid: 0.7, high: 2.9 });
    for (let i = 0; i < times(4); i++) put(tall(6, quarter * 0.7), 0.9, well, { solid: 0.7 });
    for (let i = 0; i < times(9); i++) put(tall(5.8, quarter * 0.86), 0.6, lamps, { solid: 0.3, high: 1.5, halo: { at: [0, 1.0, 0], size: 2.6, power: 0.9, colour: '#ffb03a' } });
    for (let i = 0; i < times(46); i++) put(tall(6, quarter * 0.92), 0.75, (c) => palm(c, { h: between(1.8, 3), lean: between(-0.16, 0.16), leaves: 7, parts: 5, notches: 4 }), { solid: 0.35, yaw: between(0, 6), high: 3.2 });
    for (let i = 0; i < times(56); i++) put(tall(5.8, quarter * 0.94), 0.62, (c) => tree(c, { h: between(1.1, 1.9), r: between(0.4, 0.62), colours: pick([['green', 'lime', 'yellow'], ['forest', 'green', 'lime'], ['orange', 'marigold', 'yellow'], ['green', 'lime']]) }), { solid: 0.35, high: 2.5 });
    for (let i = 0; i < times(48); i++) put(tall(5.8, quarter * 0.92), 0.52, (c) => ashoka(c, { h: between(1.6, 2.8), r: between(0.3, 0.42) }), { solid: 0.35, high: 2.7 });
    for (let i = 0; i < times(12); i++) put(tall(5.8, quarter * 0.7), 0.8, (c) => cow(c, { patch: pick(['teak', 'walnut', 'ink']) }), { yaw: between(0, 6), solid: 0.6 });
    for (let i = 0; i < times(26); i++) {
        const who = pick(PEOPLE);
        put(tall(5.6, quarter * 0.7), 0.5, (c) => doll(c, { ...who, scale: between(1.2, 1.6) }), { yaw: between(0, 6), solid: 0.4 });
    }
    for (let i = 0; i < times(8); i++) put(tall(5.8, quarter * 0.7), 0.7, (c) => bench(c, { colour: pick(['teal', 'red', 'blue']) }), { yaw: between(-1, 1) });
    for (let i = 0; i < times(10); i++) put(tall(5.8, quarter * 0.8), 0.4, (c) => flag(c, { colour: pick(['red', 'orange', 'rani', 'teal']), h: between(1.3, 2) }), { solid: 0.2, high: 2 });
    for (let i = 0; i < times(16); i++) put(tall(5.8, quarter * 0.8), 0.45, (c) => lamp(c, { colour: pick(['indigo', 'red', 'teal']) }), { yaw: Math.PI / 2, solid: 0.25, high: 2.3, halo: { at: LAMP_AT, size: 2.8, power: 1 } });
    for (let i = 0; i < times(60); i++) put(far(3.5, quarter * 0.95), 0.45, (c) => bush(c, { r: between(0.24, 0.42), colour: pick(['green', 'forest']) }), { solid: 0 });
    for (let i = 0; i < times(30); i++) put(far(3.5, quarter * 0.9), 0.5, (c) => marigolds(c, { n: 5 }), { solid: 0 });
    for (let i = 0; i < times(12); i++) put(far(3.6, quarter * 0.8), 0.3, (c) => pot(c, { colour: pick(['orange', 'rani', 'blue']) }), { solid: 0.2 });
    return slices;
};

// Surat cuts most of the world's diamonds, so the end of the axle that faces you is one.
export const makeDiamond = (R) => {
    const pos = [];
    const n = 8;
    const ring = (r, z, turnBy = 0) => Array.from({ length: n }, (_, i) => [Math.cos(((i + turnBy) / n) * Math.PI * 2) * r, Math.sin(((i + turnBy) / n) * Math.PI * 2) * r, z]);
    const table = ring(0.62, 0.92);
    const star = ring(0.98, 0.72, 0.5);
    const girdle = ring(1.32, 0.42);
    const belt = ring(1.32, 0.34, 0.5);
    const low = [0, 0, -0.9];
    const tri = (a, b, c) => pos.push(...a, ...b, ...c);
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const h = (i + n - 1) % n;
        tri([0, 0, 0.92], table[i], table[j]);
        tri(table[i], star[i], table[j]);
        tri(table[i], girdle[i], star[i]);
        tri(table[i], star[h], girdle[i]);
        tri(star[i], girdle[i], belt[i]);
        tri(star[i], belt[i], girdle[j]);
        tri(girdle[i], low, belt[i]);
        tri(belt[i], low, girdle[j]);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.computeVertexNormals();
    const tints = [
        [0.72, 0.92, 1],
        [1, 1, 1],
        [0.5, 0.82, 1],
        [1, 0.86, 0.94],
        [0.84, 0.96, 1],
        [0.62, 0.7, 1],
        [1, 0.97, 0.8],
    ];
    const col = [];
    for (let f = 0; f < pos.length / 9; f++) for (let k = 0; k < 3; k++) col.push(...tints[(f * 5 + (f >> 2)) % tints.length]);
    g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    const m = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.04, metalness: 0.55, flatShading: true, clearcoat: 1, envMapIntensity: 1.5 });
    const mesh = new Mesh(g, m);
    mesh.position.set(0, 0, R + 1.0);
    mesh.scale.setScalar(1.5);
    return mesh;
};
