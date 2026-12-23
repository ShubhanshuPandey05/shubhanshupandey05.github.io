import { ball, bent, block, cap, cyl, moved, outline, place, rod, slab, tube, turn } from './kit';

/*
 * The toy box: small things that stand around on the planet. Each one builds itself in a
 * crate around its own origin, standing on y = 0.
 */
const TAU = Math.PI * 2;

const LEAF = [];
const leaf = (long, wide, droop, notches = 7) => {
    const key = `${long},${wide},${droop},${notches}`;
    const known = LEAF.find((l) => l.key === key);
    if (known) return known.part;
    // A frond cut from thin board (notched along both edges), laid flat, then bent.
    const pts = [];
    const n = notches;
    for (let i = 0; i <= n; i++) {
        const u = i / n;
        const w = wide * Math.sin(Math.pow(u, 0.7) * Math.PI * 0.96 + 0.06);
        pts.push([u * long, w]);
        if (i < n) pts.push([(u + 0.55 / n) * long, w * 0.66]);
    }
    const back = pts.map(([x, y]) => [x, -y]).reverse();
    const flat = moved(slab([...pts, ...back], 0.05, { round: 0.016, steps: 1, crease: 0.4 }), place([0, 0, 0], [-Math.PI / 2, 0, 0]));
    const part = bent(flat, (x) => 0.34 * x - droop * x * x);
    LEAF.push({ key, part });
    return part;
};

export const palm = (c, { h = 2.4, lean = 0.12, leaves = 9, colour = 'green', parts = 7, notches = 7 } = {}) => {
    let x = 0;
    for (let i = 0; i < parts; i++) {
        const u = i / parts;
        const r0 = 0.15 - u * 0.055;
        const step = h / parts;
        c.add(
            turn(
                [
                    [0, 0, i % 2 ? 'wood' : 'teak'],
                    [r0, 0],
                    [r0 * 0.8, step * 0.94],
                    [0, step],
                ],
                { seg: 14, round: 0.025 }
            ),
            { at: [x, u * h, 0], rot: [0, 0, -lean * u], wood: 0.8, gloss: 0.7, sway: 0.25 }
        );
        x += Math.sin(lean * u) * step;
    }
    const top = [x, h - 0.02, 0];
    for (let i = 0; i < leaves; i++) {
        const a = (i / leaves) * TAU + 0.3;
        const low = i % 2;
        c.add(leaf(low ? 1.35 : 1.12, 0.17, low ? 0.62 : 0.4, notches), { color: low ? colour : 'lime', at: top, rot: [0, a, 0], sway: 0.8, gloss: 0.12 });
    }
    [0, 1, 2].forEach((i) => c.add(ball(0.1, 12), { color: 'walnut', at: [x + Math.cos(i * 2.1) * 0.13, h - 0.1, Math.sin(i * 2.1) * 0.13], sway: 0.25 }));
};

// The turned tree: a dowel and two or three painted beads.
export const tree = (c, { h = 1.7, colours = ['green', 'lime', 'yellow'], r = 0.55 } = {}) => {
    c.add(turn([[0, 0, 'wood'], [0.1, 0], [0.07, h * 0.5], [0, h * 0.5]], { seg: 12, round: 0.02 }), { wood: 0.8, gloss: 0.7 });
    let y = h * 0.36;
    colours.forEach((color, i) => {
        const size = r * (1 - i * 0.27);
        c.add(ball(size, 20, 0.86), { color, at: [0, y + size * 0.86, 0], sway: 0.5 });
        y += size * 1.24;
    });
};

// The ashoka trees that line every Indian avenue: tall, narrow, ringed on the lathe.
export const ashoka = (c, { h = 2.6, r = 0.42, a = 'green', b = 'forest' } = {}) => {
    const rings = 7;
    const profile = [[0, 0.3, b]];
    for (let i = 0; i < rings; i++) {
        const u = i / rings;
        const wide = r * (1 - u * 0.82) * (i ? 1 : 0.92);
        const y = 0.3 + u * (h - 0.3);
        profile.push([wide, y + 0.03, i % 2 ? a : b], [wide * 0.86, y + (h - 0.3) / rings - 0.02]);
    }
    profile.push([0, h]);
    c.add(turn([[0, 0, 'wood'], [0.08, 0], [0.08, 0.34], [0, 0.34]], { seg: 10, round: 0.02 }), { wood: 0.8 });
    c.add(turn(profile, { seg: 18, round: 0.045 }), { sway: 0.45 });
};

