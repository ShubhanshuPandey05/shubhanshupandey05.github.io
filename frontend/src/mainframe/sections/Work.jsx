import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Scope from '../displays/Scope';
import { programFor } from '../displays/programs';
import Tape from '../Tape';
import { Unit, usePower } from '../Rack';
import { Arrow, Key, Label, Lamp, Well } from '../controls';
import { PROJECT_HASH, host, pad, projectKey, reducedMotion } from '../lib';
import { play } from '../sound';

/*
 * One cartridge per project. Loading one flies it from the shelf to the deck, starts its
 * reels and runs its program on the vector display. Side A says what the project does, side B
 * how it is built. /#project/<key> opens the page with that tape in the deck.
 */

/* ---------- The mechanical tape counter ---------- */

const Counter = ({ ref }) => {
    const wheels = useRef([]);
    useEffect(() => {
        const api = {
            set(n) {
                const v = Math.floor(n) % 1000;
                [Math.floor(v / 100), Math.floor(v / 10), v].forEach((d, i) => {
                    const el = wheels.current[i];
                    if (el && el.dataset.d !== String(d)) {
                        el.dataset.d = String(d);
                        el.style.transform = `translateY(${-(d % 10) * 10}%)`;
                    }
                });
            },
        };
        if (ref) ref.current = api;
        api.set(0);
    }, [ref]);
    return (
        <span className="mf-odo" aria-hidden="true">
            {[0, 1, 2].map((i) => (
                <span key={i} className="mf-odo__wheel">
                    <span ref={(el) => (wheels.current[i] = el)}>
                        {Array.from({ length: 10 }, (_, d) => (
                            <i key={d}>{d}</i>
                        ))}
                    </span>
                </span>
            ))}
        </span>
    );
};

/* ---------- The deck: the well with the tape in it, and its keys ---------- */

const Deck = ({ project, index, side, busy, playing, onPlay, onStep, onFlip, well, counter, count }) => {
    const { on } = usePower();
    const turning = playing && on && !busy;
    return (
        <div className={`mf-deck ${turning ? 'is-turning' : ''}`}>
            <button type="button" className="mf-deck__well" ref={well} onClick={onFlip} aria-label={`Turn the tape over to side ${side === 'a' ? 'B, how it is built' : 'A, what it does'}`}>
                <span className={`mf-deck__tape ${busy ? 'is-empty' : ''}`}>
                    <Tape project={project} index={index} side={side} />
                </span>
                <span className="mf-deck__head" aria-hidden="true" />
            </button>
            <div className="mf-deck__side">
                <div className="mf-deck__row">
                    <Counter ref={counter} />
                    <Lamp color="green" size="s" on={turning} label="Run" />
                </div>
                <Well className="mf-deck__keys" role="group" aria-label="Tape controls">
                    <Key tone="black" onClick={() => onStep(-1)} aria-label="Previous project" disabled={count < 2}>
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M4 4v12M16 4 7 10l9 6Z" />
                        </svg>
                    </Key>
                    <Key tone="black" onClick={onPlay} aria-label={playing ? 'Pause the tape' : 'Play the tape'} lit={turning}>
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            {playing ? <path d="M6.5 4v12M13.5 4v12" /> : <path d="M6 4l10 6-10 6Z" />}
                        </svg>
                    </Key>
                    <Key tone="black" onClick={() => onStep(1)} aria-label="Next project" disabled={count < 2}>
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M16 4v12M4 4l9 6-9 6Z" />
                        </svg>
                    </Key>
                </Well>
            </div>
        </div>
    );
};

/* ---------- What the label says ---------- */

