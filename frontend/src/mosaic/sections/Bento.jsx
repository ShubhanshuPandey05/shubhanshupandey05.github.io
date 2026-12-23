import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiCheck, FiCopy, FiRefreshCw } from 'react-icons/fi';
import { PORTRAITS } from '../../ascii/portraits';
import Poster from '../Poster';
import Sticker from '../Sticker';
import { iconFor } from '../icons';
import { copyText, emphasize, isCurrent, projectKey, say, useClock, useSpotlight } from '../lib';

/*
 * The profile as a bento box: one glance gives the name, the face, the local
 * time, the current jobs, the numbers, the daily tools and the latest build.
 */

const Head = ({ label, meta }) => (
    <div className="mo-tile__head">
        <span className="mo-label">{label}</span>
        {meta && <span className="mo-label mo-label--meta">{meta}</span>}
    </div>
);

const Intro = ({ profile, statement }) => {
    const [first, ...rest] = profile.name.split(' ');
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        const ok = await copyText(profile.email);
        say(ok ? 'Email address copied' : `Couldn’t copy. It’s ${profile.email}`);
        if (!ok) return;
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <div className="mo-tile mo-tile--intro mo-in" style={{ '--i': 0 }}>
            <div className="mo-tile__head">
                <span className="mo-status">
                    <i aria-hidden="true" /> Open to engineering roles
                </span>
                <span className="mo-label mo-label--meta">Portfolio · ’{String(new Date().getFullYear()).slice(2)}</span>
            </div>
            <h1 className="mo-name">
                <span>{first}</span> <span>{rest.join(' ')}</span>
            </h1>
            <div className="mo-intro__foot">
                <p className="mo-intro__role">
                    <strong>{profile.title}</strong>
                    <span>{profile.location}</span>
                </p>
                <p className="mo-intro__lede">{emphasize(statement)}</p>
                <div className="mo-ctas">
                    <Link to={{ pathname: '/', hash: '#work' }} className="mo-btn mo-btn--ink">
                        See the work <FiArrowDown aria-hidden="true" />
                    </Link>
                    <Link to="/resume" className="mo-btn mo-btn--line">
                        Résumé <FiArrowUpRight aria-hidden="true" />
                    </Link>
                    <button type="button" className="mo-btn mo-btn--ghost" onClick={copy}>
                        {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                        {copied ? 'Copied' : 'Copy email'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const KEYS = Object.keys(PORTRAITS);

const Portrait = ({ initial }) => {
    // Until the visitor swaps, the photo follows the CMS setting.
    const [pick, setPick] = useState(null);
    const current = pick && PORTRAITS[pick] ? pick : PORTRAITS[initial] ? initial : KEYS[0];
    const at = KEYS.indexOf(current);
    const next = KEYS[(at + 1) % KEYS.length];
    return (
        <div className="mo-tile mo-tile--portrait mo-in" style={{ '--i': 1 }}>
            <Head label="Portrait" meta={`${at + 1}/${KEYS.length}`} />
            <button
                type="button"
                className="mo-portrait"
                onClick={() => setPick(next)}
                aria-label={`Photo of Shubhanshu Pandey, ${PORTRAITS[current].note.toLowerCase()}. Show the other photo.`}
            >
                {KEYS.map((k) => (
                    <img
                        key={k}
                        src={PORTRAITS[k].url}
                        alt=""
                        className={k === current ? 'is-on' : ''}
                        width={k === 'sunset' ? 711 : 665}
                        height={k === 'sunset' ? 926 : 942}
                        decoding="async"
                        fetchPriority={k === current ? 'high' : 'low'}
                    />
                ))}
                <span className="mo-portrait__hint" aria-hidden="true">
                    <FiRefreshCw /> Swap
                </span>
            </button>
            <Sticker className="mo-sticker--portrait" />
        </div>
    );
};

const doing = (h) =>
    h < 6
        ? 'Asleep, probably. I’ll reply in the morning.'
        : h < 9
          ? 'Morning chai, then the inbox.'
          : h < 13
            ? 'Deep in a codebase.'
            : h < 14
              ? 'Lunch break.'
              : h < 19
                ? 'Shipping something.'
                : h < 22
                  ? 'Reviewing, refactoring, writing.'
                  : 'One more bug, then sleep.';

const Time = () => {
    const { time, hour } = useClock();
    const [hh, mm] = time.split(':');
    return (
        <div className="mo-tile mo-tile--inv mo-tile--time mo-in" style={{ '--i': 2 }}>
            <Head label="Local time" meta="IST · UTC+5:30" />
            <p className="mo-time">
                <time aria-label={`${time} in Surat`}>
                    {hh}
                    <span className="mo-time__colon" aria-hidden="true">
                        :
                    </span>
                    {mm}
                </time>
            </p>
            <p className="mo-time__note">{doing(hour)}</p>
        </div>
    );
};

const Now = ({ experience }) => {
    const current = experience.filter((job) => isCurrent(job.end));
    const list = (current.length ? current : experience).slice(0, 2);
    return (
        <div className="mo-tile mo-tile--now mo-in" style={{ '--i': 3 }}>
            <Head label="Now" meta={current.length > 1 ? `${current.length} roles` : 'Currently'} />
            <ul className="mo-now">
                {list.map((job) => (
                    <li key={`${job.company}-${job.role}`}>
                        <span className="mo-now__role">{job.role}</span>
                        <span className="mo-now__at">
                            {job.company} · since {job.start}
                        </span>
                    </li>
                ))}
            </ul>
            <Link to={{ pathname: '/', hash: '#experience' }} className="mo-tile__more">
                Every role so far <FiArrowDown aria-hidden="true" />
            </Link>
        </div>
    );
};

const Featured = ({ project, onOpen }) => (
    <div className="mo-tile mo-tile--feat mo-in" style={{ '--i': 4 }}>
        <button type="button" className="mo-feat" onClick={() => onOpen(projectKey(project))}>
            <Poster project={project} index={0} className="mo-feat__poster mo-feat__poster--tall" />
            <Poster project={project} index={0} wide className="mo-feat__poster mo-feat__poster--wide" />
            <span className="mo-feat__body">
                <span className="mo-tile__head">
                    <span className="mo-label">Latest build</span>
                    <span className="mo-label mo-label--meta">{project.year}</span>
                </span>
                <span className="mo-feat__kicker">{project.kicker}</span>
                <span className="mo-feat__title">{project.title}</span>
                <span className="mo-feat__deck">{project.deck}</span>
                <span className="mo-feat__cta">
                    Read the case study <FiArrowRight aria-hidden="true" />
                </span>
            </span>
        </button>
    </div>
);

const Stats = ({ stats }) => (
    <div className="mo-tile mo-tile--stats mo-in" style={{ '--i': 5 }}>
        <Head label="In numbers" />
        <dl className="mo-stats">
            <div>
                <dt>Years shipping</dt>
                <dd>
                    {stats.yearsOfExperience}
                    <sup>+</sup>
                </dd>
            </div>
            <div>
                <dt>Products in production</dt>
                <dd>{stats.projectsCompleted}</dd>
            </div>
            <div>
                <dt>Technologies</dt>
                <dd>
                    {stats.technologiesUsed}
                    <sup>+</sup>
                </dd>
            </div>
            <div>
                <dt>Commits</dt>
                <dd>{stats.codeCommits}</dd>
            </div>
        </dl>
    </div>
);

// The tools behind most days. Falls back to the first few the CMS lists.
const DAILY = ['Python', 'FastAPI', 'Node.js', 'React', 'Flutter', 'PostgreSQL', 'MongoDB', 'AWS'];
const SHORT = { PostgreSQL: 'Postgres', 'Amazon Web Services': 'AWS', 'Google Cloud': 'GCP' };

const Stack = ({ skills }) => {
    const names = skills.map((s) => s.name);
    const daily = DAILY.map((d) => names.find((n) => n.toLowerCase().startsWith(d.toLowerCase()))).filter(Boolean);
    const picks = (daily.length >= 6 ? daily : names).slice(0, 8);
    return (
        <div className="mo-tile mo-tile--stack mo-in" style={{ '--i': 6 }}>
            <Head label="Daily drivers" meta={`${skills.length} in total`} />
            <ul className="mo-drivers">
                {picks.map((name) => {
                    const Icon = iconFor(name);
                    return (
                        <li key={name} title={name}>
                            <Icon aria-hidden="true" />
                            <span>{SHORT[name] || name.replace(/\.js$/i, '')}</span>
                        </li>
                    );
                })}
            </ul>
            <Link to={{ pathname: '/', hash: '#toolbox' }} className="mo-tile__more">
                The whole toolbox <FiArrowDown aria-hidden="true" />
            </Link>
        </div>
    );
};

const Bento = ({ profile, statement, experience, projects, skills, portrait, onOpen }) => {
    const ref = useSpotlight();
    return (
        <section className="mo-hero" aria-label="Profile">
            <div className="mo-wrap">
                <div className="mo-bento" ref={ref}>
                    <Intro profile={profile} statement={statement} />
                    <Portrait initial={portrait} />
                    <Time />
                    <Now experience={experience} />
                    {projects[0] && <Featured project={projects[0]} onOpen={onOpen} />}
                    <Stats stats={profile.stats} />
                    <Stack skills={skills} />
                </div>
            </div>
        </section>
    );
};

export default Bento;