export const bush = (c, { r = 0.34, colour = 'green', flowers = ['rani', 'yellow', 'white'] } = {}) => {
    c.add(cap(r, 1.75, { seg: 18, squash: 0.92 }), { color: colour, at: [0, r * 0.12, 0], sway: 0.3 });
    c.add(cap(r * 0.7, 1.75, { seg: 16, squash: 0.92 }), { color: colour, at: [r * 0.78, r * 0.08, r * 0.12], sway: 0.3 });
    flowers.forEach((color, i) => {
        const a = i * 2.3 + 0.4;
        c.add(ball(0.055, 8), { color, at: [Math.cos(a) * r * 0.62, r * 0.86 - (i % 2) * 0.07, Math.sin(a) * r * 0.5 + 0.06], sway: 0.3 });
    });
};

export const marigolds = (c, { n = 5, wide = 0.9 } = {}) => {
    for (let i = 0; i < n; i++) {
        const x = (i / (n - 1) - 0.5) * wide;
        const h = 0.24 + ((i * 7) % 3) * 0.06;
        c.add(rod([x, 0, 0], [x, h, 0], 0.018, { seg: 6 }), { color: 'green', sway: 1 });
        c.add(ball(0.085, 10, 0.75), { color: i % 2 ? 'orange' : 'marigold', at: [x, h, 0], gloss: 0.5, sway: 1 });
    }
};

// A street lamp; its halo is registered by the place that puts it there.
export const LAMP_AT = [0.42, 2.02, 0];
export const lamp = (c, { colour = 'indigo' } = {}) => {
    c.add(
        turn(
            [
                [0, 0, colour],
                [0.17, 0],
                [0.17, 0.09, 'yellow'],
                [0.11, 0.16, colour],
                [0.05, 0.26],
                [0.045, 1.05, 'white'],
                [0.045, 1.16, colour],
                [0.036, 2.1],
                [0, 2.12],
            ],
            { seg: 12, round: 0.02 }
        )
    );
    c.add(tube([[0, 2.0, 0], [0.1, 2.2, 0], [0.3, 2.24, 0], [0.42, 2.14, 0]], 0.028, { seg: 8 }), { color: colour });
    c.add(cap(0.16, 1.35, { seg: 16, squash: 0.8 }), { color: colour, at: [0.42, 2.02, 0] });
    c.add(ball(0.1, 14), { color: 'yellow', at: LAMP_AT, glow: 4 });
};

export const windowPane = (c, x, y, z, { w = 0.26, h = 0.34, frame = 'white', glow = 2.4, arch = true, yaw = 0, colour = 'sky' } = {}) => {
    c.in(place([x, y, z], [0, yaw, 0]), () => {
        const r = arch ? [w / 2, w / 2, 0.02, 0.02] : 0.03;
        c.add(slab(outline.plate(w + 0.08, h + 0.07, arch ? [w / 2 + 0.04, w / 2 + 0.04, 0.03, 0.03] : 0.04, 5), 0.05, { round: 0.015, steps: 1 }), { color: frame, at: [0, -0.035, 0] });
        c.add(slab(outline.plate(w, h, r, 5), 0.03, { round: 0.008, steps: 1 }), { color: colour, at: [0, 0, 0.022], glow });
    });
};

export const door = (c, x, z, { w = 0.44, h = 0.78, colour = 'blue', frame = 'yellow' } = {}) => {
    c.add(slab(outline.plate(w + 0.12, h + 0.07, [w / 2, w / 2, 0.01, 0.01], 6), 0.06, { round: 0.02, steps: 1 }), { color: frame, at: [x, 0, z] });
    c.add(slab(outline.plate(w, h, [w / 2 - 0.02, w / 2 - 0.02, 0.01, 0.01], 6), 0.05, { round: 0.012, steps: 1 }), { color: colour, at: [x, 0, z + 0.028] });
    c.add(rod([x, 0.03, z + 0.056], [x, h - 0.05, z + 0.056], 0.008, { seg: 5 }), { color: 'ink' });
    [-1, 1].forEach((s) => c.add(ball(0.024, 8), { color: 'marigold', at: [x + s * 0.06, h * 0.45, z + 0.062] }));
};

