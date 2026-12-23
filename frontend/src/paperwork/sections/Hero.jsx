import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { FiArrowDownRight } from 'react-icons/fi';
import '../css/hero.css';
import Kit from '../kit/Kit';
import Stamp from '../kit/Stamp';
import Sheet from '../Sheet';
import Paper from '../press/Paper';
import { padScene } from '../press/scenes/pad';
import { TLink } from '../Turn';
import { NAME, ROLE, pad, reducedMotion, suratDate, useMedia } from '../lib';
import { store, useStore } from '../store';
import { Label } from '../ui';
import { editionAt } from './editions';

// How far the canvas hangs over the sheet below, to catch the shadow of the one being lifted.
const SPILL = 180;

/*
 * One sheet of the pad as plain HTML: a form, filled in, with an edition printed over it.
 * The press reads its plates off this. `ghost` is the next sheet, set but not yet on show.
 */
const Flat = ({ edition: n, profile, narrow, ghost = false, received = null, innerRef, stampRef, onStamped }) => {
    const e = editionAt(n);
    const lines = narrow && e.narrow ? e.narrow : e.lines;
    const split = narrow && e.narrow ? [lines.slice(0, 2), lines.slice(2)] : [[lines[0]], [lines[1]]];
    const shapes = narrow ? e.narrowShapes : e.shapes;
    return (
        <div className={`pad-flat ${ghost ? 'is-ghost' : ''}`} data-stock={e.stock} data-edition={e.id} ref={innerRef} aria-hidden={ghost || undefined} inert={ghost}>
            <div className="pad-flat__shapes" aria-hidden="true">
                {shapes.map(([d, plate, x, y, size, turn], i) => (
                    <svg key={i} viewBox="-1 -1 2 2" style={{ left: `${x}%`, top: `${y}%`, width: `${size * 2}vmin`, '--ink': `var(--${'abc'[plate]})` }}>
                        <path d={d} data-plate={plate} transform={turn ? `rotate(${(-turn * 180) / Math.PI})` : undefined} />
                    </svg>
                ))}
            </div>
            <div className="pad-form" data-rule>
                <div className="pad-head">
                    <div className="pad-cell pad-cell--code" data-rule>
                        <Label n="SP‑1">Requisition for one software engineer</Label>
                    </div>
                    <div className="pad-cell pad-cell--note" data-rule>
                        <Label hindi="मांग पत्र">White copy for you. The other colours are underneath.</Label>
                    </div>
                </div>
                <div className="pad-cell pad-cell--serial" data-rule>
                    <Label hindi="क्रमांक">No.</Label>
                    <span className="pad-serial" data-ink="1+2">
                        {pad(n + 1, 6).replace(/(\d{3})(\d{3})/, '$1 $2')}
                    </span>
                </div>
                {split.map((set, i) => (
                    <div key={i} className={`pad-cell pad-cell--line pad-cell--line${i + 1}`} data-rule>
                        <Label n={i + 1} hindi={e.labels[i][1]}>
                            {e.labels[i][0]}
                        </Label>
                        <div className="pad-line">
                            {set.map((text) => (
                                <Kit key={text} sr={false} align={narrow ? 'left' : 'bottom'}>
                                    {text}
                                </Kit>
                            ))}
                        </div>
                    </div>
                ))}
                <div className="pad-side">
                    <div className="pad-cell" data-rule>
                        <Label n="3" hindi="व्यवसाय">
                            Occupation
                        </Label>
                        <span className="pad-typed" data-ink="typed">
                            {ROLE}
                        </span>
                    </div>
                    <div className="pad-cell" data-rule>
                        <Label n="4" hindi="स्थान">
                            Place
                        </Label>
                        <span className="pad-typed" data-ink="typed">
                            {profile.location}
                        </span>
                    </div>
                    <div className="pad-cell pad-cell--nature" data-rule>
                        <Label n="5" hindi="कार्य का स्वरूप">
                            Nature of work
                        </Label>
                        <p className="pad-statement" data-ink="typed">
                            Turns paperwork into software: ledgers, tags, maps, message slips and forms in triplicate.
                        </p>
                        <span className={`pad-received ${received ? `is-${received}` : ''}`} data-late ref={stampRef} onAnimationEnd={onStamped}>
                            <Stamp lines={['received', suratDate()]} />
                        </span>
                    </div>
                </div>
                <div className="pad-cell pad-cell--ticks" data-rule>
                    <Label n="6">You are here to (tick one)</Label>
                    <ul className="pad-ticks">
                        {[
                            ['See the work', { pathname: '/', hash: '#work' }],
                            ['Read the résumé', '/resume'],
                            ['Get in touch', { pathname: '/', hash: '#contact' }],
                        ].map(([text, to]) => (
                            <li key={text}>
                                <TLink to={to} className="pad-tick" tabIndex={ghost ? -1 : undefined}>
                                    <span className="pad-tick__box" data-rule aria-hidden="true">
                                        <svg viewBox="0 0 24 24">
                                            <path d="M3 13.5c2.6 1.6 4 3.4 5.3 6.2C11.4 12.600 15.800 6.500 22.500 1.500" pathLength="1" />
                                        </svg>
                                    </span>
                                    <span data-ink="typed">{text}</span>
                                </TLink>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="pad-cell pad-cell--office" data-rule>
                    <Label hindi="केवल कार्यालय उपयोग हेतु">For office use only</Label>
                    <span className="pad-pull" data-ink="typed">
                        Pull this corner
                    </span>
                </div>
            </div>
        </div>
    );
};

const Hero = ({ profile }) => {
    const sheets = useStore((s) => s.sheets);
    const narrow = useMedia('(max-width: 720px)');
    const [status, setStatus] = useState('idle');
    const [ready, setReady] = useState(false);
    const [moving, setMoving] = useState(false);
    const root = useRef(null);
    const stub = useRef(null);
    const flat = useRef(null);
    const ghost = useRef(null);
    const control = useRef(null);
    const grip = useRef(null);
    const live = status === 'live' && ready;
    // The rubber stamp on the top sheet: not there yet, coming down, or inked on the sheet.
    const [received, setReceived] = useState({ sheet: -1, state: '' });
    const stampState = !live || reducedMotion() ? 'down' : received.sheet === sheets ? received.state : 'up';
    const stamp = useRef(null);

    const scene = useCallback(
        (canvas, how) =>
            padScene({
                root: () => root.current,
                flat: () => flat.current,
                next: () => ghost.current,
                stub: () => stub.current?.offsetHeight || 0,
                spill: () => SPILL,
                onReady: () => setReady(true),
                onPrinted: () => setReceived({ sheet: store.get().sheets, state: 'falling' }),
                onTorn: () => store.set({ sheets: store.get().sheets + 1 }),
                onMove: (pull) => setMoving(pull > 0.11),
            })(canvas, how),
        []
    );

    // A sheet has come off, or the layout changed: the page has set the next one, so print it.
    const first = useRef(true);
    useLayoutEffect(() => {
        if (first.current) {
            first.current = false;
            return undefined;
        }
        const id = requestAnimationFrame(() => control.current?.scene?.prepare());
        return () => cancelAnimationFrame(id);
    }, [sheets]);

    // Once the stamp has come down it is printed on the sheet itself, so it curls and tears
    // off with everything else, and the copy on the page can go.
    const onStamped = () => {
        control.current?.scene?.stamp(stamp.current);
        const sheet = sheets;
        requestAnimationFrame(() => requestAnimationFrame(() => setReceived({ sheet, state: 'inked' })));
    };

    const onStatus = useCallback((s) => {
        setStatus(s);
        if (s !== 'live') setReady(false);
    }, []);

    /* The corner: drag it like paper, or press it like a button */
    const local = (e) => {
        const r = root.current.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    };
    const down = (e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        const [x, y] = local(e);
        grip.current = { x, y, px: x, py: y, t: performance.now(), vx: 0, vy: 0, far: false };
        control.current?.scene?.grab(x, y);
    };
    const move = (e) => {
        const g = grip.current;
        if (!g) return;
        const [x, y] = local(e);
        const now = performance.now();
        const dt = Math.max(8, now - g.t) / 1000;
        g.vx = g.vx * 0.6 + ((x - g.px) / dt) * 0.4;
        g.vy = g.vy * 0.6 + ((g.py - y) / dt) * 0.4;
        g.px = x;
        g.py = y;
        g.t = now;
        if (Math.hypot(x - g.x, y - g.y) > 8) g.far = true;
        control.current?.scene?.drag(x, y);
    };
    const up = () => {
        const g = grip.current;
        if (!g) return;
        control.current?.scene?.drop(g.vx, g.vy);
        // A press without a drag is a click, and onClick takes it from there.
        setTimeout(() => {
            grip.current = null;
        }, 0);
    };
    const click = () => {
        if (grip.current?.far) return;
        control.current?.scene?.tearOff();
    };

    return (
        <Sheet first order={0} className={`pad ${live ? 'is-live' : ''} ${status === 'failed' ? 'is-flat' : ''} ${moving ? 'is-moving' : ''}`} labelledby="hero-title">
            <div className="pad__in" ref={root} id="top">
                <h1 id="hero-title" className="pw-sr">
                    {NAME}, {ROLE.toLowerCase()} in {profile.location}
                </h1>
                <div className="pad-stub" ref={stub} aria-hidden="true">
                    <span className="pad-stub__glue" />
                    <i />
                    <i />
                </div>
                <div className="pad-stage">
                    <Flat edition={sheets} profile={profile} narrow={narrow} innerRef={flat} received={stampState} stampRef={stamp} onStamped={onStamped} />
                    <Flat edition={sheets + 1} profile={profile} narrow={narrow} innerRef={ghost} ghost />
                </div>
                <Paper className="pad-canvas" style={{ height: `calc(100% + ${SPILL}px)` }} scene={scene} onStatus={onStatus} control={control} options={{ keep: true, near: 10 }} />
                {live && (
                    <button
                        type="button"
                        className="pad-corner"
                        onPointerDown={down}
                        onPointerMove={move}
                        onPointerUp={up}
                        onPointerCancel={up}
                        onPointerEnter={() => control.current?.scene?.hover(true)}
                        onPointerLeave={() => !grip.current && control.current?.scene?.hover(false)}
                        onFocus={() => control.current?.scene?.hover(true)}
                        onBlur={() => control.current?.scene?.hover(false)}
                        onClick={click}
                    >
                        <span className="pw-sr">Tear off this sheet and see the next one</span>
                        <FiArrowDownRight aria-hidden="true" />
                    </button>
                )}
            </div>
        </Sheet>
    );
};

export default Hero;
