import { useMemo, useRef, useState } from 'react';
import { SectionHead } from '../ui';
import { useReveals } from '../reveal';

/*
 * The stack as an optical bench. A beam comes in from the left and passes through one
 * element per group of tools (a lens for the backend, a prism for data, a beam splitter
 * for infrastructure, a grating for AI and integrations), focusing to a waist between
 * each, and changes colour as it goes. Photons run along it. Point at a group and its
 * element lights up.
 */
const ELEMENTS = {
    Backend: { kind: 'lens', name: 'Convex lens' },
    Database: { kind: 'prism', name: 'Prism' },
    DevOps: { kind: 'splitter', name: 'Beam splitter' },
    Tools: { kind: 'aperture', name: 'Aperture' },
    Frontend: { kind: 'concave', name: 'Concave lens' },
    Other: { kind: 'grating', name: 'Grating' },
};

const W = 1000;
const H = 180;
const AXIS = 82;

// One element, centred on x.
const Element = ({ kind, x, on, i }) => {
    const g = `url(#pr-bench-glass)`;
    let shape;
    if (kind === 'lens') shape = <path d={`M${x} ${AXIS - 40} C${x + 15} ${AXIS - 22} ${x + 15} ${AXIS + 22} ${x} ${AXIS + 40} C${x - 15} ${AXIS + 22} ${x - 15} ${AXIS - 22} ${x} ${AXIS - 40}Z`} />;
    else if (kind === 'concave')
        shape = <path d={`M${x - 11} ${AXIS - 40} L${x + 11} ${AXIS - 40} C${x + 3} ${AXIS - 16} ${x + 3} ${AXIS + 16} ${x + 11} ${AXIS + 40} L${x - 11} ${AXIS + 40} C${x - 3} ${AXIS + 16} ${x - 3} ${AXIS - 16} ${x - 11} ${AXIS - 40}Z`} />;
    else if (kind === 'prism') shape = <path d={`M${x} ${AXIS - 36} L${x + 31} ${AXIS + 22} L${x - 31} ${AXIS + 22}Z`} />;
    else if (kind === 'splitter')
        shape = (
            <g>
                <rect x={x - 26} y={AXIS - 26} width="52" height="52" rx="3" />
                <path d={`M${x - 26} ${AXIS + 26} L${x + 26} ${AXIS - 26}`} className="pr-bench__seam" />
            </g>
        );
    else if (kind === 'grating')
        shape = (
            <g>
                <rect x={x - 8} y={AXIS - 40} width="16" height="80" rx="3" />
                {Array.from({ length: 9 }, (_, k) => (
                    <path key={k} d={`M${x - 8} ${AXIS - 34 + k * 8.5} L${x + 8} ${AXIS - 34 + k * 8.5}`} className="pr-bench__seam" />
                ))}
            </g>
        );
    else
        shape = (
            <g>
                <rect x={x - 5} y={AXIS - 44} width="10" height="34" rx="2" />
                <rect x={x - 5} y={AXIS + 10} width="10" height="34" rx="2" />
            </g>
        );
    return (
        <g className={`pr-bench__el ${on ? 'is-on' : ''}`} style={{ '--i': i }} fill={g}>
            <g className="pr-bench__drop">{shape}</g>
            <path className="pr-bench__post" d={`M${x} ${AXIS + 46} L${x} ${H - 34}`} />
            <rect className="pr-bench__foot" x={x - 16} y={H - 36} width="32" height="7" rx="2" />
        </g>
    );
};

// The beam's outline: full width at each element, a narrow waist halfway between them.
const beamPath = (xs) => {
    const pts = [0, ...xs, W];
    const half = (x) => (x === 0 || x === W ? 10 : 22);
    let top = `M0 ${AXIS - half(0)}`;
    let bottom = '';
    for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (a + b) / 2;
        top += ` C${a + (m - a) * 0.6} ${AXIS - half(a)} ${m - (m - a) * 0.4} ${AXIS - 2} ${m} ${AXIS - 2}`;
        top += ` C${m + (b - m) * 0.4} ${AXIS - 2} ${b - (b - m) * 0.6} ${AXIS - half(b)} ${b} ${AXIS - half(b)}`;
    }
    for (let i = pts.length - 1; i > 0; i--) {
        const a = pts[i];
        const b = pts[i - 1];
        const m = (a + b) / 2;
        bottom += ` C${a - (a - m) * 0.6} ${AXIS + half(a)} ${m + (a - m) * 0.4} ${AXIS + 2} ${m} ${AXIS + 2}`;
        bottom += ` C${m - (m - b) * 0.4} ${AXIS + 2} ${b + (m - b) * 0.6} ${AXIS + half(b)} ${b} ${AXIS + half(b)}`;
    }
    return `${top} L${W} ${AXIS + half(W)}${bottom} Z`;
};

