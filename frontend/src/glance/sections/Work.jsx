import { FiArrowUpRight, FiGithub, FiLock } from 'react-icons/fi';
import Head from './Head';
import { highlights } from '../facts';
import { host, numberWord, plain, projectId } from '../lib';

/*
 * One row per project: what it is, the facts worth remembering, what it is
 * built with, and the way to see it. The longer story waits behind a toggle.
 */

const Project = ({ project, index }) => {
    const id = projectId(project);
    const facts = highlights[project.key] || [];
    const stack = project.techStack || [];
    const body = (project.body || []).filter(Boolean);
    const live = project.liveUrl;
    const source = project.githubUrl;

    return (
        <article className="gl-project" id={id} aria-labelledby={`${id}-title`}>
            <div className="gl-project__meta">
                <span className="gl-project__n" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                </span>
                {project.year && <span className="gl-project__year">{project.year}</span>}
            </div>

            <div className="gl-project__main">
                {project.kicker && <p className="gl-project__kicker">{project.kicker}</p>}
                <h3 id={`${id}-title`} className="gl-project__title">
                    {project.title}
                </h3>
                {project.deck && <p className="gl-project__deck">{plain(project.deck)}</p>}

                {facts.length > 0 && (
                    <ul className="gl-facts" aria-label="Highlights">
                        {facts.map((fact) => (
                            <li key={fact}>{fact}</li>
                        ))}
                    </ul>
                )}

                {stack.length > 0 && (
                    <p className="gl-project__stack">
                        <span className="gl-project__label">Built with</span> {stack.join(' · ')}
                    </p>
                )}

                {body.length > 0 && (
                    <details className="gl-more">
                        <summary>How it works</summary>
                        <div className="gl-more__body">
                            {body.map((p, i) => (
                                <p key={i}>{p}</p>
                            ))}
                        </div>
                    </details>
                )}
            </div>

            <div className="gl-project__links">
                {live && (
                    <a className="gl-btn gl-btn--blue" href={live} target="_blank" rel="noreferrer">
                        Open live site <FiArrowUpRight aria-hidden="true" />
                    </a>
                )}
                {source && (
                    <a className="gl-btn gl-btn--line" href={source} target="_blank" rel="noreferrer">
                        <FiGithub aria-hidden="true" /> Source code
                    </a>
                )}
                {live && <p className="gl-project__note">{host(live)}</p>}
                {live && !source && (
                    <p className="gl-project__note">
                        <FiLock aria-hidden="true" /> Source is private
                    </p>
                )}
                {!live && !source && (
                    <p className="gl-project__note gl-project__note--solo">
                        <FiLock aria-hidden="true" /> Private system built for a client, so there is no public link.
                    </p>
                )}
            </div>
        </article>
    );
};

const Work = ({ projects, github, n }) => {
    const live = projects.filter((p) => p.liveUrl).length;
    return (
        <section id="work" className="gl-sec gl-work" aria-labelledby="work-title">
            <div className="gl-wrap">
                <Head
                    n={n}
                    q="What have you built?"
                    id="work-title"
                    title={`${numberWord(projects.length)} ${projects.length === 1 ? 'product' : 'products'}, built and shipped.`}
                >
                    <p>
                        What each one does, what it runs on and where to see it.{' '}
                        {live > 0 && `${numberWord(live)} ${live === 1 ? 'has a live site' : 'have live sites'} you can open.`}
                    </p>
                </Head>
                <div className="gl-projects">
                    {projects.map((project, i) => (
                        <Project key={projectId(project)} project={project} index={i} />
                    ))}
                </div>
                {github && (
                    <p className="gl-after">
                        More code on{' '}
                        <a href={github} target="_blank" rel="noreferrer" className="gl-link">
                            GitHub <FiArrowUpRight aria-hidden="true" />
                        </a>
                    </p>
                )}
            </div>
        </section>
    );
};

export default Work;
