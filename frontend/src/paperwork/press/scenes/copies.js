import { damp, lerp, smooth } from '../../lib';
import { PARTS, paintLine, paintPart } from '../../kit/alphabet';
import { FORM_FONT, TYPED_FONT } from '../../fonts';
import { chain, rotateX, rotateZ, scale, translate } from '../mat';
import { createSheet, createSpring } from '../paper';
import { FORM, TYPED, createPlates } from '../plates';
import { paperOf, stageScene } from '../stage';

/*
 * FormsFlow: a form in triplicate. Whatever is typed on the top copy goes through to the two
 * underneath, a little fainter each time, exactly as one submission reaches the inbox, the
 * e-mail alert and the dashboard. The page has a real field for it: write(text).
 */
const W = 440;
const H = 560;
const COPIES = [
    { stock: 'pink', name: 'Dashboard copy', no: '3', shape: PARTS.arc(0, 0, 0, 180, 1.7) },
    { stock: 'canary', name: 'E-mail copy', no: '2', shape: PARTS.ring(0, 0, 1.7) },
    { stock: 'white', name: 'Inbox copy', no: '1', shape: PARTS.circle(0, 0, 1.4) },
];

const wrap = (text, most) => {
    const lines = [''];
    text.split(/\s+/).forEach((word) => {
        const last = lines.length - 1;
        if (`${lines[last]} ${word}`.trim().length <= most) lines[last] = `${lines[last]} ${word}`.trim();
        else lines.push(word.slice(0, most));
    });
    return lines.slice(0, 4);
};

const printForm = (plates, copy) => {
    plates.ink(2, (ctx) => paintPart(ctx, copy.shape, { x: W - 104, y: 112, u: 50 }));
    [0, 1].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, copy.no, plate, { x: W - 132, y: 148, u: 14 })));
    plates.ink(FORM, (ctx) => {
        ctx.lineWidth = 1.4;
        ctx.strokeRect(22, 22, W - 44, H - 44);
        ctx.beginPath();
        [206, 268, 330, H - 66].forEach((y) => {
            ctx.moveTo(22, y);
            ctx.lineTo(W - 22, y);
        });
        ctx.stroke();
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        [390, 426, 462].forEach((y) => {
            ctx.moveTo(34, y);
            ctx.lineTo(W - 34, y);
        });
        ctx.stroke();
        ctx.font = `560 15px ${FORM_FONT}`;
        ctx.fillText('Message from the website', 34, 48);
        ctx.fillText('Name', 34, 224);
        ctx.fillText('E-mail', 34, 286);
        ctx.fillText('Message', 34, 348);
        ctx.font = `720 19px ${FORM_FONT}`;
        ctx.fillText(copy.name, 34, H - 38);
    });
    return plates;
};

const fill = (plates, text, depth) => {
    plates.clear(TYPED);
    // The deeper the copy, the softer the carbon.
    const ghosts = [[[0, 0, 1]], [[0, 0, 0.62], [0.7, 0.4, 0.4], [-0.5, 0.5, 0.3]], [[0, 0, 0.45], [1.1, 0.5, 0.34], [-0.9, -0.4, 0.3], [0.2, 1, 0.24]]][depth];
    plates.ink(TYPED, (ctx) => {
        ctx.font = `400 22px ${TYPED_FONT}`;
        ghosts.forEach(([dx, dy, a]) => {
            ctx.globalAlpha = a;
            ctx.fillText('Asha Mehta', 34 + dx, 254 + dy);
            ctx.fillText('asha@example.com', 34 + dx, 316 + dy);
            wrap(text, 27).forEach((line, i) => ctx.fillText(line, 34 + dx, 383 + i * 36 + dy));
        });
    });
};

export const SAMPLE = 'Can you call me back about Friday?';

export const copiesScene = ({ slot }) =>
    stageScene({
        slot,
        build: ({ press, view, still, invalidate }) => {
            const sheets = COPIES.map((c) => ({ mesh: createSheet(press, 14, 18), plates: null, size: [W, H] }));
            const gap = createSpring(still ? 1 : 0, { stiffness: 90, damping: 13 });
            const place = { x: 0, y: 0, k: 1 };
            let text = SAMPLE;
            let shown = still ? text.length : 0;
            let turned = still ? 1 : 0;
            let written = '';
            const tint = () =>
                sheets.forEach((s, i) => {
                    Object.assign(s, paperOf(COPIES[i].stock));
                    // Carbon paper copies in blue.
                    if (i < 2) s.inks[TYPED] = paperOf('blue').inks[4];
                });
            tint();
            const write = () => {
                const now = text.slice(0, shown);
                if (now === written) return;
                written = now;
                sheets.forEach((s, i) => s.plates && fill(s.plates, now, 2 - i));
            };
            return {
                // From the field on the page.
                write(next) {
                    text = next;
                    shown = next.length;
                    gap.velocity -= 1.6;
                    invalidate();
                },
                layout() {
                    place.k = view.narrow ? Math.min(0.6, (view.w * 0.66) / W, (view.h * 0.46) / H) : Math.min(1.1, (view.w * 0.36) / W, (view.h * 0.62) / H);
                    place.x = view.narrow ? 0 : -view.w * 0.235;
                    place.y = view.narrow ? -view.h * 0.17 : -view.h * 0.15;
                    const fine = Math.min(2.2, view.dpr * place.k * 1.2);
                    sheets.forEach((s, i) => {
                        if (s.plates && Math.abs(s.plates.asked - fine) < 0.2) return;
                        press.scrap(s.plates);
                        s.plates = printForm(createPlates(W, H, fine), COPIES[i]);
                        s.plates.asked = fine;
                        written = null;
                    });
                    write();
                },
                retint: tint,
                frame({ at, dt, seconds, lean }) {
                    const goal = smooth(0.2, 1.05, at);
                    gap.target = goal;
                    if (!still) gap.step(dt);
                    turned = still ? 1 : damp(turned, goal, 7, dt);
                    // It is typed in once, as an example, when the copies have come apart.
                    if (!still && at > 0.9 && shown < text.length) shown = Math.min(text.length, shown + dt * 26);
                    const count = Math.floor(shown);
                    if (written === null || text.slice(0, count) !== written) {
                        const before = shown;
                        shown = count;
                        write();
                        shown = before;
                    }
                    const k = place.k;
                    const apart = Math.max(3, gap.value * (view.narrow ? 180 : 205));
                    sheets.forEach((s, i) => {
                        s.mesh.shape((u, v, out) => {
                            const x = u - 0.5;
                            const y = v - 0.5;
                            out[0] = x * W;
                            out[1] = y * H;
                            out[2] = Math.sin(x * 2.6 + y * 1.8 + seconds * 0.9 + i * 1.7) * 9 * gap.value + x * y * 26 * gap.value;
                        });
                        s.model = chain(
                            translate(place.x, place.y, 0),
                            rotateX(lerp(-0.12, -0.92, turned) - lean.y * 0.2),
                            rotateZ(lerp(0.05, -0.5, turned) + lean.x * 0.22),
                            translate(0, 0, (i * apart + 14) * k),
                            scale(k)
                        );
                        s.reg = new Float32Array([0, 0, lean.x * 6, -lean.y * 5, -lean.x * 5, lean.y * 4]);
                    });
                    return { sheets, more: at > 0 && at < 2.6, softness: 0.8 };
                },
            };
        },
    });
