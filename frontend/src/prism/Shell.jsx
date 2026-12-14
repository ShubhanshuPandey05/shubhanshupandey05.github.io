import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowUpRight, FiCopy, FiX } from 'react-icons/fi';
import './fonts';
import './prism.css';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import * as content from '../data/content';
import { TLink, wipeTo } from './Wipe';
import { gsap, lockScroll, scrollTo } from './motion';
import { BANDS, clamp, copyText, finePointer, reducedMotion, useClock, wavelength } from './lib';
import { pageReady, say, store, useStore } from './store';

// In the order the sections come on the home page.
export const NAV = [
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
    { id: 'stack', label: 'Stack' },
    { id: 'contact', label: 'Contact' },
];

const homeLink = (id) => ({ pathname: '/', hash: `#${id}` });

/* ---------- The mark: a prism with light leaving it ---------- */

export const PrismMark = ({ className = '' }) => (
    <svg className={`pr-mark ${className}`} viewBox="0 0 40 40" aria-hidden="true">
        <defs>
            <linearGradient id="pr-mark-spec" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#ff3d5a" />
                <stop offset="0.25" stopColor="#ffb21e" />
                <stop offset="0.5" stopColor="#3ee07a" />
                <stop offset="0.75" stopColor="#2f8bff" />
                <stop offset="1" stopColor="#8a4dff" />
            </linearGradient>
        </defs>
        <path className="pr-mark__glass" d="M20 6.5 34 31.5H6Z" />
        <path className="pr-mark__edge" d="M20 6.5 34 31.5H6Z" />
        <path className="pr-mark__ray" d="M23.5 20.5 39 17v9.5Z" fill="url(#pr-mark-spec)" />
    </svg>
);

/* ---------- A glass button: the highlight follows the pointer, a press squashes it ---------- */

const trackLight = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
};

export const Glass = ({ as: Tag = 'button', className = '', tone = 'clear', children, onPointerMove, ...rest }) => {
    const extra = Tag === 'button' && !rest.type ? { type: 'button' } : {};
    return (
        <Tag
            className={`pr-btn pr-btn--${tone} ${className}`}
            onPointerMove={(e) => {
                trackLight(e);
                onPointerMove?.(e);
            }}
            {...extra}
            {...rest}
        >
            <span className="pr-btn__shine" aria-hidden="true" />
            <span className="pr-btn__in">{children}</span>
        </Tag>
    );
};

/* ---------- Theme toggle: the new light spreads out from the button ---------- */

export const ThemeToggle = ({ className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const dark = theme !== 'light';
    const flip = (e) => {
        const html = document.documentElement;
        const next = dark ? 'light' : 'dark';
        const apply = () => {
            flushSync(() => toggleTheme());
            html.classList.toggle('light', next === 'light');
        };
        if (!document.startViewTransition || reducedMotion()) {
            apply();
            return;
        }
        const r = e.currentTarget.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        html.classList.add('pr-vt');
        const vt = document.startViewTransition(
            () =>
                new Promise((resolve) => {
                    apply();
                    // Give the canvases a frame to paint in the new light before the snapshot.
                    requestAnimationFrame(() => requestAnimationFrame(resolve));
                })
        );
        vt.ready
            .then(() => {
                html.animate(
                    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
                    { duration: 950, easing: 'cubic-bezier(0.7, 0, 0.16, 1)', pseudoElement: '::view-transition-new(root)' }
                );
            })
            .catch(() => {});
        vt.finished.finally(() => html.classList.remove('pr-vt'));
    };
    return (
        <button
            type="button"
            className={`pr-theme ${dark ? 'is-dark' : ''} ${className}`}
            onClick={flip}
            onPointerMove={trackLight}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
            <span className="pr-theme__orb" aria-hidden="true">
                <span className="pr-theme__half" />
            </span>
        </button>
    );
};

/* ---------- The nav: a capsule of glass with a drop of light that slides between links ---------- */

const useActiveSection = (ids, enabled) => {
    const [active, setActive] = useState(null);
    const key = ids.join(',');
    useEffect(() => {
        if (!enabled) return undefined;
        const els = key
            .split(',')
            .map((id) => document.getElementById(id))
            .filter(Boolean);
        if (!els.length) return undefined;
        const seen = new Map();
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
                const first = els.find((el) => seen.get(el.id));
                setActive(first ? first.id : null);
            },
            { rootMargin: '-42% 0px -52% 0px' }
        );
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [key, enabled]);
    return active;
};

