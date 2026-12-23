import { clamp, hashString, lerp, seeded } from '../lib';
import { textWidth } from './scope';

/*
 * What each tape runs on the vector display. Side A acts out what the project does; side B
 * draws the parts it is made of, with traffic on the wires. Both only show things the project
 * copy says. A project without its own program gets a surface plotted from its name.
 *
 * A program is ({ pen, t }) => void, with t in seconds since the tape started.
 */
const TAU = Math.PI * 2;
const part = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ease = (k) => k * k * (3 - 2 * k);
const out = (k) => 1 - (1 - k) ** 3;

// Four words along the bottom, the current one bright: enough to follow along.
const steps = (pen, words, active) => {
    const size = 8.5;
    const gap = 26;
    const total = words.reduce((w, s) => w + textWidth(s, size), 0) + gap * (words.length - 1);
    let x = 200 - total / 2;
    words.forEach((w, i) => {
        pen.text(w, x, 287, size, { b: i === active ? 1 : 0.35 });
        if (i === active) {
            pen.line(
                [
                    [x, 293],
                    [x + textWidth(w, size), 293],
                ],
                1
            );
        }
        x += textWidth(w, size) + gap;
    });
};

const padlock = (pen, x, y, s, shut, b = 1) => {
    pen.rect(x - s, y - s * 0.4, s * 2, s * 1.6, b);
    const lift = (1 - shut) * s * 0.8;
    pen.line(
        [
            [x - s * 0.62, y - s * 0.4 - lift * 0.2],
            [x - s * 0.62, y - s * 1.1 - lift],
            [x - s * 0.3, y - s * 1.5 - lift],
            [x + s * 0.3, y - s * 1.5 - lift],
            [x + s * 0.62, y - s * 1.1 - lift],
            [x + s * 0.62, y - s * 0.4 - lift],
        ],
        b
    );
    pen.dot(x, y + s * 0.35, 1.1);
};

/* ---------- Prime Analyst: the ledger stays in the office, sealed copies go to a phone ---------- */

const prime = ({ pen, t }) => {
    const T = 9.5;
    const k = t % T;
    const rows = [58, 40, 66, 34, 52, 62];

    // The office, with a fence around it.
    pen.dash(
        [
            [22, 36],
            [182, 36],
            [182, 236],
            [22, 236],
            [22, 36],
        ],
        0.42,
        7,
        6
    );
    pen.text('Office', 32, 54, 8, { b: 0.42 });
    pen.round(42, 68, 116, 104, 7, 1);
    pen.round(49, 75, 102, 84, 3, 0.42);
    pen.line(
        [
            [88, 172],
            [84, 190],
            [116, 190],
            [112, 172],
        ],
        1
    );
    pen.text('Tally', 100, 216, 11, { align: 'center' });
    rows.forEach((w, i) => {
        const on = part(k, i * 0.28, i * 0.28 + 0.5);
        const y = 86 + i * 12.6;
        if (on > 0) {
            pen.line([[56, y], [56 + 20 * on, y]], 0.7);
            pen.line([[82, y], [82 + w * on, y]], 1);
        }
    });

    // The line out: the office calls the server, never the other way round.
    pen.line([[158, 122], [212, 122]], 0.42);
    pen.line([[250, 122], [286, 122]], 0.42);
    pen.round(212, 100, 38, 44, 4, 1);
    [111, 122, 133].forEach((y, i) => {
        pen.line([[219, y], [234, y]], 0.42);
        if (Math.floor(t * 3 + i) % 3) pen.dot(242, y, 1.1);
    });
    const seal = part(k, 2.2, 3.3);
    const hop = ease(part(k, 3.5, 4.3));
    const last = ease(part(k, 4.9, 5.6));
    if (k > 2 && k < 5.8) {
        const x = last > 0 ? lerp(231, 292, last) : lerp(162, 231, hop);
        padlock(pen, x, k > 4.3 && k < 4.9 ? 82 : lerp(122, 82, last > 0 ? 1 - last : part(k, 4, 4.3)), 9, ease(seal));
    }

    // The phone.
    pen.round(286, 40, 84, 196, 13, 1);
    pen.line([[318, 50], [338, 50]], 0.7);
    pen.round(293, 60, 70, 158, 4, 0.42);
    const show = k > 5.6 ? part(k, 5.6, 7) : k < 0.9 ? 1 - part(k, 0.2, 0.9) : 0;
    [26, 40, 32, 54, 46, 66].forEach((h, i) => {
        const up = out(clamp(show * 2.1 - i * 0.18, 0, 1)) * h;
        const x = 301 + i * 9.8;
        if (up > 1) pen.rect(x, 206 - up, 5.8, up, 1);
    });
    const line = [[301, 118], [311, 108], [321, 112], [331, 94], [341, 98], [354, 78]];
    const reach = part(show, 0.35, 1) * (line.length - 1);
    if (reach > 0) {
        const pts = line.slice(0, Math.floor(reach) + 1);
        const f = reach % 1;
        const n = Math.floor(reach);
        if (f && line[n + 1]) pts.push([lerp(line[n][0], line[n + 1][0], f), lerp(line[n][1], line[n + 1][1], f)]);
        pen.line(pts, 1);
        pen.dot(...pts[pts.length - 1], 1.8);
    }
    pen.line([[301, 206], [356, 206]], 0.7);

    steps(pen, ['Read', 'Seal', 'Send', 'See'], k < 2 ? 0 : k < 3.6 ? 1 : k < 5.6 ? 2 : 3);
};

