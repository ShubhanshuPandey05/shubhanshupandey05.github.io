import { damp, isDark, lerp, smooth } from '../../lib';
import { pointer } from '../../motion';
import { PARTS, paintLine, paintPart } from '../../kit/alphabet';
import { FORM_FONT, TYPED_FONT } from '../../fonts';
import { apply, chain, rotateX, rotateZ, scale, translate } from '../mat';
import { seeded } from '../grain';
import { createPanels, createSheet, createSpring, miura } from '../paper';
import { FORM, TYPED, createPlates } from '../plates';
import { paperOf, stageScene } from '../stage';

/*
 * GeoJobs: a city map with the Miura fold, the one that opens in a single pull. The city is
 * made up: its neighbourhoods are kinds of work, because that is how the site lets you look
 * for a job. Once the map lies open the openings are pinned to it.
 */
const W = 1120;
const H = 700;
const COLS = 10;
const ROWS = 5;

// x, y on the map, and how many jobs are there
const PINS = [
    [214, 196, 12],
    [372, 470, 7],
    [520, 226, 31],
    [668, 402, 18],
    [792, 158, 9],
    [902, 520, 24],
    [986, 300, 5],
    [590, 580, 14],
];
const PLACES = [
    ['Frontend', 226, 268, 0],
    ['Mobile', 338, 556, 0],
    ['Backend', 566, 300, 0],
    ['Data', 742, 470, 0],
    ['Design', 820, 236, 0],
    ['Support', 930, 598, 0],
];

const river = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-40, 388);
    ctx.bezierCurveTo(180, 330, 300, 372, 408, 344);
    ctx.bezierCurveTo(560, 304, 610, 470, 742, 548);
    ctx.bezierCurveTo(840, 606, 960, 420, 1180, 430);
};

const print = (plates, fold) => {
    const rand = seeded(77);
    const turn = -0.2;
    // Blocks of the city, set square to its main street.
    const blocks = [];
    for (let j = -9; j < 14; j++) {
        for (let i = -4; i < 22; i++) {
            const w = 40 + (i % 3 === 0 ? 12 : 0);
            blocks.push([i * 56, j * 46, w, 34, rand(), rand()]);
        }
    }
    const probe = document.createElement('canvas').getContext('2d');
    river(probe);
    probe.lineWidth = 118;
    const path = new Path2D();
    const wet = (x, y) => {
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        return probe.isPointInStroke(x * c - y * s, x * s + y * c + 60);
    };
    void path;
    const inCity = (plate, pick) =>
        plates.ink(plate, (ctx) => {
            ctx.translate(0, 60);
            ctx.rotate(turn);
            blocks.forEach((b) => {
                const [x, y, w, h] = b;
                if (pick(b) && !wet(x + w / 2, y + h / 2) && !wet(x, y) && !wet(x + w, y + h)) ctx.fillRect(x, y, w, h);
            });
        });

    plates.ink(0, (ctx) => {
        river(ctx);
        ctx.lineWidth = 64;
        ctx.stroke();
        paintPart(ctx, PARTS.circle(0, 0, 1), { x: 238, y: 120, u: 34 });
    });
    // Two big circles: the park, and the ring road.
    plates.ink(2, (ctx) => {
        paintPart(ctx, PARTS.circle(0, 0, 1), { x: 562, y: 226, u: 150 });
        paintPart(ctx, PARTS.arc(0, 0, 200, 400, 1), { x: 930, y: 560, u: 190 });
    });
    inCity(1, ([, , , , a]) => a > 0.76);
    inCity(2, ([, , , , a, b]) => a <= 0.76 && b > 0.62);
    plates.ink(1, (ctx) => {
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(700, 340, 262, 0, 7);
        ctx.stroke();
    });
    plates.ink(FORM, (ctx) => {
        ctx.save();
        ctx.translate(0, 60);
        ctx.rotate(turn);
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.9;
        blocks.forEach(([x, y, w, h, a, b]) => {
            if (a <= 0.76 && b <= 0.62 && !wet(x + w / 2, y + h / 2) && !wet(x, y) && !wet(x + w, y + h)) ctx.strokeRect(x, y, w, h);
        });
        ctx.restore();
        // The bridges, and the frame with its letters and figures.
        ctx.lineWidth = 1.6;
        ctx.strokeRect(26, 26, W - 52, H - 52);
        ctx.font = `600 15px ${FORM_FONT}`;
        ctx.textAlign = 'center';
        for (let i = 0; i < COLS; i++) {
            const x = 26 + ((i + 0.5) * (W - 52)) / COLS;
            ctx.fillText(String.fromCharCode(65 + i), x, 18);
            ctx.fillText(String.fromCharCode(65 + i), x, H - 9);
        }
        for (let j = 0; j < ROWS; j++) {
            const y = 32 + ((j + 0.5) * (H - 52)) / ROWS;
            ctx.fillText(String(j + 1), 13, y);
            ctx.fillText(String(j + 1), W - 13, y);
        }
    });
    // Names sit in a gap cut out of whatever is under them.
    PLACES.forEach(([name, x, y]) => {
        const wide = name.length * 15.6 + 18;
        [0, 1, 2, FORM].forEach((plate) => plates.knock(plate, (ctx) => ctx.fillRect(x - 9, y - 23, wide, 31)));
        plates.ink(TYPED, (ctx) => {
            ctx.font = `700 26px ${TYPED_FONT}`;
            ctx.fillText(name, x, y);
        });
    });
    // The title in its corner.
    [0, 1, 2, FORM].forEach((plate) => plates.knock(plate, (ctx) => ctx.fillRect(26, H - 146, 258, 120)));
    plates.ink(FORM, (ctx) => {
        ctx.lineWidth = 1.6;
        ctx.strokeRect(26, H - 146, 258, 120);
        ctx.font = `520 15px ${FORM_FONT}`;
        ctx.fillText('City plan. Made up, like the numbers.', 38, H - 38);
    });
    [0, 1].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, 'jobs', plate, { x: 44, y: H - 72, u: 10.6 })));
    // Folded and unfolded many times: the ink has gone from the creases.
    [0, 1, 2, FORM].forEach((plate) =>
        plates.knock(plate, (ctx) => {
            ctx.lineWidth = 1.5;
            const spot = (i, j) => {
                const [x, y] = fold.flat(i, j);
                return [x, H - y];
            };
            for (let j = 0; j <= ROWS; j++) {
                for (let i = 0; i <= COLS; i++) {
                    ctx.beginPath();
                    if (i < COLS && j > 0 && j < ROWS) {
                        ctx.moveTo(...spot(i, j));
                        ctx.lineTo(...spot(i + 1, j));
                    }
                    if (j < ROWS && i > 0 && i < COLS) {
                        ctx.moveTo(...spot(i, j));
                        ctx.lineTo(...spot(i, j + 1));
                    }
                    ctx.stroke();
                }
            }
        })
    );
    return plates;
};