const Stack = ({ skills, groups, n }) => {
    const root = useRef(null);
    const [hover, setHover] = useState(null);
    useReveals(root, skills);

    const lanes = useMemo(() => {
        const known = new Set(groups.map((g) => g.key));
        return groups
            .map((g) => ({
                ...g,
                ...(ELEMENTS[g.key] || { kind: 'lens', name: 'Lens' }),
                items: skills.filter((s) => s.category === g.key || (g.key === 'Other' && !known.has(s.category))).map((s) => s.name),
            }))
            .filter((g) => g.items.length);
    }, [skills, groups]);

    const xs = lanes.map((_, i) => (W / lanes.length) * (i + 0.5));
    const beam = beamPath(xs);

    return (
        <section id="stack" ref={root} className="pr-section pr-stack" aria-labelledby="stack-title">
            <div className="pr-wrap">
                <SectionHead
                    id="stack"
                    n={n}
                    label="Stack"
                    title="The optical bench"
                    note="The tools the work passes through, a group to each element. The beam picks up a colour at every one."
                />
                <div className="pr-bench" data-rv="draw" style={{ '--n': lanes.length }}>
                    <svg className="pr-bench__svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A beam of light passing through one optical element per group of tools">
                        <defs>
                            <linearGradient id="pr-bench-spectrum" x1="0" x2="1" y1="0" y2="0">
                                <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
                                <stop offset="0.12" stopColor="#7a3cff" />
                                <stop offset="0.3" stopColor="#2f6bff" />
                                <stop offset="0.45" stopColor="#12c6e0" />
                                <stop offset="0.6" stopColor="#3ee07a" />
                                <stop offset="0.74" stopColor="#f5e33a" />
                                <stop offset="0.87" stopColor="#ff9a1f" />
                                <stop offset="1" stopColor="#ff3d5a" />
                            </linearGradient>
                            <linearGradient id="pr-bench-glass" x1="0" x2="1" y1="0" y2="1">
                                <stop offset="0" className="pr-bench__ga" />
                                <stop offset="1" className="pr-bench__gb" />
                            </linearGradient>
                        </defs>
                        <path className="pr-bench__rail" d={`M0 ${H - 29} L${W} ${H - 29}`} />
                        <g className="pr-bench__beam">
                            <path d={beam} fill="url(#pr-bench-spectrum)" className="pr-bench__envelope" />
                            <path d={`M0 ${AXIS} L${W} ${AXIS}`} stroke="url(#pr-bench-spectrum)" className="pr-bench__ray" />
                            <path d={`M0 ${AXIS} L${W} ${AXIS}`} stroke="url(#pr-bench-spectrum)" className="pr-bench__photons" />
                        </g>
                        {lanes.map((l, i) => (
                            <Element key={l.key} kind={l.kind} x={xs[i]} i={i} on={hover === l.key} />
                        ))}
                    </svg>
                </div>
                <ol className="pr-bench__lanes" data-rv="kids" style={{ '--n': lanes.length }}>
                    {lanes.map((l, i) => (
                        <li
                            key={l.key}
                            className={`pr-lane ${hover === l.key ? 'is-on' : ''}`}
                            onPointerEnter={() => setHover(l.key)}
                            onPointerLeave={() => setHover(null)}
                        >
                            <p className="pr-lane__el">
                                E{i + 1} · {l.name}
                            </p>
                            <h3 className="pr-lane__title">
                                {l.label} <span>{l.items.length}</span>
                            </h3>
                            {l.note && <p className="pr-lane__note">{l.note}</p>}
                            <ul className="pr-lane__list">
                                {l.items.map((s) => (
                                    <li key={s}>{s}</li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

export default Stack;
