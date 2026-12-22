import { Group } from 'three';
import { Crate, ball, block, cyl, outline, place, rod, slab, torus, tube, turn } from './kit';
import { toyMesh } from './material';

/*
 * The auto-rickshaw: a three-wheeler in Gujarat's green and yellow, cut and turned from
 * wood. It faces +x and stands on y = 0.
 */
const BODY = outline.smooth(
    [
        [-0.84, 0.17, 1],
        [0.2, 0.17, 1],
        [0.5, 0.2],
        [0.78, 0.3],
        [0.9, 0.46],
        [0.84, 0.64],
        [0.68, 0.76],
        [0.55, 0.77, 1],
        [0.49, 0.62],
        [0.4, 0.36],
        [0.3, 0.29, 1],
        [-0.02, 0.29, 1],
        [-0.08, 0.36],
        [-0.12, 0.6],
        [-0.2, 0.7],
        [-0.34, 0.72, 1],
        [-0.84, 0.72, 1],
        [-0.94, 0.62],
        [-0.96, 0.4],
        [-0.93, 0.24],
    ],
    5
);

const HOOD = {
    o: outline
        .smooth(
            [
                [-0.93, 0.7, 1],
                [-0.36, 0.7, 1],
                [-0.36, 0.7, 1],
                [0.55, 0.75, 1],
                [0.69, 0.75, 1],
                [0.5, 1.24],
                [0.4, 1.33],
                [0.1, 1.38],
                [-0.4, 1.37],
                [-0.78, 1.3],
                [-0.94, 1.12],
            ],
            5
        )
        .flat(),
    h: [
        outline
            .smooth(
                [
                    [-0.44, 0.735, 1],
                    [0.55, 0.785, 1],
                    [0.42, 1.12],
                    [0.32, 1.19],
                    [-0.3, 1.2],
                    [-0.44, 1.1],
                ],
                5
            )
            .flat(),
    ],
};

const WHEEL = turn(
    [
        [0, -0.05, 'red'],
        [0.07, -0.05, 'marigold'],
        [0.07, -0.062, 'marigold'],
        [0.125, -0.062, 'ink'],
        [0.14, -0.085],
        [0.215, -0.07],
        [0.215, 0.07],
        [0.14, 0.085, 'ink'],
        [0.125, 0.062, 'marigold'],
        [0.07, 0.062],
        [0.07, 0.05, 'red'],
        [0, 0.05],
    ],
    { seg: 28, round: 0.03 }
);

// A peg doll: a turned body, a round head and whatever hair, scarf and glasses it wears.
export const doll = (crate, { body = 'blue', band = 'white', skin = 'skin', hair = 'ink', scale = 1, glasses = false, bun = false, turban = null } = {}) => {
    crate.in(place([0, 0, 0], [0, 0, 0], scale), () => {
        crate.add(
            turn(
                [
                    [0, 0, body],
                    [0.15, 0],
                    [0.162, 0.1, band],
                    [0.16, 0.15, body],
                    [0.135, 0.3, band],
                    [0.128, 0.33, body],
                    [0.085, 0.42],
                    [0, 0.43],
                ],
                { seg: 22, round: 0.025 }
            )
        );
        crate.in(place([0, 0.52, 0]), () => {
            crate.add(ball(0.135, 22), { color: skin, gloss: 0.7 });
            if (turban) crate.add(ball(0.15, 20, 0.62), { color: turban, at: [-0.01, 0.075, 0], rot: [0, 0, 0.18] });
            else {
                crate.add(ball(0.146, 22, 0.86), { color: hair, at: [-0.03, 0.036, 0], rot: [0, 0, 0.42] });
                if (bun) crate.add(ball(0.07, 14), { color: hair, at: [-0.14, 0.05, 0] });
            }
            if (glasses) {
                [-1, 1].forEach((s) => crate.add(slab(outline.plate(0.085, 0.066, 0.026, 3), 0.03, { round: 0.008, steps: 1 }), { color: 'ink', at: [0.118, -0.022, s * 0.052], rot: [0, Math.PI / 2 - s * 0.32, 0] }));
                crate.add(rod([0.13, 0.016, -0.03], [0.13, 0.016, 0.03], 0.008, { seg: 6 }), { color: 'ink' });
            } else [-1, 1].forEach((s) => crate.add(ball(0.017, 8), { color: 'ink', at: [0.124, 0.0, s * 0.048] }));
        });
    });
};