/* ---------- Alpha: bottles in, checked, bagged and tagged ---------- */

const bottle = (pen, x, y, turn = 0, b = 1) => {
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const at = ([px, py]) => [x + px * c - py * s, y + px * s + py * c];
    pen.line([[-3, -46], [3, -46], [3, -40], [9, -31], [9, 0], [-9, 0], [-9, -31], [-3, -40]].map(at), b, true);
    pen.line([[-9, -24], [9, -24]].map(at), 0.42 * b);
    pen.line([[-9, -11], [9, -11]].map(at), 0.42 * b);
    pen.line([[-4, -49], [4, -49]].map(at), b);
};

const alpha = ({ pen, t }) => {
    const speed = 30;
    const space = 58;
    const belt = 190;
    const gate = 172;
    const end = 296;
    const shift = t * speed;

    // The belt.
    pen.line([[14, belt], [end, belt]], 1);
    pen.line([[14, belt + 22], [end, belt + 22]], 0.7);
    pen.arc(end, belt + 11, 11, -Math.PI / 2, Math.PI / 2, 1);
    for (let i = 0; i < 6; i++) {
        const x = 34 + i * 50;
        const a = shift / 9;
        pen.circle(x, belt + 11, 7.5, 0.7);
        pen.line([[x - Math.cos(a) * 7, belt + 11 - Math.sin(a) * 7], [x + Math.cos(a) * 7, belt + 11 + Math.sin(a) * 7]], 0.42);
    }
    pen.line([[40, belt + 22], [34, 256]], 0.42);
    pen.line([[262, belt + 22], [268, 256]], 0.42);

    // The bag at the end, with its tag.
    const filled = ((shift - (end - 20)) / space) % 5;
    const lip = 200;
    pen.line([[318, lip], [310, 252], [382, 252], [374, lip]], 1);
    pen.line([[313, lip], [379, lip]], 1);
    const level = 246 - (((filled + 5) % 5) / 5) * 38;
    for (let y = 246; y > level; y -= 7) pen.line([[318 - (y - 200) * 0.1, y], [374 + (y - 200) * 0.1, y]], 0.42);

    // Which bottle fails is fixed, so the line always tells the same story.
    let last = null;
    for (let n = Math.floor((shift - 420) / space); n <= Math.floor(shift / space); n++) {
        const x = -16 + shift - n * space;
        const bad = ((n % 4) + 4) % 4 === 2;
        const past = x - gate;
        if (past > -14 && past < 40) last = bad;
        if (bad && past > 26) {
            // Failed: off the belt and out of the picture.
            const f = (past - 26) / 34;
            if (f < 1.15) bottle(pen, gate + 26 + f * 26, belt - 28 * f + 92 * f * f, f * 2.2, f < 0.7 ? 1 : 0.42);
            continue;
        }
        if (x < end - 2) bottle(pen, x, belt);
        else {
            const f = (x - end + 2) / 30;
            if (f < 1.25) bottle(pen, end + f * 48, belt - 26 * f + 60 * f * f, f * 1.5);
        }
    }

    // The gate, with a scan line sweeping it.
    pen.line([[gate - 26, belt], [gate - 26, 96], [gate - 18, 86], [gate + 18, 86], [gate + 26, 96], [gate + 26, belt]], 1);
    const scan = 104 + (Math.sin(t * 5) * 0.5 + 0.5) * 78;
    pen.line([[gate - 26, scan], [gate + 26, scan]], 1);
    pen.dot(gate - 26, scan, 1.3);
    pen.dot(gate + 26, scan, 1.3);
    pen.text('QC', gate, 78, 13, { align: 'center' });
    if (last !== null) pen.text(last ? 'Hold' : 'Pass', gate, 46, 17, { align: 'center' });

    // The tag: every bag can be traced.
    pen.line([[346, lip], [346, 168]], 0.7);
    pen.round(322, 116, 48, 52, 5, 1);
    pen.circle(346, 124, 2.4, 0.7);
    [0, 3, 8, 11, 17, 20, 23, 29, 33].forEach((x, i) => pen.line([[329 + x, 134], [329 + x, 152]], i % 3 ? 0.7 : 1));
    pen.line([[329, 160], [329 + 33 * clamp((t % 6) / 2, 0, 1), 160]], 1);

    steps(pen, ['Bottles in', 'Checked', 'Bagged'], Math.floor(t / 2.2) % 3);
};

