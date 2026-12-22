import { Group } from 'three';
import { Crate, ball, block, cap, cyl, outline, place, rod, slab, tube, turn, word } from './kit';
import { glass, toyMesh } from './material';

/*
 * The auto-rickshaw: a three-wheeler in Gujarat's green and yellow, cut and turned from
 * wood. It faces +x and stands on y = 0.
 */
const BODY = outline.smooth(
    [
        [-0.86, 0.17, 1],
        [0.24, 0.17, 1],
        [0.52, 0.2],
        [0.79, 0.3],
        [0.9, 0.46],
        [0.85, 0.63],
        [0.72, 0.755],
        [0.6, 0.77, 1],
        [0.53, 0.62],
        [0.46, 0.38],
        [0.36, 0.29, 1],
        [-0.02, 0.29, 1],
        [-0.1, 0.36],
        [-0.14, 0.58],
        [-0.22, 0.68],
        [-0.36, 0.71, 1],
        [-0.86, 0.71, 1],
        [-0.955, 0.62],
        [-0.975, 0.4],
        [-0.95, 0.23],
    ],
    5
);

// The folding hood: over the back seat, along the roof and out to a visor.
const HOOD = outline.smooth(
    [
        [-0.95, 0.68, 1],
        [-0.56, 0.68, 1],
        [-0.555, 0.95],
        [-0.5, 1.14],
        [-0.34, 1.22],
        [0.0, 1.235],
        [0.36, 1.225],
        [0.6, 1.17, 1],
        [0.63, 1.24, 1],
        [0.44, 1.36],
        [0.1, 1.41],
        [-0.4, 1.405],
        [-0.8, 1.33],
        [-0.965, 1.14],
    ],
    5
);

const WHEEL = turn(
    [
        [0, -0.05, 'red'],
        [0.07, -0.05, 'yellow'],
        [0.07, -0.062, 'yellow'],
        [0.125, -0.062, 'ink'],
        [0.14, -0.085],
        [0.215, -0.07],
        [0.215, 0.07],
        [0.14, 0.085, 'ink'],
        [0.125, 0.062, 'yellow'],
        [0.07, 0.062],
        [0.07, 0.05, 'red'],
        [0, 0.05],
    ],
    { seg: 26, round: 0.03 }
);

/*
 * A peg doll: a turned body, a round head and whatever hair, turban and glasses it wears.
 * It looks toward +x. `tall` stretches the body, `arms` gives it two dowels to hold on with.
 */
export const doll = (crate, { body = 'blue', band = 'white', skin = 'skin', hair = 'ink', scale = 1, tall = 1, glasses = false, bun = false, turban = null, topi = false, quiff = false, tache = false, arms = null } = {}) => {
    crate.in(place([0, 0, 0], [0, 0, 0], scale), () => {
        const h = (y) => y * tall;
        crate.add(
            turn(
                [
                    [0, 0, body],
                    [0.15, 0],
                    [0.162, h(0.1), band],
                    [0.16, h(0.15), body],
                    [0.135, h(0.3), band],
                    [0.128, h(0.33), body],
                    [0.085, h(0.42)],
                    [0, h(0.43)],
                ],
                { seg: 20, round: 0.025 }
            )
        );
        (arms || []).forEach((to, i) => {
            const s = i ? 1 : -1;
            crate.add(rod([0.02, h(0.34), s * 0.12], to, 0.036, { seg: 8 }), { color: body });
            crate.add(ball(0.044, 10), { color: skin, at: to, gloss: 0.7 });
        });
        crate.in(place([0, h(0.43) + 0.09, 0]), () => {
            crate.add(ball(0.135, 20), { color: skin, gloss: 0.7 });
            if (turban) {
                crate.add(ball(0.158, 20, 0.6), { color: turban, at: [-0.012, 0.082, 0], rot: [0, 0, 0.16] });
                crate.add(ball(0.045, 10), { color: 'marigold', at: [0.1, 0.12, 0] });
            } else if (topi) crate.add(turn([[0, 0, 'white'], [0.128, 0], [0.12, 0.09], [0, 0.1]], { seg: 18, round: 0.03 }), { at: [-0.01, 0.07, 0], rot: [0, 0, 0.12] });
            else {
                crate.add(cap(0.148, 1.62), { color: hair, at: [-0.012, 0.012, 0], rot: [0, 0, 0.5] });
                if (bun) crate.add(ball(0.07, 12), { color: hair, at: [-0.15, 0.05, 0] });
                if (quiff) [[0.07, 0.115, -0.045, 0.058], [0.085, 0.108, 0.03, 0.062], [0.02, 0.142, 0.0, 0.066], [-0.05, 0.135, 0.04, 0.06], [-0.05, 0.135, -0.045, 0.06]].forEach(([x, y, z, r]) => crate.add(ball(r, 12, 0.8), { color: hair, at: [x, y, z] }));
            }
            if (glasses) {
                [-1, 1].forEach((s) => crate.add(slab(outline.plate(0.094, 0.07, 0.026, 3), 0.03, { round: 0.008, steps: 1 }), { color: 'ink', at: [0.12, -0.028, s * 0.055], rot: [0, Math.PI / 2 - s * 0.34, 0] }));
                crate.add(rod([0.134, 0.014, -0.03], [0.134, 0.014, 0.03], 0.009, { seg: 6 }), { color: 'ink' });
            } else [-1, 1].forEach((s) => crate.add(ball(0.017, 8), { color: 'ink', at: [0.124, 0.0, s * 0.048] }));
            if (tache) crate.add(ball(0.03, 10, 0.42), { color: hair, at: [0.127, -0.062, 0], scale: [0.6, 1, 1.5], gloss: 0.4 });
        });
    });
};