const Side = ({ project, side, shown }) => {
    const links = [
        project.liveUrl && { url: project.liveUrl, text: 'Open it live', small: host(project.liveUrl), tone: 'red' },
        project.githubUrl && { url: project.githubUrl, text: 'Read the code', small: 'GitHub', tone: 'cream' },
    ].filter(Boolean);
    return (
        <div className={`mf-side ${shown ? 'is-shown' : ''}`} inert={!shown}>
            {side === 'a' ? (
                <>
                    <p className="mf-side__deck">{project.deck}</p>
                    {links.length > 0 ? (
                        <div className="mf-side__links">
                            {links.map((l) => (
                                <Key key={l.url} as="a" tone={l.tone} href={l.url} target="_blank" rel="noreferrer" title={l.small}>
                                    {l.text} <Arrow dir="out" />
                                </Key>
                            ))}
                        </div>
                    ) : (
                        <p className="mf-side__closed">There is no public link for this one.</p>
                    )}
                </>
            ) : (
                <>
                    {project.body.map((p) => (
                        <p key={p.slice(0, 24)} className="mf-side__body">
                            {p}
                        </p>
                    ))}
                    {project.techStack.length > 0 && (
                        <ul className="mf-tags" aria-label="Built with">
                            {project.techStack.map((t) => (
                                <li key={t}>{t}</li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </div>
    );
};

/* ---------- The panel ---------- */

const Work = ({ projects }) => {
    const { hash } = useLocation();
    const navigate = useNavigate();
    const keys = projects.map(projectKey);
    const wanted = hash.startsWith(PROJECT_HASH) ? keys.indexOf(decodeURIComponent(hash.slice(PROJECT_HASH.length))) : -1;

    const [index, setIndex] = useState(Math.max(0, wanted));
    const [side, setSide] = useState('a');
    const [playing, setPlaying] = useState(true);
    const [flight, setFlight] = useState(null); // { from, to }: tapes in the air
    const root = useRef(null);
    const well = useRef(null);
    const counter = useRef(null);
    const shelf = useRef(null);
    const slots = useRef([]);
    const at = Math.min(index, projects.length - 1);
    const project = projects[at];

    const load = useCallback(
        (next, { quiet = false } = {}) => {
            if (next === at || flight || !projects[next]) return;
            if (!quiet) navigate({ pathname: '/', hash: `${PROJECT_HASH}${projectKey(projects[next])}` }, { replace: true, state: { mf: 'keep' } });
            play('eject');
            if (reducedMotion()) {
                setSide('a');
                setIndex(next);
                return;
            }
            setFlight({ from: at, to: next });
        },
        [at, flight, navigate, projects]
    );

    // An address typed, shared or gone back to loads its tape.
    const seen = useRef(hash);
    useEffect(() => {
        if (seen.current === hash) return;
        seen.current = hash;
        if (wanted >= 0) load(wanted, { quiet: true });
    }, [hash, wanted, load]);
    // The tape in the address may only arrive with the CMS data.
    const first = useRef(true);
    useEffect(() => {
        if (wanted >= 0 && first.current && !flight) setIndex(wanted);
    }, [wanted, flight]);
    useEffect(() => {
        if (flight) first.current = false;
    }, [flight]);

    /* ---------- The flight: one tape goes back to the shelf while the other comes over ---------- */

    useLayoutEffect(() => {
        if (!flight) return undefined;
        const box = root.current;
        const base = box.getBoundingClientRect();
        const place = (el) => {
            const r = el.getBoundingClientRect();
            return { x: r.left - base.left, y: r.top - base.top, w: r.width };
        };
        const deck = place(well.current.querySelector('.mf-tape'));
        const flying = [];
        const send = (i, from, to, delay, tape) => {
            const el = tape.cloneNode(true);
            el.classList.add('mf-tape--air');
            el.style.width = `${from.w}px`;
            box.append(el);
            flying.push(el);
            const s = to.w / from.w;
            const up = Math.min(from.y, to.y) - 46;
            const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 30 };
            const tilt = to.x > from.x ? 1 : -1;
            return el.animate(
                [
                    { transform: `translate3d(${from.x}px, ${from.y}px, 0) scale(1) rotate(0deg)`, easing: 'cubic-bezier(.3,.7,.4,1)' },
                    { transform: `translate3d(${from.x}px, ${from.y - 38}px, 0) scale(${1 + 0.04}) rotate(0deg)`, offset: 0.2, easing: 'cubic-bezier(.45,0,.5,1)' },
                    { transform: `translate3d(${mid.x}px, ${Math.max(up, mid.y - 40)}px, 0) scale(${((1 + s) / 2) * 1.08}) rotate(${tilt * 7}deg)`, offset: 0.55, easing: 'cubic-bezier(.4,0,.4,1)' },
                    { transform: `translate3d(${to.x}px, ${to.y - 30}px, 0) scale(${s * 1.03}) rotate(0deg)`, offset: 0.86, easing: 'cubic-bezier(.6,0,.9,.5)' },
                    { transform: `translate3d(${to.x}px, ${to.y}px, 0) scale(${s}) rotate(0deg)` },
                ],
                { duration: 760, delay, fill: 'both' }
            );
        };
        const slotOf = (i) => slots.current[i].querySelector('.mf-tape');
        const home = place(slotOf(flight.from));
        const start = place(slotOf(flight.to));
        send(flight.from, deck, home, 0, well.current.querySelector('.mf-tape'));
        const incoming = send(flight.to, start, deck, 130, slotOf(flight.to));
        const sound = setTimeout(() => play('insert'), 660);
        let alive = true;
        incoming.finished
            .then(() => {
                if (!alive) return;
                setIndex(flight.to);
                setSide('a');
                setPlaying(true);
                setFlight(null);
            })
            .catch(() => {});
        return () => {
            alive = false;
            clearTimeout(sound);
            flying.forEach((el) => el.remove());
        };
    }, [flight]);

    // On a phone the shelf is wider than the screen: keep the slot of the loaded tape in the middle.
    const settled = useRef(false);
    useEffect(() => {
        const row = shelf.current;
        const slot = slots.current[at];
        if (!slot || row.scrollWidth <= row.clientWidth) return;
        const behavior = settled.current && !reducedMotion() ? 'smooth' : 'instant';
        row.scrollTo({ left: slot.offsetLeft - (row.clientWidth - slot.offsetWidth) / 2, behavior });
        settled.current = true;
    }, [at]);

    const step = (by) => load((at + by + projects.length) % projects.length);
    const flip = () => {
        play('eject');
        setSide((v) => (v === 'a' ? 'b' : 'a'));
        setPlaying(true);
    };

    const program = useMemo(() => (flight ? null : programFor(project, side)), [flight, project, side]);
    const onTime = useCallback((t) => {
        counter.current?.set(t * 3);
        well.current?.style.setProperty('--wound', String(Math.min(1, (t % 90) / 90)));
    }, []);

    // The shelf works like a set of tabs: arrow keys move along it.
    const onKeyDown = (e, i) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        const next = (i + by + projects.length) % projects.length;
        slots.current[next]?.focus();
        load(next);
    };

    const shown = flight ? flight.to : at;

    return (
        <Unit id="work" model="SP-202" name="Tape player" finish="black" u={5} labelledby="work-title" className="mf-work" watch={keys.join()}>
            <div className="mf-work__stage" ref={root}>
                <div className="mf-work__top">
                    <div className="mf-work__intro">
                        <h2 id="work-title" className="mf-title">
                            Pick a tape.
                        </h2>
                        <p>One cartridge per project. Side A shows what it does, side B shows how it is built.</p>
                    </div>
                    <div className="mf-shelf" ref={shelf} role="tablist" aria-label="Projects" style={{ '--count': projects.length }}>
                        {projects.map((p, i) => {
                            const out = i === at || (flight && i === flight.to);
                            return (
                                <button
                                    key={keys[i]}
                                    ref={(el) => (slots.current[i] = el)}
                                    type="button"
                                    role="tab"
                                    id={`tape-${keys[i]}`}
                                    aria-selected={i === shown}
                                    aria-controls="tape-label"
                                    aria-label={p.title}
                                    title={p.title}
                                    tabIndex={i === shown ? 0 : -1}
                                    className={`mf-slot ${out ? 'is-out' : ''}`}
                                    onClick={() => load(i)}
                                    onKeyDown={(e) => onKeyDown(e, i)}
                                >
                                    <span className="mf-slot__no" aria-hidden="true">
                                        {pad(i + 1)}
                                    </span>
                                    <Tape project={p} index={i} />
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="mf-work__main">
                    <Scope program={program} running={playing && !flight} onTime={onTime} />
                    <div className="mf-work__info">
                        <Deck
                            project={project}
                            index={at}
                            side={side}
                            busy={!!flight}
                            playing={playing}
                            onPlay={() => setPlaying((v) => !v)}
                            onStep={step}
                            onFlip={flip}
                            well={well}
                            counter={counter}
                            count={projects.length}
                        />
                        <div id="tape-label" role="tabpanel" aria-labelledby={`tape-${keys[at]}`} className={`mf-label-card ${flight ? 'is-loading' : ''}`}>
                            <div className="mf-label-card__head">
                                <h3>{project.title}</h3>
                                <p>
                                    {project.kicker}
                                    {project.year && <span>{project.year}</span>}
                                </p>
                            </div>
                            <div className="mf-rocker" role="group" aria-label="Side of the tape">
                                {[
                                    ['a', 'Side A', 'What it does'],
                                    ['b', 'Side B', 'How it is built'],
                                ].map(([key, name, what]) => (
                                    <button key={key} type="button" aria-pressed={side === key} className={side === key ? 'is-on' : ''} onClick={() => side !== key && flip()}>
                                        <Label>{name}</Label>
                                        {what}
                                    </button>
                                ))}
                            </div>
                            {/* Every side of every tape is laid out in the same place, so the panel never changes height. */}
                            <div className="mf-sides">
                                {projects.map((p, i) => ['a', 'b'].map((s) => <Side key={`${keys[i]}-${s}`} project={p} side={s} shown={i === at && s === side && !flight} />))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Unit>
    );
};

export default Work;
