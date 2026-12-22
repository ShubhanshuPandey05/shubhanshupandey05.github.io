import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowUpRight, FiX } from 'react-icons/fi';
import './fonts';
import './css/base.css';
import './css/shell.css';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import * as content from '../data/content';
import Kit from './kit/Kit';
import { TLink, turnTo } from './Turn';
import { gsap, lockScroll, onScroll, scrollTo } from './motion';
import { NAME, ROLE, isDark, reducedMotion, useClock } from './lib';
import { grainUrl, pinholesUrl } from './press/grain';
import { pageReady, store, useStore } from './store';
import { jump } from './hash';

// The dividers of the file, in the order the sheets come. Each has the colour of its sheet.
export const TABS = [
    { id: 'about', label: 'About', hindi: 'परिचय', stock: 'canary' },
    { id: 'work', label: 'Work', hindi: 'कार्य', stock: 'white' },
    { id: 'experience', label: 'Experience', hindi: 'अनुभव', stock: 'blue' },
    { id: 'stack', label: 'Stack', hindi: 'कौशल', stock: 'pink' },
    { id: 'contact', label: 'Contact', hindi: 'संपर्क', stock: 'gold' },
];
const NOTES = { id: 'notes', label: 'Notes', hindi: 'टिप्पणी', stock: 'green', to: '/blog' };

const homeLink = (id) => ({ pathname: '/', hash: `#${id}` });

/* ---------- Which sheet is on top ---------- */

const useActiveSheet = (enabled) => {
    const [active, setActive] = useState(null);
    useEffect(() => {
        if (!enabled) return undefined;
        return onScroll(() => {
            const line = window.innerHeight * 0.5;
            let now = null;
            document.querySelectorAll('.pw-slot__mark').forEach((mark) => {
                if (mark.getBoundingClientRect().top <= line) now = mark.id;
            });
            const known = now?.startsWith('project-') ? 'work' : now;
            setActive([...TABS, NOTES].some((t) => t.id === known) ? known : null);
        });
    }, [enabled]);
    return active;
};

/* ---------- Dark mode: the carbon paper is slid in between the sheets ---------- */