const POST = [
    [0.545, 1.25],
    [0.715, 0.75],
];

const bodyParts = (crate) => {
    crate.add(slab(BODY, 0.86, { round: 0.075, steps: 3, crease: 0.7 }), { color: 'green' });
    [-1, 1].forEach((s) => {
        // A yellow stripe and a run of painted dots along each flank, and a lotus on the door.
        crate.add(slab(outline.plate(0.66, 0.055, 0.02, 3), 0.02, { round: 0.008, steps: 1 }), { color: 'yellow', at: [-0.55, 0.585, s * 0.43] });
        for (let i = 0; i < 6; i++) crate.add(ball(0.024, 10, 0.5), { color: i % 2 ? 'white' : 'red', at: [-0.82 + i * 0.108, 0.505, s * 0.43], rot: [Math.PI / 2, 0, 0] });
        [-0.9, -0.45, 0, 0.45, 0.9].forEach((a, i) =>
            crate.add(ball(0.055, 10, 0.32), { color: i % 2 ? 'yellow' : 'red', at: [0.66 + Math.sin(a) * 0.055, 0.47 + Math.cos(a) * 0.055, s * 0.425], rot: [Math.PI / 2, 0, 0], scale: [0.42, 1, 1] })
        );
    });
    crate.add(slab(HOOD, 0.92, { round: 0.055, steps: 3, crease: 0.7 }), { color: 'yellow' });
    // Piping round the hood, and the ribs that hold it up.
    [-1, 1].forEach((s) => {
        crate.add(
            tube(
                [
                    [-0.965, 0.69, s * 0.455],
                    [-0.985, 1.13, s * 0.455],
                    [-0.81, 1.345, s * 0.455],
                    [-0.4, 1.425, s * 0.455],
                    [0.1, 1.43, s * 0.455],
                    [0.45, 1.378, s * 0.455],
                    [0.645, 1.245, s * 0.455],
                ],
                0.014,
                { seg: 6, steps: 4 }
            ),
            { color: 'red' }
        );
        crate.add(rod([POST[0][0], POST[0][1], s * 0.4], [POST[1][0], POST[1][1], s * 0.4], 0.026, { seg: 8 }), { color: 'yellow' });
        crate.add(rod([-0.2, 0.68, s * 0.4], [-0.2, 1.25, s * 0.4], 0.02, { seg: 8 }), { color: 'ink' });
    });
    // Back window and what is painted on the back of every auto in the country.
    crate.add(slab(outline.plate(0.5, 0.2, 0.07, 4), 0.03, { round: 0.012, steps: 1 }), { color: 'indigo', at: [-0.972, 0.98, 0], rot: [0, Math.PI / 2, 0] });
    crate.in(place([-0.985, 0.8, 0], [0, -Math.PI / 2, 0]), () => {
        crate.all(word('Horn OK Please', 0.106, 0.024, { flat: true }).parts, { color: 'red' });
    });
    crate.in(place([-0.985, 0.36, 0], [0, -Math.PI / 2, 0]), () => {
        crate.add(slab(outline.plate(0.42, 0.13, 0.02, 2), 0.02, { round: 0.006, steps: 1 }), { color: 'white', at: [0, -0.02, 0] });
        crate.all(word('GJ 05', 0.11, 0.02, { flat: true }).parts, { color: 'ink', at: [0, 0.008, 0.012] });
    });
    // Headlamp, indicators, tail lamps, number plate.
    crate.add(
        turn(
            [
                [0, 0, 'steel'],
                [0.115, 0],
                [0.12, 0.05],
                [0.1, 0.07, 'white'],
                [0, 0.095],
            ],
            { seg: 22, round: 0.02 }
        ),
        { at: [0.865, 0.52, 0], rot: [0, 0, -Math.PI / 2], glow: 2.5 }
    );
    [-1, 1].forEach((s) => {
        crate.add(ball(0.036, 10), { color: 'orange', at: [0.81, 0.64, s * 0.27], glow: 1 });
        crate.add(ball(0.046, 10), { color: 'red', at: [-0.965, 0.52, s * 0.33], glow: 2 });
    });
    // Seats, floor, steering.
    crate.add(block(0.34, 0.12, 0.74, 0.05), { color: 'maroon', at: [-0.4, 0.62, 0] });
    crate.add(block(0.12, 0.44, 0.74, 0.05), { color: 'maroon', at: [-0.52, 0.66, 0] });
    crate.add(block(0.2, 0.19, 0.34, 0.05), { color: 'maroon', at: [0.1, 0.27, 0] });
    crate.add(rod([0.56, 0.3, 0], [0.46, 0.8, 0], 0.022), { color: 'ink' });
    crate.add(rod([0.46, 0.8, -0.22], [0.46, 0.8, 0.22], 0.02), { color: 'steel' });
    [-1, 1].forEach((s) => crate.add(rod([0.46, 0.8, s * 0.16], [0.45, 0.8, s * 0.27], 0.03), { color: 'red' }));
    // Mirrors.
    [-1, 1].forEach((s) => {
        crate.add(tube([[0.67, 0.86, s * 0.42], [0.74, 0.95, s * 0.52], [0.74, 1.0, s * 0.53]], 0.011, { seg: 6 }), { color: 'ink' });
        crate.add(cyl(0.055, 0.02, { seg: 14, round: 0.008 }), { color: 'steel', at: [0.745, 1.04, s * 0.53], rot: [0, 0, -Math.PI / 2] });
    });
    // A garland of marigolds over the windscreen, and a lemon with chillies for luck.
    for (let i = 0; i < 11; i++) {
        const u = i / 10 - 0.5;
        const sag = Math.cos(u * Math.PI) * 0.07;
        crate.add(ball(0.036, 9, 0.85), { color: i % 2 ? 'orange' : 'marigold', at: [0.625 + sag * 0.4, 1.17 - sag, u * 0.8], gloss: 0.4 });
    }
    crate.add(ball(0.03, 10, 1.2), { color: 'yellow', at: [0.92, 0.36, 0.13] });
    [0, 1, 2].forEach((i) => crate.add(rod([0.92, 0.32, 0.13], [0.925 + (i - 1) * 0.012, 0.225 + i * 0.012, 0.13 + (i - 1) * 0.034], 0.012, { seg: 6, end: 0.004 }), { color: 'lime' }));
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
        { color: 'yellow', at: [0.64, 0.215, 0] }
    );
    [-1, 1].forEach((s) => crate.add(rod([0.64, 0.215, s * 0.09], [0.62, 0.42, s * 0.06], 0.018), { color: 'steel' }));
    // The sign on the roof says what the driver does.
    [-0.42, 0.3].forEach((x) => [-1, 1].forEach((s) => crate.add(rod([x, 1.38, s * 0.12], [x, 1.5, s * 0.03], 0.018, { seg: 6 }), { color: 'ink' })));
    crate.add(slab(outline.plate(1.56, 0.26, 0.08, 4), 0.07, { round: 0.02, steps: 2, face: 'red', side: 'yellow', back: 'red' }), { at: [-0.06, 1.47, 0], glow: 0.25 });
    [0, Math.PI].forEach((turnBy) =>
        crate.in(place([-0.06, 1.555, 0], [0, turnBy, 0]), () => crate.all(word('Software engineer', 0.146, 0.026, { flat: true }).parts, { color: 'white', at: [0, 0, 0.042], glow: 1.4 }))
    );
};

