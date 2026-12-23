import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowUpRight, FiCopy, FiX } from 'react-icons/fi';
import './fonts';
import './rickshaw.css';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import * as content from '../data/content';
import AutoIcon from './AutoIcon';
import { TLink, wipeTo } from './Wipe';
import { Block } from './ui';
import { ROLE, copyText, reducedMotion, trapTab, useClock } from './lib';
import { lockScroll } from './motion';
import { skyOf } from './sky/colours';
import { stage } from './stage';
import { pageReady, say, store, useStore } from './store';

// In the order the auto passes them.
export const NAV = [
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
    { id: 'stack', label: 'Skills' },
    { id: 'contact', label: 'Contact' },
];
const homeLink = (id) => ({ pathname: '/', hash: `#${id}` });

const sectionOf = (stop) => {
    if (stop.startsWith('project:')) return 'work';
    if (stop.startsWith('job:') || stop === 'school') return 'experience';
    if (stop === 'end') return 'contact';
    return stop;
};

/* ---------- Day and night: a turned disc in a wooden slot ---------- */

let dusk = 0;

export const Daylight = ({ className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const dark = theme !== 'light';
    const turn = () => {
        // The sky takes a second to change; the ink waits until it is halfway there.
        document.documentElement.classList.add('rk-dusk');
        clearTimeout(dusk);
        dusk = setTimeout(() => document.documentElement.classList.remove('rk-dusk'), 1000);
        toggleTheme();
    };
    return (
        <button type="button" className={`rk-day ${dark ? 'is-night' : ''} ${className}`} onClick={turn} aria-label={dark ? 'Switch to day' : 'Switch to night'}>
            <span className="rk-day__sky" aria-hidden="true">
                <i />
                <i />
                <i />
            </span>
            <span className="rk-day__disc" aria-hidden="true" />
        </button>
    );
};

/* ---------- The bar at the top ---------- */

const TopBar = ({ home }) => {
    const navigate = useNavigate();
    const { hash } = useLocation();
    const menu = useStore((s) => s.menu);
    const stop = useStore((s) => s.stop);
    const bar = useRef(null);
    const active = home ? sectionOf(stop) : null;
    useEffect(() => {
        if (home) return undefined;
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (Math.abs(y - last) < 6) return;
            bar.current?.classList.toggle('is-up', y > last && y > 140);
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [home]);
    const toTop = (e) => {
        if (!home || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        stage.goTo('home');
        if (hash) navigate({ pathname: '/', hash: '' }, { replace: true, state: { rk: 'keep' } });
    };
    return (
        <header className="rk-top" ref={bar}>
            <TLink to="/" className="rk-brand" onClick={toTop} aria-label="Shubhanshu Pandey, home">
                <AutoIcon />
                <span>
                    <strong>Shubhanshu Pandey</strong>
                    <small>{ROLE}</small>
                </span>
            </TLink>
            <nav className="rk-nav" aria-label="Sections">
                <ul>
                    {NAV.map((n) => (
                        <li key={n.id}>
                            <TLink to={homeLink(n.id)} label={n.label} className={active === n.id ? 'is-active' : ''} aria-current={active === n.id ? 'true' : undefined}>
                                {n.label}
                            </TLink>
                        </li>
                    ))}
                    <li>
                        <TLink to="/blog" className={active === 'notes' ? 'is-active' : ''}>
                            Notes
                        </TLink>
                    </li>
                </ul>
            </nav>
            <div className="rk-top__tools">
                <Daylight />
                <Block as={TLink} to="/resume" tone="red" size="s" className="rk-top__cv">
                    Résumé
                </Block>
                <Block size="s" className="rk-top__menu" onClick={() => store.set({ menu: !store.get().menu, route: false })} aria-expanded={menu} aria-controls="rk-menu">
                    Menu
                </Block>
            </div>
        </header>
    );
};

/* ---------- The menu: the rolling shutter of a shop ---------- */

const MENU = [
    ...NAV.slice(0, -1).map((n) => ({ ...n, to: homeLink(n.id) })),
    { id: 'notes', label: 'Notes', to: '/blog' },
    { id: 'contact', label: 'Contact', to: homeLink('contact') },
    { id: 'resume', label: 'Résumé', to: '/resume' },
];

const Menu = ({ home }) => {
    const open = useStore((s) => s.menu);
    const world = useStore((s) => s.world);
    const calm = useStore((s) => s.calm);
    const { email, socials } = useStore((s) => s.contact) || { email: content.profile.email, socials: content.socials };
    const root = useRef(null);
    const last = useRef(null);
    const navigate = useNavigate();
    const { pathname, hash } = useLocation();
    const time = useClock();

    useEffect(() => {
        if (!open) return undefined;
        const el = root.current;
        last.current = document.activeElement;
        lockScroll(true);
        const timer = setTimeout(() => el.querySelector('a, button')?.focus({ preventScroll: true }), reducedMotion() ? 0 : 420);
        const onKey = (e) => {
            if (e.key === 'Escape') store.set({ menu: false });
            trapTab(e, el);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', onKey);
            lockScroll(false);
            if (last.current?.isConnected) last.current.focus({ preventScroll: true });
        };
    }, [open]);

    useEffect(() => {
        if (store.get().menu) store.set({ menu: false });
    }, [pathname, hash]);

    const go = (to, label) => (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        store.set({ menu: false });
        const path = typeof to === 'string' ? to : to.pathname;
        const wait = reducedMotion() ? 0 : 360;
        const event = { clientX: e.clientX, clientY: e.clientY };
        if (path === pathname) setTimeout(() => navigate(to), wait);
        else setTimeout(() => wipeTo(to, label, navigate, event), wait);
    };
    const copy = async () => say((await copyText(email)) ? 'Email copied' : email);

    return (
        <div className={`rk-menu ${open ? 'is-open' : ''}`} id="rk-menu" ref={root} role="dialog" aria-modal="true" aria-label="Menu" inert={!open}>
            <div className="rk-menu__in">
                <ul className="rk-menu__list">
                    {MENU.map((l, i) => (
                        <li key={l.id} style={{ '--i': i }}>
                            <a href={typeof l.to === 'string' ? l.to : `/${l.to.hash}`} onClick={go(l.to, l.label)}>
                                {l.label}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="rk-menu__foot">
                    <button type="button" className="rk-menu__mail" onClick={copy}>
                        {email} <FiCopy aria-hidden="true" />
                    </button>
                    <ul>
                        {socials.map((s) => (
                            <li key={s.platform}>
                                <a href={s.url} target="_blank" rel="noreferrer">
                                    {s.platform} <FiArrowUpRight aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                    </ul>
                    {home && world === 'ready' && !calm && (
                        <Block
                            tone="yellow"
                            onClick={() => {
                                store.set({ menu: false });
                                setTimeout(() => stage.drive(true), 380);
                            }}
                        >
                            Drive it yourself
                        </Block>
                    )}
                    <p>
                        It is <time>{time}</time> in Surat, India
                    </p>
                </div>
            </div>
            <Block tone="yellow" size="s" className="rk-menu__close" onClick={() => store.set({ menu: false })} aria-label="Close the menu">
                <FiX aria-hidden="true" />
            </Block>
            <span className="rk-menu__lip" aria-hidden="true" />
        </div>
    );
};

/* ---------- The frame of every page ---------- */

const Shell = ({ home = false, sky = 'home', children }) => {
    const { theme } = useTheme();
    const { preview } = useSettings();
    const previewing = Object.keys(preview || {}).length > 0;
    const stop = useStore((s) => s.stop);
    const place = home ? stop : sky;

    useLayoutEffect(() => {
        const html = document.documentElement;
        html.classList.add('rk-on');
        if (!reducedMotion()) html.classList.add('rk-motion');
        return () => html.classList.remove('rk-on', 'rk-motion');
    }, []);

    useLayoutEffect(() => {
        document.documentElement.classList.toggle('rk-previewing', previewing);
        return () => document.documentElement.classList.remove('rk-previewing');
    }, [previewing]);

    // The browser's own toolbar takes the colour of the sky (after the theme has set its own).
    useEffect(() => {
        const colour = skyOf(place)[theme === 'light' ? 0 : 1];
        document.documentElement.style.setProperty('--rk-sky', colour);
        const id = requestAnimationFrame(() => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour));
        return () => cancelAnimationFrame(id);
    }, [theme, place]);

    useEffect(() => {
        pageReady();
    }, []);

    return (
        <div className={`rk rk-page ${home ? 'rk-page--home' : ''}`}>
            <a className="rk-skip" href="#main">
                Skip to content
            </a>
            <TopBar home={home} />
            {children}
            <Menu home={home} />
        </div>
    );
};

export default Shell;