// A small-town house: painted walls, a terrace with a parapet, a black water tank.
export const house = (c, { w = 1.5, h = 1.5, d = 1.1, wall = 'pink', trim = 'white', doorway = 'blue', tank = true, floors = 1, awning = 'red' } = {}) => {
    c.add(block(w, h, d, 0.06), { color: wall });
    c.add(block(w + 0.14, 0.11, d + 0.14, 0.035), { color: trim, at: [0, h - 0.05, 0] });
    [-1, 1].forEach((s) => {
        c.add(block(w + 0.02, 0.18, 0.07, 0.02), { color: wall, at: [0, h + 0.05, (s * d) / 2] });
        c.add(block(0.07, 0.18, d, 0.02), { color: wall, at: [(s * w) / 2, h + 0.05, 0] });
    });
    c.add(block(w + 0.18, 0.1, d + 0.2, 0.03), { color: trim, at: [0, -0.02, 0] });
    door(c, -w * 0.22, d / 2, { colour: doorway });
    windowPane(c, w * 0.24, 0.42, d / 2 + 0.005);
    for (let f = 1; f < floors; f++) {
        c.add(block(w + 0.06, 0.06, d + 0.06, 0.02), { color: trim, at: [0, (h / floors) * f, 0] });
        [-0.27, 0.05, 0.32].forEach((u) => windowPane(c, w * u, (h / floors) * f + 0.2, d / 2 + 0.005, { w: 0.22, h: 0.28 }));
    }
    if (awning) c.add(slab([[0, 0], [0.34, -0.12], [0.34, -0.17], [0, -0.06]], w * 0.42, { round: 0.015, steps: 1 }), { color: awning, at: [w * 0.24, 0.96, d / 2], rot: [0, -Math.PI / 2, 0] });
    if (tank)
        c.add(
            turn(
                [
                    [0, 0, 'ink'],
                    [0.2, 0],
                    [0.2, 0.1],
                    [0.185, 0.13],
                    [0.2, 0.16],
                    [0.2, 0.28],
                    [0.08, 0.36],
                    [0.08, 0.41],
                    [0, 0.41],
                ],
                { seg: 16, round: 0.02 }
            ),
            { at: [w * 0.26, h + 0.02, -d * 0.18] }
        );
};

export const cow = (c, { patch = 'teak' } = {}) => {
    c.add(ball(0.3, 18, 0.86), { color: 'white', at: [-0.2, 0.62, 0], scale: [1.12, 1, 0.9] });
    c.add(ball(0.29, 18, 0.9), { color: 'white', at: [0.2, 0.65, 0], scale: [1.05, 1, 0.92] });
    c.add(ball(0.14, 12), { color: 'white', at: [0.24, 0.92, 0] });
    c.add(ball(0.2, 14, 0.7), { color: patch, at: [-0.26, 0.72, 0.13], gloss: 0.9 });
    c.add(ball(0.13, 12, 0.7), { color: patch, at: [0.1, 0.68, 0.19] });
    [[-0.34, 0.14], [-0.34, -0.14], [0.3, 0.14], [0.3, -0.14]].forEach(([x, z]) => {
        c.add(rod([x, 0, z], [x, 0.5, z], 0.055, { seg: 10 }), { color: 'white' });
        c.add(cyl(0.062, 0.08, { seg: 10 }), { color: 'ink', at: [x, 0, z] });
    });
    c.in(place([0.56, 0.92, 0], [0, 0, -0.25]), () => {
        c.add(rod([-0.24, -0.16, 0], [0.02, 0.0, 0], 0.13, { seg: 14, end: 0.12 }), { color: 'white' });
        c.add(ball(0.17, 16, 0.9), { color: 'white', scale: [1.25, 1, 0.9] });
        c.add(ball(0.11, 14, 0.85), { color: 'pink', at: [0.19, -0.05, 0], scale: [0.8, 1, 1.05] });
        [-1, 1].forEach((s) => {
            c.add(ball(0.02, 8), { color: 'ink', at: [0.13, 0.06, s * 0.115] });
            c.add(ball(0.014, 6), { color: 'ink', at: [0.275, -0.03, s * 0.045] });
            c.add(tube([[-0.04, 0.13, s * 0.09], [-0.03, 0.24, s * 0.17], [0.03, 0.34, s * 0.15]], 0.026, { seg: 8 }), { color: s > 0 ? 'orange' : 'blue' });
            c.add(ball(0.08, 10, 0.4), { color: 'white', at: [-0.08, 0.08, s * 0.2], rot: [s * 0.5, 0, 0], scale: [0.7, 1, 1.2] });
        });
    });
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        c.add(ball(0.045, 8, 0.8), { color: i % 2 ? 'orange' : 'yellow', at: [0.42 + Math.cos(a) * 0.05, 0.76 + Math.cos(a) * 0.19, Math.sin(a) * 0.19], gloss: 0.4 });
    }
    c.add(tube([[-0.5, 0.74, 0], [-0.6, 0.62, 0], [-0.6, 0.36, 0.02]], 0.022, { seg: 6 }), { color: 'white' });
    c.add(ball(0.05, 8, 1.3), { color: 'ink', at: [-0.6, 0.33, 0.02] });
};

