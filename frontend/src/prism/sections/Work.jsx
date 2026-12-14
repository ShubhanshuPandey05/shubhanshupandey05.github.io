import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import { Glass } from '../Shell';
import { SectionHead } from '../ui';
import { useReveals } from '../reveal';
import { gsap } from '../motion';
import { useScene } from '../gl/useScene';
import { GENERIC, SHAPES, workScene } from '../gl/work';
import { DISPLAY } from '../fonts';
import { PROJECT_HASH, clamp, host, pad, projectKey, useMedia, wavelength, wavelengthRGB } from '../lib';

/*
 * Selected work. One stage holds one piece of glass over a poster of the project's name;
 * the list beside it scrolls, and as each project reaches the middle of the screen the
 * glass melts into that project's shape and the poster breaks up into the next name.
 * Every project has its own colour of light (its gel), named by its wavelength.
 */
const GELS = { prime: 470, alpha: 530, geojobs: 585, voice: 640, forms: 420 };
export const gelOf = (p, i) => GELS[p.key] ?? 430 + ((i * 47) % 230);

export const withKeys = (projects) => projects.map((p, i) => ({ ...p, k: projectKey(p) || `project-${i + 1}` }));

export const posterWords = (p) => {
    if (Array.isArray(p.stage) && p.stage.length) return p.stage.slice(0, 2);
    const words = String(p.title || '')
        .toUpperCase()
        .split(/\s+/)
        .filter(Boolean);
    if (words.length <= 2) return words;
    return [words[0], words.slice(1).join(' ')];
};

