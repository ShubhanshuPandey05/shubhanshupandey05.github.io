import { useEffect, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import './fonts';
import './css/base.css';
import './css/controls.css';
import './css/hero.css';
import './css/about.css';
import './css/inside.css';
import './css/work.css';
import './css/experience.css';
import './css/stack.css';
import './css/notes.css';
import './css/contact.css';
import './css/pages.css';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { Rack, useCurrentUnit, useRack, UNIT } from './Rack';
import { TLink } from './Shutter';
import { Arrow, Key, Toggle } from './controls';
import { NAME, ROLE, clamp, dots, pad, reducedMotion, trapTab } from './lib';
import { play } from './sound';
import { scrollToEl } from './scroll';
import { pageReady, setSound, store, useStore } from './store';

// The panels, top to bottom. There is no SP-404: it was never found.
export const PANELS = [
    { id: 'about', model: 'SP-101', label: 'About' },
    { id: 'work', model: 'SP-202', label: 'Work' },
    { id: 'experience', model: 'SP-303', label: 'Experience' },
    { id: 'stack', model: 'SP-505', label: 'Stack' },
    { id: 'notes', model: 'SP-606', label: 'Notes', to: '/blog' },
    { id: 'contact', model: 'SP-707', label: 'Contact' },
];
const linkTo = (p) => p.to || { pathname: '/', hash: `#${p.id}` };

/* ---------- The badge ---------- */

const Badge = () => (
    <svg className="mf-badge" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18.5" />
        <path d="M18.2 13.8c-1-1.6-6.6-1.9-6.6 1.5 0 4 7 2 7 6 0 3.7-6.2 3.6-7.6 1.2M22.6 25.5V12.5h3.4a3.6 3.6 0 0 1 0 7.3h-3.4" />
        <path className="mf-badge__line" d="M11 29.5h18" />
    </svg>
);

/* ---------- Room lights: the light and dark themes ---------- */

export const RoomLight = () => {
    const { theme, toggleTheme } = useTheme();
    const on = theme === 'light';
    const flip = () => {
        const html = document.documentElement;
        const apply = () => {
            flushSync(() => toggleTheme());
            html.classList.toggle('light', !on);
        };
        if (reducedMotion()) {
            apply();
            return;
        }
        if (on) {
            // Off: the tubes die at once and the lamps are what is left.
            if (document.startViewTransition) {
                html.classList.add('mf-vt');
                document.startViewTransition(apply).finished.finally(() => html.classList.remove('mf-vt'));
            } else apply();
            return;
        }
        // On: fluorescent tubes catch on the second try.
        apply();
        html.classList.remove('mf-strike');
        void html.offsetWidth;
        html.classList.add('mf-strike');
        setTimeout(() => html.classList.remove('mf-strike'), 900);
    };
    return <Toggle on={on} onChange={flip} label="Room light" size="s" className="mf-bar__toggle" sound="breaker" />;
};

const SoundSwitch = () => {
    const on = useStore((s) => s.sound);
    return (
        <Toggle
            on={on}
            label="Sound"
            size="s"
            className="mf-bar__toggle"
            onChange={(v) => {
                setSound(v);
                if (v) play('chime');
            }}
        />
    );
};

/* ---------- Where you are, in rack units ---------- */

const Position = () => {
    const { total } = useRack();
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !total) return undefined;
        let raf = 0;
        const read = () => {
            raf = 0;
            const y = window.scrollY + window.innerHeight * 0.45;
            const u = clamp(total - Math.floor(y / UNIT), 1, total);
            el.textContent = `${dots(pad(u))}U`;
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(read);
        };
        read();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
        };
    }, [total]);
    return (
        <span className="mf-bar__pos" aria-hidden="true">
            <b ref={ref}>--U</b>
            <span>of {total}</span>
        </span>
    );
};

/* ---------- The control strip along the top ---------- */

