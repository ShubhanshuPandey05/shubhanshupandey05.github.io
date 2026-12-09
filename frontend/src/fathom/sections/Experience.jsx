import { useMemo, useState } from 'react';
import { Isobath, SectionHead } from './Head';
import { ZONES, duration, isCurrent, monthIndex, monthLabel, useSeen } from '../lib';

/*
 * The dive profile: every job as a span of time, oldest at the top, so the
 * career reads as a descent. One series, one colour; the rows are named in
 * text, and the log below is the full table view of the same data.
 */
const DiveProfile = ({ jobs }) => {
    const [hover, setHover] = useState(null);
    const rows = useMemo(() => {
        const now = new Date();
        return jobs
            .map((job, i) => {
                const start = monthIndex(job.start, now);
                const end = monthIndex(job.end, now);
                if (start === null || end === null || end < start) return null;
                return { ...job, key: `${job.company}-${i}`, start, end: end + 1, current: isCurrent(job.end) };
            })
            .filter(Boolean)
            .sort((a, b) => a.start - b.start);
    }, [jobs]);

    if (rows.length < 2) return null;

    const nowIndex = new Date().getFullYear() * 12 + new Date().getMonth() + 1;
    const from = Math.min(...rows.map((r) => r.start)) - 1;
    const to = Math.max(nowIndex, ...rows.map((r) => r.end)) + 1;
    const span = to - from;
    const x = (m) => ((m - from) / span) * 100;

    // Axis: every January gets a year label, every quarter a hairline.
    const ticks = [];
    for (let m = from; m <= to; m++) {
        if (m % 3 === 0) ticks.push({ m, year: m % 12 === 0 ? Math.floor(m / 12) : null, label: monthLabel(m).split(' ')[0] });
    }

    const active = rows.find((r) => r.key === hover);

    return (
        <figure className="fx-profile" aria-label="Dive profile: when each role started and ended">
            <figcaption className="fx-mini">Dive profile</figcaption>
            <div className="fx-profile__plot">
                <div className="fx-profile__grid" aria-hidden="true">
                    {ticks.map((t) => (
                        <span key={t.m} className={t.year ? 'is-year' : ''} style={{ left: `${x(t.m)}%` }} />
                    ))}
                    <span className="fx-profile__now" style={{ left: `${x(nowIndex)}%` }}>
                        <b>Now</b>
                    </span>
                </div>
                <ol className="fx-profile__rows">
                    {rows.map((r) => (
                        <li key={r.key}>
                            <span className="fx-profile__name" style={{ left: `${Math.min(x(r.start), 72)}%` }}>
                                {r.company}
                            </span>
                            <button
                                type="button"
                                className={`fx-profile__bar ${r.current ? 'is-current' : ''} ${hover === r.key ? 'is-hover' : ''}`}
                                style={{ left: `${x(r.start)}%`, width: `${x(r.end) - x(r.start)}%` }}
                                onMouseEnter={() => setHover(r.key)}
                                onMouseLeave={() => setHover(null)}
                                onFocus={() => setHover(r.key)}
                                onBlur={() => setHover(null)}
                                aria-label={`${r.company}, ${r.role}: ${r.start ? monthLabel(r.start) : ''} to ${r.current ? 'now' : monthLabel(r.end - 1)}, ${duration(r.end - r.start)}`}
                            >
                                {r.current && <i aria-hidden="true" />}
                            </button>
                        </li>
                    ))}
                </ol>
                {active && (
                    <div
                        className="fx-profile__tip"
                        role="status"
                        style={{
                            left: `${Math.min(Math.max(x(active.start) + (x(active.end) - x(active.start)) / 2, 18), 82)}%`,
                            top: `${(rows.indexOf(active) + 1) * 52}px`,
                        }}
                    >
                        <strong>{active.company}</strong>
                        <span>{active.role}</span>
                        <span className="fx-num">
                            {monthLabel(active.start)} – {active.current ? 'now' : monthLabel(active.end - 1)} · {duration(active.end - active.start)}
                        </span>
                    </div>
                )}
                <div className="fx-profile__axis" aria-hidden="true">
                    {ticks
                        // The tick that sits on "now" would read as a date in the future.
                        .filter((t) => (t.year || span <= 30) && t.m < nowIndex - 1)
                        .map((t) => (
                            <span key={t.m} className={t.year ? 'is-year' : ''} style={{ left: `${x(t.m)}%` }}>
                                {t.year || t.label}
                            </span>
                        ))}
                </div>
            </div>
        </figure>
    );
};

const Entry = ({ job, number }) => {
    const [ref, seen] = useSeen();
    return (
        <li className={`fx-log__entry fx-reveal ${seen ? 'is-seen' : ''}`} ref={ref}>
            <div className="fx-log__when">
                <span className="fx-log__dive fx-num">Dive {String(number).padStart(2, '0')}</span>
                <span className="fx-num">
                    {job.start}
                    {job.end ? ` – ${job.end}` : ''}
                </span>
                {job.place && <span>{job.place}</span>}
            </div>
            <div className="fx-log__what">
                <h3 className="fx-log__company">
                    {job.company}
                    {isCurrent(job.end) && <span className="fx-log__now">Now</span>}
                </h3>
                <p className="fx-log__role">{job.role}</p>
                {job.summary && <p className="fx-log__summary">{job.summary}</p>}
                {job.points?.length > 0 && (
                    <ul className="fx-log__points">
                        {job.points.map((pt) => (
                            <li key={pt.slice(0, 40)}>{pt}</li>
                        ))}
                    </ul>
                )}
                {job.tags?.length > 0 && (
                    <ul className="fx-tags fx-tags--small" aria-label="Tools">
                        {job.tags.map((t) => (
                            <li key={t}>{t}</li>
                        ))}
                    </ul>
                )}
            </div>
        </li>
    );
};

const Experience = ({ experience, n }) => (
    <section id="experience" className="fx-sec fx-exp" data-depth="1000" aria-labelledby="experience-title">
        <Isobath zone={ZONES[2]} />
        <div className="fx-wrap">
            <SectionHead id="experience" n={n} label="Experience" title="Dive log">
                <p>Where I’ve worked, newest first. No sunlight reaches this deep; everything here makes its own.</p>
            </SectionHead>
            <DiveProfile jobs={experience} />
            <ol className="fx-log">
                {experience.map((job, i) => (
                    <Entry key={`${job.company}-${i}`} job={job} number={experience.length - i} />
                ))}
            </ol>
        </div>
    </section>
);

export default Experience;
