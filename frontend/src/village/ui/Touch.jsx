import { useEffect, useRef, useState } from 'react';
import { TbArrowBigUpLine, TbArrowDown, TbBell, TbFlame, TbParachute, TbPlaneDeparture, TbSpeakerphone, TbUser, TbView360 } from 'react-icons/tb';
import { useHud } from './store';

/*
 * Phone and tablet controls: a stick under the left thumb, drag anywhere on the right to
 * look around (pinch to zoom), and buttons under the right thumb.
 */
const Stick = ({ input }) => {
    const base = useRef(null);
    const [knob, setKnob] = useState({ x: 0, y: 0, on: false });
    const id = useRef(null);
    const centre = useRef({ x: 0, y: 0 });
    const R = 52;
    const move = (cx, cy) => {
        let dx = cx - centre.current.x;
        let dy = cy - centre.current.y;
        const l = Math.hypot(dx, dy);
        if (l > R) {
            dx = (dx / l) * R;
            dy = (dy / l) * R;
        }
        setKnob({ x: dx, y: dy, on: true });
        input.joy.x = dx / R;
        input.joy.y = -dy / R;
        input.joy.active = true;
    };
    const end = () => {
        id.current = null;
        setKnob({ x: 0, y: 0, on: false });
        input.joy.x = 0;
        input.joy.y = 0;
        input.joy.active = false;
    };
    return (
        <div
            className="vl-stick"
            ref={base}
            onPointerDown={(e) => {
                id.current = e.pointerId;
                e.currentTarget.setPointerCapture(e.pointerId);
                const r = base.current.getBoundingClientRect();
                centre.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
                move(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => e.pointerId === id.current && move(e.clientX, e.clientY)}
            onPointerUp={end}
            onPointerCancel={end}
            aria-hidden="true"
        >
            <span className="vl-stick__knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
        </div>
    );
};

const LookPad = ({ input }) => {
    const touches = useRef(new Map());
    const pinch = useRef(0);
    return (
        <div
            className="vl-lookpad"
            onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                if (touches.current.size === 2) {
                    const [a, b] = [...touches.current.values()];
                    pinch.current = Math.hypot(a.x - b.x, a.y - b.y);
                }
            }}
            onPointerMove={(e) => {
                const prev = touches.current.get(e.pointerId);
                if (!prev) return;
                const now = { x: e.clientX, y: e.clientY };
                touches.current.set(e.pointerId, now);
                if (touches.current.size === 1) input.touchLook(now.x - prev.x, now.y - prev.y);
                else if (touches.current.size === 2) {
                    const [a, b] = [...touches.current.values()];
                    const d = Math.hypot(a.x - b.x, a.y - b.y);
                    input.zoom += (pinch.current - d) * 0.03;
                    pinch.current = d;
                }
            }}
            onPointerUp={(e) => touches.current.delete(e.pointerId)}
            onPointerCancel={(e) => touches.current.delete(e.pointerId)}
            aria-hidden="true"
        />
    );
};

const Hold = ({ input, name, press, children, label, className = '' }) => (
    <button
        type="button"
        className={`vl-tbtn ${className}`}
        aria-label={label}
        onPointerDown={(e) => {
            e.preventDefault();
            if (press) input.press(press);
            if (name) input.hold(name, true);
        }}
        onPointerUp={() => name && input.hold(name, false)}
        onPointerCancel={() => name && input.hold(name, false)}
        onPointerLeave={() => name && input.hold(name, false)}
    >
        {children}
    </button>
);

// What the horn button is called on each vehicle that has one.
const HORNS = { truck: 'Horn', tractor: 'Horn', moped: 'Horn', bicycle: 'Bell' };

const Touch = ({ input }) => {
    const mode = useHud((s) => s.mode);
    const vehicle = useHud((s) => s.vehicle);
    const view = useHud((s) => s.view);
    useEffect(() => {
        const prevent = (e) => e.preventDefault();
        document.addEventListener('gesturestart', prevent);
        return () => document.removeEventListener('gesturestart', prevent);
    }, []);
    if (!input) return null;
    const jumpLabel = vehicle === 'balloon' ? 'Burn' : vehicle ? 'Brake' : mode === 'fly' ? 'Up' : 'Jump';
    return (
        <div className="vl-touch">
            <LookPad input={input} />
            <Stick input={input} />
            <div className="vl-tbtns">
                <Hold input={input} press="view" label={view === 'first' ? 'Third person' : 'First person'} className="vl-tbtn--small">
                    {view === 'first' ? <TbView360 /> : <TbUser />}
                </Hold>
                {!vehicle && (
                    <Hold input={input} press="fly" label={mode === 'fly' ? 'Land' : 'Fly'} className="vl-tbtn--fly">
                        {mode === 'fly' ? <TbParachute /> : <TbPlaneDeparture />}
                        <span>{mode === 'fly' ? 'Land' : 'Fly'}</span>
                    </Hold>
                )}
                {(mode === 'fly' || mode === 'swim' || vehicle === 'balloon') && (
                    <Hold input={input} name="down" label={vehicle === 'balloon' ? 'Vent' : 'Down'} className={vehicle === 'balloon' ? 'vl-tbtn--fly' : ''}>
                        <TbArrowDown />
                        {vehicle === 'balloon' && <span>Vent</span>}
                    </Hold>
                )}
                {vehicle && HORNS[vehicle] && (
                    <Hold input={input} press="horn" label={HORNS[vehicle]} className="vl-tbtn--small">
                        {vehicle === 'bicycle' ? <TbBell /> : <TbSpeakerphone />}
                    </Hold>
                )}
                <Hold input={input} name="jump" press="jump" label={jumpLabel} className="vl-tbtn--big">
                    {vehicle === 'balloon' ? <TbFlame /> : <TbArrowBigUpLine />}
                    <span>{jumpLabel}</span>
                </Hold>
            </div>
        </div>
    );
};

export default Touch;
