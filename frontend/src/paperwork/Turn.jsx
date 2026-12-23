import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap } from './motion';
import { jump } from './hash';
import { reducedMotion } from './lib';
import { store, useStore } from './store';

/*
 * Changing pages: a fresh sheet is laid over the old one from below, and the new page is
 * printed on it. The sheet has the colour of the page it carries, so when it lets go there
 * is nothing to see but the next page arriving.
 */
const STOCK_OF = { '/resume': 'blue', '/blog': 'green' };
const stockFor = (path) => (path.startsWith('/blog') ? STOCK_OF['/blog'] : STOCK_OF[path] || 'white');

let turnId = 0;
export const turnTo = (to, navigate) => {
    const path = typeof to === 'string' ? to : to.pathname;
    if (store.get().turn) return;
    if (reducedMotion() || !document.querySelector('.pw-turn')) {
        navigate(to);
        return;
    }
    store.set({ ready: false, index: false, turn: { to, stock: stockFor(path), phase: 'in', id: ++turnId } });
};

// A link that turns the page. Plain clicks only: new tabs and same-page hashes work as usual.
export const TLink = ({ to, onClick, children, ...rest }) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const path = typeof to === 'string' ? to : to.pathname;
    const hash = typeof to === 'string' ? '' : to.hash || '';
    return (
        <a
            href={`${path}${hash}`}
            onClick={(e) => {
                onClick?.(e);
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                if (path === pathname) {
                    if (hash) jump(hash);
                    navigate(to);
                } else turnTo(to, navigate);
            }}
            {...rest}
        >
            {children}
        </a>
    );
};

export const TurnOverlay = () => {
    const turn = useStore((s) => s.turn);
    const navigate = useNavigate();
    const sheet = useRef(null);
    const phase = turn?.phase;
    const id = turn?.id;

    useEffect(() => {
        const el = sheet.current;
        if (!el || !phase) return undefined;
        if (phase === 'in') {
            const t = gsap.fromTo(
                el,
                { yPercent: 104, rotate: 2.4, opacity: 1, visibility: 'visible' },
                {
                    yPercent: 0,
                    rotate: 0,
                    duration: 0.62,
                    ease: 'power3.out',
                    onComplete: () => {
                        const now = store.get().turn;
                        if (!now) return;
                        store.set({ turn: { ...now, phase: 'hold' } });
                        navigate(now.to);
                    },
                }
            );
            return () => t.kill();
        }
        if (phase === 'hold') {
            // If the page never reports in, let go anyway.
            const timer = setTimeout(() => {
                const now = store.get().turn;
                if (now?.phase === 'hold') store.set({ turn: { ...now, phase: 'out' } });
            }, 1600);
            return () => clearTimeout(timer);
        }
        const t = gsap.to(el, {
            opacity: 0,
            duration: 0.34,
            delay: 0.06,
            ease: 'power1.out',
            onStart: () => store.set({ ready: true }),
            onComplete: () => {
                gsap.set(el, { visibility: 'hidden' });
                store.set({ turn: null, ready: true });
            },
        });
        return () => t.kill();
    }, [phase, id, navigate]);

    return <div className="pw-turn" ref={sheet} data-stock={turn?.stock || 'white'} aria-hidden="true" />;
};
