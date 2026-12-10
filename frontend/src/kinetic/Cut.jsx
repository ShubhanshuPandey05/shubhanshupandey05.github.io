import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gsap } from './motion';
import { reducedMotion } from './lib';
import { store, useStore } from './store';

/*
 * Page cuts. Ravi Klaassens' R—K ’26 changes pages with clip-path polygons in three
 * keyframes and lands the next page's text reveals inside the transition. Here two
 * panels (accent, then ink) sweep up on a slant, the destination's name rises in the
 * middle, the route changes behind them, and they leave through the top while the new
 * page plays its entrance.
 */
const FLAT_BOTTOM = 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)';
const SLANT_UP = 'polygon(0% 62%, 100% 38%, 100% 100%, 0% 100%)';
const FULL = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
const SLANT_OUT = 'polygon(0% 0%, 100% 0%, 100% 38%, 0% 62%)';
const FLAT_TOP = 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)';

const LABELS = { '/': 'Home', '/blog': 'Notes', '/resume': 'Résumé' };
const labelFor = (pathname = '/') => LABELS[pathname] || (pathname.startsWith('/blog/') ? 'Note' : 'Elsewhere');

export const CutOverlay = () => {
    const cut = useStore((s) => s.cut);
    const navigate = useNavigate();
    const root = useRef(null);
    const front = useRef(null);
    const back = useRef(null);
    const word = useRef(null);
    const phase = cut?.phase;
    const id = cut?.id;

    useEffect(() => {
        store.set({ stage: true });
        return () => store.set({ stage: false, cut: null });
    }, []);

    useEffect(() => {
        if (!phase || !id) return undefined;
        const chars = word.current ? [...word.current.querySelectorAll('.kn-cut__c')] : [];
        const current = store.get().cut;
        let fallback = 0;
        let tl;
        if (phase === 'in') {
            root.current.classList.add('is-on');
            tl = gsap.timeline({
                onComplete: () => {
                    store.set({ revealed: false, cut: { ...current, phase: 'hold' } });
                    navigate(current.to, current.replace ? { replace: true } : undefined);
                },
            });
            tl.fromTo(back.current, { clipPath: FLAT_BOTTOM }, { clipPath: SLANT_UP, duration: 0.26, ease: 'power2.in' })
                .to(back.current, { clipPath: FULL, duration: 0.42, ease: 'power3.out' })
                .fromTo(front.current, { clipPath: FLAT_BOTTOM }, { clipPath: SLANT_UP, duration: 0.26, ease: 'power2.in' }, 0.08)
                .to(front.current, { clipPath: FULL, duration: 0.42, ease: 'power3.out' }, '>')
                .fromTo(chars, { y: 0, yPercent: 115 }, { yPercent: 0, duration: 0.6, ease: 'expo.out', stagger: 0.03 }, 0.28);
        } else if (phase === 'hold') {
            // The next page normally says it is ready at once; never hold the screen for long.
            fallback = window.setTimeout(() => {
                const c = store.get().cut;
                if (c && c.id === id && c.phase === 'hold') store.set({ cut: { ...c, phase: 'out' } });
            }, 1600);
        } else if (phase === 'out') {
            store.set({ revealed: true });
            tl = gsap.timeline({
                delay: 0.08,
                onComplete: () => {
                    root.current?.classList.remove('is-on');
                    store.set({ cut: null });
                },
            });
            tl.to(chars, { yPercent: -115, duration: 0.45, ease: 'power3.in', stagger: 0.02 }, 0)
                .to(front.current, { clipPath: SLANT_OUT, duration: 0.3, ease: 'power2.in' }, 0.18)
                .to(front.current, { clipPath: FLAT_TOP, duration: 0.42, ease: 'power3.out' }, '>')
                .to(back.current, { clipPath: SLANT_OUT, duration: 0.3, ease: 'power2.in' }, 0.28)
                .to(back.current, { clipPath: FLAT_TOP, duration: 0.42, ease: 'power3.out' }, '>');
        }
        return () => {
            window.clearTimeout(fallback);
            // A finished timeline is left alone; one cut short by the next phase stops here.
            if (tl && tl.progress() < 1) tl.kill();
        };
    }, [phase, id, navigate]);

    const text = cut?.label || '';
    return (
        <div className="kn-cut" ref={root} aria-hidden="true">
            <div className="kn-cut__panel kn-cut__panel--back" ref={back} />
            <div className="kn-cut__panel kn-cut__panel--front" ref={front}>
                <p className="kn-cut__word" ref={word}>
                    {[...text].map((ch, i) => (
                        <span key={`${id}-${i}`} className="kn-cut__m">
                            <span className="kn-cut__c">{ch === ' ' ? ' ' : ch}</span>
                        </span>
                    ))}
                </p>
            </div>
        </div>
    );
};

/*
 * A link that cuts to its page. Links within the same page (hash links), modified
 * clicks, reduced motion and pages without the overlay all behave like plain links.
 */
export const TLink = ({ to, label, onClick, children, ...rest }) => {
    const location = useLocation();
    const handle = (e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const pathname = typeof to === 'string' ? new URL(to, window.location.origin).pathname : (to.pathname ?? location.pathname);
        if (pathname === location.pathname) return;
        const { stage, cut } = store.get();
        if (!stage || cut || reducedMotion()) return;
        e.preventDefault();
        store.set({ cut: { to, label: label || labelFor(pathname), phase: 'in', id: Date.now() } });
    };
    return (
        <Link to={to} onClick={handle} {...rest}>
            {children}
        </Link>
    );
};

// For code that navigates without a link (the menu's buttons, the case study's "back").
export const cutTo = (to, label, navigate) => {
    const pathname = typeof to === 'string' ? new URL(to, window.location.origin).pathname : to.pathname;
    const { stage, cut } = store.get();
    if (!stage || cut || reducedMotion()) {
        navigate(to);
        return;
    }
    store.set({ cut: { to, label: label || labelFor(pathname), phase: 'in', id: Date.now() } });
};
