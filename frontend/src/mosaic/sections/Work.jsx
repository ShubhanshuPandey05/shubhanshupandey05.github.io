import { useEffect, useRef, useState } from 'react';
import { FiArrowUpRight, FiGithub, FiGrid, FiList } from 'react-icons/fi';
import Poster from '../Poster';
import SectionHead from './Head';
import { finePointer, lerp, projectKey, reducedMotion, useSeen, useSpotlight } from '../lib';

const VIEW_KEY = 'mo_work_view';

const readView = () => {
    try {
        return localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list';
    } catch {
        return 'list';
    }
};

// List or grid, remembered for the next visit (after Corentin Bernadou's view switcher).
const ViewSwitch = ({ view, onChange }) => (
    <div className="mo-switch" role="group" aria-label="Show projects as">
        <button type="button" aria-pressed={view === 'list'} onClick={() => onChange('list')}>
            <FiList aria-hidden="true" /> Index
        </button>
        <button type="button" aria-pressed={view === 'grid'} onClick={() => onChange('grid')}>
            <FiGrid aria-hidden="true" /> Posters
        </button>
    </div>
);

/*
 * The floating preview: while the pointer is over the index, a poster card
 * trails it and slides to the project under the pointer (after Dennis
 * Snellenberg's work list). Pointer devices only.
 */
const Peek = ({ projects, active }) => {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !finePointer()) return undefined;
        const still = reducedMotion();
        let x = null;
        let y = null;
        let tx = 0;
        let ty = 0;
        let raf = 0;
        const tick = () => {
            x = still ? tx : lerp(x, tx, 0.17);
            y = still ? ty : lerp(y, ty, 0.17);
            el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            raf = Math.abs(x - tx) + Math.abs(y - ty) > 0.4 ? requestAnimationFrame(tick) : 0;
        };
        const onMove = (e) => {
            tx = e.clientX;
            ty = e.clientY;
            if (x === null) {
                x = tx;
                y = ty;
            }
            if (!raf) raf = requestAnimationFrame(tick);
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => {
            window.removeEventListener('pointermove', onMove);
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <div className="mo-peek" ref={ref} aria-hidden="true" data-on={active >= 0}>
            <div className="mo-peek__card">
                <div className="mo-peek__strip" style={{ '--at': Math.max(0, active) }}>
                    {projects.map((p, i) => (
                        <Poster key={projectKey(p)} project={p} index={i} />
                    ))}
                </div>
                <span className="mo-peek__open">View case</span>
            </div>
        </div>
    );
};

const Index = ({ projects, onOpen }) => {
    const [active, setActive] = useState(-1);
    return (
        <>
            <div className="mo-index__cols" aria-hidden="true">
                <span>No.</span>
                <span>Project</span>
                <span>Focus</span>
                <span>Stack</span>
                <span>Year</span>
            </div>
            <ol className="mo-index" onPointerLeave={() => setActive(-1)}>
                {projects.map((p, i) => (
                    <li key={projectKey(p)} style={{ '--i': i }}>
                        <button
                            type="button"
                            className="mo-row"
                            onClick={() => onOpen(projectKey(p))}
                            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                        >
                            <span className="mo-row__no">{String(i + 1).padStart(2, '0')}</span>
                            <Poster project={p} index={i} bare className="mo-row__thumb" />
                            <span className="mo-row__title">{p.title}</span>
                            <span className="mo-row__focus">{p.kicker}</span>
                            <span className="mo-row__stack">{(p.techStack || []).slice(0, 3).join(' · ')}</span>
                            <span className="mo-row__year">{p.year}</span>
                            <span className="mo-row__go" aria-hidden="true">
                                <FiArrowUpRight />
                            </span>
                        </button>
                    </li>
                ))}
            </ol>
            <Peek projects={projects} active={active} />
        </>
    );
};

const Cards = ({ projects, onOpen, github }) => {
    const ref = useSpotlight();
    return (
        <ul className="mo-cards" ref={ref}>
            {projects.map((p, i) => (
                <li key={projectKey(p)} style={{ '--i': i }}>
                    <button type="button" className="mo-tile mo-card" onClick={() => onOpen(projectKey(p))}>
                        <Poster project={p} index={i} className="mo-card__poster" />
                        <span className="mo-card__meta">
                            <span>{p.kicker}</span>
                            <span>{p.year}</span>
                        </span>
                        <span className="mo-card__title">{p.title}</span>
                        <span className="mo-card__deck">{p.deck}</span>
                    </button>
                </li>
            ))}
            {github && (
                <li style={{ '--i': projects.length }}>
                    <a className="mo-tile mo-card mo-card--more" href={github} target="_blank" rel="noreferrer">
                        <FiGithub aria-hidden="true" className="mo-card__gh" />
                        <span className="mo-card__title">More on GitHub</span>
                        <span className="mo-card__deck">Experiments, prototypes and the code behind some of these.</span>
                        <span className="mo-card__go" aria-hidden="true">
                            <FiArrowUpRight />
                        </span>
                    </a>
                </li>
            )}
        </ul>
    );
};

const Work = ({ projects, github, n, onOpen }) => {
    const [view, setView] = useState(readView);
    const [ref, seen] = useSeen();
    const choose = (next) => {
        setView(next);
        try {
            localStorage.setItem(VIEW_KEY, next);
        } catch {
            /* the choice just isn't remembered */
        }
    };

    return (
        <section id="work" className="mo-sec mo-work" aria-labelledby="work-title">
            <div className="mo-wrap">
                <SectionHead
                    n={n}
                    label="Selected work"
                    titleId="work-title"
                    title={
                        <>
                            Systems I’ve built, shipped <em>and kept running.</em>
                        </>
                    }
                    aside={<ViewSwitch view={view} onChange={choose} />}
                />
                <div className={`mo-work__body mo-rise ${seen ? 'is-seen' : ''}`} ref={ref} data-view={view}>
                    {view === 'list' ? (
                        <Index projects={projects} onOpen={onOpen} />
                    ) : (
                        <Cards projects={projects} onOpen={onOpen} github={github} />
                    )}
                </div>
                {view === 'list' && github && (
                    <p className="mo-work__more">
                        <a href={github} target="_blank" rel="noreferrer" className="mo-link">
                            More on GitHub <FiArrowUpRight aria-hidden="true" />
                        </a>
                    </p>
                )}
            </div>
        </section>
    );
};

export default Work;
