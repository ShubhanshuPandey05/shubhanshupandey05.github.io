import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gsap } from './motion';
import { reducedMotion } from './lib';
import { store, useStore } from './store';

/*
 * Page changes as a pane of frosted glass. It slides across the screen with a thin
 * spectrum on its leading edge, the old page blurring behind it; the route changes while
 * the pane covers the screen, and the new page comes back into focus as the pane slides
 * away. The destination's name is etched into the glass on the way.
 */
const LABELS = { '/': 'Home', '/blog': 'Notes', '/resume': 'Résumé' };
const labelFor = (pathname = '/') => LABELS[pathname] || (pathname.startsWith('/blog/') ? 'Note' : 'Elsewhere');

export const WipeOverlay = () => {
    const wipe = useStore((s) => s.wipe);
    const navigate = useNavigate();
    const root = useRef(null);
    const pane = useRef(null);
    const word = useRef(null);
    const phase = wipe?.phase;
    const id = wipe?.id;

    useEffect(() => {
        store.set({ stage: true });
        return () => store.set({ stage: false, wipe: null });
    }, []);

    useEffect(() => {
        if (!phase || !id) return undefined;
        const current = store.get().wipe;
        let tl;
        let fallback = 0;
        if (phase === 'in') {
            root.current.classList.add('is-on');
            tl = gsap.timeline({
                onComplete: () => {
                    store.set({ revealed: false, wipe: { ...current, phase: 'hold' } });
                    navigate(current.to, current.replace ? { replace: true } : undefined);
                },
            });
            tl.fromTo(pane.current, { xPercent: 104 }, { xPercent: 0, duration: 0.72, ease: 'pr-sweep' }).fromTo(
                word.current,
                { opacity: 0, filter: 'blur(12px)', letterSpacing: '0.12em' },
                { opacity: 1, filter: 'blur(0px)', letterSpacing: '-0.02em', duration: 0.6, ease: 'pr-out' },
                0.32
            );
        } else if (phase === 'hold') {
            fallback = window.setTimeout(() => {
                const w = store.get().wipe;
                if (w && w.id === id && w.phase === 'hold') store.set({ wipe: { ...w, phase: 'out' } });
            }, 1600);
        } else if (phase === 'out') {
            store.set({ revealed: true });
            tl = gsap.timeline({
                delay: 0.1,
                onComplete: () => {
                    root.current?.classList.remove('is-on');
                    store.set({ wipe: null });
                },
            });
            tl.to(word.current, { opacity: 0, filter: 'blur(10px)', duration: 0.3, ease: 'power2.in' }, 0).to(
                pane.current,
                { xPercent: -104, duration: 0.8, ease: 'pr-sweep' },
                0.12
            );
        }
        return () => {
            window.clearTimeout(fallback);
            if (tl && tl.progress() < 1) tl.kill();
        };
    }, [phase, id, navigate]);

    return (
        <div className="pr-wipe" ref={root} aria-hidden="true">
            <div className="pr-wipe__pane" ref={pane}>
                <span className="pr-wipe__edge" />
                <p className="pr-wipe__word" ref={word}>
                    {wipe?.label || ''}
                </p>
            </div>
        </div>
    );
};

/*
 * A link that wipes to its page. Hash links on the same page, modified clicks, reduced
 * motion and pages without the overlay all behave like plain links.
 */
export const TLink = ({ to, label, onClick, children, ...rest }) => {
    const location = useLocation();
    const handle = (e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const pathname = typeof to === 'string' ? new URL(to, window.location.origin).pathname : (to.pathname ?? location.pathname);
        if (pathname === location.pathname) return;
        const { stage, wipe } = store.get();
        if (!stage || wipe || reducedMotion()) return;
        e.preventDefault();
        store.set({ wipe: { to, label: label || labelFor(pathname), phase: 'in', id: Date.now() } });
    };
    return (
        <Link to={to} onClick={handle} {...rest}>
            {children}
        </Link>
    );
};

export const wipeTo = (to, label, navigate) => {
    const pathname = typeof to === 'string' ? new URL(to, window.location.origin).pathname : to.pathname;
    const { stage, wipe } = store.get();
    if (!stage || wipe || reducedMotion()) {
        navigate(to);
        return;
    }
    store.set({ wipe: { to, label: label || labelFor(pathname), phase: 'in', id: Date.now() } });
};