export const hill = (c, { r = 1.6, bands = ['green', 'lime', 'green', 'forest'] } = {}) => {
    const profile = [];
    const n = bands.length;
    for (let i = 0; i <= n * 4; i++) {
        const a = Math.PI / 2 - (i / (n * 4)) * (Math.PI / 2);
        const at = Math.min(n - 1, Math.floor(i / 4));
        profile.push([Math.sin(a) * r, Math.cos(a) * r * 0.62 - 0.12, bands[at], 0.01]);
    }
    c.add(turn(profile, { seg: 30, round: 0.01 }));
};

export const flag = (c, { h = 1.5, colour = 'red' } = {}) => {
    c.add(rod([0, 0, 0], [0, h, 0], 0.03, { seg: 8 }), { color: 'white' });
    c.add(ball(0.05, 10), { color: 'marigold', at: [0, h, 0] });
    c.add(slab([[0, 0], [0.62, -0.16], [0, -0.36]], 0.03, { round: 0.012, steps: 1 }), { color: colour, at: [0.02, h - 0.06, 0], sway: 1.6 });
};

export const pot = (c, { colour = 'orange', plant = 'green' } = {}) => {
    c.add(turn([[0, 0, colour], [0.11, 0], [0.16, 0.2], [0.18, 0.2, 'white'], [0.18, 0.26, colour], [0.13, 0.26], [0, 0.22]], { seg: 14, round: 0.015 }));
    [0, 1, 2, 3, 4].forEach((i) => c.add(ball(0.09, 10, 1.5), { color: plant, at: [Math.cos(i * 1.26) * 0.08, 0.34 + (i % 2) * 0.06, Math.sin(i * 1.26) * 0.08], rot: [0, 0, -Math.cos(i * 1.26) * 0.4], sway: 0.8 }));
};

export const bench = (c, { colour = 'teal', w = 1 } = {}) => {
    c.add(block(w, 0.07, 0.34, 0.025), { color: colour, at: [0, 0.3, 0] });
    c.add(block(w, 0.24, 0.06, 0.025), { color: colour, at: [0, 0.42, -0.16], rot: [-0.18, 0, 0] });
    [-1, 1].forEach((s) => c.add(block(0.07, 0.31, 0.3, 0.02), { color: 'ink', at: [s * (w / 2 - 0.1), 0, 0] }));
};

export const gear = (c, r = 0.4, { teeth = 10, thick = 0.14, colour = 'yellow', hub = 'red' } = {}) => {
    const pts = [];
    for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * TAU;
        const w = TAU / teeth;
        [[-0.29, 0.84], [-0.17, 1.06], [0.17, 1.06], [0.29, 0.84]].forEach(([u, k]) => pts.push([Math.cos(a + u * w) * r * k, Math.sin(a + u * w) * r * k]));
    }
    const hole = outline.disc(r * 0.16, 12);
    c.add(slab({ o: pts.flat(), h: [hole.flat()] }, thick, { round: 0.025, steps: 1, crease: 0.3 }), { color: colour });
    c.add(cyl(r * 0.3, thick * 1.35, { seg: 18 }), { color: hub, at: [0, 0, -thick * 0.68], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3;
        c.add(cyl(r * 0.085, thick * 1.06, { seg: 10, round: 0.01 }), { color: 'ink', at: [Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, -thick * 0.53], rot: [Math.PI / 2, 0, 0] });
    }
};

