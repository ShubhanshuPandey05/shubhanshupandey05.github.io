import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Key, Lamp, ModelPlate, Toggle } from '../controls';
import { clamp, pad, reducedMotion, useMedia } from '../lib';
import { play } from '../sound';

/*
 * Behind the operator's panel: a working model of one request. The interface sends it, the
 * API answers at once and queues the slow part, a worker does it and the database keeps it.
 * Switch the worker off and the work waits; stop it halfway and the job goes back in line.
 */
const SLOTS = 8;
const WORK = 1300; // ms a job takes

const CARDS = [
    ['interface', 'Interface', 'The half people touch. React on the web, Flutter on the phone.'],
    ['api', 'API', 'Answers at once and hands the slow part on. FastAPI or Node.js.'],
    ['queue', 'Queue', 'Keeps the work in order until somebody is free. BullMQ on Redis.'],
    ['worker', 'Worker', 'Does the slow part. Stopped halfway, it hands the job back.'],
    ['database', 'Database', 'Where it ends up, for good. PostgreSQL or MongoDB.'],
];

/* ---------- The cables ---------- */

// What each one carries, its colour, and where it is plugged in: card, side, how far along it.
const CABLES = [
    {
        id: 'ask',
        color: '#d8432a',
        wide: ['interface', 'right', 0.4, 'api', 'left', 0.8],
        tall: ['interface', 'bottom', 0.24, 'api', 'top', 0.42],
    },
    {
        id: 'answer',
        color: '#3f9d68',
        wide: ['api', 'left', 0.58, 'interface', 'right', 0.18],
        tall: ['api', 'top', 0.72, 'interface', 'bottom', 0.54],
    },
    {
        id: 'hold',
        color: '#efb526',
        wide: ['api', 'bottom', 0.36, 'queue', 'top', 0.62],
        tall: ['api', 'bottom', 0.3, 'queue', 'top', 0.62],
    },
    {
        id: 'job',
        color: '#e87a26',
        wide: ['queue', 'right', 0.46, 'worker', 'left', 0.46],
        square: ['queue', 'bottom', 0.36, 'worker', 'top', 0.62],
        tall: ['queue', 'bottom', 0.4, 'worker', 'top', 0.7],
    },
    {
        id: 'write',
        color: '#3a78b5',
        wide: ['worker', 'top', 0.62, 'database', 'bottom', 0.38],
        square: ['worker', 'left', 0.56, 'database', 'right', 0.56],
        tall: ['worker', 'bottom', 0.34, 'database', 'top', 0.64],
    },
    {
        id: 'tell',
        color: '#e9e2cd',
        wide: ['database', 'left', 0.62, 'api', 'right', 0.62],
        square: ['database', 'right', 0.26, 'api', 'left', 0.36],
        tall: ['database', 'right', 0.4, 'api', 'right', 0.5],
    },
];
const OUT = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
const INSET = 28;

const socket = (box, side, at) => ({
    x: side === 'left' ? box.x + INSET : side === 'right' ? box.x + box.w - INSET : box.x + box.w * at,
    y: side === 'top' ? box.y + INSET : side === 'bottom' ? box.y + box.h - INSET : box.y + box.h * at,
});

// A cable leaves its socket straight, then hangs a little: it is heavier than it looks.
const route = (boxes, [from, sideA, atA, to, sideB, atB]) => {
    const a = socket(boxes[from], sideA, atA);
    const b = socket(boxes[to], sideB, atB);
    const same = sideA === sideB;
    const reach = same ? 34 : clamp(Math.hypot(b.x - a.x, b.y - a.y) * 0.46, 44, 118);
    const sag = same ? 0 : 24;
    const [ax, ay] = OUT[sideA];
    const [bx, by] = OUT[sideB];
    const n = (v) => Math.round(v * 10) / 10;
    return {
        a,
        b,
        d: `M${n(a.x)} ${n(a.y)}C${n(a.x + ax * reach)} ${n(a.y + ay * reach + sag)} ${n(b.x + bx * reach)} ${n(b.y + by * reach + sag)} ${n(b.x)} ${n(b.y)}`,
    };
};

const Plug = ({ x, y, color }) => (
    <g transform={`translate(${x} ${y})`}>
        <circle r="17" className="mf-plug__nut" />
        <circle r="12.5" fill={color} className="mf-plug__sleeve" />
        <circle r="6" className="mf-plug__cap" />
    </g>
);

const Loom = ({ cables }) => (
    <svg className="mf-loom" aria-hidden="true">
        {cables.map((c) => (
            <path key={c.id} d={c.d} className="mf-loom__shadow" />
        ))}
        {cables.map((c) => (
            <g key={c.id} className="mf-loom__cable">
                <Plug {...c.a} color={c.color} />
                <Plug {...c.b} color={c.color} />
                <path d={c.d} stroke="#0b0d0c" strokeWidth="12" />
                <path d={c.d} stroke={c.color} strokeWidth="9.4" />
                <path d={c.d} stroke="#000" strokeOpacity=".24" strokeWidth="4" transform="translate(1.5 2.2)" />
                <path d={c.d} stroke="#fff" strokeOpacity=".5" strokeWidth="1.8" transform="translate(-1 -2.2)" />
            </g>
        ))}
    </svg>
);