export const makeAuto = () => {
    const group = new Group();
    const body = new Group();
    const crate = new Crate();
    bodyParts(crate);
    const shell = toyMesh(crate.build());
    const crew = new Crate();
    crew.in(place([0.12, 0.45, 0]), () => doll(crew, { body: 'white', band: 'blue', glasses: true, quiff: true, tache: true, scale: 1.02, arms: [[0.31, 0.35, -0.19], [0.31, 0.35, 0.19]] }));
    // The passenger: whoever is reading.
    crew.in(place([-0.36, 0.72, 0.12]), () => doll(crew, { body: 'rani', band: 'yellow', scale: 0.86, bun: true }));
    body.add(shell, toyMesh(crew.build()));

    const pane = new Crate();
    const lean = Math.atan2(POST[1][0] - POST[0][0], POST[0][1] - POST[1][1]);
    pane.in(place([POST[1][0] - 0.005, POST[1][1] + 0.02, 0], [0, 0, lean]), () => pane.add(slab(outline.plate(0.78, 0.47, 0.06, 4), 0.022, { round: 0.008, steps: 1 }), { color: 'sky', rot: [0, Math.PI / 2, 0] }));
    const screen = toyMesh(pane.build(), { material: glass(), cast: false });
    body.add(screen);
    group.add(body);

    const wheels = [
        [0.64, 0.215, 0],
        [-0.56, 0.215, 0.46],
        [-0.56, 0.215, -0.46],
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
    // A parked auto: the same geometry again, so it costs no memory.
    const copy = () => {
        const g = new Group();
        [shell, screen].forEach((m) => {
            const twin = toyMesh(m.geometry, { material: m.material, cast: m.castShadow });
            g.add(twin);
        });
        wheels.forEach((w) => {
            const twin = toyMesh(w.geometry);
            twin.position.copy(w.position);
            g.add(twin);
        });
        return g;
    };
    return { group, body, shell, wheels, copy };
};

