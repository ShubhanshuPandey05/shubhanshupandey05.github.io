import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import { Isobath, SectionHead } from './Head';
import Iceberg from '../art/Iceberg';
import { hashString } from '../art/ice';
import { useLive } from '../../hooks/useLive';
import { ZONES, host, useSeen } from '../lib';

// A buoy light: lit when the project's live URL answers from the visitor's own browser.
const BUOY = {
    checking: { label: 'Pinging the live site…', short: 'Pinging' },
    live: { label: 'Live: the site answered just now', short: 'Live' },
    silent: { label: 'Asleep: free hosting can take a minute to wake', short: 'Asleep' },
    none: { label: 'Private build, no public URL', short: 'Private' },
};

const Buoy = ({ status }) => {
    const b = BUOY[status] || BUOY.none;
    return (
        <p className={`fx-buoy fx-buoy--${status}`} title={b.label}>
            <span className="fx-buoy__light" aria-hidden="true" />
            <span className="fx-buoy__short">{b.short}</span>
            <span className="fx-sr">{b.label}</span>
        </p>
    );
};

const Project = ({ p, i }) => {
    const status = useLive(p.liveUrl);
    const seed = hashString(p.key || p.title);
    // Every project gets its own iceberg; the tip is always small.
    const ice = { seed, width: 300, tip: 64, depth: 300, span: 0.44, offset: ((seed % 7) - 3) * 0.025, peaks: 1 + (seed % 3), detail: 1.1 };
    const [ref, seen] = useSeen('0px 0px -8% 0px');
    const body = (p.body || []).filter(Boolean);
    const stack = p.techStack || [];

    return (
        <li className={`fx-proj fx-reveal ${seen ? 'is-seen' : ''}`} ref={ref}>
            <article aria-labelledby={`proj-${i}`}>
                <div className="fx-proj__air">
                    <div className="fx-proj__art fx-proj__art--tip" aria-hidden="true">
                        <Iceberg {...ice} part="tip" />
                    </div>
                    <div className="fx-proj__top">
                        <div className="fx-proj__meta">
                            <span className="fx-proj__n fx-num">{String(i + 1).padStart(2, '0')}</span>
                            <span>
                                {p.kicker}
                                {p.year ? ` · ${p.year}` : ''}
                            </span>
                            <Buoy status={status} />
                        </div>
                        <h3 className="fx-proj__title" id={`proj-${i}`}>
                            {p.title}
                        </h3>
                        {p.deck && <p className="fx-proj__deck">{p.deck}</p>}
                        {(p.liveUrl || p.githubUrl) && (
                            <div className="fx-proj__links">
                                {p.liveUrl && (
                                    <a href={p.liveUrl} target="_blank" rel="noreferrer" className="fx-btn fx-btn--ink">
                                        Open the live site <FiArrowUpRight aria-hidden="true" />
                                        <span className="fx-proj__host">{host(p.liveUrl)}</span>
                                    </a>
                                )}
                                {p.githubUrl && (
                                    <a href={p.githubUrl} target="_blank" rel="noreferrer" className="fx-btn fx-btn--line">
                                        <FiGithub aria-hidden="true" /> Source
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="fx-proj__line" aria-hidden="true">
                    <span>0 m</span>
                </div>

                <div className="fx-proj__sea">
                    <div className="fx-proj__art fx-proj__art--mass" aria-hidden="true">
                        <Iceberg {...ice} part="mass" fade={0.1} />
                    </div>
                    <div className="fx-proj__bottom">
                        {(body.length > 0 || stack.length > 0) && <p className="fx-mini fx-proj__label">Below the waterline</p>}
                        {body.length > 0 && (
                            <div className="fx-prose fx-proj__body">
                                {body.map((b) => (
                                    <p key={b.slice(0, 32)}>{b}</p>
                                ))}
                            </div>
                        )}
                        {stack.length > 0 && (
                            <ul className="fx-tags" aria-label="Built with">
                                {stack.map((t) => (
                                    <li key={t}>{t}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </article>
        </li>
    );
};

const Work = ({ projects, githubUrl, n }) => (
    <section id="work" className="fx-sec fx-work" data-depth="200" aria-labelledby="work-title">
        <Isobath zone={ZONES[1]} />
        <div className="fx-wrap">
            <SectionHead id="work" n={n} label="Work" title="Selected systems">
                <p>
                    Each one is drawn as an iceberg. Above the line is what its users see. Below it is what I built so they never have
                    to think about it.
                </p>
            </SectionHead>
            <ol className="fx-projects">
                {projects.map((p, i) => (
                    <Project key={p.key || p.title} p={p} i={i} />
                ))}
            </ol>
            {githubUrl && (
                <p className="fx-work__more">
                    <a href={githubUrl} target="_blank" rel="noreferrer" className="fx-link">
                        More on GitHub <FiArrowUpRight aria-hidden="true" />
                    </a>
                </p>
            )}
        </div>
    </section>
);

export default Work;
