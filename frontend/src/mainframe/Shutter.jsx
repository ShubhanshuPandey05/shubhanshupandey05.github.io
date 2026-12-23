import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { play } from './sound';
import { store, useStore } from './store';
import { reducedMotion } from './lib';

/*
 * Going to another page brings a roller shutter down over the rack, changes what is behind
 * it, and lifts it again. TLink is a normal link that does this when it can.
 */
export const DOWN = 420;
const UP = 520;

export const shutterTo = (to, label, navigate) => {
    const s = store.get();
    if (reducedMotion() || !s.stage || s.shutter) {
        navigate(to);
        return;
    }
    store.set({ shutter: { to, label, phase: 'down', id: Date.now() } });
};

export const TLink = ({ to, label, onClick, children, ...rest }) => {
    const navigate = useNavigate();
    return (
        <Link
            to={to}
            onClick={(e) => {
                onClick?.(e);
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                const path = typeof to === 'string' ? to : to.pathname;
                // Moving around the page you are on needs no shutter.
                if (path === window.location.pathname) return;
                e.preventDefault();
                shutterTo(to, label || (typeof children === 'string' ? children : ''), navigate);
            }}
            {...rest}
        >
            {children}
        </Link>
    );
};

export const Shutter = () => {
    const shutter = useStore((s) => s.shutter);
    const navigate = useNavigate();
    const ref = useRef(null);
    const phase = shutter?.phase;
    const id = shutter?.id;

    useEffect(() => {
        store.set({ stage: true });
        return () => store.set({ stage: false, shutter: null });
    }, []);

    useEffect(() => {
        if (!phase) return undefined;
        if (phase === 'down') {
            const t = setTimeout(() => {
                play('breaker');
                store.set({ shutter: { ...store.get().shutter, phase: 'hold' }, live: false });
                navigate(shutter.to);
                window.scrollTo({ top: 0, behavior: 'instant' });
            }, DOWN);
            return () => clearTimeout(t);
        }
        if (phase === 'hold') {
            // A page that never reports in (an error, a slow chunk) must not leave the shutter shut.
            const t = setTimeout(() => store.set({ shutter: { ...store.get().shutter, phase: 'up' } }), 2500);
            return () => clearTimeout(t);
        }
        const lift = setTimeout(() => store.set({ live: true }), 160);
        const t = setTimeout(() => store.set({ shutter: null, live: true }), UP);
        return () => {
            clearTimeout(lift);
            clearTimeout(t);
        };
        // Each phase starts its own timer; the target is read when the shutter lands.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, id]);

    if (!shutter) return null;
    return (
        <div className={`mf-shutter is-${phase}`} ref={ref} aria-hidden="true">
            <div className="mf-shutter__slats">
                {shutter.label && <p>{shutter.label}</p>}
            </div>
        </div>
    );
};
