import { useEffect, useMemo, useRef, useState } from 'react';
import { SectionHead } from '../ui';
import { useReveals } from '../reveal';
import { gsap } from '../motion';
import { clamp, finePointer, isCurrent, reducedMotion, wavelength } from '../lib';

/*
 * Experience as a spectrum. Time runs along a strip of light, violet for the oldest work
 * and red for the newest, and every job leaves a line in it where it began: bright
 * emission lines on black in dark mode, dark absorption lines (Fraunhofer's) on the
 * rainbow in light mode. A scanner slides along the strip as you read down the list, and
 * the job it is reading lights up.
 */
// Today, as of when the page loaded: the right end of the strip for work still going on.
const NOW = new Date();

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const parse = (s) => {
    if (isCurrent(s)) return NOW;
    const m = String(s || '')
        .toLowerCase()
        .match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/);
    if (m && MONTHS.includes(m[1])) return new Date(Number(m[2]), MONTHS.indexOf(m[1]), 1);
    const y = String(s || '').match(/(\d{4})/);
    return y ? new Date(Number(y[1]), 0, 1) : null;
};

const months = (a, b) => (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + 1;

const span = (n) => {
    const y = Math.floor(n / 12);
    const m = n % 12;
    return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(' ') || '1 mo';
};

const Experience = ({ experience, n }) => {
    const root = useRef(null);
    const list = useRef(null);
    const scan = useRef(null);
    const [active, setActive] = useState(0);
    useReveals(root, experience);

    const jobs = useMemo(() => {
        const rows = experience.map((x) => {
            const a = parse(x.start);
            const b = parse(x.end) || a;
            return { ...x, a, b };
        });
        const dated = rows.filter((r) => r.a);
        if (!dated.length) return rows.map((r, i) => ({ ...r, x0: i / Math.max(1, rows.length), x1: (i + 1) / Math.max(1, rows.length), nm: 420 + i * 60 }));
        const t0 = Math.min(...dated.map((r) => r.a.getTime()));
        const t1 = Math.max(NOW.getTime(), ...dated.map((r) => r.b.getTime()));
        const pos = (d) => clamp((d.getTime() - t0) / Math.max(1, t1 - t0), 0, 1);
        return rows.map((r, i) => {
            const x0 = r.a ? pos(r.a) : i / rows.length;
            const x1 = r.b ? pos(r.b) : x0;
            return { ...r, x0, x1: Math.max(x1, x0 + 0.01), nm: Math.round(415 + x0 * 250), len: r.a && r.b ? span(months(r.a, r.b)) : '' };
        });
    }, [experience]);

    const years = useMemo(() => {
        const dated = jobs.filter((j) => j.a);
        if (!dated.length) return [];
        const t0 = Math.min(...dated.map((r) => r.a.getTime()));
        const t1 = Math.max(NOW.getTime(), ...dated.map((r) => r.b.getTime()));
        const out = [];
        for (let y = new Date(t0).getFullYear() + 1; y <= new Date(t1).getFullYear(); y++) {
            out.push({ y, x: (new Date(y, 0, 1).getTime() - t0) / Math.max(1, t1 - t0) });
        }
        return out;
    }, [jobs]);

    // The scanner follows the reading position down the list.
    useEffect(() => {
        const ol = list.current;
        if (!ol) return undefined;
        let shown = -1;
        const tick = () => {
            const items = [...ol.children];
            if (!items.length) return;
            const vh = window.innerHeight;
            const box = ol.getBoundingClientRect();
            if (box.bottom < -vh || box.top > vh * 2) return;
            const line = vh * 0.5;
            let best = 0;
            let bestD = Infinity;
            items.forEach((el, i) => {
                const r = el.getBoundingClientRect();
                const d = line < r.top ? r.top - line : line > r.bottom ? line - r.bottom : 0;
                if (d < bestD) {
                    bestD = d;
                    best = i;
                }
            });
            const r = items[best].getBoundingClientRect();
            const within = clamp((line - r.top) / Math.max(1, r.height), 0, 1);
            const j = jobs[best];
            if (j && scan.current) {
                // Jobs are listed newest first; the scanner reads each job's span from its start.
                const x = j.x0 + (j.x1 - j.x0) * within;
                scan.current.style.transform = `translateX(${(x * 100).toFixed(3)}cqw)`;
            }
            if (best !== shown) {
                shown = best;
                setActive(best);
            }
        };
        tick();
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, [jobs]);

    // A little tilt and a sheen of colour under the pointer, like a hologram on a card.
    const tilt = (e) => {
        if (!finePointer() || reducedMotion()) return;
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        el.style.setProperty('--ry', `${((x - 0.5) * 3).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${((0.5 - y) * 3).toFixed(2)}deg`);
    };
    const untilt = (e) => {
        e.currentTarget.style.setProperty('--rx', '0deg');
        e.currentTarget.style.setProperty('--ry', '0deg');
    };

    return (
        <section id="experience" ref={root} className="pr-section pr-xp" aria-labelledby="experience-title">
            <div className="pr-wrap">
                <SectionHead
                    id="experience"
                    n={n}
                    label="Experience"
                    title="A spectrum of work"
                    note="Every job leaves a line in the light, where it began. Newest at the red end."
                />
                <div className="pr-xp__scope" data-rv="draw" aria-hidden="true">
                    <div className="pr-xp__strip">
                        <span className="pr-xp__rainbow" />
                        {jobs.map((j, i) => (
                            <span
                                key={`${j.company}-${i}`}
                                className={`pr-xp__line ${i === active ? 'is-on' : ''}`}
                                style={{ left: `${j.x0 * 100}%`, width: `${(j.x1 - j.x0) * 100}%`, '--c': wavelength(j.nm) }}
                            >
                                <i />
                                <b>
                                    <span>{String(i + 1).padStart(2, '0')}</span> {j.company}
                                </b>
                            </span>
                        ))}
                        <span className="pr-xp__scan" ref={scan} />
                    </div>
                    <div className="pr-xp__axis">
                        {years.map((y) => (
                            <span key={y.y} style={{ left: `${y.x * 100}%` }}>
                                {y.y}
                            </span>
                        ))}
                        <span className="pr-xp__now">Now</span>
                    </div>
                </div>
                <ol className="pr-xp__list" ref={list}>
                    {jobs.map((j, i) => (
                        <li
                            key={`${j.company}-${i}`}
                            className={`pr-job ${i === active ? 'is-on' : ''}`}
                            style={{ '--c': wavelength(j.nm) }}
                            onPointerMove={tilt}
                            onPointerLeave={untilt}
                        >
                            <span className="pr-job__sheen" aria-hidden="true" />
                            <div className="pr-job__when">
                                <span className="pr-job__n">{String(i + 1).padStart(2, '0')}</span>
                                <span>
                                    {j.start} – {j.end}
                                </span>
                                {j.len && <span className="pr-job__len">{j.len}</span>}
                                <span className="pr-job__nm">
                                    <i aria-hidden="true" />
                                    {j.nm} nm
                                </span>
                            </div>
                            <div className="pr-job__main">
                                <h3 className="pr-job__title">
                                    {j.role}
                                    <span>
                                        {j.company}
                                        {j.place && <small> · {j.place}</small>}
                                    </span>
                                </h3>
                                {j.summary && <p className="pr-job__summary">{j.summary}</p>}
                                {j.points?.length > 0 && (
                                    <ul className="pr-job__points">
                                        {j.points.map((pt, k) => (
                                            <li key={k}>{pt}</li>
                                        ))}
                                    </ul>
                                )}
                                {j.tags?.length > 0 && (
                                    <ul className="pr-job__tags" aria-label="Tools">
                                        {j.tags.map((t) => (
                                            <li key={t} className="pr-chip">
                                                {t}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

export default Experience;
