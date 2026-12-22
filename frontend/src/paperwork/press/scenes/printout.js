import { damp, isDark, lerp, smooth } from '../../lib';
import { paintLine } from '../../kit/alphabet';
import { TYPED_FONT } from '../../fonts';
import { chain, rotateX, rotateZ, scale, translate } from '../mat';
import { createPanels } from '../paper';
import { FORM, TYPED, createPlates } from '../plates';
import { paperOf, stageScene } from '../stage';

/*
 * Prime Analyst: the day-book printout, on fan-fold paper with green bars. It is fed up out
 * of its stack as the sheet is uncovered, and the further down it goes the more the ledger
 * turns into what the software makes of it: the bars of the paper become the bars of a chart.
 * Everything on it is made up.
 */
const W = 640;
const PAGE = 264;
const PAGES = 7;
const LINE = PAGE / 12;
const EDGE = 30;

const LEDGER = [
    ['01-04', 'Opening balance', '', '4,12,000'],
    ['02-04', 'Sales, invoice 118', 'Sale', '86,400'],
    ['02-04', 'Yarn, 40 cones', 'Purc', '31,250'],
    ['03-04', 'Courier', 'Pymt', '1,180'],
    ['05-04', 'Sales, invoice 119', 'Sale', '1,24,900'],
    ['06-04', 'Electricity', 'Pymt', '18,730'],
    ['08-04', 'Received on account', 'Rcpt', '75,000'],
    ['09-04', 'Sales, invoice 120', 'Sale', '58,350'],
    ['11-04', 'Salaries', 'Pymt', '1,46,000'],
    ['12-04', 'Sales, invoice 121', 'Sale', '2,02,600'],
    ['14-04', 'Packing material', 'Purc', '12,940'],
    ['15-04', 'Sales, invoice 122', 'Sale', '97,700'],
    ['17-04', 'Bank charges', 'Jrnl', '590'],
    ['18-04', 'Received on account', 'Rcpt', '1,60,000'],
    ['20-04', 'Sales, invoice 123', 'Sale', '1,31,450'],
    ['21-04', 'Machine service', 'Pymt', '22,000'],
    ['23-04', 'Sales, invoice 124', 'Sale', '64,800'],
    ['24-04', 'Yarn, 90 cones', 'Purc', '70,300'],
    ['26-04', 'Sales, invoice 125', 'Sale', '1,88,150'],
    ['28-04', 'Rent', 'Pymt', '45,000'],
    ['29-04', 'Sales, invoice 126', 'Sale', '1,09,900'],
    ['30-04', 'Closing balance', '', '7,96,310'],
];
const MONTHS = [
    ['Apr', 0.42],
    ['May', 0.55],
    ['Jun', 0.38],
    ['Jul', 0.61],
    ['Aug', 0.72],
    ['Sep', 0.58],
    ['Oct', 0.94],
    ['Nov', 0.81],
    ['Dec', 0.67],
];

const print = (plates) => {
    const H = PAGE * PAGES;
    const type = (text, x, y, size = 15.5, align = 'left', bold = false) =>
        plates.ink(TYPED, (ctx) => {
            ctx.font = `${bold ? 700 : 400} ${size}px ${TYPED_FONT}`;
            ctx.textAlign = align;
            ctx.fillText(text, x, y);
        });
    // The bars: one band in ink, one band bare, all the way down.
    plates.ink(0, (ctx) => {
        for (let y = LINE * 2; y < H; y += LINE * 4) ctx.fillRect(EDGE + 6, y, W - EDGE * 2 - 12, LINE * 2);
    });
    plates.ink(FORM, (ctx) => {
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 0.8;
        [EDGE, W - EDGE].forEach((x) => {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
        });
        ctx.setLineDash([7, 5]);
        for (let k = 1; k < PAGES; k++) {
            ctx.beginPath();
            ctx.moveTo(0, k * PAGE);
            ctx.lineTo(W, k * PAGE);
            ctx.stroke();
        }
    });
    [1, 2].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, 'day book', plate - 1, { x: 48, y: 108, u: 13.4 })));
    type('Sample data', W - 48, 62, 15.5, 'right');
    type('April to December', W - 48, 84, 15.5, 'right');
    type('Page 1', W - 48, 106, 15.5, 'right');

    /* The ledger. Each amount is also a bar, thin at first. */
    let y = LINE * 7 + 16;
    LEDGER.forEach(([date, text, kind, amount], i) => {
        type(date, 48, y);
        type(text, 118, y);
        type(kind, 372, y);
        type(amount, W - 48, y, 15.5, 'right');
        const value = Number(amount.replace(/,/g, '')) / 796310;
        const thick = lerp(2, 17, (i / LEDGER.length) ** 1.6);
        plates.ink(kind === 'Sale' || kind === 'Rcpt' ? 2 : 1, (ctx) => ctx.fillRect(48, y + 5 - thick, Math.max(4, value * (W - 96)), thick));
        y += LINE;
    });

    /* And then the chart, one bar of the paper for each month. */
    const top = PAGE * 3 + LINE * 2;
    [1, 2].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, 'sales', plate - 1, { x: 48, y: top + 58, u: 13.4 })));
    type('by month', W - 48, top + 36, 19, 'right');
    type('in lakh rupees', W - 48, top + 58, 15.5, 'right');
    MONTHS.forEach(([name, value], i) => {
        const at = PAGE * 3 + LINE * 6 + i * LINE * 4;
        const long = value * (W - 210);
        plates.ink(2, (ctx) => ctx.fillRect(104, at + 3, long, LINE * 2 - 6));
        plates.ink(1, (ctx) => ctx.fillRect(104, at + 3, long * lerp(0.35, 0.7, (i * 0.37) % 1), LINE * 2 - 6));
        type(name, 48, at + 28, 19);
        type((value * 48).toFixed(1), 104 + long + 10, at + 28, 19, 'left', true);
    });
    const end = PAGE * 3 + LINE * 6 + MONTHS.length * LINE * 4 + 12;
    [1, 2].forEach((plate) => plates.ink(plate, (ctx) => paintLine(ctx, '272.6', plate - 1, { x: 48, y: end + 96, u: 17 })));
    type('lakh so far', 350, end + 96, 19);

    // The pins of the printer leave little gaps in every letter.
    plates.knock(TYPED, (ctx) => {
        for (let line = 0; line < H; line += 2.6) ctx.fillRect(0, line, W, 0.55);
    });
    // Sprocket holes, and wear along the folds.
    plates.punch((ctx) => {
        for (let k = 0; k * LINE < H; k++) {
            [EDGE / 2, W - EDGE / 2].forEach((x) => {
                ctx.beginPath();
                ctx.arc(x, k * LINE + LINE / 2, 5, 0, 7);
                ctx.fill();
            });
        }
    });
    [0, 1, 2].forEach((plate) =>
        plates.knock(plate, (ctx) => {
            for (let k = 1; k < PAGES; k++) ctx.fillRect(0, k * PAGE - 0.8, W, 1.6);
        })
    );
    return plates;
};