/* ---------- GeoJobs: roles pinned on a city, searched by moving a circle ---------- */

const PINS = (() => {
    const random = seeded(hashString('geojobs'));
    const list = [];
    for (let i = 0; i < 400 && list.length < 20; i++) {
        const [x, y] = [34 + random() * 332, 48 + random() * 200];
        const water = 92 + Math.sin(x / 62) * 34 + x * 0.16;
        if (Math.abs(y - water) > 20 && list.every((p) => Math.hypot(p[0] - x, p[1] - y) > 34)) list.push([x, y, random()]);
    }
    return list;
})();
const bend = (x, y) => [x + Math.sin(y / 58) * 9 + Math.sin(x / 71) * 5, y + Math.sin(x / 66) * 8 + Math.cos(y / 49) * 5];
const road = (fixed, across, from, to) =>
    Array.from({ length: 19 }, (_, i) => {
        const v = lerp(from, to, i / 18);
        return across ? bend(v, fixed) : bend(fixed, v);
    });
const ROADS = [
    ...[30, 66, 104, 146, 186, 224, 262, 302, 340, 376].map((x, i) => [road(x, false, i % 3 === 1 ? 44 : 24, i % 4 === 2 ? 210 : 256), i % 4 === 1 ? 0.42 : 0.22]),
    ...[36, 68, 98, 134, 168, 204, 240].map((y, i) => [road(y, true, i % 3 === 2 ? 58 : 12, i % 3 === 1 ? 330 : 388), i % 3 === 0 ? 0.42 : 0.22]),
];
const river = (off) => Array.from({ length: 33 }, (_, i) => [i * 12.5, 92 + Math.sin((i * 12.5) / 62) * 34 + i * 2 + off]);

