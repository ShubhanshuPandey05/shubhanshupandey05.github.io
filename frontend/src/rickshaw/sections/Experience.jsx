import { Beads, Block, Pop, Stop, Tag } from '../ui';
import { stretch } from '../lib';

/*
 * Jobs are milestones by the road, the white and yellow stones that count kilometres on
 * every Indian highway. The newest comes first, and the last one stands where it started.
 */
const Experience = ({ jobs, education, onMore }) => (
    <section id="experience" aria-label="Experience">
        <h2 className="rk-sr">Experience</h2>
        {jobs.map((job, i) => (
            <Stop key={`${job.company}-${job.start}`} as="article" id={`job:${i}`} kind="read" aria-labelledby={`job-${i}`}>
                <Tag tone="blue">{stretch(job)}</Tag>
                <h3 id={`job-${i}`} className={`rk-title rk-title--job ${job.company.length > 16 ? 'rk-title--long' : ''}`}>
                    <Pop>{job.company}</Pop>
                </h3>
                <p className="rk-job__role">{[job.role, job.place].filter(Boolean).join(', ')}</p>
                {job.summary && <p className="rk-lede">{job.summary}</p>}
                {job.points?.length > 0 && (
                    <ul className="rk-points" data-few>
                        {job.points.map((p) => (
                            <li key={p}>{p}</li>
                        ))}
                    </ul>
                )}
                {job.tags?.length > 0 && <Beads items={job.tags} label="Worked with" data-skip="6" />}
                {job.points?.length > 0 && (
                    <div className="rk-row" data-more hidden>
                        <Block tone="red" onClick={() => onMore(i)} aria-haspopup="dialog">
                            {job.points.length > 1 ? `All ${job.points.length} things I did there` : 'What I did there'}
                        </Block>
                    </div>
                )}
            </Stop>
        ))}
        {education?.length > 0 && (
            <Stop as="article" id="school" kind="read" aria-labelledby="school-title">
                <Tag tone="green" data-skip="1">
                    Where the road starts
                </Tag>
                <h3 id="school-title" className="rk-title">
                    <Pop>School days</Pop>
                </h3>
                <ul className="rk-school">
                    {education.map((e) => (
                        <li key={e.school}>
                            <span>{e.years}</span>
                            <strong>{e.school}</strong>
                            <em>{e.degree}</em>
                            <p>{e.note}</p>
                        </li>
                    ))}
                </ul>
            </Stop>
        )}
    </section>
);

export default Experience;
