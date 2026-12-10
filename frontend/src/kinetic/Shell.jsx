import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowUpRight, FiCopy, FiMoon, FiSun } from 'react-icons/fi';
import './fonts';
import './kinetic.css';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import * as content from '../data/content';
import { TLink, cutTo } from './Cut';
import { Roll } from './type';
import { gsap, lockScroll, scrollTo, useMagnet } from './motion';
import { copyText, reducedMotion, useClock } from './lib';
import { pageReady, say, store, useStore } from './store';

// In the order the sections come on the page.
export const NAV = [
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
    { id: 'stack', label: 'Stack' },
    { id: 'contact', label: 'Contact' },
];

const homeLink = (id) => ({ pathname: '/', hash: `#${id}` });

// The top bar and the menu also carry the notes, which have a page of their own. They sit
// where the home page keeps them, between the stack and the contact section.
const LINKS = [
    ...NAV.slice(0, -1).map((n) => ({ ...n, to: homeLink(n.id) })),
    { id: 'notes', label: 'Notes', to: '/blog' },
    ...NAV.slice(-1).map((n) => ({ ...n, to: homeLink(n.id) })),
];

/* ---------- Theme toggle: the sun's disc slides behind a shadow to become a moon ---------- */

export const ThemeToggle = ({ className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const dark = theme !== 'light';
    return (
        <button
            type="button"
            className={`kn-theme kn-roll-host ${dark ? 'is-dark' : ''} ${className}`}
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            data-cursor-stick=""
        >
            <span className="kn-theme__icon" aria-hidden="true">
                {dark ? <FiSun /> : <FiMoon />}
            </span>
        </button>
    );
};

/* ---------- A round, magnetic button (Cuberto) ---------- */

export const MagnetButton = ({ as: Tag = 'button', className = '', strength = 0.35, children, ref: outer, ...rest }) => {
    const ref = useRef(null);
    useMagnet(ref, strength);
    useImperativeHandle(outer, () => ref.current, []);
    const extra = Tag === 'button' && !rest.type ? { type: 'button' } : {};
    return (
        <Tag ref={ref} className={`kn-magnet ${className}`} data-cursor-stick="" {...extra} {...rest}>
            <span className="kn-magnet__fill" aria-hidden="true" />
            <span className="kn-magnet__in" data-magnet-inner="">
                {children}
            </span>
        </Tag>
    );
};

/* ---------- The top bar (scrolls away with the first screen) ---------- */

const TopBar = ({ home, barRef }) => {
    const navigate = useNavigate();
    const { hash } = useLocation();
    // On the home page the name takes you back to the top instead of reloading it.
    const toTop = (e) => {
        if (!home || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        scrollTo(0);
        if (hash) navigate({ pathname: '/', hash: '' }, { replace: true, state: { kn: 'keep' } });
    };
    return (
        <header className="kn-top" ref={barRef}>
            <TLink to="/" className="kn-top__brand kn-roll-host" aria-label="Shubhanshu Pandey, home" onClick={toTop}>
                <span className="kn-top__mark" aria-hidden="true">
                    SP
                </span>
                <span className="kn-top__name">
                    <Roll>Shubhanshu Pandey</Roll>
                </span>
            </TLink>
            <nav className="kn-top__nav" aria-label="Sections">
                <ul>
                    {LINKS.map((n, i) => (
                        <li key={n.id}>
                            <TLink to={n.to} label={n.label} className="kn-top__link kn-roll-host">
                                <span className="kn-top__n" aria-hidden="true">
                                    0{i + 1}
                                </span>
                                <Roll>{n.label}</Roll>
                            </TLink>
                        </li>
                    ))}
                </ul>
            </nav>
            <div className="kn-top__tools">
                <ThemeToggle />
                <MenuButton className="kn-top__menu" />
            </div>
        </header>
    );
};

export const MenuButton = ({ className = '' }) => {
    const open = useStore((s) => s.menu);
    return (
        <MagnetButton
            className={`kn-menu-btn ${open ? 'is-open' : ''} ${className}`}
            onClick={() => store.set({ menu: !store.get().menu })}
            aria-expanded={open}
            aria-controls="kn-menu"
            strength={0.4}
        >
            <span className="kn-menu-btn__lines" aria-hidden="true">
                <i />
                <i />
            </span>
            <span className="kn-menu-btn__label">{open ? 'Close' : 'Menu'}</span>
        </MagnetButton>
    );
};

/* ---------- The dock (R—K ’26): appears once the top bar has gone, hides at the end ---------- */

const Dock = ({ barRef }) => {
    const [shown, setShown] = useState(false);
    const ref = useRef(null);
    const ring = useRef(null);
    const { pathname } = useLocation();

    useEffect(() => {
        const bar = barRef.current;
        if (!bar) return undefined;
        let pastTop = false;
        let atEnd = false;
        const update = () => setShown(pastTop && !atEnd);
        const io = new IntersectionObserver(([e]) => {
            pastTop = !e.isIntersecting;
            update();
        });
        io.observe(bar);
        const ends = new IntersectionObserver(
            (entries) => {
                atEnd = entries.some((e) => e.isIntersecting);
                update();
            },
            { rootMargin: '0px 0px -30% 0px' }
        );
        document.querySelectorAll('[data-dock-hide]').forEach((el) => ends.observe(el));
        return () => {
            io.disconnect();
            ends.disconnect();
        };
    }, [barRef, pathname]);

    // The ring around the mark fills with the page's scroll progress.
    useEffect(() => {
        const circle = ring.current;
        if (!circle) return undefined;
        const tick = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? window.scrollY / max : 0;
            circle.style.strokeDashoffset = String(100 - p * 100);
        };
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, []);

    // macOS-style magnification: items swell as the pointer nears them.
    useEffect(() => {
        const dock = ref.current;
        if (!dock || reducedMotion()) return undefined;
        const items = [...dock.querySelectorAll('.kn-dock__item')];
        const move = (e) => {
            items.forEach((item) => {
                const r = item.getBoundingClientRect();
                const d = Math.abs(e.clientX - (r.left + r.width / 2));
                const t = Math.max(0, 1 - d / 150);
                item.style.setProperty('--mag', (t * t).toFixed(3));
            });
        };
        const leave = () => items.forEach((item) => item.style.setProperty('--mag', '0'));
        dock.addEventListener('pointermove', move);
        dock.addEventListener('pointerleave', leave);
        return () => {
            dock.removeEventListener('pointermove', move);
            dock.removeEventListener('pointerleave', leave);
        };
    }, []);

    return (
        <nav className={`kn-dock ${shown ? 'is-shown' : ''}`} aria-label="Quick links" ref={ref} inert={!shown}>
            <button type="button" className="kn-dock__item kn-dock__top" onClick={() => scrollTo(0)} aria-label="Back to the top">
                <svg viewBox="0 0 36 36" aria-hidden="true">
                    <circle cx="18" cy="18" r="16" pathLength="100" className="kn-dock__track" />
                    <circle cx="18" cy="18" r="16" pathLength="100" className="kn-dock__ring" ref={ring} />
                </svg>
                <span aria-hidden="true">SP</span>
            </button>
            {NAV.map((n) => (
                <TLink key={n.id} to={homeLink(n.id)} label={n.label} className="kn-dock__item kn-dock__link kn-roll-host">
                    <Roll>{n.label}</Roll>
                </TLink>
            ))}
            <MenuButton className="kn-dock__item kn-dock__menu" />
        </nav>
    );
};

/* ---------- The full-screen menu: drops in on a curve, links rise letter by letter ---------- */

const MENU_LINKS = [...LINKS, { id: 'resume', label: 'Résumé', to: '/resume' }];

const BULGE = 'M0 0 L100 0 Q50 60 0 0 Z';
const FLAT = 'M0 0 L100 0 Q50 0 0 0 Z';

const Menu = () => {
    const open = useStore((s) => s.menu);
    const root = useRef(null);
    const curve = useRef(null);
    const navigate = useNavigate();
    const { time } = useClock();
    const lastFocus = useRef(null);

    useEffect(() => {
        const el = root.current;
        const path = curve.current;
        if (!el) return undefined;
        const calm = reducedMotion();
        const chars = el.querySelectorAll('.kn-menu__c');
        const fades = el.querySelectorAll('.kn-menu__fade');
        if (open) {
            lastFocus.current = document.activeElement;
            lockScroll(true);
            el.classList.add('is-open');
            const tl = gsap.timeline();
            if (calm) {
                tl.set(el, { y: 0, yPercent: 0 })
                    .set(path, { attr: { d: FLAT } })
                    .set([chars, fades], { yPercent: 0, y: 0, opacity: 1 });
            } else {
                // The sheet drops from the top with a curved hem that straightens as it lands.
                tl.fromTo(el, { y: 0, yPercent: -100 }, { yPercent: 0, duration: 0.95, ease: 'expo.inOut' })
                    .fromTo(path, { attr: { d: BULGE } }, { attr: { d: FLAT }, duration: 1.1, ease: 'expo.inOut' }, 0.05)
                    .fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.012 }, 0.4)
                    .fromTo(
                        fades,
                        { opacity: 0, y: 18 },
                        {
                            opacity: 1,
                            y: 0,
                            duration: 0.7,
                            ease: 'power3.out',
                            stagger: 0.05,
                        },
                        0.5
                    );
            }
            const first = el.querySelector('a, button');
            const focusTimer = setTimeout(() => first?.focus({ preventScroll: true }), calm ? 0 : 350);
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
                gsap.to(path, {
                    attr: { d: BULGE },
                    duration: calm ? 0 : 0.5,
                    ease: 'power2.in',
                });
                gsap.to(el, {
                    yPercent: -100,
                    duration: calm ? 0 : 0.85,
                    ease: 'expo.inOut',
                    onComplete: () => el.classList.remove('is-open'),
                });
                if (lastFocus.current?.isConnected) lastFocus.current.focus({ preventScroll: true });
            };
        }
        return undefined;
    }, [open]);

    // Leaving the page (or jumping to a section) closes the menu.
    const { pathname, hash } = useLocation();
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
        // Let the menu close first, then cut.
        setTimeout(() => cutTo(to, label, navigate), reducedMotion() ? 0 : 420);
    };

    const copy = async () => {
        const ok = await copyText(content.profile.email);
        say(ok ? 'Email copied' : content.profile.email);
    };

    return (
        <div className="kn-menu" id="kn-menu" ref={root} role="dialog" aria-modal="true" aria-label="Menu" inert={!open}>
            <svg className="kn-menu__curve" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
                <path ref={curve} d={FLAT} />
            </svg>
            <div className="kn-menu__inner">
                <div className="kn-menu__nav">
                    <p className="kn-menu__label kn-menu__fade">Navigation</p>
                    <ol className="kn-menu__links">
                        {MENU_LINKS.map((l, i) => (
                            <li key={l.id}>
                                <a
                                    href={typeof l.to === 'string' ? l.to : `/${l.to.hash}`}
                                    className="kn-menu__link"
                                    onClick={go(l.to, l.label)}
                                    data-cursor="Go"
                                >
                                    <span className="kn-menu__n" aria-hidden="true">
                                        0{i + 1}
                                    </span>
                                    <span className="kn-menu__word">
                                        <span className="kn-sr">{l.label}</span>
                                        <span aria-hidden="true">
                                            {[...l.label].map((ch, j) => (
                                                <span key={j} className="kn-menu__m">
                                                    <span className="kn-menu__c">{ch}</span>
                                                </span>
                                            ))}
                                        </span>
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="kn-menu__side">
                    <div className="kn-menu__fade">
                        <p className="kn-menu__label">Say hello</p>
                        <button type="button" className="kn-menu__mail kn-roll-host" onClick={copy}>
                            <Roll>{content.profile.email}</Roll> <FiCopy aria-hidden="true" />
                        </button>
                    </div>
                    <div className="kn-menu__fade">
                        <p className="kn-menu__label">Elsewhere</p>
                        <ul className="kn-menu__social">
                            {content.socials.map((s) => (
                                <li key={s.platform}>
                                    <a href={s.url} target="_blank" rel="noreferrer" className="kn-roll-host">
                                        <Roll>{s.platform}</Roll> <FiArrowUpRight aria-hidden="true" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="kn-menu__time kn-menu__fade">
                        Surat, India · <time>{time}</time> IST
                    </p>
                </div>
                <button type="button" className="kn-menu__close" onClick={() => store.set({ menu: false })}>
                    Close
                </button>
            </div>
        </div>
    );
};

/* ---------- Scenes: the page's colour changes as each section takes the middle of the screen ---------- */

const useScenes = (key) => {
    useEffect(() => {
        const html = document.documentElement;
        const sections = [...document.querySelectorAll('.kn [data-scene]')];
        if (!sections.length) {
            html.dataset.knScene = 'base';
            return () => delete html.dataset.knScene;
        }
        html.dataset.knScene = sections[0].dataset.scene;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) html.dataset.knScene = e.target.dataset.scene;
                });
            },
            { rootMargin: '-50% 0px -50% 0px' }
        );
        sections.forEach((s) => io.observe(s));
        return () => {
            io.disconnect();
            delete html.dataset.knScene;
        };
    }, [key]);
};