/* ---------- Its instruments ---------- */

// Lit for a moment every time the count goes up.
const Flash = ({ n, color, label }) => {
    const [on, setOn] = useState(false);
    useEffect(() => {
        if (!n) return undefined;
        setOn(true);
        const id = setTimeout(() => setOn(false), 760);
        return () => clearTimeout(id);
    }, [n]);
    return <Lamp color={color} on={on} label={label} />;
};

// A rear-projection readout: a lamp behind a strip of film, on ground glass.
const Readout = ({ accepted, refused }) => {
    const [says, setSays] = useState(null);
    useEffect(() => {
        if (accepted) setSays('202');
    }, [accepted]);
    useEffect(() => {
        if (refused) setSays('429');
    }, [refused]);
    useEffect(() => {
        if (!says) return undefined;
        const id = setTimeout(() => setSays(null), 1100);
        return () => clearTimeout(id);
    }, [says, accepted, refused]);
    return (
        <span className="mf-readout" data-says={says} aria-hidden="true">
            <span>
                <b>202</b> Accepted
            </span>
            <span>
                <b>429</b> Too busy
            </span>
        </span>
    );
};

// A counter with numbered wheels, like the one in an old electricity meter.
const Wheels = ({ value, digits = 4 }) => (
    <span className="mf-wheels" aria-hidden="true">
        {Array.from({ length: digits }, (_, i) => {
            const turn = Math.floor(value / 10 ** (digits - 1 - i));
            return (
                <span key={i}>
                    <span style={{ '--turn': turn }}>
                        {Array.from({ length: 10 }, (_, d) => (
                            <i key={d} style={{ '--d': d }}>
                                {d}
                            </i>
                        ))}
                    </span>
                </span>
            );
        })}
    </span>
);

const START = { sent: 0, refused: 0, answered: 0, accepted: 0, done: 0, waiting: 0, written: 0, busy: false, note: 'Nothing sent yet.' };