const Bar = ({ home }) => {
    const current = useCurrentUnit(
        PANELS.map((p) => p.id),
        home
    );
    const { pathname, hash } = useLocation();
    const navigate = useNavigate();
    const menu = useStore((s) => s.menu);
    const active = home ? current : pathname.startsWith('/blog') ? 'notes' : null;

    const toTop = (e) => {
        if (!home || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        scrollToEl(0);
        if (hash) navigate({ pathname: '/', hash: '' }, { replace: true, state: { mf: 'keep' } });
    };

    return (
        <header className="mf-bar">
            <div className="mf-bar__in">
                <TLink to="/" className="mf-bar__brand" onClick={toTop}>
                    <Badge />
                    <span>
                        <b>{NAME}</b>
                        <small>{ROLE}</small>
                    </span>
                    <span className="mf-sr">{home ? ', back to the top' : ', home'}</span>
                </TLink>
                <nav className="mf-bar__nav" aria-label="Panels">
                    <ul>
                        {PANELS.map((p) => (
                            <li key={p.id}>
                                <TLink
                                    to={linkTo(p)}
                                    label={p.label}
                                    className={`mf-navkey ${active === p.id ? 'is-on' : ''}`}
                                    aria-current={active === p.id ? 'true' : undefined}
                                    onPointerDown={() => play('key')}
                                >
                                    <i aria-hidden="true" />
                                    {p.label}
                                </TLink>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="mf-bar__tools">
                    {home && <Position />}
                    <SoundSwitch />
                    <RoomLight />
                    <Key as={TLink} tone="red" to="/resume" label="Résumé" className="mf-bar__cv">
                        Résumé
                    </Key>
                    <Key className={`mf-bar__menu ${menu ? 'is-down' : ''}`} onClick={() => store.set({ menu: !menu })} aria-expanded={menu} aria-controls="mf-directory">
                        {menu ? 'Close' : 'Menu'}
                    </Key>
                </div>
            </div>
        </header>
    );
};

/* ---------- The directory: every panel as a key, for small screens ---------- */

const Directory = () => {
    const open = useStore((s) => s.menu);
    const ref = useRef(null);
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (store.get().menu) store.set({ menu: false });
    }, [pathname, hash]);

    useEffect(() => {
        if (!open) return undefined;
        const html = document.documentElement;
        const back = document.activeElement;
        html.classList.add('mf-lock');
        const focus = setTimeout(() => ref.current?.querySelector('a')?.focus({ preventScroll: true }), 60);
        const onKey = (e) => {
            if (e.key === 'Escape') store.set({ menu: false });
            trapTab(e, ref.current);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            clearTimeout(focus);
            html.classList.remove('mf-lock');
            window.removeEventListener('keydown', onKey);
            if (back?.isConnected) back.focus({ preventScroll: true });
        };
    }, [open]);

    return (
        <div className={`mf-directory ${open ? 'is-open' : ''}`} id="mf-directory" ref={ref} role="dialog" aria-modal="true" aria-label="Directory" inert={!open}>
            <div className="mf-directory__plate">
                <ol>
                    {PANELS.map((p) => (
                        <li key={p.id}>
                            <Key as={TLink} to={linkTo(p)} label={p.label} onClick={() => store.set({ menu: false })}>
                                <small>{p.model}</small>
                                {p.label}
                                <Arrow />
                            </Key>
                        </li>
                    ))}
                    <li>
                        <Key as={TLink} tone="red" to="/resume" label="Résumé" onClick={() => store.set({ menu: false })}>
                            <small>PDF</small>
                            Résumé
                            <Arrow />
                        </Key>
                    </li>
                </ol>
                <div className="mf-directory__switches">
                    <SoundSwitch />
                    <RoomLight />
                </div>
            </div>
            <button type="button" className="mf-directory__veil" aria-label="Close the directory" onClick={() => store.set({ menu: false })} />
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
        html.classList.add('mf-on');
        return () => html.classList.remove('mf-on', 'mf-lock', 'mf-cold', 'mf-warm', 'mf-strike');
    }, []);

    // The browser's toolbar takes the colour of the control strip (after the theme has set its own).
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        const id = requestAnimationFrame(() => meta?.setAttribute('content', '#1a1d1b'));
        return () => cancelAnimationFrame(id);
    }, [theme]);

    useEffect(() => {
        pageReady();
    }, []);

    return (
        <div className={`mf mf-page ${previewing ? 'is-preview' : ''} ${className}`}>
            <a className="mf-skip" href="#main">
                Skip to content
            </a>
            <Rack>
                <Bar home={home} />
                {children}
            </Rack>
            <Directory />
            <span className="mf-tubes" aria-hidden="true" />
        </div>
    );
};

export default Shell;
