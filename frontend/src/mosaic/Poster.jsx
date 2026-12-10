import { memo } from 'react';
import { clamp, hashString, projectKey, seeded } from './lib';

/*
 * Every project gets a Swiss-style poster instead of a screenshot: a flat
 * colour field, one motif drawn from what the project does, and the name set
 * big and tight. Drawn from a seed, so a project looks the same on every visit,
 * and a project added in the CMS gets a poster of its own without any artwork.
 */

const SCHEMES = {
    ink: { bg: '#121210', fg: '#D4FF3A', ink: '#EDEDE6', sub: 'rgba(237, 237, 230, 0.72)' },
    lime: { bg: '#D4FF3A', fg: '#121210', ink: '#121210', sub: 'rgba(18, 18, 16, 0.72)' },
    cobalt: { bg: '#2B3FF0', fg: '#F2F1EA', ink: '#F2F1EA', sub: 'rgba(242, 241, 234, 0.78)' },
    paper: { bg: '#F2F1EA', fg: '#121210', ink: '#121210', sub: 'rgba(18, 18, 16, 0.68)' },
    stone: { bg: '#CFCBC0', fg: '#121210', ink: '#121210', sub: 'rgba(18, 18, 16, 0.72)' },
};
const SCHEME_ORDER = Object.keys(SCHEMES);

/* ---------- Motifs. Each draws into a box and returns SVG elements. ---------- */

// Analytics: a rising bar chart with its trend line.
const bars = ({ x, y, w, h }, rnd, c) => {
    const n = w > h * 1.3 ? 12 : 8;
    const gap = w * 0.03;
    const bw = (w - gap * (n - 1)) / n;
    const tops = [];
    const out = [];
    for (let i = 0; i < n; i++) {
        const trend = 0.28 + 0.62 * (i / (n - 1));
        const v = clamp(trend + (rnd() - 0.5) * 0.34, 0.14, 1);
        const bh = h * 0.82 * v;
        const bx = x + i * (bw + gap);
        tops.push([bx + bw / 2, y + h - bh]);
        out.push(<rect key={`b${i}`} x={bx} y={y + h - bh} width={bw} height={bh} rx={Math.min(bw / 2, 9)} fill={c.fg} />);
    }
    const lifted = tops.map(([px, py]) => [px, py - h * 0.1]);
    out.push(
        <polyline
            key="trend"
            points={lifted.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={c.fg}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeDasharray="2 6"
            strokeLinecap="round"
        />
    );
    const [lx, ly] = lifted[lifted.length - 1];
    out.push(<circle key="tip" cx={lx} cy={ly} r="7" fill={c.bg} stroke={c.fg} strokeWidth="3" />);
    return out;
};

// Operations: a board of bags and checks, some passed, some still open.
const grid = ({ x, y, w, h }, rnd, c) => {
    const cols = w > h * 1.3 ? 9 : 6;
    const rows = 5;
    const s = Math.min(w / cols, h / rows);
    const ox = x + (w - s * cols) / 2;
    const oy = y + (h - s * rows) / 2;
    const special = Math.floor(rnd() * cols * rows);
    const out = [];
    for (let r = 0; r < rows; r++) {
        for (let k = 0; k < cols; k++) {
            const i = r * cols + k;
            const cx = ox + k * s + s * 0.11;
            const cy = oy + r * s + s * 0.11;
            const size = s * 0.78;
            if (i === special) {
                out.push(<circle key={i} cx={cx + size / 2} cy={cy + size / 2} r={size / 2} fill={c.fg} />);
            } else if (rnd() < 0.52) {
                out.push(<rect key={i} x={cx} y={cy} width={size} height={size} rx={s * 0.16} fill={c.fg} />);
            } else {
                out.push(
                    <rect
                        key={i}
                        x={cx + 1.5}
                        y={cy + 1.5}
                        width={size - 3}
                        height={size - 3}
                        rx={s * 0.16}
                        fill="none"
                        stroke={c.fg}
                        strokeWidth="2.5"
                    />
                );
            }
        }
    }
    return out;
};

// A map: range rings around a pin, with jobs scattered across the city.
const rings = ({ x, y, w, h }, rnd, c, W, H) => {
    const cx = x + w * 0.56;
    const cy = y + h * 0.5;
    const unit = Math.min(w, h) * 0.13;
    const out = [
        <line key="h" x1="0" y1={cy} x2={W} y2={cy} stroke={c.fg} strokeWidth="1.2" opacity="0.55" />,
        <line key="v" x1={cx} y1="0" x2={cx} y2={H} stroke={c.fg} strokeWidth="1.2" opacity="0.55" />,
    ];
    for (let i = 1; i <= 7; i++) {
        out.push(
            <circle
                key={`r${i}`}
                cx={cx}
                cy={cy}
                r={unit * i}
                fill="none"
                stroke={c.fg}
                strokeWidth={i === 3 ? 3 : 1.4}
                strokeDasharray={i % 2 ? undefined : '3 7'}
            />
        );
    }
    for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2;
        const d = unit * (1.2 + rnd() * 4.4);
        out.push(<circle key={`p${i}`} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={4 + rnd() * 3} fill={c.fg} />);
    }
    out.push(<circle key="pin" cx={cx} cy={cy} r={unit * 0.42} fill={c.fg} />);
    out.push(<circle key="pin-in" cx={cx} cy={cy} r={unit * 0.15} fill={c.bg} />);
    return out;
};