const LiquidNav = ({ home }) => {
    const ref = useRef(null);
    const drop = useRef(null);
    const progress = useRef(null);
    const active = useActiveSection(
        NAV.map((n) => n.id),
        home
    );
    const [hover, setHover] = useState(null);
    const target = hover ?? active;

    // The drop springs to its link and stretches with its speed, like a bead of liquid.
    const sim = useRef({ x: 0, w: 0, vx: 0, vw: 0, o: 0, raf: 0, tx: 0, tw: 0, to: 0, ready: false });
    const run = useCallback(() => {
        const s = sim.current;
        const el = drop.current;
        if (!el) return;
        let last = performance.now();
        const step = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const k = 340;
            const c = 26;
            s.vx += (k * (s.tx - s.x) - c * s.vx) * dt;
            s.vw += (k * (s.tw - s.w) - c * s.vw) * dt;
            s.x += s.vx * dt;
            s.w += s.vw * dt;
            s.o += (s.to - s.o) * Math.min(1, dt * 14);
            const stretch = clamp(Math.abs(s.vx) / 2600, 0, 0.32);
            el.style.width = `${Math.max(0, s.w).toFixed(2)}px`;
            el.style.transform = `translate3d(${s.x.toFixed(2)}px,0,0) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * 0.5).toFixed(3)})`;
            el.style.opacity = s.o.toFixed(3);
            const moving = Math.abs(s.tx - s.x) > 0.2 || Math.abs(s.vx) > 0.5 || Math.abs(s.tw - s.w) > 0.2 || Math.abs(s.to - s.o) > 0.01;
            s.raf = moving ? requestAnimationFrame(step) : 0;
        };
        if (!s.raf) s.raf = requestAnimationFrame(step);
    }, []);

    useLayoutEffect(() => {
        const nav = ref.current;
        const s = sim.current;
        if (!nav) return undefined;
        const link = target && nav.querySelector(`[data-nav="${target}"]`);
        if (link) {
            const nr = nav.getBoundingClientRect();
            const lr = link.getBoundingClientRect();
            s.tx = lr.left - nr.left;
            s.tw = lr.width;
            s.to = 1;
            if (!s.ready || reducedMotion()) {
                s.x = s.tx;
                s.w = s.tw;
                s.ready = true;
            }
        } else {
            s.to = 0;
        }
        run();
        return undefined;
    }, [target, run]);

    useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

    // A thin spectrum along the bottom of the capsule fills as the page scrolls.
    useEffect(() => {
        const bar = progress.current;
        if (!bar) return undefined;
        const tick = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
            bar.style.transform = `scaleX(${p.toFixed(4)})`;
        };
        tick();
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, []);

    return (
        <nav className="pr-nav" aria-label="Sections" ref={ref} onPointerLeave={() => setHover(null)}>
            <span className="pr-nav__drop" ref={drop} aria-hidden="true" />
            <ul>
                {NAV.map((n) => (
                    <li key={n.id}>
                        <TLink
                            to={homeLink(n.id)}
                            label={n.label}
                            className={`pr-nav__link ${active === n.id ? 'is-active' : ''}`}
                            data-nav={n.id}
                            style={{ '--band': wavelength(BANDS[n.id]) }}
                            onPointerEnter={() => finePointer() && setHover(n.id)}
                            onFocus={() => setHover(n.id)}
                            onBlur={() => setHover(null)}
                            aria-current={active === n.id ? 'true' : undefined}
                        >
                            {n.label}
                        </TLink>
                    </li>
                ))}
                <li>
                    <TLink
                        to="/blog"
                        label="Notes"
                        className="pr-nav__link"
                        data-nav="notes"
                        style={{ '--band': wavelength(BANDS.notes) }}
                        onPointerEnter={() => finePointer() && setHover('notes')}
                        onFocus={() => setHover('notes')}
                        onBlur={() => setHover(null)}
                    >
                        Notes
                    </TLink>
                </li>
            </ul>
            <span className="pr-nav__progress" aria-hidden="true">
                <span ref={progress} />
            </span>
        </nav>
    );
};

