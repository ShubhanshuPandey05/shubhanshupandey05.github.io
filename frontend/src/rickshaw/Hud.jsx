import { useCallback, useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiCornerUpLeft, FiX } from 'react-icons/fi';
import AutoIcon from './AutoIcon';
import { Block } from './ui';
import { pad, useMedia } from './lib';
import { skyOf } from './sky/colours';
import { stage } from './stage';
import { store, useStore } from './store';

/*
 * The dashboard: a fare meter that counts kilometres, a planet the size of a coin that
 * doubles as the map, the horn, and the steering wheel.
 */

/* ---------- The fare meter: digits on drums ---------- */

const DRUM = '0123456789'.split('');
const Drum = ({ last }) => (
    <span className={`rk-drum ${last ? 'rk-drum--last' : ''}`}>
        <span className="rk-drum__strip">
            {DRUM.map((d) => (
                <i key={d}>{d}</i>
            ))}
            <i>0</i>
        </span>
    </span>
);

const Meter = () => {
    const root = useRef(null);
    useEffect(() => {
        const strips = [...root.current.querySelectorAll('.rk-drum__strip')];
        const at = [-1, -1, -1];
        return stage.onFrame(({ km }) => {
            const v = Math.max(0, km) % 100;
            // Like the real thing: each drum only moves while the one after it passes nine.
            const tenths = (v * 10) % 10;
            const units = v % 10;
            const carry = Math.max(0, tenths - 9);
            const ones = Math.floor(units) + carry;
            const tens = Math.floor(v / 10) + (Math.floor(units) === 9 ? carry : 0);
            [tens, ones, tenths].forEach((d, i) => {
                if (Math.abs(d - at[i]) < 0.004) return;
                at[i] = d;
                strips[i].style.transform = `translate3d(0, ${(-d * (100 / 11)).toFixed(3)}%, 0)`;
            });
        });
    }, []);
    return (
        <span className="rk-meter" ref={root} aria-hidden="true">
            <Drum />
            <Drum />
            <Drum last />
            <b>km</b>
        </span>
    );
};

/* ---------- The planet as a map ---------- */

const RINGS = [
    [22, '#3fbf74'],
    [18.5, '#fbe2b4'],
    [16.5, '#e2341d'],
    [13, '#fbe2b4'],
    [11.5, '#1f4fd8'],
    [8, '#ffb515'],
    [5, '#e2186c'],
    [2.4, '#fff7ea'],
];

const Coin = ({ count }) => {
    const ride = useRef(null);
    const globe = useRef(null);
    const built = useStore((s) => s.built);
    const world = useStore((s) => s.world);
    useEffect(
        () =>
            stage.onFrame(({ angle, share }) => {
                const a = world === 'ready' ? (angle * 180) / Math.PI : share * 340;
                if (ride.current) ride.current.style.transform = `rotate(${a.toFixed(2)}deg)`;
                if (globe.current) globe.current.style.transform = `rotate(${(a * -0.6).toFixed(2)}deg)`;
            }),
        [world]
    );
    const busy = world === 'building';
    return (
        <span className="rk-coin" aria-hidden="true">
            <svg viewBox="-32 -32 64 64">
                <circle r="27.5" className="rk-coin__track" />
                {busy && <circle r="27.5" className="rk-coin__built" pathLength="1" style={{ strokeDasharray: `${built} 1` }} />}
                <g ref={globe}>
                    {RINGS.map(([r, c], i) => (
                        <circle key={i} r={r} fill={c} cx={i > 3 ? 0.6 : 0} />
                    ))}
                </g>
                {Array.from({ length: count }, (_, i) => {
                    const a = (i / count) * Math.PI * 2;
                    return <circle key={i} className="rk-coin__stop" cx={Math.sin(a) * 27.5} cy={-Math.cos(a) * 27.5} r="1.3" />;
                })}
            </svg>
            <span className="rk-coin__ride" ref={ride}>
                <AutoIcon />
            </span>
        </span>
    );
};

