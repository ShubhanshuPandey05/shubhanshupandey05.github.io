import { clamp, smooth } from '../../lib';
import { paintLine, setLine } from '../../kit/alphabet';
import { TYPED_FONT } from '../../fonts';
import { chain, rotateX, rotateY, rotateZ, scale, translate } from '../mat';
import { createSheet } from '../paper';
import { FORM, TYPED, createPlates } from '../plates';
import { paperOf, stageScene } from '../stage';

/*
 * The conversational engine: one paper tape with one conversation on it. It comes in by
 * telephone, goes on as a text message and ends on the web, and it is the same tape all the
 * way. The tape runs, and runs faster when the page is scrolled.
 */
const WIDE = 96;
const LONG = 2048; // the conversation once; the tape repeats it
const TALL = 384; // how tall the looped tape looks on the table, with some air under it
const OVER = 242; // and how much of that is above its middle
const HEAD = 126; // where the head of the form ends, in pixels from the top

const TALK = [
    ['phone', 'I need to move my appointment.'],
    ['sms', 'Thursday morning, if you can.'],
    ['web', 'Thursday, 9:30. It is booked.'],
];

const print = (plates) => {
    const u = 9.6;
    const size = 27;
    const gaps = 28;
    plates.ink(TYPED, (ctx) => {
        ctx.font = `400 ${size}px ${TYPED_FONT}`;
    });
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = `400 ${size}px ${TYPED_FONT}`;
    const widths = TALK.map(([word, text]) => [setLine(word).width * u, probe.measureText(text).width]);
    const used = widths.reduce((sum, [a, b]) => sum + a + b + gaps, 0);
    const spare = (LONG - used) / TALK.length;
    let x = spare / 2;
    TALK.forEach(([word, text], i) => {
        const [a, b] = widths[i];
        [0, 1].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, word, plate, { x, y: 60, u })));
        plates.ink(2, (ctx) => ctx.fillRect(x + a + gaps - 12, 21, b + 24, 47));
        plates.ink(TYPED, (ctx) => {
            ctx.font = `400 ${size}px ${TYPED_FONT}`;
            ctx.fillText(text, x + a + gaps, 53);
        });
        x += a + b + gaps + spare;
    });
    plates.ink(FORM, (ctx) => {
        ctx.fillRect(0, 7, LONG, 1.3);
        ctx.fillRect(0, WIDE - 8, LONG, 1.3);
    });
    plates.punch((ctx) => {
        for (let k = 8; k < LONG; k += 32) {
            ctx.beginPath();
            ctx.arc(k, WIDE - 15, 3.1, 0, 7);
            ctx.fill();
        }
    });
    return plates;
};

export const stripScene = ({ slot }) =>
    stageScene({
        slot,
        build: ({ press, view, still }) => {
            const tape = { mesh: null, plates: null, size: [LONG, WIDE], mask: true };
            const back = { mesh: null, plates: null, size: [LONG, WIDE], mask: true };
            let run = 0;
            let route = null;
            let k = 1;
            const tint = () => {
                Object.assign(tape, paperOf('white'));
                tape.backStock = tape.stock.map((v) => v * 0.93);
                Object.assign(back, tape);
            };
            tint();

            // Along the table, up and over in a loop, and on: straight, loop, straight, loop, straight.
            const plan = () => {
                const half = view.w / 2 / k + 320;
                const R = view.narrow ? 92 : 112;
                const loops = view.w < 700 ? [(-view.w * 0.02) / k] : [(-view.w * 0.2) / k, (view.w * 0.21) / k];
                const step = WIDE + 16;
                const parts = [];
                let s = 0;
                let x = -half;
                loops.forEach((at, i) => {
                    parts.push({ s, long: at - x, x, level: i });
                    s += at - x;
                    parts.push({ s, long: Math.PI * 2 * R, x: at, level: i, loop: true });
                    s += Math.PI * 2 * R;
                    x = at;
                });
                parts.push({ s, long: half - x, x, level: loops.length });
                s += half - x;
                return { parts, long: s, R, step, middle: (loops.length * step) / 2 };
            };
            const where = (s, out) => {
                const { parts, R, step, middle } = route;
                const p = parts.find((q) => s <= q.s + q.long) || parts[parts.length - 1];
                const d = clamp(s, p.s, p.s + p.long) - p.s;
                if (p.loop) {
                    const a = d / R;
                    out[0] = p.x + R * Math.sin(a);
                    out[2] = R * (1 - Math.cos(a));
                    out[1] = middle - (p.level + smooth(0, 1, d / p.long)) * step;
                } else {
                    out[0] = p.x + d;
                    out[2] = 0;
                    out[1] = middle - p.level * step;
                }
                return out;
            };

            return {
                layout() {
                    // Beside the words the tape has the strip between the head of the form and
                    // the name (40vh of it, see project.css) to itself, and fills it.
                    k = view.narrow ? 0.96 : Math.max(0.6, Math.min(view.w / 1500, (view.h * 0.4 - 8) / TALL));
                    route = plan();
                    tape.repeat = (Math.ceil(route.long / LONG) + 1) * 1;
                    tape.mesh?.free();
                    tape.mesh = createSheet(press, Math.ceil((tape.repeat * LONG) / 20), 2, { repeat: tape.repeat });
                    if (!tape.plates) tape.plates = print(createPlates(LONG, WIDE, 2, 4096, { repeat: true }));
                },
                retint: tint,
                frame({ at, dt, seconds, lean, speed }) {
                    if (!still) run += dt * (46 + Math.min(900, Math.abs(speed) * 420));
                    const shift = (run % LONG) - LONG;
                    const head = route.long * (still ? 1 : smooth(0.08, 0.98, at));
                    tape.mesh.shape((u, v, out) => {
                        const s = u * tape.repeat * LONG + shift;
                        where(clamp(s, 0, Math.max(1, head)), out);
                        out[1] += (v - 0.5) * WIDE;
                        // Paper tape never lies quite flat.
                        out[2] += Math.sin(s * 0.006 + seconds * 1.2) * 5 + 8;
                    });
                    const y = view.narrow ? -view.h * 0.05 : view.h / 2 - HEAD - OVER * k;
                    tape.model = chain(translate(0, y, 20), rotateX(-0.6 - lean.y * 0.18), rotateY(lean.x * 0.1), rotateZ(0.035 + lean.x * 0.02), scale(k));
                    tape.reg = new Float32Array([0, 0, lean.x * 6, -lean.y * 5, -lean.x * 5, lean.y * 4]);
                    return { sheets: [tape], more: at > 0 && at < 2.7, softness: 0.7, center: [0, y, 0] };
                },
            };
        },
    });