/* ---------- The page frame ---------- */

const Shell = ({ home = false, sceneKey = '', className = '', children }) => {
    const bar = useRef(null);
    const { theme } = useTheme();
    const { preview } = useSettings();
    const previewing = Object.keys(preview || {}).length > 0;

    useLayoutEffect(() => {
        const html = document.documentElement;
        html.classList.add('kn-on');
        if (!reducedMotion()) html.classList.add('kn-motion');
        return () => html.classList.remove('kn-on', 'kn-motion');
    }, []);

    // The preview badge sits at the bottom centre: the dock moves up to make room.
    useLayoutEffect(() => {
        document.documentElement.classList.toggle('kn-previewing', previewing);
        return () => document.documentElement.classList.remove('kn-previewing');
    }, [previewing]);

    // The browser's toolbar takes the page's colour (after the theme has set its own).
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        const id = requestAnimationFrame(() => meta?.setAttribute('content', theme === 'light' ? '#f1ede6' : '#0b0a0f'));
        return () => cancelAnimationFrame(id);
    }, [theme]);

    useEffect(() => {
        pageReady();
    }, []);

    useScenes(sceneKey);

    return (
        <div className={`kn kn-page ${className}`}>
            <a className="kn-skip" href="#main">
                Skip to content
            </a>
            <TopBar home={home} barRef={bar} />
            {children}
            <Dock barRef={bar} />
            <Menu />
        </div>
    );
};

export default Shell;
