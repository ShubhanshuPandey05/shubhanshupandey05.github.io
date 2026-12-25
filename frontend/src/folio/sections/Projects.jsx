import { useState } from 'react';
import { FiArrowUpRight, FiLock } from 'react-icons/fi';
import Section, { Row, Tags } from './Section';
import { host, slug } from '../lib';

const Project = ({ project }) => {
    const [open, setOpen] = useState(false);
    const body = (project.body || []).filter(Boolean);
    const id = `fo-project-${slug(project.key || project.title)}`;
    const live = project.liveUrl && host(project.liveUrl);

    return (
        <Row
            as="article"
            className="fo-project"
            aria-labelledby={`${id}-title`}
            side={
                <>
                    {project.year && <p className="fo-when">{project.year}</p>}
                    {project.kicker && <p className="fo-side-note">{project.kicker}</p>}
                </>
            }
        >
            <h3 id={`${id}-title`} className="fo-project__title">
                {project.title}
                {live && <span className="fo-badge fo-badge--live">Live</span>}
            </h3>
            {project.deck && <p className="fo-item__summary">{project.deck}</p>}
            <p className="fo-project__links">
                {live && (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer" className="fo-link">
                        Visit {live}
                        <FiArrowUpRight aria-hidden="true" />
                    </a>
                )}
                {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer" className="fo-link fo-link--source">
                        Source on GitHub
                        <FiArrowUpRight aria-hidden="true" />
                    </a>
                )}
                {!live && !project.githubUrl && (
                    <span className="fo-private">
                        <FiLock aria-hidden="true" /> Private application, no public link
                    </span>
                )}
            </p>
            <Tags items={project.techStack} label="Built with" />
            {body.length > 0 && (
                <>
                    <div id={`${id}-more`} className={`fo-project__body ${open ? '' : 'fo-folded'}`}>
                        {body.map((p) => (
                            <p key={p.slice(0, 40)}>{p}</p>
                        ))}
                    </div>
                    <button
                        type="button"
                        className="fo-more"
                        aria-expanded={open}
                        aria-controls={`${id}-more`}
                        onClick={() => setOpen((v) => !v)}
                    >
                        {open ? 'Show less' : 'How it’s built'}
                    </button>
                </>
            )}
        </Row>
    );
};

const Projects = ({ projects, github }) => {
    if (!projects.length) return null;
    const live = projects.filter((p) => p.liveUrl).length;
    return (
        <Section
            id="work"
            title="Projects"
            meta={
                <>
                    {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                    {live > 0 && `, ${live} live`}
                    {github && (
                        <>
                            <span className="fo-sep" aria-hidden="true">
                                ·
                            </span>
                            <a href={github} target="_blank" rel="noreferrer" className="fo-link">
                                All code on GitHub
                                <FiArrowUpRight aria-hidden="true" />
                            </a>
                        </>
                    )}
                </>
            }
        >
            {projects.map((project) => (
                <Project key={`${project.key || project.title}-${project.githubUrl || ''}`} project={project} />
            ))}
        </Section>
    );
};

export default Projects;