const Work = ({ projects, github, n }) => {
    const root = useRef(null);
    const canvas = useRef(null);
    const listRef = useRef(null);
    const stageRef = useRef(null);
    const progress = useRef(0);
    const [active, setActive] = useState(0);
    const narrow = useMedia('(max-width: 959px)');
    const list = useMemo(() => withKeys(projects), [projects]);
    useReveals(root, list);

    const specs = useMemo(
        () =>
            list.map((p, i) => ({
                shape: SHAPES[p.key] ?? GENERIC,
                words: posterWords(p),
                gel: wavelengthRGB(gelOf(p, i)),
            })),
        [list]
    );

    const factory = useCallback(
        (el, opts) => workScene({ projects: specs, progress: () => progress.current, font: DISPLAY, taps: narrow ? 4 : 6 })(el, opts),
        [specs, narrow]
    );
    const [status, handle] = useScene(canvas, factory, { maxDpr: 1.75, key: `${narrow}-${list.length}` });

    // Posters are drawn with the display face: draw them again once it has arrived.
    useEffect(() => {
        let alive = true;
        document.fonts?.load(`800 100px ${DISPLAY}`).then(() => {
            if (!alive) return;
            handle.current.scene?.refresh?.();
            handle.current.kick();
        });
        return () => {
            alive = false;
        };
    }, [handle, status]);

    // Where the scroll is, in projects: which one sits on the focus line, and how far toward the next.
    useEffect(() => {
        const ol = listRef.current;
        if (!ol) return undefined;
        let shown = -1;
        const tick = () => {
            const items = ol.children;
            if (!items.length) return;
            const vh = window.innerHeight;
            const first = items[0].getBoundingClientRect();
            const last = items[items.length - 1].getBoundingClientRect();
            if (last.bottom < -vh || first.top > vh * 2) return;
            let line = vh * 0.5;
            if (narrow && stageRef.current) {
                const sb = stageRef.current.getBoundingClientRect().bottom;
                line = sb + (vh - sb) * 0.42;
            }
            const centres = [...items].map((el) => {
                const r = el.getBoundingClientRect();
                return r.top + r.height * 0.5;
            });
            let p = 0;
            if (line <= centres[0]) p = 0;
            else if (line >= centres[centres.length - 1]) p = centres.length - 1;
            else {
                for (let i = 0; i < centres.length - 1; i++) {
                    if (line >= centres[i] && line < centres[i + 1]) {
                        p = i + (line - centres[i]) / Math.max(1, centres[i + 1] - centres[i]);
                        break;
                    }
                }
            }
            progress.current = p;
            const now = clamp(Math.round(p), 0, items.length - 1);
            if (now !== shown) {
                shown = now;
                setActive(now);
                // Under reduced motion the glass only redraws when asked: ask, so the shape
                // always matches the project being read.
                handle.current.kick();
            }
        };
        tick();
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, [narrow, list.length, handle]);

    const current = list[active] || list[0];
    const nm = current ? gelOf(current, active) : 500;

    return (
        <section id="work" ref={root} className="pr-section pr-work" aria-labelledby="work-title">
            <div className="pr-wrap">
                <SectionHead
                    id="work"
                    n={n}
                    label="Work"
                    title="Selected work"
                    note={`${list.length} systems, each shown as a piece of glass in the shape of what it does. Scroll and it changes shape; open one for the whole story.`}
                />
            </div>
            <div className="pr-wrap pr-work__body">
                <div className="pr-work__stage" ref={stageRef}>
                    <Link
                        className={`pr-work__frame pr-rim ${status === 'failed' ? 'is-flat' : ''}`}
                        to={{ hash: `${PROJECT_HASH}${current?.k}` }}
                        state={{ pr: 'keep' }}
                        aria-label={current ? `Open the case study: ${current.title}` : undefined}
                        style={{ '--gel': wavelength(nm) }}
                    >
                        <canvas ref={canvas} className="pr-work__gl" aria-hidden="true" />
                        <span className="pr-work__flat" aria-hidden="true">
                            {posterWords(current || {}).map((w) => (
                                <span key={w}>{w}</span>
                            ))}
                        </span>
                        <span className="pr-work__hud pr-work__hud--tl" aria-hidden="true">
                            Specimen {pad(active + 1)} / {pad(list.length)}
                        </span>
                        <span className="pr-work__hud pr-work__hud--tr" aria-hidden="true">
                            <i />
                            {nm} nm
                        </span>
                        <span className="pr-work__hud pr-work__hud--bl" aria-hidden="true">
                            <strong key={current?.k}>{current?.title}</strong>
                            <span>{current?.kicker}</span>
                        </span>
                        <span className="pr-work__hud pr-work__hud--br" aria-hidden="true">
                            Open <FiArrowUpRight />
                        </span>
                    </Link>
                    <ol className="pr-work__ticks" aria-hidden="true">
                        {list.map((p, i) => (
                            <li key={p.k} className={i === active ? 'is-on' : ''} style={{ '--c': wavelength(gelOf(p, i)) }} />
                        ))}
                    </ol>
                </div>
                <ol className="pr-work__list" ref={listRef}>
                    {list.map((p, i) => (
                        <li key={p.k} className={`pr-proj ${i === active ? 'is-active' : ''}`} style={{ '--c': wavelength(gelOf(p, i)) }}>
                            <p className="pr-proj__meta">
                                <span className="pr-proj__n">{pad(i + 1)}</span>
                                <span>{p.kicker}</span>
                                {p.year && <span>{p.year}</span>}
                            </p>
                            <h3 className="pr-proj__title">
                                <Link to={{ hash: `${PROJECT_HASH}${p.k}` }} state={{ pr: 'keep' }}>
                                    {p.title}
                                </Link>
                            </h3>
                            {p.deck && <p className="pr-proj__deck">{p.deck}</p>}
                            {p.techStack?.length > 0 && (
                                <ul className="pr-proj__stack" aria-label="Built with">
                                    {p.techStack.slice(0, 7).map((t) => (
                                        <li key={t}>{t}</li>
                                    ))}
                                </ul>
                            )}
                            <div className="pr-proj__ctas">
                                <Glass as={Link} tone="ink" to={{ hash: `${PROJECT_HASH}${p.k}` }} state={{ pr: 'keep' }} className="pr-btn--small">
                                    Case study <FiArrowUpRight aria-hidden="true" />
                                </Glass>
                                {p.liveUrl && (
                                    <Glass as="a" href={p.liveUrl} target="_blank" rel="noreferrer" className="pr-btn--small">
                                        {host(p.liveUrl) || 'Live'} <FiArrowUpRight aria-hidden="true" />
                                    </Glass>
                                )}
                                {p.githubUrl && (
                                    <Glass as="a" href={p.githubUrl} target="_blank" rel="noreferrer" className="pr-btn--small" aria-label={`${p.title} on GitHub`}>
                                        <FiGithub aria-hidden="true" /> Code
                                    </Glass>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
            {github && (
                <div className="pr-wrap pr-work__more">
                    <a href={github} target="_blank" rel="noreferrer">
                        More on GitHub <FiArrowUpRight aria-hidden="true" />
                    </a>
                </div>
            )}
        </section>
    );
};

export default Work;
