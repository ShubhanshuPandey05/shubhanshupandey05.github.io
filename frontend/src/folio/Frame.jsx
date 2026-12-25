import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiArrowUp, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { reducedMotion, useActiveSection } from './lib';
import './fonts';
import './folio.css';

// The home page's sections, in reading order. The ids are the anchors every design uses (/work lands on #work).
export const NAV = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'work', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'writing', label: 'Writing' },
    { id: 'contact', label: 'Contact' },
];

const toTop = () => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });

// An icon in the bar on wide screens; a labelled row in the phone menu.
const ThemeToggle = ({ labelled = false, className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const light = theme === 'light';
    const label = light ? 'Dark mode' : 'Light mode';
    return (
        <button
            type="button"
            className={className}
            onClick={toggleTheme}
            aria-label={labelled ? undefined : light ? 'Switch to dark mode' : 'Switch to light mode'}
            title={labelled ? undefined : label}
        >
            {light ? <FiMoon aria-hidden="true" /> : <FiSun aria-hidden="true" />}
            {labelled && <span>{label}</span>}
        </button>
    );
};

const Bar = ({ home, sections }) => {
    const { pathname, hash } = useLocation();
    const items = NAV.filter((item) => sections.includes(item.id));
    const active = useActiveSection(home ? items.map((item) => item.id) : []);
    const current = home ? active : pathname.startsWith('/blog') ? 'writing' : null;
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Close the phone menu whenever the address changes (adjusted while rendering, not in an effect).
    const here = `${pathname}${hash}`;
    const [lastHere, setLastHere] = useState(here);
    if (here !== lastHere) {
        setLastHere(here);
        setOpen(false);
    }

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    const links = items.map((item) => (
        <Link
            key={item.id}
            to={{ pathname: '/', hash: `#${item.id}` }}
            aria-current={current === item.id ? 'true' : undefined}
            onClick={() => setOpen(false)}
        >
            {item.label}
        </Link>
    ));

    return (
        <header className={`fo-bar ${scrolled || open ? 'is-scrolled' : ''}`}>
            <div className="fo-wrap fo-bar__in">
                <Link
                    to="/"
                    className="fo-bar__name"
                    onClick={() => {
                        if (pathname === '/' && !hash) toTop();
                    }}
                >
                    Shubhanshu Pandey
                </Link>
                <nav className="fo-nav" aria-label="Sections">
                    {links}
                </nav>
                <div className="fo-bar__tools">
                    <ThemeToggle className="fo-iconbtn fo-bar__theme" />
                    <Link to="/resume" className="fo-btn fo-btn--small fo-btn--ink">
                        Résumé
                    </Link>
                    <button
                        type="button"
                        className="fo-iconbtn fo-bar__menu"
                        aria-expanded={open}
                        aria-controls="fo-menu"
                        aria-label={open ? 'Close the menu' : 'Open the menu'}
                        onClick={() => setOpen((v) => !v)}
                    >
                        {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
                    </button>
                </div>
            </div>
            <div id="fo-menu" className="fo-menu" hidden={!open}>
                <div className="fo-wrap fo-menu__in">
                    <nav aria-label="Sections">
                        {links}
                        <Link to="/resume" aria-current={pathname === '/resume' ? 'page' : undefined} onClick={() => setOpen(false)}>
                            Résumé
                        </Link>
                    </nav>
                    <ThemeToggle labelled className="fo-menu__theme" />
                </div>
            </div>
        </header>
    );
};

export const Footer = () => (
    <footer className="fo-foot">
        <div className="fo-wrap fo-foot__in">
            <p>
                © {new Date().getFullYear()} Shubhanshu Pandey
                <span className="fo-sep" aria-hidden="true">
                    ·
                </span>
                <span className="fo-sr">, </span>
                Software engineer
            </p>
            <button type="button" className="fo-textbtn" onClick={toTop}>
                Back to top <FiArrowUp aria-hidden="true" />
            </button>
        </div>
    </footer>
);

/*
 * What every Folio page wears: the bar with the sections, the theme switch and
 * the résumé, and the footer. Sets html.fo-on while mounted, so the page-wide
 * rules in folio.css only ever apply to this design.
 */
const Frame = ({ home = false, sections = NAV.filter((item) => item.id !== 'writing').map((item) => item.id), children }) => {
    const { theme } = useTheme();

    useLayoutEffect(() => {
        const root = document.documentElement;
        root.classList.add('fo-on');
        return () => root.classList.remove('fo-on');
    }, []);

    // The browser chrome on phones takes the page colour, and gets the site's back when Folio goes.
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        meta?.setAttribute('content', theme === 'light' ? '#f6f4ef' : '#141413');
        return () => meta?.setAttribute('content', theme === 'light' ? '#f4f3ef' : '#0b0b0c');
    }, [theme]);

    return (
        <div className="fo">
            <a className="fo-skip" href="#main">
                Skip to content
            </a>
            <Bar home={home} sections={sections} />
            <main id="main" className="fo-main" tabIndex={-1}>
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default Frame;
