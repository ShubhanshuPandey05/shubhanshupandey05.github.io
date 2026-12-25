import { Link } from 'react-router-dom';
import { FiArrowDown, FiFileText, FiMail } from 'react-icons/fi';
import Copy from '../Copy';
import { PORTRAITS } from '../../ascii/portraits';
import {
    emphasize,
    employer,
    isCurrent,
    listSentence,
    mainStack,
    numberWord,
    openTo,
    projectId,
    shortName,
    socialUrl,
    useClock,
} from '../lib';

/*
 * The first screen answers what a visitor came to find out, in order:
 * who he is and what he does (left), then six straight answers on the
 * blue panel (right): now, built, worked, tools, studied, reach.
 */

const QA = ({ q, to, children }) => (
    <div className="gl-qa">
        <dt>
            <Link to={{ pathname: '/', hash: `#${to}` }} className="gl-qa__q">
                {q}
                <FiArrowDown aria-hidden="true" />
            </Link>
        </dt>
        <dd className="gl-qa__a">{children}</dd>
    </div>
);

const Hero = ({ profile, preface, experience, projects, skills, socials, education, portrait }) => {
    const time = useClock();
    const [first, ...rest] = profile.name.split(' ');
    const photo = PORTRAITS[portrait] || PORTRAITS.sunset;

    const now = experience.filter((job) => isCurrent(job.end));
    const latest = experience[0];
    const companies = experience.filter((job) => employer(job) !== 'freelance').map((job) => job.company);
    const freelance = experience.some((job) => employer(job) === 'freelance');
    const years = profile.stats?.yearsOfExperience;
    const stack = mainStack(skills);
    const more = skills.length - stack.length;
    const school = education[0];
    const gpa = school?.note?.match(/CGPA\s*[\d.]+/i)?.[0];
    const linkedin = socialUrl(socials, /linkedin/i);
    const github = socialUrl(socials, /github/i);
    const leetcode = socialUrl(socials, /leetcode/i);

    return (
        <section className="gl-hero" aria-label="Introduction">
            <div className="gl-hero__grid">
                <div className="gl-hero__intro">
                    <p className="gl-status gl-in" style={{ '--i': 0 }}>
                        <span className="gl-dot" aria-hidden="true" />
                        {openTo(preface)}
                    </p>
                    <h1 className="gl-name gl-in" style={{ '--i': 1 }}>
                        <span>{first}</span> <span>{rest.join(' ')}</span>
                    </h1>
                    <p className="gl-role gl-in" style={{ '--i': 2 }}>
                        <strong>{profile.title}</strong>
                        {profile.location && (
                            <>
                                <span aria-hidden="true"> · </span>
                                <span>{profile.location}</span>
                            </>
                        )}
                    </p>
                    <p className="gl-lede gl-in" style={{ '--i': 3 }}>
                        {emphasize(preface.statement)}
                    </p>
                    <div className="gl-ctas gl-in" style={{ '--i': 4 }}>
                        <a className="gl-btn gl-btn--blue" href={`mailto:${profile.email}`}>
                            <FiMail aria-hidden="true" /> Email me
                        </a>
                        <Link className="gl-btn gl-btn--line" to="/resume">
                            <FiFileText aria-hidden="true" /> Résumé
                        </Link>
                    </div>
                    <p className="gl-clock gl-in" style={{ '--i': 5 }}>
                        <span className="gl-clock__time">{time}</span> local time · IST, UTC+5:30
                    </p>
                    <div className="gl-portrait gl-in" style={{ '--i': 3 }}>
                        <img
                            src={photo.url}
                            alt={`Shubhanshu Pandey, ${photo.note.toLowerCase()}`}
                            width={portrait === 'blazer' ? 665 : 711}
                            height={portrait === 'blazer' ? 942 : 926}
                            decoding="async"
                            fetchPriority="high"
                        />
                    </div>
                </div>

                <div className="gl-hero__panel">
                    <div className="gl-panel">
                        <h2 className="gl-panel__title">At a glance</h2>
                        <dl className="gl-qas">
                            <QA q="What are you working on now?" to="experience">
                                {now.length ? (
                                    <ul className="gl-qa__list">
                                        {now.map((job) => (
                                            <li key={`${job.company}-${job.role}`}>
                                                <strong>{job.role}</strong>
                                                {employer(job) === 'freelance' ? ' (freelance)' : `, ${job.company}`}
                                                <span className="gl-qa__meta"> · since {job.start}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    latest && (
                                        <p>
                                            Most recently <strong>{latest.role}</strong>, {latest.company}
                                        </p>
                                    )
                                )}
                            </QA>

                            {projects.length > 0 && (
                                <QA q="What have you built?" to="work">
                                    <p>
                                        <strong>
                                            {numberWord(projects.length)} {projects.length === 1 ? 'product' : 'products'}:{' '}
                                        </strong>
                                        {projects.map((p, i) => (
                                            <span key={projectId(p)}>
                                                <Link to={{ pathname: '/', hash: `#${projectId(p)}` }} className="gl-qa__link">
                                                    {p.title}
                                                </Link>
                                                {i < projects.length - 2 ? ', ' : i === projects.length - 2 ? ' and ' : '.'}
                                            </span>
                                        ))}
                                    </p>
                                </QA>
                            )}

                            {experience.length > 0 && (
                                <QA q="Where have you worked?" to="experience">
                                    <p>
                                        {years ? <strong>{years}+ years </strong> : null}
                                        {years ? 'across ' : ''}
                                        {listSentence([...companies, ...(freelance ? ['freelance work'] : [])])}.
                                    </p>
                                </QA>
                            )}

                            {stack.length > 0 && (
                                <QA q="What do you work with?" to="skills">
                                    <p>
                                        <strong>{stack.map(shortName).join(', ')}</strong>
                                        {more > 0 && <span className="gl-qa__meta">, and {more} more</span>}
                                    </p>
                                </QA>
                            )}

                            {school && (
                                <QA q="Where did you study?" to="education">
                                    <p>
                                        <strong>{school.degree}</strong>, {school.school}
                                        <span className="gl-qa__meta">
                                            {' '}
                                            · {(school.years || '').replace(/\s+to\s+/i, ' – ')}
                                            {gpa ? ` · ${gpa}` : ''}
                                        </span>
                                    </p>
                                </QA>
                            )}

                            <QA q="How do I reach you?" to="contact">
                                <p className="gl-qa__reach">
                                    <a href={`mailto:${profile.email}`} className="gl-qa__email">
                                        {profile.email}
                                    </a>
                                    <Copy text={profile.email} className="gl-copy" />
                                </p>
                                <p className="gl-qa__socials">
                                    {[
                                        ['LinkedIn', linkedin],
                                        ['GitHub', github],
                                        ['LeetCode', leetcode],
                                    ]
                                        .filter(([, url]) => url)
                                        .map(([label, url]) => (
                                            <a key={label} href={url} target="_blank" rel="noreferrer" className="gl-qa__link">
                                                {label}
                                            </a>
                                        ))}
                                </p>
                            </QA>
                        </dl>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