const CarbonToggle = () => {
    const { theme, toggleTheme } = useTheme();
    const dark = theme !== 'light';
    const flip = () => {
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
        html.classList.add('pw-vt');
        const vt = document.startViewTransition(
            () =>
                new Promise((resolve) => {
                    apply();
                    // Give the canvases a frame to change their inks before the picture is taken.
                    requestAnimationFrame(() => requestAnimationFrame(resolve));
                })
        );
        vt.ready
            .then(() => {
                html.animate(
                    { clipPath: ['polygon(112% 0, 100% 0, 100% 100%, 124% 100%)', 'polygon(-24% 0, 100% 0, 100% 100%, -12% 100%)'] },
                    { duration: 780, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
                );
            })
            .catch(() => {});
        vt.finished.finally(() => html.classList.remove('pw-vt'));
    };
    return (
        <button type="button" className="pw-tab pw-tab--carbon" onClick={flip} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Top copy' : 'Carbon copy'}>
            <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true">
                <path d="M3 5.5h9.5v11H3z" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M7.5 3H17v11h-4.5V5.5h-5z" fill="currentColor" />
            </svg>
        </button>
    );
};

/* ---------- The tabs ---------- */

const Tabs = ({ home }) => {
    const active = useActiveSheet(home);
    const { pathname, hash } = useLocation();
    const navigate = useNavigate();
    const open = useStore((s) => s.index);
    const here = pathname.startsWith('/blog') ? 'notes' : active;
    const toTop = (e) => {
        if (!home || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        scrollTo(0);
        if (hash) navigate({ pathname: '/', hash: '' }, { replace: true, state: { pw: 'keep' } });
    };
    return (
        <header className="pw-tabs">
            <TLink to="/" className="pw-tab pw-tab--brand" onClick={toTop} data-stock="white" aria-label={`${NAME}, home`}>
                <span className="pw-tab__mark" aria-hidden="true">
                    <Kit sr={false} tight gap={0.26}>
                        sp
                    </Kit>
                </span>
                <span className="pw-tab__name">
                    {NAME}
                    <small>{ROLE}</small>
                </span>
            </TLink>
            <nav className="pw-tabs__nav" aria-label="Sheets">
                <ul>
                    {TABS.map((t) => (
                        <li key={t.id}>
                            <TLink to={homeLink(t.id)} className={`pw-tab ${here === t.id ? 'is-active' : ''}`} data-stock={t.stock} aria-current={here === t.id ? 'true' : undefined}>
                                {t.label}
                            </TLink>
                        </li>
                    ))}
                    <li>
                        <TLink to="/blog" className={`pw-tab ${here === 'notes' ? 'is-active' : ''}`} data-stock="green" aria-current={here === 'notes' ? 'page' : undefined}>
                            Notes
                        </TLink>
                    </li>
                </ul>
            </nav>
            <div className="pw-tabs__tools">
                <TLink to="/resume" className={`pw-tab pw-tab--cv ${pathname === '/resume' ? 'is-active' : ''}`} data-stock="white">
                    Résumé
                </TLink>
                <CarbonToggle />
                <button type="button" className="pw-tab pw-tab--index" onClick={() => store.set({ index: !open })} aria-expanded={open} aria-controls="pw-index">
                    Index
                </button>
            </div>
        </header>
    );
};

/* ---------- The card index (phones): the same dividers, full size ---------- */

const CARDS = [...TABS.slice(0, -1).map((t) => ({ ...t, to: homeLink(t.id) })), NOTES, { ...TABS[TABS.length - 1], to: homeLink('contact') }, { id: 'resume', label: 'Résumé', hindi: 'जीवनवृत्त', stock: 'white', to: '/resume' }];

const CardIndex = () => {
    const open = useStore((s) => s.index);
    const root = useRef(null);
    const navigate = useNavigate();
    const { pathname, hash } = useLocation();
    const time = useClock();

    useEffect(() => {
        const el = root.current;
        if (!el || !open) return undefined;
        const calm = reducedMotion();
        const back = document.activeElement;
        lockScroll(true);
        el.classList.add('is-open');
        const cards = el.querySelectorAll('.pw-index__card');
        const t = calm
            ? gsap.set(cards, { y: 0, rotate: 0 })
            : gsap.fromTo(
                  cards,
                  { y: () => window.innerHeight, rotate: (i) => (i % 2 ? 3 : -3) },
                  { y: 0, rotate: 0, duration: 0.62, ease: 'back.out(1.15)', stagger: 0.045 }
              );
        const timer = setTimeout(() => el.querySelector('a, button')?.focus({ preventScroll: true }), calm ? 0 : 260);
        const onKey = (e) => {
            if (e.key === 'Escape') store.set({ index: false });
            if (e.key !== 'Tab') return;
            const f = [...el.querySelectorAll('a, button')];
            const [a, b] = [f[0], f[f.length - 1]];
            if (e.shiftKey && document.activeElement === a) {
                e.preventDefault();
                b.focus();
            } else if (!e.shiftKey && document.activeElement === b) {
                e.preventDefault();
                a.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', onKey);
            t.kill();
            lockScroll(false);
            if (calm) el.classList.remove('is-open');
            else {
                gsap.to(cards, {
                    y: () => window.innerHeight,
                    duration: 0.38,
                    ease: 'power2.in',
                    stagger: { each: 0.02, from: 'end' },
                    onComplete: () => !store.get().index && el.classList.remove('is-open'),
                });
            }
            if (back?.isConnected) back.focus({ preventScroll: true });
        };
    }, [open]);

    useEffect(() => {
        if (store.get().index) store.set({ index: false });
    }, [pathname, hash]);

    const go = (to) => (e) => {
        e.preventDefault();
        store.set({ index: false });
        const path = typeof to === 'string' ? to : to.pathname;
        if (path === pathname && typeof to !== 'string') {
            // After the index has let go of the page.
            setTimeout(() => {
                jump(to.hash);
                navigate(to);
            }, 0);
        } else setTimeout(() => turnTo(to, navigate), reducedMotion() ? 0 : 240);
    };

    return (
        <div className="pw-index" id="pw-index" ref={root} role="dialog" aria-modal="true" aria-label="Index" inert={!open}>
            <button type="button" className="pw-index__close" onClick={() => store.set({ index: false })}>
                <FiX aria-hidden="true" /> Close
            </button>
            <ol className="pw-index__stack">
                {CARDS.map((c, i) => (
                    <li key={c.id} className="pw-index__card" data-stock={c.stock} style={{ '--i': i }}>
                        <a href={typeof c.to === 'string' ? c.to : `/${c.to.hash}`} onClick={go(c.to)}>
                            <span className="pw-index__tab">
                                {c.label} <span lang="hi">{c.hindi}</span>
                            </span>
                            <Kit sr={false} tight>
                                {c.label}
                            </Kit>
                        </a>
                    </li>
                ))}
            </ol>
            <p className="pw-index__foot">
                <a href={`mailto:${content.profile.email}`}>
                    {content.profile.email} <FiArrowUpRight aria-hidden="true" />
                </a>
                <span>Surat, {time} IST</span>
            </p>
        </div>
    );
};

/* ---------- The page frame ---------- */

const usePaper = (theme) => {
    // The paper's fibres and the ink's pinholes, handed to the stylesheet once.
    useLayoutEffect(() => {
        const root = document.documentElement;
        const dark = isDark();
        root.style.setProperty('--grain', `url(${grainUrl(dark)})`);
        root.style.setProperty('--pinholes', `url(${pinholesUrl()})`);
        return () => {
            root.style.removeProperty('--grain');
            root.style.removeProperty('--pinholes');
        };
    }, [theme]);
};

const Shell = ({ home = false, className = '', children }) => {
    const { theme } = useTheme();
    const { preview } = useSettings();
    const previewing = Object.keys(preview || {}).length > 0;
    usePaper(theme);

    useLayoutEffect(() => {
        const html = document.documentElement;
        html.classList.add('pw-on');
        return () => html.classList.remove('pw-on');
    }, []);
    useLayoutEffect(() => {
        document.documentElement.classList.toggle('pw-previewing', previewing);
        return () => document.documentElement.classList.remove('pw-previewing');
    }, [previewing]);

    // The browser's own toolbar takes the colour of the top sheet.
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        const id = requestAnimationFrame(() => meta?.setAttribute('content', theme === 'light' ? '#f8f8f4' : '#15171d'));
        return () => cancelAnimationFrame(id);
    }, [theme]);

    useEffect(() => {
        pageReady();
    }, []);

    return (
        <div className={`pw pw-page ${reducedMotion() ? '' : 'pw-motion'} ${className}`}>
            <a className="pw-skip" href="#main">
                Skip to content
            </a>
            <Tabs home={home} />
            {children}
            <CardIndex />
        </div>
    );
};

export default Shell;