const Inside = ({ open, onClose, closeRef }) => {
    const bed = useRef(null);
    const tall = useMedia('(max-width: 700px)');
    const square = useMedia('(max-width: 1180px)');
    const plan = tall ? 'tall' : square ? 'square' : 'wide';
    const [cables, setCables] = useState([]);
    const [view, setView] = useState(START);
    const [worker, setWorker] = useState(true);
    // The model itself lives outside React: signals are on their way between renders.
    const m = useRef({ ...START, on: true, coming: 0, job: 0, live: false, flights: new Set() });

    useLayoutEffect(() => {
        const el = bed.current;
        const measure = () => {
            const boxes = {};
            el.querySelectorAll('[data-card]').forEach((c) => {
                boxes[c.dataset.card] = { x: c.offsetLeft, y: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight };
            });
            setCables(CABLES.map((c) => ({ ...c, ...route(boxes, c[plan] || c.wide) })));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, [plan]);

    const paths = useRef({});
    useEffect(() => {
        paths.current = Object.fromEntries(cables.map((c) => [c.id, c.d]));
    }, [cables]);

    const show = useCallback((change) => {
        Object.assign(m.current, change);
        const { sent, refused, answered, accepted, done, waiting, written, busy, note } = m.current;
        setView({ sent, refused, answered, accepted, done, waiting, written, busy, note });
    }, []);

    // A signal running down a cable; `arrive` is called at the far end.
    const signal = useCallback((id, light, arrive, back = false) => {
        const s = m.current;
        if (!s.live || !paths.current[id]) return;
        const dot = document.createElement('i');
        dot.className = 'mf-signal';
        dot.dataset.light = light;
        dot.style.offsetPath = `path("${paths.current[id]}")`;
        bed.current.append(dot);
        const ends = back ? ['100%', '0%'] : ['0%', '100%'];
        const still = reducedMotion();
        const run = dot.animate(still ? [{ offsetDistance: '50%' }, { offsetDistance: '50%' }] : ends.map((offsetDistance) => ({ offsetDistance })), { duration: 430, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' });
        s.flights.add(run);
        run.onfinish = () => {
            dot.remove();
            s.flights.delete(run);
            if (s.live) arrive?.();
        };
        run.oncancel = () => dot.remove();
    }, []);

    const next = useCallback(() => {
        const s = m.current;
        if (!s.on || s.busy || !s.waiting) return;
        show({ waiting: s.waiting - 1, busy: true });
        const giveBack = () => signal('job', 'orange', () => show({ waiting: s.waiting + 1, busy: false, note: 'Stopped halfway, so the job went back in the queue.' }), true);
        s.giveBack = null;
        signal('job', 'orange', () => {
            if (!s.on) {
                giveBack();
                return;
            }
            s.giveBack = giveBack;
            s.job = setTimeout(() => {
                s.giveBack = null;
                show({ busy: false });
                play('relay');
                signal('write', 'blue', () => {
                    show({ written: s.written + 1, note: s.waiting || s.coming ? 'Working through the queue, in order.' : 'All done, and written down.' });
                    play('detent');
                    signal('tell', 'white', () => signal('answer', 'white', () => show({ done: s.done + 1 })));
                });
                next();
            }, WORK);
        });
    }, [show, signal]);

    const send = () => {
        const s = m.current;
        show({ sent: s.sent + 1 });
        signal('ask', 'red', () => {
            if (s.waiting + s.coming >= SLOTS) {
                show({ refused: s.refused + 1, note: 'The queue is full, so the API says so instead of pretending.' });
                signal('answer', 'red');
                return;
            }
            s.coming += 1;
            show({ accepted: s.accepted + 1 });
            signal('answer', 'green', () => show({ answered: s.answered + 1 }));
            signal('hold', 'amber', () => {
                s.coming -= 1;
                show({ waiting: s.waiting + 1, note: s.on ? 'Answered already. The slow part is still running.' : 'The worker is off, so the work waits. Nothing is lost.' });
                next();
            });
        });
    };

    const throwSwitch = (on) => {
        const s = m.current;
        s.on = on;
        setWorker(on);
        if (on) {
            if (s.waiting) show({ note: 'Back on, and straight to the work that was waiting.' });
            next();
            return;
        }
        clearTimeout(s.job);
        const back = s.giveBack;
        s.giveBack = null;
        if (back) back();
        else show({ note: s.waiting ? 'The worker is off, so the work waits. Nothing is lost.' : 'The worker is off. Send something anyway.' });
    };

    // Nothing runs behind a closed panel, and every visit starts from an empty queue.
    useEffect(() => {
        const s = m.current;
        if (!open) return undefined;
        s.live = true;
        return () => {
            s.live = false;
            clearTimeout(s.job);
            [...s.flights].forEach((f) => f.cancel());
            s.flights.clear();
            Object.assign(s, START, { on: true, coming: 0, giveBack: null });
            setView(START);
            setWorker(true);
        };
    }, [open]);

    const works = {
        interface: (
            <>
                <Key tone="red" onClick={send}>
                    Send a request
                </Key>
                <span className="mf-card__lamps">
                    <Flash n={view.answered} color="green" label="Answered" />
                    <Flash n={view.done} color="white" label="Done" />
                </span>
            </>
        ),
        api: <Readout accepted={view.accepted} refused={view.refused} />,
        queue: (
            <span className="mf-fuses" role="img" aria-label={`${view.waiting} of ${SLOTS} places taken`}>
                {Array.from({ length: SLOTS }, (_, i) => (
                    <i key={i} className={i < view.waiting ? 'is-on' : ''} />
                ))}
            </span>
        ),
        worker: (
            <>
                <span className={`mf-flywheel ${view.busy && worker ? 'is-on' : ''}`} aria-hidden="true" />
                <Toggle on={worker} onChange={throwSwitch} label="On duty" sound="breaker" />
            </>
        ),
        database: <Wheels value={view.written} />,
    };

    const board = ([id, name, text]) => (
        <section key={id} className={`mf-card mf-card--${id}`} data-card={id}>
            <h3>{name}</h3>
            <div className="mf-card__works">{works[id]}</div>
            <p>{text}</p>
        </section>
    );

    return (
        <div className="mf-inside">
            <div className="mf-unit__head">
                <ModelPlate model="SP-101" name="Inside" />
                <span className="mf-unit__rule" aria-hidden="true" />
                <Key ref={closeRef} onClick={onClose} className="mf-inside__close">
                    Close the panel
                </Key>
            </div>
            <div className="mf-inside__bed" ref={bed}>
                <div className="mf-inside__left">
                    <div className="mf-inside__words">
                        <h2>The other side.</h2>
                        <p>A button is the half people see. This is a small working model of the half they don’t. Press the red key a few times, then switch the worker off and see what happens to the work.</p>
                        <dl>
                            {[
                                ['Sent', view.sent],
                                ['Refused', view.refused],
                                ['Waiting', view.waiting],
                                ['Written', view.written],
                                ['Lost', 0],
                            ].map(([label, n]) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{pad(n)}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mf-inside__note" role="status">
                            {view.note}
                        </p>
                    </div>
                    {board(CARDS[0])}
                </div>
                {CARDS.slice(1).map(board)}
                <Loom cables={cables} />
            </div>
        </div>
    );
};

export default Inside;
