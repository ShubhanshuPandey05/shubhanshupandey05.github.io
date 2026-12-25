import Head from './Head';
import { duration, isCurrent, monthIndex, numberWord } from '../lib';

/*
 * Work history as a plain table: when (and for how long) on the left, the
 * role, the company and what was done on the right. Education follows in
 * the same form.
 */

const Job = ({ job }) => {
    const current = isCurrent(job.end);
    const span = duration(job);
    return (
        <li className="gl-row">
            <div className="gl-row__when">
                <p className="gl-row__dates">
                    {job.start}
                    {job.end ? ` – ${current ? 'Present' : job.end}` : ''}
                </p>
                <p className="gl-row__span">
                    {current && <span className="gl-tag">Now</span>}
                    {span}
                </p>
            </div>
            <div className="gl-row__main">
                <h3 className="gl-row__title">{job.role}</h3>
                <p className="gl-row__at">
                    <strong>{job.company}</strong>
                    {job.place && <span> · {job.place}</span>}
                </p>
                {job.summary && <p className="gl-row__summary">{job.summary}</p>}
                {job.points?.length > 0 && (
                    <ul className="gl-row__points">
                        {job.points.map((point, i) => (
                            <li key={i}>{point}</li>
                        ))}
                    </ul>
                )}
                {job.tags?.length > 0 && (
                    <p className="gl-row__tags">
                        <span className="gl-project__label">Used</span> {job.tags.join(' · ')}
                    </p>
                )}
            </div>
        </li>
    );
};

const School = ({ school }) => (
    <li className="gl-row gl-row--school">
        <div className="gl-row__when">
            <p className="gl-row__dates">{(school.years || '').replace(/\s+to\s+/i, ' – ')}</p>
        </div>
        <div className="gl-row__main">
            <h4 className="gl-row__title">{school.degree}</h4>
            <p className="gl-row__at">
                <strong>{school.school}</strong>
            </p>
            {school.note && <p className="gl-row__summary">{school.note}</p>}
        </div>
    </li>
);

const Experience = ({ experience, education, n }) => {
    const current = experience.filter((job) => isCurrent(job.end)).length;
    const earliest = [...experience]
        .filter((job) => monthIndex(job.start) !== null)
        .sort((a, b) => monthIndex(a.start) - monthIndex(b.start))[0];
    const title = [
        `${numberWord(experience.length)} ${experience.length === 1 ? 'role' : 'roles'}`,
        earliest ? ` since ${earliest.start}` : '',
        current ? `, ${current === experience.length ? 'all' : numberWord(current).toLowerCase()} of them ongoing.` : '.',
    ].join('');

    return (
        <section id="experience" className="gl-sec gl-experience" aria-labelledby="experience-title">
            <div className="gl-wrap">
                <Head n={n} q="Where have you worked?" id="experience-title" title={title}>
                    <p>Most recent first, with what I built in each role.</p>
                </Head>
                <ol className="gl-rows">
                    {experience.map((job) => (
                        <Job key={`${job.company}-${job.role}-${job.start}`} job={job} />
                    ))}
                </ol>

                {education.length > 0 && (
                    <div id="education" className="gl-education">
                        <h3 className="gl-subhead">
                            <span className="gl-head__q">Where did you study?</span>
                        </h3>
                        <ol className="gl-rows">
                            {education.map((school) => (
                                <School key={school.school} school={school} />
                            ))}
                        </ol>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Experience;