const geojobs = ({ pen, t }) => {
    ROADS.forEach(([pts, b]) => pen.line(pts, b));
    pen.line(river(-9), 0.7);
    pen.line(river(9), 0.7);

    // The search: a circle that wanders over the map.
    const a = t * 0.42;
    const cx = 200 + Math.sin(a * 1.3 + 0.6) * 112;
    const cy = 142 + Math.sin(a * 1.9) * 58;
    const r = 58 + Math.sin(a * 2.3) * 13;
    pen.circle(cx, cy, r, 1);
    pen.dash(
        Array.from({ length: 41 }, (_, i) => [cx + Math.cos((i / 40) * TAU) * (r + 7), cy + Math.sin((i / 40) * TAU) * (r + 7)]),
        0.42,
        4,
        8,
        t * 14
    );
    pen.line([[cx - 7, cy], [cx + 7, cy]], 1);
    pen.line([[cx, cy - 7], [cx, cy + 7]], 1);

    PINS.forEach(([x, y, seed], i) => {
        const age = t - 0.6 - i * 0.22;
        if (age < 0) return;
        const drop = out(clamp(age / 0.45, 0, 1));
        const top = lerp(-20, y, drop);
        const hit = Math.hypot(x - cx, y - cy) < r;
        const s = hit ? 1.34 : 0.92;
        const b = hit ? 1 : 0.7;
        pen.line([[x, top], [x - 5.2 * s, top - 9.4 * s], [x - 4.4 * s, top - 14.4 * s], [x, top - 17 * s], [x + 4.4 * s, top - 14.4 * s], [x + 5.2 * s, top - 9.4 * s]], b, true);
        if (hit) pen.dot(x, top - 10.6 * s, 1.5);
        const ring = (age - 0.45 + seed * 3) % 3;
        if (hit && ring < 0.9) pen.arc(x, y, 3 + ring * 14, 0, TAU, 0.7 * (1 - ring));
    });

    steps(pen, ['Crawl', 'Clean', 'Pin', 'Search'], t < 0.6 ? 0 : t < 1.6 ? 1 : t < 5 ? 2 : 3);
};

/* ---------- The voice engine: three channels, one conversation ---------- */

const voice = ({ pen, t }) => {
    const turn = 3.4;
    const active = Math.floor(t / turn) % 3;
    const into = (t % turn) / turn;
    const [ox, oy, r] = [264, 146, 54];
    const lit = (i) => (i === active ? 1 : 0.42);

    // A telephone.
    const p = lit(0);
    pen.line([[48, 66], [42, 60], [44, 50], [56, 44], [92, 44], [104, 50], [106, 60], [100, 66], [90, 64], [88, 56], [60, 56], [58, 64]], p, true);
    pen.line([[60, 62], [50, 88], [98, 88], [88, 62]], p);
    pen.circle(74, 74, 7.5, p);
    // A text message.
    const m = lit(1);
    pen.line([[44, 118], [104, 118], [104, 152], [70, 152], [58, 164], [58, 152], [44, 152]], m, true);
    [0, 1, 2].forEach((i) => pen.circle(62 + i * 12, 135, active === 1 && Math.floor(t * 4) % 3 === i ? 3.6 : 2.2, m));
    // A browser.
    const w = lit(2);
    pen.round(42, 192, 64, 46, 4, w);
    pen.line([[42, 203], [106, 203]], w);
    pen.line([[50, 214], [50 + (active === 2 ? 44 * Math.min(1, into * 1.6) : 34), 214]], w);
    pen.line([[50, 224], [50 + (active === 2 ? 30 * clamp(into * 1.6 - 0.5, 0, 1) : 22), 224]], w);

    // The line in use carries the voice; the others are quiet.
    [66, 135, 215].forEach((y, i) => {
        const from = [112, y];
        const to = [ox - r - 12, lerp(y, oy, 0.72)];
        if (i !== active) {
            pen.line([from, to], 0.22);
            return;
        }
        pen.line(
            Array.from({ length: 46 }, (_, j) => {
                const f = j / 45;
                const swell = Math.sin(f * Math.PI) * 11 * (0.5 + 0.5 * Math.sin(t * 3.1 + f * 4));
                return [lerp(from[0], to[0], f), lerp(from[1], to[1], f) + Math.sin(f * 34 - t * 15) * swell];
            }),
            1
        );
    });

    // The assistant.
    const loud = 0.5 + 0.5 * Math.sin(t * 2.7) * Math.sin(t * 1.3);
    [0, 1, 2].forEach((ring) => {
        const n = 72;
        pen.line(
            Array.from({ length: n }, (_, i) => {
                const a = (i / n) * TAU;
                const wave = Math.sin(a * 5 + t * 3.4 + ring) * 4.5 + Math.sin(a * 9 - t * 5.1 + ring * 2) * 2.8;
                const rr = r - ring * 13 + wave * (0.35 + loud) * (1 - ring * 0.2);
                return [ox + Math.cos(a) * rr, oy + Math.sin(a) * rr];
            }),
            [1, 0.7, 0.42][ring],
            true
        );
    });
    pen.dot(ox, oy, 2.6);

    // What it remembers: one ring that keeps filling, whichever channel is open.
    const memory = ((t / (turn * 6)) % 1) * 36;
    for (let i = 0; i < 36; i++) {
        const a = -Math.PI / 2 + (i / 36) * TAU;
        const on = i < memory;
        pen.line([[ox + Math.cos(a) * 80, oy + Math.sin(a) * 80], [ox + Math.cos(a) * (on ? 91 : 84), oy + Math.sin(a) * (on ? 91 : 84)]], on ? 1 : 0.42);
    }
    pen.text('Memory', ox, 40, 8, { b: 0.7, align: 'center' });

    steps(pen, ['Call', 'Text', 'Chat'], active);
};

