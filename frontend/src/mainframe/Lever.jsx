import { useEffect, useRef } from 'react';
import { clamp, reducedMotion } from './lib';
import { play } from './sound';
import { spring } from './ticker';

/*
 * A lever on a sprung hinge, seen from the front: up it points at the ceiling, half way it
 * points at you (so the ball comes closer and its shadow moves away), down it points at the
 * floor. Drag it, click it, or press Enter. Pulling it far enough fires once; letting go
 * sends it home with a bounce.
 */
const REACH = 62; // degrees either side of level
const FIRE = 0.72; // how far down counts as a pull

const Lever = ({ onPull, label = 'Pull the lever' }) => {
    const slot = useRef(null);
    const ball = useRef(null);
    const rod = useRef(null);
    const shade = useRef(null);
    const sp = useRef(null);
    const drag = useRef(null);
    const fired = useRef(false);
    const pull = useRef(onPull);
    useEffect(() => {
        pull.current = onPull;
    });

    useEffect(() => {
        const draw = (x) => {
            const travel = slot.current?.clientHeight || 0;
            const arm = travel / 2 / Math.sin((REACH * Math.PI) / 180);
            const a = (-REACH + clamp(x, -0.15, 1.1) * REACH * 2) * (Math.PI / 180);
            const y = Math.sin(a) * arm;
            const near = Math.cos(a);
            if (ball.current) ball.current.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(2)}px), 0) scale(${(0.86 + near * 0.26).toFixed(3)})`;
            if (rod.current) rod.current.style.transform = `translateX(-50%) scaleY(${(y / 100).toFixed(4)})`;
            if (shade.current) shade.current.style.transform = `translate3d(calc(-50% + ${(6 + near * 12).toFixed(1)}px), calc(-50% + ${(y + 8 + near * 18).toFixed(1)}px), 0) scale(${(0.8 + near * 0.4).toFixed(3)})`;
            if (x >= FIRE && !fired.current) {
                fired.current = true;
                play('lever');
                pull.current?.();
            }
            if (x < 0.3) fired.current = false;
        };
        const s = spring({ k: 210, c: 13, draw });
        s.set(0);
        sp.current = s;
        const ro = new ResizeObserver(() => draw(s.get()));
        ro.observe(slot.current);
        return () => {
            ro.disconnect();
            s.destroy();
        };
    }, []);

    const place = (clientY) => {
        const r = slot.current.getBoundingClientRect();
        return clamp((clientY - r.top) / r.height, 0, 1);
    };
    const throwIt = () => {
        if (reducedMotion()) {
            play('lever');
            pull.current?.();
            return;
        }
        sp.current.to(1.04);
        setTimeout(() => sp.current?.to(0), 230);
    };

    return (
        <button
            type="button"
            className="mf-lever"
            aria-label={label}
            onPointerDown={(e) => {
                if (e.button) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { y: e.clientY, moved: false };
            }}
            onPointerMove={(e) => {
                const d = drag.current;
                if (!d) return;
                if (Math.abs(e.clientY - d.y) > 5) d.moved = true;
                if (d.moved) sp.current.set(place(e.clientY));
            }}
            onPointerUp={() => {
                const d = drag.current;
                drag.current = null;
                if (d?.moved) sp.current.to(0);
                else if (d) throwIt();
            }}
            onPointerCancel={() => {
                drag.current = null;
                sp.current.to(0);
            }}
            onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'ArrowDown') return;
                e.preventDefault();
                if (!e.repeat) throwIt();
            }}
            // Firefox clicks a button when the space bar comes up, whatever happened on the way down.
            onKeyUp={(e) => e.key === ' ' && e.preventDefault()}
            // Screen readers send a click without a pointer or a key.
            onClick={(e) => {
                if (e.detail === 0 && !drag.current) throwIt();
            }}
        >
            <span className="mf-lever__slot" ref={slot} aria-hidden="true">
                <span className="mf-lever__shade" ref={shade} />
                <span className="mf-lever__rod" ref={rod} />
                <span className="mf-lever__ball" ref={ball} />
            </span>
        </button>
    );
};

export default Lever;