const Route = ({ places, open }) => {
    const stop = useStore((s) => s.stop);
    const root = useRef(null);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key !== 'Escape') return;
            store.set({ route: false });
            document.querySelector('.rk-hud__map')?.focus();
        };
        const onDown = (e) => {
            if (!e.target.closest('.rk-route, .rk-hud__map')) store.set({ route: false });
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('pointerdown', onDown);
        // The list opens on the stop you are at, and the keyboard goes there with it.
        const now = root.current.querySelector('[aria-current]') || root.current.querySelector('button');
        now?.scrollIntoView({ block: 'nearest' });
        now?.focus({ preventScroll: true });
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pointerdown', onDown);
        };
    }, [open]);
    // Up and down walk the list; the page keeps its own arrow keys for when it is closed.
    const walk = (e) => {
        const way = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!way) return;
        e.preventDefault();
        e.stopPropagation();
        const all = [...root.current.querySelectorAll('button')];
        const at = all.indexOf(document.activeElement);
        all[(at + way + all.length) % all.length].focus();
    };
    return (
        <nav className={`rk-route ${open ? 'is-open' : ''}`} id="rk-route" aria-label="All stops" inert={!open} ref={root} onKeyDown={walk} data-solid data-lenis-prevent>
            <ul>
                {places.map((p, i) => (
                    <li key={p.id} style={{ '--i': i }}>
                        <button
                            type="button"
                            aria-current={stop === p.id ? 'true' : undefined}
                            onClick={() => {
                                store.set({ route: false });
                                stage.goTo(p.id);
                            }}
                        >
                            <i style={{ '--day': skyOf(p.id)[0], '--night': skyOf(p.id)[1] }} aria-hidden="true" />
                            {p.label}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

/* ---------- The horn: a rubber bulb on a brass bell ---------- */

const Horn = () => {
    const ref = useRef(null);
    const press = useCallback(() => {
        const el = ref.current;
        if (!el) return;
        el.classList.remove('is-honking');
        void el.offsetWidth; // start the animation over
        el.classList.add('is-honking');
    }, []);
    useEffect(() => stage.onHonk(press), [press]);
    return (
        <button type="button" className="rk-horn" ref={ref} onClick={() => stage.honk()} aria-label="Sound the horn">
            <span className="rk-horn__label" aria-hidden="true">
                Horn OK please
            </span>
            <svg viewBox="0 0 92 64" aria-hidden="true">
                <g className="rk-horn__waves" fill="none" strokeLinecap="round" strokeWidth="3.4">
                    <path d="M10 22a16 16 0 0 0 0 20" />
                    <path d="M3 16a26 26 0 0 0 0 32" />
                </g>
                <path className="rk-horn__bell" d="M18 14c2 0 4 1.5 6 4 6 7 14 9.5 26 9.5v9C38 36.5 30 39 24 46c-2 2.5-4 4-6 4-3 0-3.5-8-3.5-18S15 14 18 14Z" />
                <path className="rk-horn__shine" d="M19.5 19c4 6.5 12 11.5 27 11.5" />
                <rect className="rk-horn__neck" x="47" y="25" width="9" height="14" rx="3" />
                <g className="rk-horn__bulb">
                    <ellipse cx="70" cy="32" rx="19" ry="17" />
                    <ellipse className="rk-horn__gloss" cx="66" cy="23.5" rx="8.5" ry="3.6" />
                </g>
            </svg>
        </button>
    );
};

const WheelIcon = () => (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="rk-wheel">
        <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="5" />
        <path d="M20 20 6.5 15.5M20 20l13.5-4.5M20 20v14" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" />
        <circle cx="20" cy="20" r="5" fill="currentColor" />
    </svg>
);

/* ---------- Behind the wheel ---------- */

const Joystick = () => {
    const base = useRef(null);
    const knob = useRef(null);
    const id = useRef(null);
    const move = (e) => {
        if (id.current !== e.pointerId) return;
        const r = base.current.getBoundingClientRect();
        const reach = r.width / 2 - 14;
        let x = e.clientX - r.left - r.width / 2;
        let y = e.clientY - r.top - r.height / 2;
        const l = Math.hypot(x, y);
        if (l > reach) {
            x *= reach / l;
            y *= reach / l;
        }
        knob.current.style.transform = `translate(${x}px, ${y}px)`;
        const w = stage.wheel;
        if (w) w.aim = l < 9 ? { x: 0, y: 0 } : { x: x / reach, y: -y / reach };
    };
    const end = (e) => {
        if (id.current !== e.pointerId) return;
        id.current = null;
        knob.current.style.transform = '';
        if (stage.wheel) stage.wheel.aim = null;
    };
    return (
        <div
            className="rk-stick"
            ref={base}
            data-solid
            onPointerDown={(e) => {
                id.current = e.pointerId;
                e.currentTarget.setPointerCapture(e.pointerId);
                move(e);
            }}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
        >
            <span ref={knob} />
        </div>
    );
};

const KEYS = {
    ArrowUp: ['gas', 1],
    w: ['gas', 1],
    ArrowDown: ['gas', -1],
    s: ['gas', -1],
    ArrowLeft: ['turn', -1],
    a: ['turn', -1],
    ArrowRight: ['turn', 1],
    d: ['turn', 1],
};

const Driving = ({ places, onVisit }) => {
    const near = useStore((s) => s.near);
    const touch = useMedia('(pointer: coarse)');
    const place = places.find((p) => p.id === near);
    // Keep the last name on the sign while it swings away.
    const [sign, setSign] = useState(null);
    if (place && sign?.id !== place.id) setSign(place);

    useEffect(() => {
        const down = new Set();
        const apply = () => {
            const w = stage.wheel;
            if (!w) return;
            const sum = { gas: 0, turn: 0 };
            down.forEach((k) => {
                const [axis, v] = KEYS[k];
                sum[axis] += v;
            });
            w.gas = Math.sign(sum.gas);
            w.turn = Math.sign(sum.turn);
        };
        const name = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
        const onDown = (e) => {
            const k = name(e);
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            if (KEYS[k]) {
                down.add(k);
                apply();
                e.preventDefault();
            } else if (k === 'Escape') stage.drive(false);
            else if (k === ' ' && !e.target.closest?.('button, a')) {
                stage.honk();
                e.preventDefault();
            } else if (k === 'h') stage.honk();
            else if (k === 'Enter' && store.get().near && !e.target.closest?.('button, a')) onVisit(store.get().near);
        };
        const onUp = (e) => {
            down.delete(name(e));
            apply();
        };
        const clear = () => {
            down.clear();
            apply();
        };
        window.addEventListener('keydown', onDown);
        window.addEventListener('keyup', onUp);
        window.addEventListener('blur', clear);
        return () => {
            window.removeEventListener('keydown', onDown);
            window.removeEventListener('keyup', onUp);
            window.removeEventListener('blur', clear);
        };
    }, [onVisit]);

    return (
        <div className="rk-cab" data-solid>
            <div className={`rk-cab__sign ${place ? 'is-near' : ''}`} inert={!place}>
                <p>{sign?.label || ''}</p>
                <Block tone="yellow" size="s" onClick={() => near && onVisit(near)}>
                    {sign?.verb || 'Stop here'} {!touch && <kbd>Enter</kbd>}
                </Block>
            </div>
            {touch ? (
                <Joystick />
            ) : (
                <p className="rk-cab__keys">
                    <span className="rk-cab__pad" aria-hidden="true">
                        <kbd>↑</kbd>
                        <kbd>←</kbd>
                        <kbd>↓</kbd>
                        <kbd>→</kbd>
                    </span>
                    <span>
                        Arrow keys or WASD to drive.
                        <br />
                        Space sounds the horn.
                    </span>
                </p>
            )}
            <Block className="rk-cab__out" onClick={() => stage.drive(false)}>
                <FiCornerUpLeft aria-hidden="true" /> Back to the ride
            </Block>
        </div>
    );
};

/* ---------- All together ---------- */

const Hud = ({ places, onVisit }) => {
    const stop = useStore((s) => s.stop);
    const route = useStore((s) => s.route);
    const driving = useStore((s) => s.driving);
    const world = useStore((s) => s.world);
    const revealed = useStore((s) => s.revealed);
    const i = Math.max(
        0,
        places.findIndex((p) => p.id === stop)
    );
    const here = places[i];
    const next = places[i + 1];
    const calm = useStore((s) => s.calm);
    const canDrive = world === 'ready' && !calm;

    return (
        <div className={`rk-hud ${revealed ? 'is-in' : ''} ${driving ? 'is-driving' : ''}`}>
            <div className="rk-hud__left" data-solid>
                <Route places={places} open={route} />
                <button type="button" className="rk-hud__map" aria-expanded={route} aria-controls="rk-route" aria-label="All stops" onClick={() => store.set({ route: !store.get().route })}>
                    <Coin count={places.length} />
                    <span className="rk-hud__close" aria-hidden="true">
                        <FiX />
                    </span>
                </button>
                <div className="rk-hud__meter">
                    <Meter />
                    <p key={here?.id} className={i ? (here.label.length > 24 ? 'is-long' : '') : 'rk-sr'}>
                        <span className="rk-sr">Stop {pad(i + 1)}: </span>
                        {here?.label}
                    </p>
                </div>
                <Block
                    tone="red"
                    className="rk-hud__next"
                    onClick={() => (next ? stage.step(1) : stage.again())}
                    aria-label={next ? `Next stop: ${next.label}` : 'Go round again'}
                >
                    <FiArrowRight aria-hidden="true" />
                </Block>
            </div>
            <div className="rk-hud__right" data-solid>
                {canDrive && (
                    <Block tone="paper" className="rk-hud__drive" onClick={() => stage.drive(true)} aria-label="Drive it yourself">
                        <WheelIcon />
                    </Block>
                )}
                <Horn />
            </div>
            {driving && <Driving places={places} onVisit={onVisit} />}
        </div>
    );
};

export default Hud;
