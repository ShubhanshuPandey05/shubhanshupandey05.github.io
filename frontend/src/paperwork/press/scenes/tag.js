import { clamp, smooth } from '../../lib';
import { pointer } from '../../motion';
import { METRICS, PARTS, paintLine, paintPart, setLine } from '../../kit/alphabet';
import { FORM_FONT, TYPED_FONT } from '../../fonts';
import { chain, rotateX, rotateY, rotateZ, scale, translate } from '../mat';
import { seeded } from '../grain';
import { createSheet, createSpring } from '../paper';
import { FORM, TYPED, createPlates } from '../plates';
import { paperOf, stageScene } from '../stage';

/*
 * Alpha Production & QC: the tag tied to every bag. Three of them hang from one nail on
 * baker's twine, drop in when the sheet is uncovered, swing when the page moves or the
 * pointer passes, and get their stamp at the end.
 */
const W = 400;
const H = 640;
const HOLE = 58; // from the top of the tag to the middle of its hole

const outline = (ctx) => {
    const c = 74;
    ctx.beginPath();
    ctx.moveTo(c, 0);
    ctx.lineTo(W - c, 0);
    ctx.lineTo(W, c);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.lineTo(0, c);
    ctx.closePath();
    ctx.fill();
};
const hole = (ctx) => {
    ctx.beginPath();
    ctx.arc(W / 2, HOLE, 11, 0, 7);
    ctx.fill();
};

const STEPS = ['Sorting', 'Washing', 'Flaking', 'Moisture', 'Bagging'];

const printFront = (plates) => {
    plates.die(outline).punch(hole);
    const form = (draw) => plates.ink(FORM, draw);
    const label = (text, x, y, size = 13) =>
        form((ctx) => {
            ctx.font = `520 ${size}px ${FORM_FONT}`;
            ctx.fillText(text, x, y);
        });
    const type = (text, x, y, size = 22) =>
        plates.ink(TYPED, (ctx) => {
            ctx.font = `400 ${size}px ${TYPED_FONT}`;
            ctx.fillText(text, x, y);
        });
    // The reinforcing ring round the hole.
    plates.ink(1, (ctx) => paintPart(ctx, PARTS.ring(0, 0, PARTS.R), { x: W / 2, y: HOLE, u: 19 }));
    form((ctx) => {
        ctx.lineWidth = 1.3;
        ctx.strokeRect(22, 122, W - 44, H - 144);
        ctx.beginPath();
        [206, 262, 292, 322, 352, 382, 412, 510].forEach((y) => {
            ctx.moveTo(22, y);
            ctx.lineTo(W - 22, y);
        });
        ctx.moveTo(214, 262);
        ctx.lineTo(214, 412);
        ctx.stroke();
    });
    label('Bag no.', 32, 141);
    [0, 1].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, '04-1126', plate, { x: 104, y: 194, u: 9.6 })));
    label('Contents', 32, 224);
    type('Clear PET flakes, 1,150 kg', 32, 250, 19);
    STEPS.forEach((step, i) => {
        type(step, 32, 284 + i * 30, 18);
        type(['A shift', 'A shift', 'B shift', '0.4 %', 'B shift'][i], 224, 284 + i * 30, 18);
        // Ticked off by hand.
        plates.ink(0, (ctx) => {
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            const y = 278 + i * 30;
            ctx.moveTo(348, y - 2);
            ctx.lineTo(355, y + 6);
            ctx.lineTo(371, y - 14 - (i % 2) * 3);
            ctx.stroke();
        });
    });
    label('Checked by', 32, 430);
    // The code a phone reads, bag by bag.
    const rand = seeded(41126);
    plates.ink(TYPED, (ctx) => {
        let x = 32;
        while (x < W - 40) {
            const w = 1.6 + Math.floor(rand() * 4) * 1.6;
            ctx.fillRect(x, 526, w, 70);
            x += w + 1.6 + Math.floor(rand() * 3) * 1.6;
        }
    });
    type('Sample tag', 32, 611, 14);
    // The stamp has the third plate to itself, so it can come down on its own.
    plates.ink(2, (ctx) => {
        ctx.translate(218, 458);
        ctx.rotate(-0.19);
        const line = setLine('pass');
        const u = 15.5;
        const w = line.width * u;
        ctx.lineWidth = 9;
        ctx.strokeRect(-w / 2 - 24, -METRICS.ascender * u * 0.5 - 20, w + 48, METRICS.ascender * u + 28);
        [0, 1].forEach((plate) => paintLine(ctx, 'pass', plate, { x: -w / 2, y: METRICS.ascender * u * 0.42, u }));
    });
    // It has been carried about: a crease across one corner.
    [0, 1, 2, FORM].forEach((plate) =>
        plates.knock(plate, (ctx) => {
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(300, H);
            ctx.lineTo(W, H - 118);
            ctx.stroke();
        })
    );
    return plates;
};