const TopBar = ({ home }) => {
    const navigate = useNavigate();
    const { hash } = useLocation();
    const menu = useStore((s) => s.menu);
    const toTop = (e) => {
        if (!home || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        scrollTo(0);
        if (hash) navigate({ pathname: '/', hash: '' }, { replace: true, state: { pr: 'keep' } });
    };
    return (
        <header className="pr-top">
            <TLink to="/" className="pr-top__brand" aria-label="Shubhanshu Pandey, home" onClick={toTop}>
                <PrismMark />
                <span className="pr-top__name">
                    Shubhanshu Pandey
                    <small>Backend engineer</small>
                </span>
            </TLink>
            <LiquidNav home={home} />
            <div className="pr-top__tools">
                <ThemeToggle />
                <Glass as={TLink} to="/resume" label="Résumé" className="pr-top__cv" tone="ink">
                    Résumé <FiArrowUpRight aria-hidden="true" />
                </Glass>
                <Glass
                    className="pr-top__menu"
                    onClick={() => store.set({ menu: !store.get().menu })}
                    aria-expanded={menu}
                    aria-controls="pr-menu"
                >
                    <span className="pr-top__menu-lines" aria-hidden="true">
                        <i />
                        <i />
                    </span>
                    Menu
                </Glass>
            </div>
        </header>
    );
};

/* ---------- The menu: a sheet of frosted glass that grows out of the menu button ---------- */

const MENU = [
    ...NAV.slice(0, -1).map((n) => ({ ...n, to: homeLink(n.id) })),
    { id: 'notes', label: 'Notes', to: '/blog' },
    { id: 'contact', label: 'Contact', to: homeLink('contact') },
    { id: 'resume', label: 'Résumé', to: '/resume' },
];

const Menu = () => {
    const open = useStore((s) => s.menu);
    const root = useRef(null);
    const navigate = useNavigate();
    const { pathname, hash } = useLocation();
    const { time } = useClock();
    const lastFocus = useRef(null);

    useEffect(() => {
        const el = root.current;
        if (!el || !open) return undefined;
        const calm = reducedMotion();
        lastFocus.current = document.activeElement;
        lockScroll(true);
        el.classList.add('is-open');
        const btn = document.querySelector('.pr-top__menu');
        const r = btn?.getBoundingClientRect();
        const x = r ? r.left + r.width / 2 : window.innerWidth - 40;
        const y = r ? r.top + r.height / 2 : 40;
        const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const items = el.querySelectorAll('.pr-menu__item, .pr-menu__fade');
        const tl = gsap.timeline();
        if (calm) tl.set(el, { clipPath: 'none' }).set(items, { opacity: 1, y: 0, filter: 'none' });
        else {
            tl.fromTo(
                el,
                { clipPath: `circle(0px at ${x}px ${y}px)` },
                { clipPath: `circle(${end}px at ${x}px ${y}px)`, duration: 0.85, ease: 'pr-sweep' }
            ).fromTo(
                items,
                { opacity: 0, y: 26, filter: 'blur(10px)' },
                { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, ease: 'pr-out', stagger: 0.045 },
                0.22
            );
        }
        const focusTimer = setTimeout(() => el.querySelector('a, button')?.focus({ preventScroll: true }), calm ? 0 : 300);
        const onKey = (e) => {
            if (e.key === 'Escape') store.set({ menu: false });
            if (e.key === 'Tab') {
                const f = [...el.querySelectorAll('a, button')].filter((n) => !n.disabled);
                if (!f.length) return;
                if (e.shiftKey && document.activeElement === f[0]) {
                    e.preventDefault();
                    f[f.length - 1].focus();
                } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
                    e.preventDefault();
                    f[0].focus();
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => {
            clearTimeout(focusTimer);
            window.removeEventListener('keydown', onKey);
            tl.kill();
            lockScroll(false);
            gsap.to(el, {
                clipPath: `circle(0px at ${x}px ${y}px)`,
                duration: calm ? 0 : 0.6,
                ease: 'power3.inOut',
                onComplete: () => el.classList.remove('is-open'),
            });
            if (lastFocus.current?.isConnected) lastFocus.current.focus({ preventScroll: true });
        };
    }, [open]);

    useEffect(() => {
        if (store.get().menu) store.set({ menu: false });
    }, [pathname, hash]);

    const go = (to, label) => (e) => {
        e.preventDefault();
        store.set({ menu: false });
        const path = typeof to === 'string' ? to : to.pathname;
        if (path === pathname && typeof to !== 'string') {
            navigate(to);
            return;
        }
        setTimeout(() => wipeTo(to, label, navigate), reducedMotion() ? 0 : 380);
    };

    const copy = async () => {
        const ok = await copyText(content.profile.email);
        say(ok ? 'Email copied' : content.profile.email);
    };

    return (
        <div className="pr-menu" id="pr-menu" ref={root} role="dialog" aria-modal="true" aria-label="Menu" inert={!open}>
            <div className="pr-menu__inner">
                <ol className="pr-menu__list">
                    {MENU.map((l, i) => (
                        <li key={l.id} className="pr-menu__item" style={{ '--band': wavelength(BANDS[l.id] || 680) }}>
                            <a href={typeof l.to === 'string' ? l.to : `/${l.to.hash}`} onClick={go(l.to, l.label)}>
                                <span className="pr-menu__nm" aria-hidden="true">
                                    {Math.round(BANDS[l.id] || 680)} nm
                                </span>
                                <span className="pr-menu__label">{l.label}</span>
                                <span className="pr-menu__n" aria-hidden="true">
                                    0{i + 1}
                                </span>
                            </a>
                        </li>
                    ))}
                </ol>
                <div className="pr-menu__side pr-menu__fade">
                    <button type="button" className="pr-menu__mail" onClick={copy}>
                        {content.profile.email} <FiCopy aria-hidden="true" />
                    </button>
                    <ul className="pr-menu__social">
                        {content.socials.map((s) => (
                            <li key={s.platform}>
                                <a href={s.url} target="_blank" rel="noreferrer">
                                    {s.platform} <FiArrowUpRight aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                    </ul>
                    <p className="pr-menu__time">
                        Surat, India · <time>{time}</time> IST
                    </p>
                </div>
                <button type="button" className="pr-menu__close" onClick={() => store.set({ menu: false })} aria-label="Close the menu">
                    <FiX aria-hidden="true" />
                </button>
            </div>
        </div>
    );
};

/* ---------- The page frame ---------- */

const Shell = ({ home = false, className = '', children }) => {
    const { theme } = useTheme();
    const { preview } = useSettings();
    const previewing = Object.keys(preview || {}).length > 0;

    useLayoutEffect(() => {
        const html = document.documentElement;
        html.classList.add('pr-on');
        if (!reducedMotion()) html.classList.add('pr-motion');
        return () => html.classList.remove('pr-on', 'pr-motion');
    }, []);

    useLayoutEffect(() => {
        document.documentElement.classList.toggle('pr-previewing', previewing);
        return () => document.documentElement.classList.remove('pr-previewing');
    }, [previewing]);

    // The browser's toolbar takes the page's colour (after the theme has set its own).
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        const id = requestAnimationFrame(() => meta?.setAttribute('content', theme === 'light' ? '#f3f3f0' : '#070709'));
        return () => cancelAnimationFrame(id);
    }, [theme]);

    useEffect(() => {
        pageReady();
    }, []);

    return (
        <div className={`pr pr-page ${className}`}>
            <a className="pr-skip" href="#main">
                Skip to content
            </a>
            <TopBar home={home} />
            {children}
            <Menu />
        </div>
    );
};

export default Shell;