export const printoutScene = ({ slot }) =>
    stageScene({
        slot,
        build: ({ press, view, still }) => {
            const mesh = createPanels(press, 1, PAGES);
            const paper = { mesh, plates: null, size: [W, PAGE * PAGES], mask: true };
            const place = { x: 0, scale: 1 };
            let open = still ? 1 : 0;
            let feed = 0;
            const tint = () => {
                Object.assign(paper, paperOf('white'));
                const [, pink, , type, form] = paper.inks;
                paper.inks = isDark() ? [[0.06, 0.24, 0.17], pink, [0.27, 0.46, 1], type, form] : [[0.74, 0.92, 0.8], pink, [0.36, 0.62, 1], type, form];
            };
            tint();
            return {
                layout() {
                    place.scale = view.narrow ? Math.min(0.74, (view.w * 0.86) / W) : Math.min(1.1, (view.w * 0.42) / W);
                    place.x = view.narrow ? view.w * 0.02 : view.w * 0.243;
                    const fine = Math.min(2, view.dpr * place.scale * 1.15);
                    if (!paper.plates || Math.abs(paper.plates.asked - fine) > 0.2) {
                        press.scrap(paper.plates);
                        paper.plates = print(createPlates(W, PAGE * PAGES, fine));
                        paper.plates.asked = fine;
                    }
                },
                retint: tint,
                frame({ at, dt, lean, seconds }) {
                    const goal = smooth(0.12, 1.05, at);
                    open = still ? 1 : damp(open, goal, 7, dt);
                    const along = still ? 0.62 : smooth(0.85, 1.95, at);
                    feed = still ? along : damp(feed, along, 6, dt);
                    // Page by page out of the stack; a little of the fold always stays in.
                    const ys = [0];
                    const zs = [0];
                    for (let k = 0; k < PAGES; k++) {
                        const o = smooth(k * 0.09, k * 0.09 + 0.46, open);
                        const fold = lerp(1.5, 0.21 + 0.03 * Math.sin(seconds * 0.9 + k), o);
                        ys.push(ys[k] - PAGE * Math.cos(fold));
                        zs.push(zs[k] + (k % 2 ? -1 : 1) * PAGE * Math.sin(fold));
                    }
                    const low = Math.min(...zs);
                    mesh.shape((i, j, out) => {
                        const k = PAGES - j;
                        out[0] = (i - 0.5) * W;
                        out[1] = ys[k];
                        out[2] = zs[k] - low;
                    });
                    const total = -ys[PAGES] * place.scale;
                    const start = view.h * (view.narrow ? 0.275 : 0.4);
                    const y = lerp(start - (1 - open) * view.h * 0.7, Math.max(start, total - view.h * (view.narrow ? 0.3 : 0.36)), feed);
                    const s = place.scale;
                    paper.model = chain(
                        translate(place.x, 0, 6),
                        rotateX(-0.2 - lean.y * 0.1),
                        rotateZ(-0.075 + lean.x * 0.03),
                        translate(0, y - view.h * 0.02, 0),
                        scale(s)
                    );
                    paper.reg = new Float32Array([0, 0, lean.x * 7, -lean.y * 6, -lean.x * 5, lean.y * 4]);
                    return { sheets: [paper], more: at < 2.4 && (Math.abs(open - goal) > 0.002 || Math.abs(feed - along) > 0.002 || open > 0.5) };
                },
            };
        },
    });