const PIN = { w: 58, h: 78 };
const printPin = (plates, count) => {
    const drop = (ctx, grow = 0) => {
        ctx.beginPath();
        ctx.moveTo(PIN.w / 2, PIN.h - 1 + grow);
        ctx.bezierCurveTo(PIN.w / 2 - 6, PIN.h - 24, 1 - grow, 48, 1 - grow, PIN.w / 2);
        ctx.arc(PIN.w / 2, PIN.w / 2, PIN.w / 2 - 1 + grow, Math.PI, 0);
        ctx.bezierCurveTo(PIN.w - 1 + grow, 48, PIN.w / 2 + 6, PIN.h - 24, PIN.w / 2, PIN.h - 1 + grow);
        ctx.fill();
    };
    plates.die((ctx) => drop(ctx));
    plates.ink(1, (ctx) => drop(ctx, 2));
    plates.ink(2, (ctx) => drop(ctx, 2));
    [1, 2].forEach((plate) =>
        plates.knock(plate, (ctx) => {
            ctx.beginPath();
            ctx.arc(PIN.w / 2, PIN.w / 2, 20, 0, 7);
            ctx.fill();
        })
    );
    plates.ink(TYPED, (ctx) => {
        ctx.font = `700 25px ${TYPED_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(String(count), PIN.w / 2, PIN.w / 2 + 8);
    });
    return plates;
};

export const mapScene = ({ slot }) =>
    stageScene({
        slot,
        build: ({ press, view, still }) => {
            const fold = miura({ cols: COLS, rows: ROWS, width: W, height: H, slant: 0.24 });
            const mesh = createPanels(press, COLS, ROWS, fold.uv);
            const map = { mesh, plates: null, size: [W, H] };
            const pins = PINS.map(([x, y, count]) => {
                const pin = {
                    x,
                    y: H - y,
                    pop: createSpring(still ? 1 : 0, { stiffness: 210, damping: 14 }),
                    sheet: { mesh: createSheet(press, 1, 1), plates: printPin(createPlates(PIN.w, PIN.h, 2.4), count), size: [PIN.w, PIN.h], mask: true },
                };
                pin.sheet.mesh.shape((u, v, out) => {
                    out[0] = (u - 0.5) * PIN.w;
                    out[1] = v * PIN.h;
                    out[2] = 0;
                });
                return pin;
            });
            const place = { x: 0, y: 0, k: 1 };
            let open = still ? 1 : 0;
            const tint = () => {
                Object.assign(map, paperOf('white'));
                const [, pink, yellow, type] = map.inks;
                map.inks = [isDark() ? [0.27, 0.46, 1] : [0.42, 0.72, 1], pink, yellow, type, isDark() ? [0.42, 0.55, 0.8] : [0.2, 0.36, 0.72]];
                pins.forEach((p) => Object.assign(p.sheet, paperOf('white')));
            };
            tint();

            // A spot printed on the map, wherever the folds have taken it.
            const spots = Array.from({ length: (COLS + 1) * (ROWS + 1) }, () => [0, 0, 0]);
            const spotOn = (x, y) => {
                const i = Math.min(COLS - 1, Math.floor((x / W) * COLS));
                const fx = (x / W) * COLS - i;
                const line = (j) => {
                    const a = fold.flat(i, j)[1];
                    return a + (fold.flat(i + 1, j)[1] - a) * fx;
                };
                let j = 0;
                while (j < ROWS - 1 && y > line(j + 1)) j++;
                const fy = (y - line(j)) / (line(j + 1) - line(j));
                const at = (a, b) => spots[b * (COLS + 1) + a];
                return [0, 1, 2].map((k) => lerp(lerp(at(i, j)[k], at(i + 1, j)[k], fx), lerp(at(i, j + 1)[k], at(i + 1, j + 1)[k], fx), fy));
            };

            return {
                layout() {
                    place.k = view.narrow ? Math.min(0.62, (view.w * 1.18) / W) : Math.min(1.06, (view.w * 0.66) / W, (view.h * 0.98) / H);
                    place.x = view.narrow ? view.w * 0.06 : view.w * 0.2;
                    place.y = view.narrow ? -view.h * 0.02 : -view.h * 0.03;
                    const fine = Math.min(2, view.dpr * place.k * 1.15);
                    if (map.plates && Math.abs(map.plates.asked - fine) < 0.2) return;
                    press.scrap(map.plates);
                    map.plates = print(createPlates(W, H, fine), fold);
                    map.plates.asked = fine;
                },
                retint: tint,
                frame({ at, dt, seconds, lean }) {
                    const goal = smooth(0.1, 1.02, at);
                    open = still ? 1 : damp(open, goal, 6, dt);
                    const t = lerp(0.965, 0.1 + Math.sin(seconds * 0.8) * 0.008, open);
                    const shape = fold.place(t);
                    mesh.shape((i, j, out) => {
                        shape(i, j, out);
                        const s = spots[j * (COLS + 1) + i];
                        [s[0], s[1], s[2]] = out;
                    });
                    const k = place.k;
                    map.model = chain(
                        translate(place.x, place.y + (1 - open) * -view.h * 0.16, 50 + (1 - open) * 30),
                        rotateX(-0.42 - lean.y * 0.16),
                        rotateZ(lerp(-0.62, 0.075, open) + lean.x * 0.04),
                        scale(k)
                    );
                    map.reg = new Float32Array([-lean.x * 5, lean.y * 4, 0, 0, lean.x * 7, -lean.y * 6]);
                    const sheets = [map];
                    let busy = Math.abs(open - goal) > 0.002;
                    const mx = pointer.active ? pointer.x - view.w / 2 : 1e6;
                    const my = pointer.active ? view.h / 2 - pointer.y : 1e6;
                    pins.forEach((p, i) => {
                        const world = apply(map.model, spotOn(p.x, p.y));
                        const near = Math.hypot(mx - world[0], my - world[1] - 40 * k) < 62;
                        p.pop.target = open > 0.9 + i * 0.012 ? (near ? 1.3 : 1) : 0;
                        if (!still) p.pop.step(dt);
                        busy = busy || p.pop.moving();
                        if (p.pop.value < 0.02) return;
                        const size = p.pop.value * Math.max(0.72, k);
                        p.sheet.model = chain(translate(world[0], world[1], world[2] + 20 + (1 - Math.min(1, p.pop.value)) * 130), rotateX(-0.16), rotateZ((i % 2 ? 1 : -1) * 0.06 + lean.x * 0.1), scale(size));
                        sheets.push(p.sheet);
                    });
                    return { sheets, more: busy || (at > 0.1 && at < 2.6), softness: 0.55 };
                },
            };
        },
    });
