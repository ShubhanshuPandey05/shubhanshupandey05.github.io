import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiArrowUp, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { reducedMotion, useActiveSection } from './lib';
import './fonts';
import './glance.css';

// The home page's sections, in order. The ids are the anchors every design uses.
export const NAV = [
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Skills' },
    { id: 'notes', label: 'Notes' },
    { id: 'contact', label: 'Contact' },
];

// The page colour behind everything, also used for the phone's address bar.
const PAPER = { light: '#f5f5f1', dark: '#0d0e12' };

export const ThemeToggle = ({ withLabel = false }) => {
    const { theme, toggleTheme } = useTheme();
    const light = theme === 'light';
    const label = light ? 'Dark mode' : 'Light mode';
    return (
        <button
            type="button"
            className={`gl-icon-btn ${withLabel ? 'gl-icon-btn--wide' : ''}`}
            onClick={toggleTheme}
            aria-label={withLabel ? undefined : `Switch to ${label.toLowerCase()}`}
            title={withLabel ? undefined : label}
        >
            {light ? <FiMoon aria-hidden="true" /> : <FiSun aria-hidden="true" />}
            {withLabel && <span>{label}</span>}
        </button>
    );
};

const Bar = ({ home, sections }) => {
    const { pathname, hash } = useLocation();
    const [open, setOpen] = useState(false);
    const active = useActiveSection(home ? sections : []);
    const current = home ? active : pathname.startsWith('/blog') ? 'notes' : null;
    const items = NAV.filter((item) => item.id !== 'notes' || !home || sections.includes('notes'));

    // Close the menu whenever the location changes (adjusted while rendering, not in an effect).
    const here = `${pathname}${hash}`;
    const [lastHere, setLastHere] = useState(here);
    if (here !== lastHere) {
        setLastHere(here);
        setOpen(false);
    }

    useEffect(() => {
        if (!open) return undefined;
        const root = document.documentElement;
        root.classList.add('gl-lock');
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => {
            root.classList.remove('gl-lock');
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    // Notes is a section on home once something is published; otherwise it is its own page.
    const linkTo = (item) =>
        item.id === 'notes' && !(home && sections.includes('notes')) ? '/blog' : { pathname: '/', hash: `#${item.id}` };

    return (
        <header className={`gl-bar ${open ? 'is-open' : ''}`}>
            <div className="gl-wrap gl-bar__row">
                <Link to="/" className="gl-bar__home" aria-label="Shubhanshu Pandey, home">
                    <span className="gl-mark" aria-hidden="true">
                        SP
                    </span>
                    <span className="gl-bar__name" aria-hidden="true">
                        Shubhanshu Pandey
                    </span>
                </Link>

                <nav className="gl-bar__nav" aria-label="Sections">
                    {items.map((item) => (
                        <Link key={item.id} to={linkTo(item)} aria-current={current === item.id ? 'true' : undefined}>
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="gl-bar__tools">
                    <ThemeToggle />
                    <Link to="/resume" className="gl-btn gl-btn--ink gl-btn--sm">
                        Résumé
                    </Link>
                    <button
                        type="button"
                        className="gl-icon-btn gl-bar__menu"
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        aria-controls="gl-menu"
                        aria-label={open ? 'Close menu' : 'Open menu'}
                    >
                        {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
                    </button>
                </div>
            </div>

            <div id="gl-menu" className="gl-menu" inert={!open}>
                <nav className="gl-wrap" aria-label="Menu">
                    <ul>
                        {items.map((item) => (
                            <li key={item.id}>
                                <Link
                                    to={linkTo(item)}
                                    onClick={() => setOpen(false)}
                                    aria-current={current === item.id ? 'true' : undefined}
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                        <li>
                            <Link to="/resume" onClick={() => setOpen(false)}>
                                Résumé
                            </Link>
                        </li>
                    </ul>
                    <ThemeToggle withLabel />
                </nav>
            </div>
        </header>
    );
};

export const Footer = () => (
    <footer className="gl-foot">
        <div className="gl-wrap gl-foot__row">
            <p>
                <strong>Shubhanshu Pandey</strong> · Software engineer
            </p>
            <p className="gl-foot__fine">© {new Date().getFullYear()}</p>
            <button
                type="button"
                className="gl-link gl-foot__top"
                onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })}
            >
                Back to top <FiArrowUp aria-hidden="true" />
            </button>
        </div>
    </footer>
);

/*
 * What every Glance page wears around its content: a skip link, the bar
 * (with a menu on phones) and the page colour.
 */
const Chrome = ({ home = false, sections = [] }) => {
    const { theme } = useTheme();

    useLayoutEffect(() => {
        const root = document.documentElement;
        root.classList.add('gl-on');
        return () => root.classList.remove('gl-on', 'gl-lock');
    }, []);

    // The browser's own chrome (the address bar on phones) matches the page.
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) return undefined;
        const previous = meta.getAttribute('content');
        meta.setAttribute('content', theme === 'light' ? PAPER.light : PAPER.dark);
        return () => meta.setAttribute('content', previous);
    }, [theme]);

    return (
        <>
            <a href="#main" className="gl-skip">
                Skip to content
            </a>
            <Bar home={home} sections={sections} />
        </>
    );
};

export default Chrome;