/* ---------- FormsFlow: a form becomes a letter, and the letter becomes a row ---------- */

const forms = ({ pen, t }) => {
    const T = 7.2;
    const k = t % T;
    const n = Math.floor(t / T);
    const fold = ease(part(k, 3, 3.7));
    const fly = ease(part(k, 3.7, 5));
    const back = part(k, 5.6, 6.4);

    // The form.
    const alive = k < 3.75 || k > 5.6;
    if (alive) {
        const s = k > 5.6 ? out(back) : 1 - fold * 0.72;
        const [cx, cy] = [102, 142];
        const at = (x, y) => [cx + (x - cx) * s, cy + (y - cy) * s];
        const box = (x, y, w, h, b) => pen.line([at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)], b, true);
        box(38, 44, 128, 196, 1);
        [70, 112, 154].forEach((y, i) => {
            pen.line([at(50, y - 8), at(50 + [28, 36, 44][i], y - 8)], 0.42);
            box(50, y, 104, 20, 0.7);
            const typed = k > 5.6 ? 0 : part(k, 0.3 + i * 0.75, 0.95 + i * 0.75);
            if (typed > 0) {
                pen.line(Array.from({ length: 24 }, (_, j) => at(56 + (j / 23) * typed * [64, 82, 50][i], y + 10 + Math.sin(j * 2.1 + i) * 3)), 1);
                if (typed < 1) pen.dot(...at(58 + typed * [64, 82, 50][i], y + 10), 1.6);
            }
        });
        const press = k > 2.6 && k < 3 ? 1 : 0;
        box(50 + press * 2, 200 + press * 2, 52 - press * 4, 22 - press * 4, 1);
        pen.line([at(62, 211), at(90, 211)], 1);
    }
    // The letter.
    if (fold > 0.6 && fly < 1) {
        const x = lerp(102, 262, fly);
        const y = lerp(142, 74, fly) - Math.sin(fly * Math.PI) * 42;
        pen.rect(x - 19, y - 12, 38, 24, 1);
        pen.line([[x - 19, y - 12], [x, y + 3], [x + 19, y - 12]], 1);
    }
    // The inbox: the newest row pushes the others down.
    pen.round(222, 44, 146, 196, 6, 1);
    pen.line([[222, 64], [368, 64]], 0.7);
    pen.circle(233, 54, 2.6, 0.7);
    pen.circle(242, 54, 2.6, 0.7);
    const push = ease(part(k, 4.9, 5.5));
    for (let i = 0; i < 6; i++) {
        const y = 86 + (i - 1 + push) * 30;
        if (y < 74 || y > 226) continue;
        const id = n - i;
        const len = 46 + (((id * 37) % 5) + 5) % 5 * 9;
        const fresh = i === 0 || (i === 1 && k < 1.4 && n > 0);
        pen.rect(232, y - 6, 11, 11, fresh ? 1 : 0.42);
        if (i > 1) pen.line([[234, y], [237, y + 3], [241, y - 4]], 0.42);
        pen.line([[252, y - 3], [252 + len, y - 3]], fresh ? 1 : 0.42);
        pen.line([[252, y + 4], [252 + len * 0.6, y + 4]], fresh ? 0.7 : 0.22);
    }
    // The alert.
    const ring = part(k, 5, 5.9);
    if (ring > 0 && ring < 1) {
        [0, 1, 2].forEach((i) => pen.arc(368, 44, 9 + i * 7, -Math.PI * 0.42 + Math.sin(k * 40) * 0.04, -Math.PI * 0.08, ring * 3 > i ? 1 - ring * 0.6 : 0));
        pen.dot(368, 44, 2.6);
    }

    steps(pen, ['Fill', 'Send', 'Alert', 'Track'], k < 2.6 ? 0 : k < 4.9 ? 1 : k < 5.9 ? 2 : 3);
};

