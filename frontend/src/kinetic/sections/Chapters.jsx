import { useEffect, useRef } from 'react';
import { gsap } from '../motion';
import { Split } from '../type';
import { useReveals } from '../reveal';
import { clamp, isCurrent, pad, useStage } from '../lib';

/*
 * Work history as a stack of cards. Each job pins a little lower than the one before
 * and slides over it; the card underneath shrinks back and dims as it is covered, so
 * the stack reads like chapters closing. (Juan Mora Romero's portfolio tells its story
 * in sticky chapters; the stacking cards are a staple of studio sites.)
 */
const TONES = ['a', 'b', 'c'];

const Chapters = ({ experience, education, n }) => {
    const root = useRef(null);
    const { full } = useStage();
    useReveals(root, experience);

    useEffect(() => {
        const el = root.current;
        if (!el || !full) return undefined;
        const items = [...el.querySelectorAll('.kn-chapter')];
        const cards = items.map((li) => li.querySelector('.kn-chapter__card'));
        const dims = items.map((li) => li.querySelector('.kn-chapter__dim'));
        let seen = false;
        const io = new IntersectionObserver(([e]) => {
            seen = e.isIntersecting;
        });
        io.observe(el);
        let sticks = [];
        const readSticks = () => {
            sticks = items.map((li) => parseFloat(getComputedStyle(li).top) || 0);
        };
        readSticks();
        window.addEventListener('resize', readSticks);
        const tick = () => {
            if (!seen) return;
            const vh = window.innerHeight;
            // Read every position first, then write, so the frame lays out once.
            const ps = items.slice(1).map((next, i) => {
                const top = next.getBoundingClientRect().top;
                // 0 while the next card is below the screen, 1 once it has landed on this one.
                return clamp((vh - top) / Math.max(1, vh - sticks[i + 1]), 0, 1);
            });
            ps.forEach((p, i) => {
                const depth = items.length - 1 - i;
                cards[i].style.transform = p > 0 ? `scale(${(1 - p * Math.min(0.1, 0.035 * depth + 0.03)).toFixed(4)})` : '';
                dims[i].style.opacity = (p * 0.6).toFixed(3);
            });
        };
        gsap.ticker.add(tick);
        return () => {
            gsap.ticker.remove(tick);
            window.removeEventListener('resize', readSticks);
            io.disconnect();
            cards.forEach((c) => {
                c.style.transform = '';
            });
            dims.forEach((d) => {
                d.style.opacity = '';
            });
        };
    }, [full, experience]);

    return (
        <section id="experience" className="kn-chapters" ref={root} data-scene="base" aria-labelledby="kn-exp-title">
            <header className="kn-wrap kn-sec-head">
                <p className="kn-label kn-sec-label" data-rv="fade">
                    <span>({n})</span> Experience
                </p>
                <h2 id="kn-exp-title" className="kn-sec-title" data-rv="chars">
                    <Split by="chars" text="Where I’ve *shipped* from" />
                </h2>
                <p className="kn-sec-lede" data-rv="fade">
                    {experience.length} chapters so far, most recent first.
                    {full && <span className="kn-chapters__how"> Each one pins and the next slides over it.</span>}
                </p>
            </header>
            <ol className={`kn-chapters__list ${full ? 'is-stacked' : ''}`}>
                {experience.map((job, i) => {
                    const now = isCurrent(job.end);
                    return (
                        <li className="kn-chapter" key={`${job.company}-${i}`} style={{ '--i': i }}>
                            <article className={`kn-chapter__card kn-tone-${TONES[i % TONES.length]}`} aria-labelledby={`kn-job-${i}`}>
                                <header className="kn-chapter__top">
                                    <span className="kn-chapter__n">{pad(i + 1)}</span>
                                    <span className="kn-chapter__when">
                                        {job.start}
                                        {job.end && ` — ${job.end}`}
                                        {now && (
                                            <b className="kn-now">
                                                <i aria-hidden="true" /> Now
                                            </b>
                                        )}
                                    </span>
                                    {job.place && <span className="kn-chapter__place">{job.place}</span>}
                                </header>
                                <div className="kn-chapter__body">
                                    <div className="kn-chapter__lead">
                                        <h3 id={`kn-job-${i}`} className="kn-chapter__company">
                                            {job.company}
                                        </h3>
                                        <p className="kn-chapter__role">{job.role}</p>
                                        {job.summary && <p className="kn-chapter__summary">{job.summary}</p>}
                                        {job.tags?.length > 0 && (
                                            <ul className="kn-chapter__tags">
                                                {job.tags.map((t) => (
                                                    <li key={t}>{t}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                    {job.points?.length > 0 && (
                                        <ul className="kn-chapter__points">
                                            {job.points.map((pt, j) => (
                                                <li key={j}>{pt}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                                <i className="kn-chapter__dim" aria-hidden="true" />
                            </article>
                        </li>
                    );
                })}
                {education?.length > 0 && (
                    <li className="kn-chapter kn-chapter--edu" style={{ '--i': experience.length }}>
                        <article className={`kn-chapter__card kn-tone-${TONES[experience.length % TONES.length]}`} aria-labelledby="kn-edu-title">
                            <header className="kn-chapter__top">
                                <span className="kn-chapter__n">{pad(experience.length + 1)}</span>
                                <span className="kn-chapter__when">Before all this</span>
                            </header>
                            <div className="kn-chapter__body">
                                <div className="kn-chapter__lead">
                                    <h3 id="kn-edu-title" className="kn-chapter__company">
                                        Education
                                    </h3>
                                    <p className="kn-chapter__role">Where the curiosity got a syllabus</p>
                                </div>
                                <ul className="kn-edu">
                                    {education.map((e) => (
                                        <li key={e.school}>
                                            <p className="kn-edu__years">{e.years}</p>
                                            <p className="kn-edu__degree">{e.degree}</p>
                                            <p className="kn-edu__school">{e.school}</p>
                                            {e.note && <p className="kn-edu__note">{e.note}</p>}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <i className="kn-chapter__dim" aria-hidden="true" />
                        </article>
                    </li>
                )}
            </ol>
        </section>
    );
};

export default Chapters;
