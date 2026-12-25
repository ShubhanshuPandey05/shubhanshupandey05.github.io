import { useState } from 'react';
import Section, { Row, Tags } from './Section';
import { duration, firstStart, isCurrent } from '../lib';

// Long lists show their first two points; the rest are one tap away (and always printed).
const SHOWN = 2;

const Job = ({ job }) => {
    const [open, setOpen] = useState(false);
    const points = job.points || [];
    const limit = points.length > SHOWN + 1 ? SHOWN : points.length;
    const more = points.length - limit;
    const now = isCurrent(job.end);
    const length = duration(job.start, job.end);

    return (
        <Row
            as="article"
            className="fo-job"
            side={
                <>
                    <p className="fo-when">
                        {job.start}
                        {(job.end || now) && <> – {now ? 'Present' : job.end}</>}
                    </p>
                    {length && <p className="fo-dur">{length}</p>}
                </>
            }
        >
            <h3 className="fo-item__title">{job.role}</h3>
            <p className="fo-item__meta">
                <span className="fo-item__org">{job.company}</span>
                {job.place && (
                    <>
                        <span className="fo-sep" aria-hidden="true">
                            ·
                        </span>
                        <span className="fo-sr">, </span>
                        {job.place}
                    </>
                )}
                {now && <span className="fo-badge">Current</span>}
            </p>
            {job.summary && <p className="fo-item__summary">{job.summary}</p>}
            {points.length > 0 && (
                <ul className="fo-points">
                    {points.map((point, i) => (
                        <li key={point.slice(0, 48)} className={!open && i >= limit ? 'fo-folded' : undefined}>
                            {point}
                        </li>
                    ))}
                </ul>
            )}
            {more > 0 && (
                <button type="button" className="fo-more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                    {open ? 'Show less' : `Show ${more} more`}
                </button>
            )}
            <Tags items={job.tags} label="Tools used" />
        </Row>
    );
};

const Experience = ({ experience }) => {
    if (!experience.length) return null;
    const since = firstStart(experience);
    return (
        <Section
            id="experience"
            title="Experience"
            meta={`${experience.length} ${experience.length === 1 ? 'role' : 'roles'}${since ? ` since ${since}` : ''}`}
        >
            {experience.map((job) => (
                <Job key={`${job.company}-${job.role}-${job.start}`} job={job} />
            ))}
        </Section>
    );
};

export default Experience;