/* ---------- Anything else: the ripple every plotter was shown off with ---------- */

const ripple = (project) => {
    const next = seeded(hashString(project.title));
    const [waves, lean, pull] = [2.6 + next() * 2.2, 0.5 + next() * 0.9, 0.35 + next() * 0.5];
    const lines = project.title.split(/\s+/).reduce((l, w) => {
        const last = l[l.length - 1];
        if (last && `${last} ${w}`.length <= 24) l[l.length - 1] = `${last} ${w}`;
        else l.push(w);
        return l;
    }, []);
    return ({ pen, t }) => {
        // Drawn front to back; a line only shows where it rises above everything before it.
        const cols = 64;
        const horizon = new Array(cols + 1).fill(Infinity);
        for (let row = 0; row < 26; row++) {
            const v = 1 - (row / 25) * 2;
            let run = [];
            for (let i = 0; i <= cols; i++) {
                const u = (i / cols) * 2 - 1;
                const d = Math.hypot(u * 1.15, v * lean + pull * 0.2) * Math.PI * waves;
                const z = (Math.sin(d - t * 2.4) / (0.9 + d * 0.42)) * 64;
                const x = 200 + u * (164 - row * 2.1);
                const y = 206 - row * 4.3 - z * 0.8;
                if (y < horizon[i]) {
                    horizon[i] = y;
                    run.push([x, y]);
                } else {
                    pen.line(run, row % 5 ? 0.7 : 1);
                    run = [];
                }
            }
            pen.line(run, row % 5 ? 0.7 : 1);
        }
        const shown = lines.slice(0, 2);
        shown.forEach((l, i) => pen.text(l, 200, 284 - (shown.length - 1 - i) * 17, 10, { align: 'center' }));
    };
};

/* ---------- Side B: the parts, and the traffic between them ---------- */

// name: [label, x, y, shape]; wires run from the part that opens the connection.
const SCHEMATICS = {
    prime: {
        parts: { app: ['Flutter app', 62, 60], api: ['FastAPI', 184, 60], win: ['Connector', 332, 60], tally: ['Tally', 332, 160, 'ghost'], pg: ['Postgres', 74, 220, 'store'], redis: ['Redis', 184, 220, 'store'], kms: ['AWS KMS', 288, 236] },
        wires: [['app', 'api'], ['win', 'api', 'WebSocket'], ['win', 'tally'], ['api', 'pg'], ['api', 'redis'], ['api', 'kms']],
    },
    alpha: {
        parts: { app: ['Flutter app', 76, 54], web: ['React admin', 76, 142], api: ['Node API', 206, 98], db: ['MongoDB', 330, 98, 'store'], ci: ['GitHub Actions', 92, 236], run: ['Runner', 222, 236], save: ['Backups', 330, 196, 'store'] },
        wires: [['app', 'api'], ['web', 'api'], ['api', 'db'], ['db', 'save'], ['ci', 'run'], ['run', 'api', 'Deploy']],
    },
    geojobs: {
        parts: { crawl: ['Playwright', 78, 60], queue: ['BullMQ', 200, 60], redis: ['Redis', 322, 60, 'store'], ai: ['AI extract', 200, 146], geo: ['PostGIS', 78, 232, 'store'], find: ['Meilisearch', 206, 232, 'store'], map: ['Map', 328, 232] },
        wires: [['crawl', 'queue'], ['queue', 'redis'], ['queue', 'ai'], ['ai', 'geo'], ['ai', 'find'], ['map', 'find', 'Search']],
    },
    voice: {
        parts: { twilio: ['Twilio', 66, 72], web: ['Web chat', 66, 198], nginx: ['Nginx', 166, 136], api: ['Session', 262, 136], stt: ['Speech in', 346, 52], llm: ['LLM', 350, 136], tts: ['Speech out', 342, 222] },
        wires: [['twilio', 'nginx'], ['web', 'nginx'], ['nginx', 'api'], ['api', 'stt'], ['api', 'llm'], ['api', 'tts']],
    },
    forms: {
        parts: { form: ['HTML form', 74, 136], api: ['Express', 198, 136], db: ['MongoDB', 326, 136, 'store'], mail: ['SMTP', 198, 46], admin: ['React admin', 252, 232] },
        wires: [['form', 'api', 'Post'], ['api', 'db'], ['api', 'mail'], ['admin', 'api']],
    },
};