// Voice: a waveform, loud in the middle of the sentence.
const wave = ({ x, y, w, h }, rnd, c) => {
    const n = w > h * 1.3 ? 64 : 40;
    const step = w / n;
    const cy = y + h * 0.5;
    const out = [];
    for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const env = Math.pow(Math.sin(Math.PI * t), 0.7);
        const amp = Math.max(3, (h / 2) * env * (0.18 + 0.82 * rnd()));
        const lx = x + step * (i + 0.5);
        out.push(
            <line key={i} x1={lx} y1={cy - amp} x2={lx} y2={cy + amp} stroke={c.fg} strokeWidth={step * 0.52} strokeLinecap="round" />
        );
    }
    return out;
};

// Forms: a stack of submissions, the newest one on top.
const stack = ({ x, y, w, h }, rnd, c) => {
    const cw = w * 0.66;
    const ch = h * 0.66;
    const dx = (w - cw) / 2;
    const dy = (h - ch) / 2;
    const out = [];
    [2, 1].forEach((k) => {
        out.push(
            <rect
                key={`s${k}`}
                x={x + k * dx}
                y={y + (2 - k) * dy}
                width={cw}
                height={ch}
                rx="16"
                fill={c.bg}
                stroke={c.fg}
                strokeWidth="2.5"
            />
        );
    });
    const fx = x;
    const fy = y + 2 * dy;
    out.push(<rect key="front" x={fx} y={fy} width={cw} height={ch} rx="16" fill={c.fg} />);
    const pad = cw * 0.1;
    const lineH = ch * 0.12;
    [0, 1, 2].forEach((i) => {
        const ly = fy + pad + i * (lineH * 1.75);
        out.push(<rect key={`l${i}`} x={fx + pad} y={ly} width={cw * (0.4 + rnd() * 0.12)} height={lineH * 0.34} rx="3" fill={c.bg} opacity="0.75" />);
        out.push(<rect key={`i${i}`} x={fx + pad} y={ly + lineH * 0.5} width={cw - pad * 2} height={lineH * 0.7} rx="6" fill="none" stroke={c.bg} strokeWidth="2" />);
    });
    out.push(<rect key="send" x={fx + cw - pad - cw * 0.3} y={fy + ch - pad - lineH * 0.8} width={cw * 0.3} height={lineH * 0.8} rx={lineH * 0.4} fill={c.bg} />);
    return out;
};

