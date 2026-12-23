import { damp, lerp, smooth } from '../../lib';
import { PARTS, paintLine, paintPart, setLine } from '../../kit/alphabet';
import { FORM_FONT, TYPED_FONT } from '../../fonts';
import { chain, rotateX, rotateZ, scale, translate } from '../mat';
import { createPanels } from '../paper';
import { FORM, TYPED, createPlates } from '../plates';
import { paperOf, stageScene } from '../stage';

/*
 * A project the pad has not met before, added in the CMS: a leaflet folded in three. It
 * opens like a letter; inside are the project's initials, one of the kit's shapes and what
 * it is built with.
 */
const PANEL = 270;
const W = PANEL * 3;
const H = 540;
const SHAPES = [PARTS.circle(0, 0, 1.6), PARTS.ring(0, 0, 1.75), PARTS.arc(0, 0, 90, 270, 2), PARTS.arc(0, 0, 0, 180, 2), PARTS.circle(-0.7, -0.7, 1.1) + PARTS.circle(0.9, 0.9, 1.1)];

const print = (plates, { lines, kicker, tools }) => {
    const words = lines.join(' ').split(' ').filter(Boolean);
    const initials = words.map((w) => w[0]).slice(0, 2).join('') || '?';
    const seed = [...lines.join('')].reduce((n, c) => n + c.charCodeAt(0), 0);
    const u = Math.min(62, (PANEL * 2 - 40) / setLine(initials).width);
    plates.ink(2, (ctx) => paintPart(ctx, SHAPES[seed % SHAPES.length], { x: PANEL * 1.42, y: H * 0.42, u: 108 }));
    [0, 1].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, initials, plate, { x: 34, y: H - 118, u })));
    plates.ink(FORM, (ctx) => {
        ctx.font = `600 19px ${FORM_FONT}`;
        ctx.fillText(kicker, 34, 48);
        if (tools.length) {
            ctx.fillText('Built with', PANEL * 2 + 28, 48);
            ctx.fillRect(PANEL * 2 + 28, 62, PANEL - 62, 1.4);
        }
        tools.slice(0, 9).forEach((_, i) => ctx.fillRect(PANEL * 2 + 28, 110 + i * 48, PANEL - 62, 1));
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        [1, 2].forEach((k) => {
            ctx.moveTo(k * PANEL, 0);
            ctx.lineTo(k * PANEL, H);
        });
        ctx.stroke();
    });
    plates.ink(TYPED, (ctx) => {
        ctx.font = `400 22px ${TYPED_FONT}`;
        tools.slice(0, 9).forEach((tool, i) => ctx.fillText(tool.slice(0, 16), PANEL * 2 + 28, 98 + i * 48));
    });
    [0, 1, 2].forEach((plate) => plates.knock(plate, (ctx) => [1, 2].forEach((k) => ctx.fillRect(k * PANEL - 0.8, 0, 1.6, H))));
    return plates;
};

export const leafletScene = ({ slot, project }) =>
    stageScene({
        slot,
        build: ({ press, view, still }) => {
            const mesh = createPanels(press, 3, 1);
            const sheet = { mesh, plates: null, size: [W, H] };
            const place = { x: 0, k: 1 };
            let open = still ? 1 : 0;
            const tint = () => Object.assign(sheet, paperOf('white'));
            tint();
            return {
                layout() {
                    place.k = view.narrow ? Math.min(1, (view.w * 0.94) / W) : Math.min(1.1, (view.w * 0.5) / W);
                    place.x = view.narrow ? 0 : view.w * 0.22;
                    const fine = Math.min(2.2, view.dpr * place.k * 1.2);
                    if (sheet.plates && Math.abs(sheet.plates.asked - fine) < 0.2) return;
                    press.scrap(sheet.plates);
                    sheet.plates = print(createPlates(W, H, fine), { lines: project.paper.lines, kicker: project.kicker || 'Project', tools: project.techStack });
                    sheet.plates.asked = fine;
                },
                retint: tint,
                frame({ at, dt, seconds, lean }) {
                    const goal = smooth(0.15, 1.05, at);
                    open = still ? 1 : damp(open, goal, 6, dt);
                    const right = lerp(3.02, 0.3 + Math.sin(seconds * 0.9) * 0.03, smooth(0, 0.62, open));
                    const left = lerp(3.08, 0.26 + Math.cos(seconds * 0.8) * 0.03, smooth(0.36, 1, open));
                    mesh.shape((i, j, out) => {
                        const y = (j - 0.5) * H;
                        const half = PANEL / 2;
                        if (i === 0) {
                            out[0] = -half - PANEL * Math.cos(left);
                            out[2] = PANEL * Math.sin(left) + (left > 1.6 ? 10 : 0);
                        } else if (i === 3) {
                            out[0] = half + PANEL * Math.cos(right);
                            out[2] = PANEL * Math.sin(right) + (right > 1.6 ? 5 : 0);
                        } else {
                            out[0] = i === 1 ? -half : half;
                            out[2] = 0;
                        }
                        out[1] = y;
                    });
                    sheet.model = chain(translate(place.x, 0, 30), rotateX(-0.34 - lean.y * 0.16), rotateZ(lerp(-0.4, -0.06, open) + lean.x * 0.04), scale(place.k));
                    sheet.reg = new Float32Array([0, 0, lean.x * 7, -lean.y * 6, -lean.x * 5, lean.y * 4]);
                    return { sheets: [sheet], more: at > 0 && at < 2.6 };
                },
            };
        },
    });
