import { Isobath, SectionHead } from './Head';
import { ZONES, useSeen } from '../lib';

const STATS = [
    { key: 'yearsOfExperience', label: 'Years building backends', suffix: '+' },
    { key: 'projectsCompleted', label: 'Projects shipped' },
    { key: 'technologiesUsed', label: 'Technologies in use' },
    { key: 'codeCommits', label: 'Commits this year' },
];

const About = ({ copy, stats, education, n }) => {
    const [ref, seen] = useSeen();
    const readings = STATS.filter((s) => Number(stats?.[s.key]) > 0);
    return (
        <section id="about" className="fx-sec fx-about fx-lit" data-depth="30" aria-labelledby="about-title">
            <div className="fx-rays fx-rays--deep" aria-hidden="true">
                <i />
                <i />
                <i />
            </div>
            <Isobath zone={ZONES[0]} />
            <div className={`fx-wrap fx-reveal ${seen ? 'is-seen' : ''}`} ref={ref}>
                <SectionHead id="about" n={n} label="About" title={<>Most of the work is under the surface.</>} />
                <div className="fx-about__grid">
                    <div className="fx-prose fx-about__text">
                        {copy.paragraphs.map((p) => (
                            <p key={p.slice(0, 32)}>{p}</p>
                        ))}
                    </div>
                    <div className="fx-about__side">
                        {readings.length > 0 && (
                            <dl className="fx-readings" aria-label="In numbers">
                                {readings.map((s) => (
                                    <div key={s.key}>
                                        <dt>{s.label}</dt>
                                        <dd>
                                            {Number(stats[s.key]).toLocaleString('en-US')}
                                            {s.suffix && <span aria-hidden="true">{s.suffix}</span>}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                        {education?.length > 0 && (
                            <div className="fx-edu">
                                <h3 className="fx-mini">Education</h3>
                                <ul>
                                    {education.slice(0, 1).map((e) => (
                                        <li key={e.school}>
                                            <strong>{e.degree}</strong>
                                            <span>{e.school}</span>
                                            <span className="fx-edu__meta">
                                                {e.years}
                                                {e.note && ` · ${e.note.replace(/^B\.Tech in Computer Science\.\s*/, '')}`}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <p className="fx-about__why">
                            <b>Why an iceberg?</b> Ice is about 90% as dense as seawater, so about 90% of an iceberg floats out of sight. Most
                            software is built the same way.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