const bodyParts = (crate) => {
    crate.add(slab(BODY, 0.84, { round: 0.07, steps: 3, crease: 0.7 }), { color: 'green' });
    // A yellow stripe and a run of painted dots along each flank.
    [-1, 1].forEach((s) => {
        crate.add(slab(outline.plate(0.66, 0.05, 0.02, 3), 0.02, { round: 0.008, steps: 1 }), { color: 'yellow', at: [-0.53, 0.58, s * 0.42] });
        for (let i = 0; i < 6; i++) crate.add(cyl(0.022, 0.014, { seg: 12, round: 0.006 }), { color: i % 2 ? 'white' : 'red', at: [-0.8 + i * 0.105, 0.5, s * 0.42 - (s < 0 ? 0.008 : 0.004)], rot: [Math.PI / 2, 0, 0] });
    });
    crate.add(slab(HOOD, 0.9, { round: 0.06, steps: 3, crease: 0.7 }), { color: 'marigold' });
    // Piping round the hood's edges.
    [-1, 1].forEach((s) =>
        crate.add(
            tube(
                [
                    [-0.95, 0.72, s * 0.44],
                    [-0.955, 1.12, s * 0.44],
                    [-0.79, 1.315, s * 0.44],
                    [-0.4, 1.385, s * 0.44],
                    [0.1, 1.395, s * 0.44],
                    [0.41, 1.345, s * 0.44],
                    [0.515, 1.24, s * 0.44],
                    [0.7, 0.77, s * 0.44],
                ],
                0.014,
                { seg: 6, steps: 4 }
            ),
            { color: 'white' }
        )
    );
    // Windscreen, back window, headlamp, tail lamps.
    crate.add(slab(outline.plate(0.74, 0.4, 0.09, 4), 0.03, { round: 0.012, steps: 1 }), { color: 'indigo', at: [0.683, 0.82, 0], rot: [0, Math.PI / 2, 0.36, 'YXZ'], gloss: 1 });
    crate.add(slab(outline.plate(0.42, 0.18, 0.07, 4), 0.03, { round: 0.012, steps: 1 }), { color: 'indigo', at: [-0.945, 0.98, 0], rot: [0, Math.PI / 2, 0] });
    crate.add(
        turn(
            [
                [0, 0, 'steel'],
                [0.115, 0],
                [0.12, 0.05],
                [0.1, 0.07, 'white'],
                [0, 0.095],
            ],
            { seg: 24, round: 0.02 }
        ),
        { at: [0.85, 0.52, 0], rot: [0, 0, -Math.PI / 2], glow: 2.5 }
    );
    [-1, 1].forEach((s) => {
        crate.add(ball(0.035, 12), { color: 'orange', at: [0.8, 0.62, s * 0.26], glow: 1 });
        crate.add(ball(0.045, 12), { color: 'red', at: [-0.955, 0.5, s * 0.3], glow: 2 });
    });
    // Seats, floor, steering.
    crate.add(block(0.3, 0.12, 0.72, 0.05), { color: 'maroon', at: [-0.42, 0.62, 0] });
    crate.add(block(0.12, 0.42, 0.72, 0.05), { color: 'maroon', at: [-0.62, 0.62, 0] });
    crate.add(block(0.2, 0.2, 0.3, 0.05), { color: 'maroon', at: [0.1, 0.27, 0] });
    crate.add(rod([0.5, 0.3, 0], [0.42, 0.84, 0], 0.022), { color: 'ink' });
    crate.add(rod([0.42, 0.84, -0.2], [0.42, 0.84, 0.2], 0.02), { color: 'steel' });
    [-1, 1].forEach((s) => crate.add(rod([0.42, 0.84, s * 0.15], [0.41, 0.84, s * 0.25], 0.03), { color: 'red' }));
    // Mirrors.
    [-1, 1].forEach((s) => {
        crate.add(tube([[0.6, 0.86, s * 0.42], [0.66, 0.95, s * 0.52], [0.66, 1.0, s * 0.53]], 0.011, { seg: 6 }), { color: 'ink' });
        crate.add(cyl(0.05, 0.02, { seg: 16, round: 0.008 }), { color: 'steel', at: [0.665, 1.03, s * 0.53], rot: [0, 0, -Math.PI / 2] });
    });
    // A garland of marigolds over the windscreen.
    for (let i = 0; i < 11; i++) {
        const u = i / 10 - 0.5;
        const sag = Math.cos(u * Math.PI) * 0.06;
        crate.add(ball(0.034, 10, 0.85), { color: i % 2 ? 'orange' : 'yellow', at: [0.585 + sag * 0.4, 1.22 - sag, u * 0.78], gloss: 0.4 });
    }
    // Mudguard over the front wheel.
    crate.add(
        slab(
            [
                ...Array.from({ length: 9 }, (_, i) => {
                    const a = 0.1 + (i / 8) * 2.6;
                    return [Math.cos(a) * 0.27, Math.sin(a) * 0.27];
                }),
                ...Array.from({ length: 9 }, (_, i) => {
                    const a = 2.7 - (i / 8) * 2.6;
                    return [Math.cos(a) * 0.235, Math.sin(a) * 0.235];
                }),
            ],
            0.2,
            { round: 0.015, steps: 1 }
        ),
        { color: 'marigold', at: [0.62, 0.215, 0] }
    );
    [-1, 1].forEach((s) => crate.add(rod([0.62, 0.215, s * 0.09], [0.6, 0.42, s * 0.06], 0.018), { color: 'steel' }));
};

export const makeAuto = () => {
    const group = new Group();
    const body = new Group();
    const crate = new Crate();
    bodyParts(crate);
    crate.in(place([0.12, 0.44, 0]), () => doll(crate, { body: 'cream', band: 'blue', glasses: true, scale: 1.04 }));
    const shell = toyMesh(crate.build());
    body.add(shell);
    group.add(body);
    const wheels = [
        [0.62, 0.215, 0],
        [-0.56, 0.215, 0.36],
        [-0.56, 0.215, -0.36],
    ].map((at) => {
        const c = new Crate();
        c.add(WHEEL, { rot: [Math.PI / 2, 0, 0] });
        // Studs on the hub, so the turning shows.
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            [-1, 1].forEach((s) => c.add(ball(0.013, 8), { color: 'white', at: [Math.cos(a) * 0.098, Math.sin(a) * 0.098, s * 0.064] }));
        }
        const w = toyMesh(c.build());
        w.position.set(...at);
        group.add(w);
        return w;
    });
    return { group, body, shell, wheels };
};
