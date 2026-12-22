import { useEffect, useMemo, useRef, useState } from 'react';
import { Unit, usePower } from '../Rack';
import { Key, Knob, Label } from '../controls';
import { isCurrent, monthIndex, monthName, monthYear, reducedMotion, thisMonth } from '../lib';
import { play, strike } from '../sound';
import { tick } from '../ticker';

/*
 * A step sequencer that plays the work history: one step is one month, one track is one job,
 * so jobs held at the same time sound together. The selected job is engraved on a sheet of
 * edge-lit acrylic. The sheets stand one behind the other and only one is lit, the way old
 * instruments showed numbers before they had anything better.
 */
const LIGHTS = ['red', 'orange', 'green', 'blue', 'amber', 'white'];

const months = (n) => (n === 1 ? '1 month' : `${n} months`);

const Sequencer = ({ jobs }) => {
    const { on, seen } = usePower();
    const [chosen, setChosen] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [tempo, setTempo] = useState(1);
    const board = useRef(null);
    const tabs = useRef([]);
    const speed = useRef(tempo);
    const now = useMemo(thisMonth, []);
    const at = Math.min(chosen, jobs.length - 1);

    const tracks = useMemo(
        () =>
            jobs.map((j) => {
                const from = monthIndex(j.start);
                const to = isCurrent(j.end) ? now : monthIndex(j.end);
                return { ...j, from, to: to ?? from, current: isCurrent(j.end) };
            }),
        [jobs, now]
    );
    const dated = tracks.filter((t) => t.from !== null);
    const first = dated.length ? Math.floor(Math.min(...dated.map((t) => t.from)) / 12) * 12 : 0;
    const last = dated.length ? Math.floor(Math.max(now, ...dated.map((t) => t.to)) / 12) * 12 + 11 : -1;
    const steps = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);

    useEffect(() => {
        speed.current = tempo;
    }, [tempo]);

    /* ---------- The playhead ---------- */

    // It is moved straight on the elements: a hundred pads should not render on every step.
    const hit = (month) => {
        const root = board.current;
        if (!root) return;
        root.querySelectorAll('[data-hit]').forEach((el) => el.removeAttribute('data-hit'));
        if (month === null) return;
        root.querySelectorAll(`[data-m="${month}"]`).forEach((el) => {
            el.setAttribute('data-hit', '');
            el.setAttribute('data-in', '');
        });
    };

    // The first time it is seen, the head runs through the years and lights them up.
    useEffect(() => {
        const root = board.current;
        if (!on || !root || !dated.length) return undefined;
        const all = () => root.querySelectorAll('[data-m]').forEach((el) => el.setAttribute('data-in', ''));
        if (reducedMotion() || root.dataset.run) {
            all();
            return undefined;
        }
        root.dataset.run = '1';
        let m = first;
        const timer = setInterval(() => {
            hit(m <= now ? m : null);
            if (m > now) {
                clearInterval(timer);
                all();
            }
            m += 1;
        }, 62);
        return () => {
            clearInterval(timer);
            all();
        };
        // The dates only matter when the panel wakes up.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [on, first]);

    useEffect(() => {
        if (!playing || !on) return undefined;
        let wait = 0;
        let m = first - 1;
        const stop = tick((_, dt) => {
            wait -= dt;
            if (wait > 0) return;
            wait += 0.19 / speed.current;
            m = m >= now ? first : m + 1;
            hit(m);
            strike(
                m,
                tracks.flatMap((t, i) => (t.from !== null && m >= t.from && m <= t.to ? [i] : []))
            );
        });
        return () => {
            stop();
            hit(null);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playing, on, first, tracks]);
    // It stops when the panel goes out of sight: music from nowhere is a bug.
    useEffect(() => {
        if (!playing || !board.current) return undefined;
        const io = new IntersectionObserver(([e]) => !e.isIntersecting && setPlaying(false));
        io.observe(board.current);
        return () => io.disconnect();
    }, [playing]);

    const choose = (i) => {
        if (i === at) return;
        play('toggle');
        setChosen(i);
    };
    const onKeyDown = (e, i) => {
        const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        const next = (i + by + jobs.length) % jobs.length;
        tabs.current[next]?.focus();
        choose(next);
    };

    return (
        <>
            <div className="mf-seq__top">
                <h2 id="experience-title" className="mf-title">
                    One step a month.
                </h2>
                <p>Every lit step is a month on that job. Press play to hear where they overlap.</p>
                <div className="mf-seq__run">
                    <div className="mf-dial">
                        <Knob size="s" min={0.5} max={2} value={tempo} onChange={setTempo} label="Tempo" text={`${tempo.toFixed(1)} times normal`} />
                        <Label aria-hidden="true">Tempo</Label>
                    </div>
                    <Key tone={playing ? 'cream' : 'red'} className="mf-seq__play" onClick={() => setPlaying((v) => !v)} aria-pressed={playing} disabled={!on || !dated.length}>
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            {playing ? <path d="M5.5 5.5h9v9h-9Z" /> : <path d="M6 4l10 6-10 6Z" />}
                        </svg>
                        {playing ? 'Stop' : 'Play'}
                    </Key>
                </div>
            </div>

            <div className={`mf-seq ${playing ? 'is-playing' : ''}`} ref={board} style={{ '--steps': steps.length }}>
                {steps.length > 0 && (
                    <div className="mf-seq__ruler" aria-hidden="true">
                        {steps.map((m) => (
                            <span key={m} data-m={m} className={m === now ? 'is-now' : ''}>
                                {m % 12 === 0 && <b>{monthYear(m)}</b>}
                                {monthName(m)[0]}
                            </span>
                        ))}
                    </div>
                )}
                <div className="mf-seq__tracks" role="tablist" aria-label="Jobs" aria-orientation="vertical">
                    {tracks.map((t, i) => (
                        <div key={`${t.company}-${t.start}`} className="mf-track" data-light={LIGHTS[i % LIGHTS.length]} role="presentation">
                            <button
                                ref={(el) => (tabs.current[i] = el)}
                                type="button"
                                role="tab"
                                id={`job-${i}`}
                                aria-selected={i === at}
                                aria-controls={`sheet-${i}`}
                                tabIndex={i === at ? 0 : -1}
                                className={`mf-track__key ${i === at ? 'is-on' : ''}`}
                                onClick={() => choose(i)}
                                onKeyDown={(e) => onKeyDown(e, i)}
                            >
                                <i aria-hidden="true" />
                                {t.company}
                            </button>
                            <span className="mf-track__steps" aria-hidden="true">
                                {steps.map((m) => {
                                    const lit = t.from !== null && m >= t.from && m <= t.to;
                                    return <span key={m} data-m={m} className={`mf-pad ${lit ? 'is-lit' : ''} ${m > now ? 'is-ahead' : ''}`} onClick={lit ? () => choose(i) : undefined} />;
                                })}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`mf-acrylic ${on ? 'is-on' : ''}`} data-light={LIGHTS[at % LIGHTS.length]}>
                <div className="mf-acrylic__sheets">
                    {tracks.map((t, i) => (
                        <article
                            key={`${t.company}-${t.start}`}
                            id={`sheet-${i}`}
                            role="tabpanel"
                            aria-labelledby={`job-${i}`}
                            inert={i !== at}
                            className={`mf-sheet ${i === at ? 'is-lit' : ''}`}
                            data-light={LIGHTS[i % LIGHTS.length]}
                        >
                            <header>
                                <h3>{t.role}</h3>
                                <p className="mf-sheet__where">
                                    {t.company}
                                    {t.place && <span>{t.place}</span>}
                                </p>
                                <p className="mf-sheet__when">
                                    {t.start} to {t.current ? 'now' : t.end}
                                    {t.from !== null && <span>{months(t.to - t.from + 1)}</span>}
                                </p>
                                {t.summary && <p className="mf-sheet__sum">{t.summary}</p>}
                                {t.tags.length > 0 && (
                                    <ul aria-label="Worked with">
                                        {t.tags.map((x) => (
                                            <li key={x}>{x}</li>
                                        ))}
                                    </ul>
                                )}
                            </header>
                            <ul className={`mf-sheet__points ${t.points.length > 2 ? 'is-many' : ''}`}>
                                {t.points.map((p) => (
                                    <li key={p.slice(0, 40)}>{p}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
                <span className="mf-acrylic__base" aria-hidden="true">
                    {tracks.map((t, i) => (
                        <i key={t.company + t.start} className={i === at && seen ? 'is-on' : ''} />
                    ))}
                </span>
            </div>
        </>
    );
};

const Experience = ({ experience }) => (
    <Unit id="experience" model="SP-303" name="Sequencer" finish="sea" u={5} labelledby="experience-title" className="mf-experience" watch={experience.map((e) => e.company).join()}>
        <Sequencer jobs={experience} />
    </Unit>
);

export default Experience;
