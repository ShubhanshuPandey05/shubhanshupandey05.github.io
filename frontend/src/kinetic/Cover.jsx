import { useId, useMemo } from 'react';
import { hashString, seeded } from './lib';

/*
 * Every project gets a small looping film instead of a screenshot: a chart that keeps
 * drawing itself for the analytics SaaS, bottles riding a conveyor past a QC scanner for
 * the recycling plant, pins dropping onto a map under a radar for GeoJobs, a voice
 * equaliser for the AI engine, forms sliding into an inbox for FormsFlow. Pure SVG and
 * CSS, paused unless the cover is on screen (.is-live) and still under reduced motion.
 */
const KINDS = {
    prime: { motif: 'chart', tone: 'ink' },
    alpha: { motif: 'belt', tone: 'bone' },
    geojobs: { motif: 'map', tone: 'violet' },
    voice: { motif: 'voice', tone: 'ink' },
    forms: { motif: 'flow', tone: 'bone' },
};

const TONES = ['violet', 'ink', 'bone'];

export const coverOf = (project, index = 0) => KINDS[project.key] || { motif: 'rings', tone: TONES[index % TONES.length] };

const Chart = ({ rand }) => {
    const pts = [];
    let y = 70;
    for (let i = 0; i <= 16; i++) {
        y = Math.max(14, Math.min(86, y - 3.2 + (rand() - 0.42) * 16));
        pts.push(`${(i * 10).toFixed(1)},${y.toFixed(1)}`);
    }
    const line = pts.join(' ');
    const last = pts[pts.length - 1].split(',');
    const rows = Array.from({ length: 12 }, () => `+${(rand() * 18 + 0.4).toFixed(1)}%`);
    return (
        <>
            <svg className="kn-m kn-m--chart" viewBox="0 0 160 100" preserveAspectRatio="none">
                {[25, 50, 75].map((g) => (
                    <line key={g} x1="0" x2="160" y1={g} y2={g} className="kn-m__grid" />
                ))}
                <polygon className="kn-m__area" points={`0,100 ${line} 160,100`} />
                <polyline className="kn-m__line" points={line} pathLength="100" />
                <circle className="kn-m__dot" cx={last[0]} cy={last[1]} r="2.2" />
            </svg>
            <span className="kn-m__ticker">
                <span>
                    {[...rows, ...rows].map((r, i) => (
                        <b key={i}>{r}</b>
                    ))}
                </span>
            </span>
        </>
    );
};

const Belt = () => (
    <span className="kn-m kn-m--belt">
        <span className="kn-m__bottles">
            {Array.from({ length: 20 }, (_, i) => (
                <i key={i} className="kn-m__bottle" style={{ '--i': i % 10 }} />
            ))}
        </span>
        <span className="kn-m__rail" />
        <span className="kn-m__scan" />
        <span className="kn-m__stamp">QC pass</span>
    </span>
);

const MapMotif = ({ rand, uid }) => {
    const pins = Array.from({ length: 11 }, () => ({ x: 12 + rand() * 136, y: 14 + rand() * 72 }));
    const roads = Array.from({ length: 4 }, () => {
        const y0 = rand() * 100;
        const y1 = rand() * 100;
        return `M-5 ${y0.toFixed(1)} Q ${(40 + rand() * 80).toFixed(1)} ${(rand() * 100).toFixed(1)} 165 ${y1.toFixed(1)}`;
    });
    return (
        <>
            <svg className="kn-m kn-m--map" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <pattern id={`${uid}-grid`} width="8" height="8" patternUnits="userSpaceOnUse">
                        <path d="M8 0H0V8" className="kn-m__grid" />
                    </pattern>
                </defs>
                <rect width="160" height="100" fill={`url(#${uid}-grid)`} />
                {roads.map((d, i) => (
                    <path key={i} d={d} className="kn-m__road" />
                ))}
                {pins.map((p, i) => (
                    <g key={i} className="kn-m__pin" style={{ '--i': i }}>
                        <circle cx={p.x} cy={p.y} r="4.5" className="kn-m__halo" />
                        <circle cx={p.x} cy={p.y} r="1.9" />
                    </g>
                ))}
            </svg>
            <span className="kn-m__radar" />
        </>
    );
};

const Voice = ({ rand }) => (
    <span className="kn-m kn-m--voice">
        <span className="kn-m__orb" />
        <span className="kn-m__bars">
            {Array.from({ length: 30 }, (_, i) => (
                <i key={i} style={{ '--h': (0.25 + rand() * 0.75).toFixed(2), '--d': `${(-rand() * 1.2).toFixed(2)}s` }} />
            ))}
        </span>
    </span>
);

const Flow = () => (
    <span className="kn-m kn-m--flow">
        {[0, 1, 2].map((i) => (
            <span key={i} className="kn-m__form" style={{ '--i': i }}>
                <i />
                <i />
                <i />
            </span>
        ))}
        <span className="kn-m__inbox">
            <b>+1</b>
        </span>
    </span>
);

const Rings = () => (
    <svg className="kn-m kn-m--rings" viewBox="0 0 100 100">
        {[44, 34, 24, 14].map((r, i) => (
            <circle key={r} cx="50" cy="50" r={r} style={{ '--i': i }} />
        ))}
    </svg>
);

const Cover = ({ project, index = 0, live = false, className = '' }) => {
    const uid = useId().replace(/:/g, '');
    const { motif, tone } = coverOf(project, index);
    const seed = hashString(project.key || project.title || String(index));
    // Seeded, so every visit draws the same chart and drops the same pins.
    const art = useMemo(() => {
        const rand = seeded(seed);
        if (motif === 'chart') return <Chart rand={rand} />;
        if (motif === 'belt') return <Belt />;
        if (motif === 'map') return <MapMotif rand={rand} uid={uid} />;
        if (motif === 'voice') return <Voice rand={rand} />;
        if (motif === 'flow') return <Flow />;
        return <Rings />;
    }, [motif, seed, uid]);
    const words = project.stage?.length ? project.stage : String(project.title || '').split(/\s+/).slice(0, 2);
    return (
        <span className={`kn-cover kn-cover--${motif} kn-tone-${tone} ${live ? 'is-live' : ''} ${className}`} aria-hidden="true">
            {art}
            <span className="kn-cover__words">
                {words.map((w, i) => (
                    <span key={`${w}-${i}`}>{w}</span>
                ))}
            </span>
        </span>
    );
};

export default Cover;