// Anything else: a small network of services.
const nodes = ({ x, y, w, h }, rnd, c) => {
    const pts = Array.from({ length: 11 }, () => [x + rnd() * w, y + rnd() * h]);
    const out = [];
    const seen = new Set();
    pts.forEach((p, i) => {
        const near = pts
            .map((q, j) => [j, Math.hypot(q[0] - p[0], q[1] - p[1])])
            .filter(([j]) => j !== i)
            .sort((a, b) => a[1] - b[1])
            .slice(0, 2);
        near.forEach(([j]) => {
            const id = i < j ? `${i}-${j}` : `${j}-${i}`;
            if (seen.has(id)) return;
            seen.add(id);
            out.push(<line key={id} x1={p[0]} y1={p[1]} x2={pts[j][0]} y2={pts[j][1]} stroke={c.fg} strokeWidth="2" />);
        });
    });
    pts.forEach((p, i) => out.push(<circle key={`n${i}`} cx={p[0]} cy={p[1]} r={i === 0 ? 14 : 6} fill={c.fg} />));
    return out;
};

const MOTIFS = { bars, grid, rings, wave, stack, nodes };
const MOTIF_ORDER = Object.keys(MOTIFS);

// The five curated projects have hand-picked pairings; anything new is dealt one by its name.
const KNOWN = {
    prime: ['bars', 'ink'],
    alpha: ['grid', 'lime'],
    geojobs: ['rings', 'cobalt'],
    voice: ['wave', 'paper'],
    forms: ['stack', 'stone'],
};

export const posterStyle = (project) => {
    const key = projectKey(project);
    const seed = hashString(key);
    const [motif, scheme] = KNOWN[key] || [MOTIF_ORDER[seed % MOTIF_ORDER.length], SCHEME_ORDER[(seed >>> 3) % SCHEME_ORDER.length]];
    return { key, seed, motif, scheme, colors: SCHEMES[scheme] };
};

// The two lines set on the poster: the curated "stage" words, or the title's first words.
const stageOf = (project) => {
    if (Array.isArray(project.stage) && project.stage.length) return project.stage.slice(0, 2);
    const words = String(project.title || 'Project')
        .toUpperCase()
        .split(/\s+/)
        .filter(Boolean);
    if (words.length <= 1) return words;
    return [words[0], words.slice(1, 3).join(' ')];
};

const Poster = ({ project, index = 0, wide = false, bare = false, className = '' }) => {
    const { seed, motif, colors } = posterStyle(project);
    const W = wide ? 800 : 400;
    const H = 500;
    const box = wide ? { x: W * 0.46, y: 56, w: W * 0.48, h: H - 112 } : { x: 34, y: 66, w: W - 68, h: H * 0.46 };
    const shapes = MOTIFS[motif](box, seeded(seed), colors, W, H);
    const lines = stageOf(project);
    const len = Math.max(4, ...lines.map((l) => l.length));

    return (
        <div
            className={`mo-poster ${wide ? 'mo-poster--wide' : ''} ${bare ? 'mo-poster--bare' : ''} ${className}`}
            style={{ '--p-bg': colors.bg, '--p-ink': colors.ink, '--p-sub': colors.sub, '--len': len }}
            aria-hidden="true"
        >
            <svg className="mo-poster__art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false">
                {shapes}
            </svg>
            {!bare && (
                <>
                    <span className="mo-poster__meta">
                        <span>No. {String(index + 1).padStart(2, '0')}</span>
                        <span>{project.year}</span>
                    </span>
                    <span className="mo-poster__title">
                        {lines.map((line, i) => (
                            <span key={i}>{line}</span>
                        ))}
                    </span>
                    {project.kicker && <span className="mo-poster__kicker">{project.kicker}</span>}
                </>
            )}
        </div>
    );
};

export default memo(Poster);
