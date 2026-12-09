import { useEffect, useRef } from 'react';
import { Isobath, SectionHead } from './Head';
import { ZONES, finePointer, reducedMotion, useSeen } from '../lib';

const group = (skills, groups) => {
    const order = groups.map((g) => g.key);
    const byKey = new Map();
    skills.forEach((s) => {
        const key = order.includes(s.category) ? s.category : 'Other';
        if (!byKey.has(key)) byKey.set(key, []);
        byKey.get(key).push(s);
    });
    return groups.filter((g) => byKey.has(g.key)).map((g) => ({ ...g, items: byKey.get(g.key) }));
};

/*
 * In the abyss the only light is bioluminescence, and plenty of it flares
 * when something brushes past. Every tool is a small light; move through
 * them and the nearest ones brighten. If the CMS has proficiency levels,
 * the steadier the glow, the more I use the tool.
 */
const Stack = ({ skills, groups, n }) => {
    const fieldRef = useRef(null);
    const [ref, seen] = useSeen();
    const levels = skills.map((s) => Number(s.proficiency)).filter((v) => Number.isFinite(v));
    const graded = levels.length === skills.length && new Set(levels).size > 1;
    const colonies = group(skills, groups);

    useEffect(() => {
        const field = fieldRef.current;
        if (!field || !finePointer() || reducedMotion()) return undefined;
        let lights = [];
        let raf = 0;
        let px = -1e4;
        let py = -1e4;
        const measure = () => {
            lights = [...field.querySelectorAll('.fx-light')].map((el) => {
                const r = el.querySelector('.fx-orb').getBoundingClientRect();
                return { el, x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY, near: 0 };
            });
        };
        const paint = () => {
            raf = 0;
            lights.forEach((l) => {
                const d = Math.hypot(l.x - px, l.y - py);
                const near = Math.max(0, 1 - d / 180);
                const v = Math.round(near * 100) / 100;
                if (v !== l.near) {
                    l.near = v;
                    l.el.style.setProperty('--near', v);
                }
            });
        };
        const onMove = (e) => {
            px = e.clientX + window.scrollX;
            py = e.clientY + window.scrollY;
            if (!raf) raf = requestAnimationFrame(paint);
        };
        const onLeave = () => {
            px = py = -1e4;
            if (!raf) raf = requestAnimationFrame(paint);
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(field);
        field.addEventListener('pointerenter', measure);
        field.addEventListener('pointermove', onMove);
        field.addEventListener('pointerleave', onLeave);
        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            field.removeEventListener('pointerenter', measure);
            field.removeEventListener('pointermove', onMove);
            field.removeEventListener('pointerleave', onLeave);
        };
    }, [skills]);

    let index = 0;

    return (
        <section id="stack" className="fx-sec fx-stack" data-depth="4000" aria-labelledby="stack-title">
            <Isobath zone={ZONES[3]} />
            <div className={`fx-wrap fx-reveal ${seen ? 'is-seen' : ''}`} ref={ref}>
                <SectionHead id="stack" n={n} label="Stack" title="What glows down here">
                    <p>
                        At this depth the only light is the kind animals make. These are the tools I work with
                        {graded ? '; the brighter it glows, the deeper I know it.' : ', grouped by what they do.'}
                    </p>
                </SectionHead>
                <div className="fx-colonies" ref={fieldRef}>
                    {colonies.map((c) => (
                        <section className="fx-colony" key={c.key} aria-labelledby={`colony-${c.key}`}>
                            <div className="fx-colony__head">
                                <h3 className="fx-colony__name" id={`colony-${c.key}`}>
                                    {c.label}
                                    <span className="fx-num">{String(c.items.length).padStart(2, '0')}</span>
                                </h3>
                                {c.note && <p className="fx-colony__note">{c.note}</p>}
                            </div>
                            <ul>
                                {c.items.map((s) => {
                                    const level = graded ? Math.max(0, Math.min(100, Number(s.proficiency))) / 100 : 0.72;
                                    const i = index++;
                                    return (
                                        <li key={s._id || s.name} className="fx-light" style={{ '--glow': (0.3 + level * 0.7).toFixed(2), '--i': i }}>
                                            <span className="fx-orb" aria-hidden="true" />
                                            <span className="fx-light__name">{s.name}</span>
                                            {graded && <span className="fx-sr">, self-rated {Math.round(Number(s.proficiency))} of 100</span>}
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Stack;