const printBehind = (word, shape) => (plates) => {
    plates.die(outline).punch(hole);
    plates.ink(1, (ctx) => paintPart(ctx, PARTS.ring(0, 0, PARTS.R), { x: W / 2, y: HOLE, u: 19 }));
    plates.ink(2, (ctx) => paintPart(ctx, shape, { x: W / 2, y: H * 0.56, u: 92 }));
    plates.ink(FORM, (ctx) => {
        ctx.lineWidth = 1.3;
        ctx.strokeRect(22, 122, W - 44, H - 144);
    });
    const width = setLine(word).width;
    const u = 330 / width;
    [0, 1].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, word, plate, { x: 35, y: H - 58, u })));
    return plates;
};

const TAGS = [
    { stock: 'pink', print: printBehind('downtime', PARTS.circle(0, 0, 1.5)), rest: 0.17, size: 0.9, z: 12, long: 0.9 },
    { stock: 'white', print: printBehind('purchase', PARTS.arc(0, 0, 0, 180, 1.7)), rest: -0.19, size: 0.94, z: 64, long: 0.98 },
    { stock: 'canary', print: printFront, rest: -0.02, size: 1, z: 120, long: 1.08 },
];

export const tagScene = ({ slot }) =>
    stageScene({
        slot,
        build: ({ press, view, still }) => {
            const tags = TAGS.map((t) => ({
                ...t,
                swing: createSpring(t.rest, { stiffness: 26, damping: 1.7 }),
                turn: createSpring(0, { stiffness: 38, damping: 2.4 }),
                drop: createSpring(still ? 1 : 0, { stiffness: 60, damping: 8.5 }),
                sheet: { mesh: createSheet(press, 10, 14), plates: null, size: [W, H], mask: true, over: true, pass: new Float32Array([1, 1, 0, 1, 1]) },
                string: { mesh: createSheet(press, 1, 18), size: [8, 200], casts: true },
            }));
            const twine = createPlates(8, 200, 1);
            twine.ink(1, (ctx) => {
                for (let y = -10; y < 210; y += 14) {
                    ctx.beginPath();
                    ctx.moveTo(0, y + 6);
                    ctx.lineTo(8, y);
                    ctx.lineTo(8, y + 7);
                    ctx.lineTo(0, y + 13);
                    ctx.fill();
                }
            });
            const place = { x: 0, y: 0, k: 1, string: 150 };
            let stamped = still ? 1 : 0;
            let shake = 0;
            let was = { x: 0, t: 0 };
            const tint = () =>
                tags.forEach((t) => {
                    Object.assign(t.sheet, paperOf(t.stock));
                    Object.assign(t.string, paperOf('white'), { plates: twine });
                });
            tint();
            return {
                layout() {
                    place.k = view.narrow ? Math.min(1.1, (view.h * 0.62) / H, (view.w * 0.58) / W) : Math.min(1.12, (view.h * 0.69) / H, (view.w * 0.31) / W);
                    place.x = view.narrow ? 0 : -view.w * 0.225;
                    place.string = view.h * (view.narrow ? 0.24 : 0.16);
                    place.y = view.h / 2 + 14;
                    const fine = Math.min(2.4, view.dpr * place.k * 1.2);
                    tags.forEach((t) => {
                        if (t.sheet.plates && Math.abs(t.sheet.plates.asked - fine) < 0.2) return;
                        press.scrap(t.sheet.plates);
                        t.sheet.plates = t.print(createPlates(W, H, fine));
                        t.sheet.plates.asked = fine;
                    });
                },
                retint: tint,
                frame({ at, dt, seconds, lean, speed }) {
                    const down = still || at > 0.3;
                    const sheets = [];
                    // The wind the pointer makes when it passes close by.
                    const vx = pointer.active ? clamp((pointer.x - was.x) / Math.max(8, seconds * 1000 - was.t), -3, 3) : 0;
                    was = { x: pointer.x, t: seconds * 1000 };
                    // They hang against each other, so they turn more or less together.
                    const lead = clamp(tags[2].turn.value, -0.55, 0.55);
                    const near = pointer.active && Math.abs(pointer.x - view.w / 2 - place.x) < 300 * place.k ? 1 : 0;
                    let busy = false;
                    tags.forEach((t, i) => {
                        t.drop.target = down ? 1 : 0;
                        t.drop.step(dt);
                        t.swing.target = t.rest + lean.x * 0.06;
                        if (!still) {
                            t.swing.velocity += (speed * 0.9 * (i % 2 ? -1 : 1) * dt * 6 + vx * near * 5 * dt * (0.8 + i * 0.2)) * 0.6;
                            t.turn.velocity += (speed * 1.6 + vx * near * 5) * dt * (i % 2 ? 1 : -1);
                            t.swing.step(dt);
                            t.turn.step(dt);
                        }
                        const angle = clamp(t.swing.value, -0.7, 0.7);
                        const turn = lead + clamp(t.turn.value - lead, -0.15, 0.15) + Math.sin(seconds * 0.8 + i * 0.5) * 0.05;
                        const k = place.k * t.size;
                        const reach = place.string * t.long * (0.12 + 0.88 * t.drop.value) - (1 - t.drop.value) * (H * k + 80);
                        // The tag, hanging by its hole.
                        t.sheet.mesh.shape((u, v, out) => {
                            const x = u - 0.5;
                            out[0] = x * W;
                            out[1] = (v - 1) * H + HOLE;
                            out[2] = x * x * 42 + (1 - v) * (1 - v) * 22 * Math.sin(seconds * 0.7 + i * 0.6);
                        });
                        const sway = Math.sin(turn);
                        t.sheet.model = chain(translate(place.x, place.y, t.z), rotateZ(angle), translate(0, -reach, 0), rotateZ(angle * 0.5), rotateY(turn), rotateX(-0.06 + Math.abs(sway) * 0.05), scale(k));
                        t.string.mesh.shape((u, v, out) => {
                            const y = -reach * (1 - v);
                            out[0] = (u - 0.5) * 5 + Math.sin(v * Math.PI) * (angle - t.rest) * -14;
                            out[1] = y;
                            out[2] = t.z + 4;
                        });
                        t.string.model = chain(translate(place.x, place.y, 0), rotateZ(angle));
                        sheets.push(t.sheet, t.string);
                        busy = busy || t.swing.moving() || t.turn.moving() || t.drop.moving();
                    });
                    // Everything has settled: down comes the stamp.
                    const front = tags[2];
                    if (!stamped && at > 0.96 && front.drop.value > 0.96) {
                        stamped = seconds;
                        front.swing.velocity += 0.5;
                        front.turn.velocity -= 2.4;
                        shake = 1;
                    }
                    if (at < 0.5 && !still) stamped = 0;
                    shake = Math.max(0, shake - dt * 3);
                    front.sheet.pass = new Float32Array([1, 1, stamped ? 1 : 0, 1, 1]);
                    tags[0].sheet.pass = tags[1].sheet.pass = new Float32Array([1, 1, 1, 1, 1]);
                    const jolt = smooth(0, 1, shake) * 7;
                    tags.forEach((t) => (t.sheet.reg = new Float32Array([0, 0, lean.x * 6 + jolt, -lean.y * 5 - jolt * 0.6, 0, 0])));
                    return { sheets, more: down && (busy || at < 3), softness: 0.75 };
                },
            };
        },
    });
