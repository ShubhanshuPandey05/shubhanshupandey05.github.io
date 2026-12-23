import { useCallback, useEffect, useRef, useState } from 'react';
import FlapBoard, { ROWS } from '../displays/FlapBoard';
import Lever from '../Lever';
import { Unit } from '../Rack';
import { Arrow, Key, Lamp, Meter, ModelPlate, Well } from '../controls';
import { TLink } from '../Shutter';
import { finePointer, roleFrom, useMedia } from '../lib';
import { play } from '../sound';
import { bootDone, useStore } from '../store';

/*
 * The front of the machine. The name is on a split-flap board, and a lever turns it over:
 * "Shubhanshu Pandey" and "Software Engineer" are both seventeen characters long, so one
 * flips straight into the other. The board also takes typing. The first visit of a session
 * finds the machine switched off, and watches it come up.
 */
const spare = ['FRONT END BACK END', 'APPS, APIS AND AI', 'FROM SURAT INDIA', 'OPEN TO NEW WORK', 'CLICK HERE & TYPE'];

const Hero = ({ profile }) => {
    const booting = useStore((s) => s.booting);
    const live = useStore((s) => s.live);
    const [step, setStep] = useState(booting ? 0 : 4);
    const [msg, setMsg] = useState(0);
    const [typed, setTyped] = useState('');
    const board = useRef(null);
    const input = useRef(null);
    const meter = useRef(null);
    const touched = useRef(false);
    const [heard, setHeard] = useState(false); // announce the board only once somebody has worked it
    const root = useRef(null);
    const fine = useMedia('(hover: hover) and (pointer: fine)');

    const role = roleFrom(profile.title);
    const messages = [profile.name, role, ...spare.slice(0, fine ? 5 : 4)];
    const count = messages.length;
    const text = messages[msg % count];

    /* ---------- Power-on ---------- */

    useEffect(() => {
        if (!booting) return undefined;
        const html = document.documentElement;
        html.classList.add('mf-cold');
        const at = [
            [420, () => { play('breaker'); html.classList.add('mf-warm'); setStep(1); }],
            [760, () => { setStep(2); meter.current?.set(1); }],
            [1250, () => { setStep(3); meter.current?.set(0); }],
            [1700, () => { html.classList.remove('mf-cold', 'mf-warm'); setStep(4); bootDone(); }],
        ].map(([ms, fn]) => setTimeout(fn, ms));
        return () => {
            at.forEach(clearTimeout);
            html.classList.remove('mf-cold', 'mf-warm');
        };
        // Runs for the first visit of a session; finishing the boot must not cancel its own timers.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* ---------- The board ---------- */

    useEffect(() => {
        if (step < 2) return;
        board.current?.show(typed || text);
    }, [text, typed, step]);

    // Left alone, the board shows the trick once: name, job, name.
    useEffect(() => {
        if (!live) return undefined;
        const timers = [
            setTimeout(() => !touched.current && setMsg(1), 5200),
            setTimeout(() => !touched.current && setMsg(0), 11000),
        ];
        return () => timers.forEach(clearTimeout);
    }, [live]);

    const pull = useCallback(() => {
        touched.current = true;
        setHeard(true);
        setTyped('');
        if (input.current) input.current.value = '';
        setMsg((m) => (m + 1) % count);
        meter.current?.kick(9);
    }, [count]);

    // Typing stays up while the box is in use, then the name comes back.
    const idle = useRef(0);
    const onType = (e) => {
        touched.current = true;
        setTyped(e.target.value);
        clearTimeout(idle.current);
        idle.current = setTimeout(() => {
            setTyped('');
            setMsg(0);
            if (input.current) input.current.value = '';
        }, 9000);
    };
    useEffect(() => () => clearTimeout(idle.current), []);

    /* ---------- Visitor signal: how busy the pointer, the wheel and the keys are ---------- */

    useEffect(() => {
        if (step < 4) return undefined;
        let level = 0;
        let last = null;
        let seen = true;
        const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
        if (root.current) io.observe(root.current);
        const add = (v) => (level = Math.min(1, level + v));
        const onMove = (e) => {
            if (last) add(Math.min(0.12, Math.hypot(e.clientX - last.x, e.clientY - last.y) / 900));
            last = { x: e.clientX, y: e.clientY };
        };
        const onScroll = () => add(0.05);
        const onKey = () => add(0.22);
        const onDown = () => add(0.3);
        const timer = setInterval(() => {
            level *= 0.86;
            if (seen) meter.current?.set(level < 0.01 ? 0 : 0.06 + level * 0.94);
        }, 90);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('keydown', onKey);
        window.addEventListener('pointerdown', onDown, { passive: true });
        return () => {
            io.disconnect();
            clearInterval(timer);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pointerdown', onDown);
        };
    }, [step]);

    const lamps = step === 2 || step === 3;

    return (
        <Unit id="top" model="SP-42" name="Mainframe" finish="sea" u={5} fill early bare className={`mf-hero ${lamps ? 'is-testing' : ''}`} labelledby="top-title" watch={`${role}`}>
            <div className="mf-hero__strip" ref={root}>
                <ModelPlate model="SP-42" name="Mainframe" />
                <span className="mf-hero__rule" aria-hidden="true" />
                <Lamp color="green" on={step >= 2} label="Open to work" />
            </div>

            <h1 id="top-title" className="mf-sr">
                {profile.name}, {role}
            </h1>

            <div className="mf-board">
                <div className="mf-board__well">
                    <FlapBoard ref={board} />
                    <input
                        ref={input}
                        className="mf-board__type"
                        aria-label="Type up to 18 letters on the split-flap board"
                        maxLength={ROWS[0] + ROWS[1] + 1}
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        onInput={onType}
                        onPointerDown={(e) => finePointer() && board.current?.flick(e.clientX, e.clientY)}
                    />
                    <div className="mf-board__bay">
                        <div className="mf-board__info">
                            <span className="mf-label">Message</span>
                            <span className="mf-board__count" aria-hidden="true">
                                {messages.map((_, i) => (
                                    <i key={i} className={i === msg && step >= 2 ? 'is-on' : lamps ? 'is-on' : ''} />
                                ))}
                            </span>
                            <button type="button" className="mf-board__key" onClick={() => input.current?.focus()}>
                                Type
                            </button>
                        </div>
                        <Lever onPull={pull} label="Pull the lever to turn the board to the next message" />
                        <span className="mf-board__pull mf-label" aria-hidden="true">
                            Pull
                        </span>
                    </div>
                </div>
            </div>
            <p className="mf-sr" role="status">
                {heard && !typed ? `The board says: ${text}` : ''}
            </p>

            <div className="mf-hero__foot">
                <div className="mf-hero__say">
                    <p className="mf-hero__role">
                        {role}
                        <span>{profile.location}</span>
                    </p>
                    <p className="mf-hero__lede">I build software end to end: the panel people touch, the services behind it, and the wiring in between.</p>
                </div>
                <Well className="mf-hero__keys">
                    <Key as={TLink} tone="red" to={{ pathname: '/', hash: '#work' }} label="Work">
                        See the work <Arrow dir="down" />
                    </Key>
                    <Key as={TLink} to="/resume" label="Résumé">
                        Résumé <Arrow dir="out" />
                    </Key>
                </Well>
                <div className="mf-hero__meter">
                    <Meter ref={meter} label="Visitor signal" unit="YOU" lit={step >= 1} />
                </div>
            </div>
        </Unit>
    );
};

export default Hero;
