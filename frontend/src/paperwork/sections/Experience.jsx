import { useMemo, useState } from 'react';
import '../css/experience.css';
import Sheet from '../Sheet';
import { Cell, FormHead, Label } from '../ui';
import { isCurrent, monthName, monthOf, slug, useMedia } from '../lib';

/*
 * The time sheet. Every month at work is a hole punched right through the sheet, so the
 * colour of the one below shows; under it hangs a rack with a card for each job.
 */
const span = (jobs) => {
    const now = monthOf('Present');
    const dated = jobs.map((job) => ({ ...job, from: monthOf(job.start), to: monthOf(job.end) ?? now }));
    const starts = dated.map((j) => j.from).filter((m) => m !== null);
    const first = Math.min(...(starts.length ? starts : [now]));
    return { dated, first, now, months: Array.from({ length: Math.min(60, now - first + 1) }, (_, i) => first + i) };
};

const Punches = ({ jobs }) => {
    const { dated, months, now } = useMemo(() => span(jobs), [jobs]);
    return (
        <div className="punch" style={{ '--months': months.length }} data-in="punch">
            <div className="punch__head" aria-hidden="true">
                <span className="punch__name" />
                {months.map((m) => (
                    <span key={m} className={`punch__month ${m === now ? 'is-now' : ''}`}>
                        {m % 12 === 0 || m === months[0] ? <b>{Math.floor(m / 12)}</b> : null}
                        {monthName(m).slice(0, 1)}
                    </span>
                ))}
            </div>
            <ul>
                {dated.map((job, r) => (
                    <li key={job.company + job.start} className="punch__row">
                        <span className="punch__name pw-typed">{job.company}</span>
                        <span className="pw-sr">
                            {job.start} to {job.end}
                        </span>
                        {months.map((m, i) => {
                            const at = job.from !== null && m >= job.from && m <= job.to;
                            return (
                                <span key={m} className={`punch__spot ${at ? 'is-punched' : ''}`} style={{ '--at': i, '--row': r }} aria-hidden="true">
                                    {at && <i />}
                                </span>
                            );
                        })}
                    </li>
                ))}
            </ul>
        </div>
    );
};

const Card = ({ job }) => (
    <article className="timecard" data-stock="white" aria-label={`${job.role}, ${job.company}`}>
        <header className="timecard__head">
            <div>
                <h3 className="timecard__role">{job.role}</h3>
                <p className="timecard__company">
                    {job.company}
                    {job.place && `, ${job.place}`}
                </p>
            </div>
            <dl className="timecard__clock">
                <div>
                    <dt>
                        <Label>In</Label>
                    </dt>
                    <dd className="pw-typed">{job.start}</dd>
                </div>
                <div>
                    <dt>
                        <Label>Out</Label>
                    </dt>
                    <dd className="pw-typed">{isCurrent(job.end) ? 'Not yet' : job.end}</dd>
                </div>
            </dl>
        </header>
        {job.summary && <p className="timecard__summary">{job.summary}</p>}
        {job.points.length > 0 && (
            <ul className="timecard__points">
                {job.points.map((point) => (
                    <li key={point.slice(0, 50)}>{point}</li>
                ))}
            </ul>
        )}
        {job.tags.length > 0 && <p className="timecard__tags pw-typed">{job.tags.join(', ')}</p>}
    </article>
);

const Experience = ({ jobs, sheet, order }) => {
    const [open, setOpen] = useState(0);
    const narrow = useMedia('(max-width: 900px)');
    const active = jobs[Math.min(open, jobs.length - 1)];
    const move = (e) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = (open + step + jobs.length) % jobs.length;
        setOpen(next);
        e.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
    };
    return (
        <Sheet id="experience" stock="blue" order={order} hold={12} className="exp" labelledby="exp-title">
            <div className="pw-wrap">
                <div className="form">
                    <FormHead id="exp-title" code="SP‑5" title="Time sheet" hindi="अनुभव" copy="Blue copy: one hole for every month at work" sheet={sheet} />
                    <Cell className="exp__punch">
                        <Punches jobs={jobs} />
                    </Cell>
                    {narrow ? (
                        <div className="exp__list">
                            {jobs.map((job) => (
                                <Card key={job.company + job.start} job={job} />
                            ))}
                        </div>
                    ) : (
                        <div className="exp__rack">
                            <div className="rack" role="tablist" aria-label="Jobs" aria-orientation="vertical" onKeyDown={move}>
                                {jobs.map((job, i) => (
                                    <button
                                        key={job.company + job.start}
                                        type="button"
                                        role="tab"
                                        id={`job-${slug(job.company)}`}
                                        aria-selected={i === open}
                                        aria-controls="job-card"
                                        tabIndex={i === open ? 0 : -1}
                                        className={`rack__slot ${i === open ? 'is-out' : ''}`}
                                        onClick={() => setOpen(i)}
                                    >
                                        <span className="rack__card" data-stock="white">
                                            <b>{job.company}</b>
                                            <span>{job.role}</span>
                                        </span>
                                        <span className="rack__state">{isCurrent(job.end) ? 'In' : 'Out'}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="exp__card" role="tabpanel" id="job-card" aria-labelledby={active ? `job-${slug(active.company)}` : undefined}>
                                {active && <Card key={open} job={active} />}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Sheet>
    );
};

export default Experience;
