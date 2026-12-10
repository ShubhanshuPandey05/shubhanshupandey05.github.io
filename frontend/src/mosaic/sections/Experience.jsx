import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiChevronDown } from 'react-icons/fi';
import SectionHead from './Head';
import { isCurrent, useSeen } from '../lib';

const Job = ({ job }) => {
    const [open, setOpen] = useState(false);
    const id = useId();
    const points = job.points || [];
    const extra = points.length - 2;
    const shown = open ? points : points.slice(0, 2);
    const now = isCurrent(job.end);
    return (
        <li className="mo-job">
            <p className="mo-job__when">
                {job.start}
                {job.end && <> – {job.end}</>}
                {now && <span className="mo-job__now">Now</span>}
            </p>
            <div className="mo-job__body">
                <h3 className="mo-job__role">
                    {job.role} <span>· {job.company}</span>
                </h3>
                {job.place && <p className="mo-job__place">{job.place}</p>}
                {job.summary && <p className="mo-job__summary">{job.summary}</p>}
                {shown.length > 0 && (
                    <ul className="mo-job__points" id={`${id}-points`}>
                        {shown.map((point, i) => (
                            <li key={i}>{point}</li>
                        ))}
                    </ul>
                )}
                {extra > 0 && (
                    <button
                        type="button"
                        className="mo-more"
                        aria-expanded={open}
                        aria-controls={`${id}-points`}
                        onClick={() => setOpen((v) => !v)}
                    >
                        {open ? 'Show less' : `Show ${extra} more`} <FiChevronDown aria-hidden="true" />
                    </button>
                )}
                {job.tags?.length > 0 && (
                    <ul className="mo-chips mo-chips--small" aria-label="Tools">
                        {job.tags.map((tag) => (
                            <li key={tag} className="mo-chip">
                                {tag}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </li>
    );
};

/*
 * Work history as a split page: the heading stays put on the left while the
 * jobs scroll by on the right, and the one under the pointer stays bright
 * while the rest step back (after Brittany Chiang's experience list).
 */
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

const Experience = ({ experience, education, n }) => {
    const [ref, seen] = useSeen();
    const years = experience.map((job) => Number(String(job.start).match(/\d{4}/)?.[0])).filter(Boolean);
    const since = years.length ? Math.min(...years) : null;
    const count = WORDS[experience.length] || String(experience.length);
    return (
        <section id="experience" className="mo-sec mo-exp" aria-labelledby="experience-title">
            <div className="mo-wrap mo-split">
                <div className="mo-split__aside">
                    <div className="mo-sticky">
                        <SectionHead n={n} label="Experience" titleId="experience-title" title="Where I’ve been shipping.">
                            <p>
                                {count} {experience.length === 1 ? 'role' : 'roles'}
                                {since ? ` since ${since}` : ''}: voice AI, healthcare, real-time messaging and a recycling plant that
                                runs on my code.
                            </p>
                        </SectionHead>
                        <Link to="/resume" className="mo-btn mo-btn--line mo-exp__cv">
                            Full résumé <FiArrowUpRight aria-hidden="true" />
                        </Link>
                    </div>
                </div>
                <div className={`mo-split__main mo-rise ${seen ? 'is-seen' : ''}`} ref={ref}>
                    <ol className="mo-jobs">
                        {experience.map((job) => (
                            <Job key={`${job.company}-${job.role}-${job.start}`} job={job} />
                        ))}
                    </ol>
                    {education?.length > 0 && (
                        <>
                            <h3 className="mo-sub">Education</h3>
                            <ol className="mo-jobs mo-jobs--edu">
                                {education.map((ed) => (
                                    <li className="mo-job" key={ed.school}>
                                        <p className="mo-job__when">{ed.years}</p>
                                        <div className="mo-job__body">
                                            <h3 className="mo-job__role">
                                                {ed.degree} <span>· {ed.school}</span>
                                            </h3>
                                            {ed.note && <p className="mo-job__summary">{ed.note}</p>}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Experience;
