import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gsap } from './motion';
import { isLight, reducedMotion } from './lib';
import { store, useStore } from './store';

/*
 * Page changes, turned on the lathe. Rings of lacquer spread from wherever you pressed
 * until they fill the screen, the route changes underneath, and the last ring opens again
 * from the middle like an iris.
 */
const LABELS = { '/': 'Home', '/blog': 'Notes', '/resume': 'Résumé' };
const labelFor = (pathname = '/') => LABELS[pathname] || (pathname.startsWith('/blog/') ? 'Note' : 'Elsewhere');

const TONES = {
    day: ['#fff7ea', '#e2341d', '#ffb515', '#0f9150', '#ffd02e'],
    night: ['#ffe9c2', '#e2341d', '#ffb515', '#6a2a7c', '#2c0f3d'],
};

export const WipeOverlay = () => {
    const wipe = useStore((s) => s.wipe);
    const navigate = useNavigate();
    const root = useRef(null);
    const canvas = useRef(null);
    const word = useRef(null);
    const phase = wipe?.phase;
    const id = wipe?.id;

    useEffect(() => {
        store.set({ stage: true });
        return () => store.set({ stage: false, wipe: null });
    }, []);

    useEffect(() => {
        if (!phase || !id) return undefined;
        const now = store.get().wipe;
        const c = canvas.current;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const k = Math.min(1.5, window.devicePixelRatio || 1);
        if (phase === 'in') {
            c.width = w * k;
            c.height = h * k;
        }
        const ctx = c.getContext('2d');
        const tones = TONES[isLight() ? 'day' : 'night'];
        const last = tones.length - 1;
        const far = (x, y) => Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
        let tl;
        let fallback = 0;
        const s = { v: 0 };
        const disc = (x, y, r, colour) => {
            ctx.fillStyle = colour;
            ctx.beginPath();
            ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
            ctx.fill();
        };
        const fill = () => {
            ctx.setTransform(k, 0, 0, k, 0, 0);
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = tones[last];
            ctx.fillRect(0, 0, w, h);
        };
        if (phase === 'in') {
            root.current.classList.add('is-on');
            const { x, y } = now;
            const reach = far(x, y) * 1.02;
            tl = gsap.timeline({
                onComplete: () => {
                    fill();
                    store.set({ revealed: false, wipe: { ...now, phase: 'hold' } });
                    navigate(now.to, now.replace ? { replace: true } : undefined);
                },
            });
            tl.to(s, {
                v: 1,
                duration: 0.86,
                ease: 'power2.in',
                onUpdate: () => {
                    ctx.setTransform(k, 0, 0, k, 0, 0);
                    ctx.clearRect(0, 0, w, h);
                    tones.forEach((tone, i) => disc(x, y, reach * Math.max(0, s.v * (1 + last * 0.16) - i * 0.16), tone));
                },
            }).fromTo(word.current, { yPercent: 130, rotate: 9 }, { yPercent: 0, rotate: 0, duration: 0.5, ease: 'back.out(2)' }, 0.5);
        } else if (phase === 'hold') {
            fallback = window.setTimeout(() => {
                const cur = store.get().wipe;
                if (cur && cur.id === id && cur.phase === 'hold') store.set({ wipe: { ...cur, phase: 'out' } });
            }, 1600);
        } else if (phase === 'out') {
            const x = w / 2;
            const y = h * 0.52;
            const reach = far(x, y) * 1.05;
            tl = gsap.timeline({
                delay: 0.12,
                onComplete: () => {
                    root.current?.classList.remove('is-on');
                    store.set({ wipe: null });
                },
            });
            tl.to(word.current, { yPercent: -130, duration: 0.3, ease: 'power2.in' }, 0)
                .add(() => store.set({ revealed: true }), 0.24)
                .to(
                    s,
                    {
                        v: 1,
                        duration: 0.8,
                        ease: 'power2.inOut',
                        onUpdate: () => {
                            fill();
                            const r = reach * s.v;
                            const edge = 16 * Math.min(1, s.v * 6);
                            disc(x, y, r + edge * 3, tones[2]);
                            disc(x, y, r + edge * 1.6, tones[1]);
                            disc(x, y, r + edge * 0.6, tones[0]);
                            ctx.globalCompositeOperation = 'destination-out';
                            disc(x, y, r, '#000');
                        },
                    },
                    0.18
                );
        }
        return () => {
            window.clearTimeout(fallback);
            if (tl && tl.progress() < 1) tl.kill();
        };
    }, [phase, id, navigate]);

    return (
        <div className="rk-wipe" ref={root} aria-hidden="true">
            <canvas ref={canvas} />
            <p className="rk-wipe__word">
                <span ref={word}>{wipe?.label || ''}</span>
            </p>
        </div>
    );
};

const begin = (to, label, e) => {
    const r = e?.currentTarget?.getBoundingClientRect?.();
    const x = e?.clientX || (r ? r.left + r.width / 2 : window.innerWidth / 2);
    const y = e?.clientY || (r ? r.top + r.height / 2 : window.innerHeight / 2);
    store.set({ wipe: { to, label, x, y, phase: 'in', id: Date.now() } });
};
const pathOf = (to, here) => (typeof to === 'string' ? new URL(to, window.location.origin).pathname : (to.pathname ?? here));

/*
 * A link that turns the page this way. Hash links on the same page, modified clicks,
 * reduced motion and pages without the overlay all behave like plain links.
 */
export const TLink = ({ to, label, onClick, children, ...rest }) => {
    const location = useLocation();
    const handle = (e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const pathname = pathOf(to, location.pathname);
        if (pathname === location.pathname) return;
        const { stage, wipe } = store.get();
        if (!stage || wipe || reducedMotion()) return;
        e.preventDefault();
        begin(to, label || labelFor(pathname), e);
    };
    return (
        <Link to={to} onClick={handle} {...rest}>
            {children}
        </Link>
    );
};

export const wipeTo = (to, label, navigate, e) => {
    const { stage, wipe } = store.get();
    if (!stage || wipe || reducedMotion()) {
        navigate(to);
        return;
    }
    begin(to, label || labelFor(pathOf(to)), e);
};
