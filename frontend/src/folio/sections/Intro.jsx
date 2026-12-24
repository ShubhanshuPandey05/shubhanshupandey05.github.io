import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiCheck, FiCopy, FiFileText, FiMail } from 'react-icons/fi';
import { PORTRAITS } from '../../ascii/portraits';
import { copyText, emphasize, firstStart, isCurrent } from '../lib';
import { platformName } from '../links';

// Where the face sits in each photo (percent of its width and height), for the round crop on phones.
const FACE = { sunset: { x: 55, y: 22 }, blazer: { x: 45, y: 24 } };

// The tools behind most days, in the order a recruiter would ask about them. Falls back to the first few the CMS lists.
const DAILY = ['Python', 'FastAPI', 'Node.js', 'React', 'Flutter', 'PostgreSQL', 'MongoDB', 'AWS'];

const mainStack = (skills) => {
    const names = skills.map((s) => s.name);
    const picks = DAILY.map((d) => names.find((n) => n.toLowerCase().startsWith(d.toLowerCase()))).filter(Boolean);
    return (picks.length >= 5 ? picks : names).slice(0, 8);
};

const freelance = (company = '') => /freelance|self[- ]employed|independent/i.test(company);

const Portrait = ({ pick }) => {
    const key = PORTRAITS[pick] ? pick : 'sunset';
    const face = FACE[key] || FACE.sunset;
    return (
        <figure className="fo-portrait" style={{ '--fx': face.x, '--fy': face.y }}>
            <img
                src={PORTRAITS[key].url}
                alt="Shubhanshu Pandey"
                width={key === 'sunset' ? 711 : 665}
                height={key === 'sunset' ? 926 : 942}
                decoding="async"
                fetchPriority="high"
            />
        </figure>
    );
};

const Facts = ({ profile, experience, skills, education, time }) => {
    const current = experience.filter((job) => isCurrent(job.end));
    const recent = current.length ? current : experience.slice(0, 1);
    const since = firstStart(experience);
    const school = education[0];
    const finished = school?.years?.match(/(\d{4})\D*$/)?.[1];
    const grade = school?.grade?.split(',')[0];
    const years = profile.stats?.yearsOfExperience;

    return (
        <dl className="fo-facts">
            {recent.length > 0 && (
                <div className="fo-fact">
                    <dt>{current.length ? 'Now' : 'Most recently'}</dt>
                    {recent.map((job) => (
                        <dd key={`${job.company}-${job.role}`}>
                            <strong>{job.role}</strong>
                            {freelance(job.company) ? ', freelance' : `, ${job.company}`}
                        </dd>
                    ))}
                </div>
            )}
            {(years || experience.length > 0) && (
                <div className="fo-fact">
                    <dt>Experience</dt>
                    <dd>
                        {years ? <strong>{years}+ years</strong> : null}
                        {years && experience.length ? ', ' : null}
                        {experience.length > 0 && (
                            <>
                                {experience.length} {experience.length === 1 ? 'role' : 'roles'}
                                {since && ` since ${since}`}
                            </>
                        )}
                    </dd>
                </div>
            )}
            {school && (
                <div className="fo-fact">
                    <dt>Education</dt>
                    <dd>
                        <strong>{school.degree}</strong>
                    </dd>
                    <dd className="fo-fact__sub">
                        {school.school}
                        {finished && `, ${finished}`}
                        {grade && (
                            <>
                                <span className="fo-sep" aria-hidden="true">
                                    ·
                                </span>
                                <span className="fo-sr">, </span>
                                <span className="fo-nowrap">{grade}</span>
                            </>
                        )}
                    </dd>
                </div>
            )}
            <div className="fo-fact">
                <dt>Main stack</dt>
                <dd>{mainStack(skills).join(', ')}</dd>
            </div>
            {profile.location && (
                <div className="fo-fact">
                    <dt>Based in</dt>
                    <dd>
                        <strong>{profile.location}</strong>
                    </dd>
                    <dd className="fo-fact__sub">
                        <time>{time}</time> local time (IST, UTC+5:30)
                    </dd>
                </div>
            )}
            <div className="fo-fact">
                <dt>Email</dt>
                <dd>
                    <a href={`mailto:${profile.email}`} className="fo-link">
                        {profile.email}
                    </a>
                </dd>
            </div>
        </dl>
    );
};

/*
 * The first screen answers the questions a visitor arrives with, in plain words:
 * who this is, what the work is, whether they can hire, how to get in touch, and the
 * handful of facts a recruiter would otherwise dig through a résumé for.
 */
const Intro = ({ profile, statement, lookingFor, experience, skills, education, socials, portrait, time }) => {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        if (!(await copyText(profile.email))) {
            window.location.href = `mailto:${profile.email}`;
            return;
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="fo-intro" aria-labelledby="fo-name">
            <div className="fo-wrap">
                <div className="fo-intro__grid">
                    <Portrait pick={portrait} />
                    <div className="fo-intro__text">
                        <p className="fo-status fo-in" style={{ '--i': 0 }}>
                            <i aria-hidden="true" /> Open to {lookingFor}
                        </p>
                        <h1 id="fo-name" className="fo-name fo-in" style={{ '--i': 1 }}>
                            {profile.name}
                        </h1>
                        <p className="fo-role fo-in" style={{ '--i': 2 }}>
                            {profile.title}
                            {profile.location && (
                                <>
                                    <span className="fo-sep" aria-hidden="true">
                                        ·
                                    </span>
                                    <span className="fo-sr"> in </span>
                                    {profile.location}
                                </>
                            )}
                        </p>
                        <p className="fo-lede fo-in" style={{ '--i': 3 }}>
                            {emphasize(statement)}
                        </p>
                        <div className="fo-actions fo-in" style={{ '--i': 4 }}>
                            <a href={`mailto:${profile.email}`} className="fo-btn fo-btn--ink">
                                <FiMail aria-hidden="true" /> Email me
                            </a>
                            <Link to="/resume" className="fo-btn fo-btn--line">
                                <FiFileText aria-hidden="true" /> Résumé
                            </Link>
                            <button type="button" className="fo-btn fo-btn--quiet" onClick={copy} aria-live="polite">
                                {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                                {copied ? 'Email copied' : 'Copy email'}
                            </button>
                        </div>
                        {socials.length > 0 && (
                            <ul className="fo-profiles fo-in" style={{ '--i': 5 }} aria-label="Profiles">
                                {socials.map((s) => (
                                    <li key={s.url}>
                                        <a href={s.url} target="_blank" rel="noreferrer" className="fo-link">
                                            {platformName(s.platform)}
                                            <FiArrowUpRight aria-hidden="true" />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
                <Facts profile={profile} experience={experience} skills={skills} education={education} time={time} />
            </div>
        </section>
    );
};

export default Intro;
