import { useCallback, useEffect, useRef, useState } from 'react';
import { SectionHead } from '../ui';
import { useReveals } from '../reveal';
import { useScene } from '../gl/useScene';
import { portraitScene } from '../gl/portrait';
import { isCurrent, reducedMotion, useMedia } from '../lib';
import { portraitUrl } from '../../ascii/portraits';

/*
 * About: the portrait behind a pane of reeded glass, the story beside it, four readings
 * that count up as they come into focus, and the schooling underneath.
 */
const READINGS = [
    { key: 'yearsOfExperience', label: 'Years shipping to production' },
    { key: 'projectsCompleted', label: 'Projects shipped' },
    { key: 'technologiesUsed', label: 'Technologies in daily use' },
    { key: 'codeCommits', label: 'Commits this year' },
];

// A number that counts up, out of focus and into it, the first time it is seen.
const Reading = ({ value, label }) => {
    const ref = useRef(null);
    const out = useRef(null);
    const num = Number(value);
    const text = String(value ?? '');
    const decimals = Number.isFinite(num) && text.includes('.') ? text.split('.')[1].length : 0;
    useEffect(() => {
        const el = ref.current;
        if (!el || !Number.isFinite(num) || reducedMotion()) return undefined;
        let raf = 0;
        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                io.disconnect();
                const t0 = performance.now();
                const step = (now) => {
                    const k = Math.min(1, (now - t0) / 1500);
                    const eased = 1 - Math.pow(1 - k, 4);
                    if (out.current) out.current.textContent = (num * eased).toFixed(decimals);
                    el.style.setProperty('--blur', `${((1 - eased) * 8).toFixed(2)}px`);
                    el.style.setProperty('--split', `${((1 - eased) * 6).toFixed(2)}px`);
                    if (k < 1) raf = requestAnimationFrame(step);
                };
                raf = requestAnimationFrame(step);
            },
            { threshold: 0.6 }
        );
        io.observe(el);
        return () => {
            io.disconnect();
            cancelAnimationFrame(raf);
        };
    }, [num, decimals]);
    return (
        <div className="pr-reading" ref={ref}>
            <dt>{label}</dt>
            <dd>
                <span ref={out}>{text}</span>
            </dd>
        </div>
    );
};

const About = ({ preface, profile, experience, education, portrait, n }) => {
    const root = useRef(null);
    const canvas = useRef(null);
    const seen = useRef(false);
    const fine = useMedia('(hover: hover) and (pointer: fine)');
    const [lit, setLit] = useState(false);
    useReveals(root, preface);
    const url = portraitUrl(portrait);
    const key = portrait === 'blazer' ? 'blazer' : 'sunset';

    const factory = useCallback((el, opts) => portraitScene({ url, key, seen: () => seen.current })(el, opts), [url, key]);
    const [status] = useScene(canvas, factory, { maxDpr: 2, key: url });

    useEffect(() => {
        const el = canvas.current;
        if (!el) return undefined;
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    seen.current = true;
                    setLit(true);
                }
            },
            { threshold: 0.3 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const now = experience.filter((x) => isCurrent(x.end));
    const [lead, ...rest] = preface.paragraphs || [];

    return (
        <section id="about" ref={root} className="pr-section pr-about" aria-labelledby="about-title">
            <div className="pr-wrap">
                <SectionHead id="about" n={n} label="About" title="The person behind the glass" />
                <div className="pr-about__grid">
                    <figure className={`pr-about__fig ${status === 'failed' ? 'is-flat' : ''} ${lit ? 'is-lit' : ''}`}>
                        <div className="pr-about__frame pr-rim">
                            <canvas ref={canvas} className="pr-about__gl" aria-hidden="true" />
                            <img className="pr-about__img" src={url} alt="" loading="lazy" decoding="async" />
                            <span className="pr-about__tag pr-about__tag--tl" aria-hidden="true">
                                Fig. 1
                            </span>
                            <span className="pr-about__tag pr-about__tag--tr" aria-hidden="true">
                                Reeded glass · 22 flutes
                            </span>
                        </div>
                        <figcaption>
                            <span>{profile.name}</span>
                            <span>{fine ? 'Move over the glass to see through it.' : 'Touch the glass to see through it.'}</span>
                        </figcaption>
                    </figure>
                    <div className="pr-about__copy">
                        {lead && (
                            <p className="pr-about__lead" data-rv="rise">
                                {lead}
                            </p>
                        )}
                        {rest.map((p, i) => (
                            <p className="pr-about__p" data-rv="rise" style={{ '--d': i + 1 }} key={i}>
                                {p}
                            </p>
                        ))}
                        {now.length > 0 && (
                            <p className="pr-about__now" data-rv="rise" style={{ '--d': 2 }}>
                                <span className="pr-live" aria-hidden="true" />
                                <span className="pr-label">Now</span>
                                <span>
                                    {now.map((x, i) => (
                                        <span key={x.company}>
                                            {i > 0 && <span aria-hidden="true"> · </span>}
                                            {x.role} at <strong>{x.company}</strong>
                                        </span>
                                    ))}
                                </span>
                            </p>
                        )}
                        <dl className="pr-readings" data-rv="kids">
                            {READINGS.map((r) => (
                                <Reading key={r.key} label={r.label} value={profile.stats?.[r.key]} />
                            ))}
                        </dl>
                        {education?.length > 0 && (
                            <div className="pr-about__edu">
                                <h3 className="pr-label">Education</h3>
                                <ul data-rv="kids">
                                    {education.map((e) => (
                                        <li key={e.school}>
                                            <span className="pr-about__years">{e.years}</span>
                                            <span className="pr-about__school">
                                                <strong>{e.degree}</strong>
                                                {e.school}
                                            </span>
                                            <span className="pr-about__note">{e.note}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