const label = (text) => String(text).toUpperCase().slice(0, 16);

const schematicFor = (project) => {
    const known = SCHEMATICS[project.key];
    if (known) return known;
    // No drawing for this one: the parts list, around the project.
    const list = (project.techStack || []).slice(0, 7);
    const parts = { hub: [project.title.split(/\s+/).find((w) => w.length > 2) || project.title, 200, 138] };
    list.forEach((name, i) => {
        const a = -Math.PI / 2 + (i / list.length) * TAU;
        parts[`p${i}`] = [name, 200 + Math.cos(a) * 128, 138 + Math.sin(a) * 92];
    });
    return { parts, wires: list.map((_, i) => ['hub', `p${i}`]) };
};

const schematic = (project) => {
    const { parts, wires } = schematicFor(project);
    const size = 8;
    const boxes = Object.fromEntries(
        Object.entries(parts).map(([k, [name, x, y, shape]]) => {
            const text = label(name);
            return [k, { text, x, y, shape, w: textWidth(text, size) + 20, h: 26 }];
        })
    );
    // Where a wire leaves a box: the edge that faces the other part.
    const edge = (a, b) => {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const k = Math.min((a.w / 2 + 2) / (Math.abs(dx) || 1e-6), (a.h / 2 + (a.shape === 'store' ? 6 : 2)) / (Math.abs(dy) || 1e-6));
        return [a.x + dx * k, a.y + dy * k];
    };
    const lines = wires.map(([from, to, name], i) => {
        const [a, b] = [boxes[from], boxes[to]];
        return { a: edge(a, b), b: edge(b, a), name, phase: i * 0.37 };
    });
    return ({ pen, t }) => {
        Object.values(boxes).forEach(({ text, x, y, w, h, shape }) => {
            if (shape === 'store') {
                pen.line(Array.from({ length: 21 }, (_, i) => [x + Math.cos((i / 20) * TAU) * (w / 2), y - h / 2 + Math.sin((i / 20) * TAU) * 5]), 1);
                pen.line([[x - w / 2, y - h / 2], [x - w / 2, y + h / 2]], 1);
                pen.line([[x + w / 2, y - h / 2], [x + w / 2, y + h / 2]], 1);
                pen.line(Array.from({ length: 11 }, (_, i) => [x - Math.cos((i / 10) * Math.PI) * (w / 2), y + h / 2 + Math.sin((i / 10) * Math.PI) * 5]), 1);
            } else if (shape === 'ghost') {
                pen.dash([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2]], 0.7, 5, 4);
            } else pen.rect(x - w / 2, y - h / 2, w, h, 1);
            pen.text(text, x, y + (shape === 'store' ? 6 : 4), size, { align: 'center' });
        });
        lines.forEach(({ a, b, name, phase }) => {
            pen.line([a, b], 0.42);
            const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
            // A request goes over, an answer comes back.
            const k = (t * (70 / Math.max(50, length)) + phase) % 2;
            const f = k < 1 ? k : 2 - k;
            pen.dot(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 1.9);
            if (!name) return;
            const flat = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
            const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
            pen.text(name, flat ? mx : mx + 9, flat ? my - 7 : my, 6.4, { align: flat ? 'center' : 'left', b: 0.7 });
        });
    };
};

const SIDE_A = { prime, alpha, geojobs, voice, forms };

export const programFor = (project, side) => (side === 'b' ? schematic(project) : SIDE_A[project.key] || ripple(project));
