import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    FiArrowRight,
    FiArrowUpRight,
    FiBriefcase,
    FiCopy,
    FiFileText,
    FiGrid,
    FiHome,
    FiLayers,
    FiMail,
    FiMoon,
    FiPenTool,
    FiSearch,
    FiSun,
    FiTool,
} from 'react-icons/fi';
import { SiGithub, SiLeetcode } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';
import { PROJECT_HASH, copyText, host, projectKey, say, uiStore } from './lib';

const socialIcon = (platform = '') => {
    const p = platform.toLowerCase();
    if (p.includes('github')) return SiGithub;
    if (p.includes('linkedin')) return FaLinkedinIn;
    if (p.includes('leetcode')) return SiLeetcode;
    return FiArrowUpRight;
};

// Every word typed has to appear somewhere in the item.
const matches = (item, query) => {
    const hay = `${item.label} ${item.hint || ''} ${item.keywords || ''} ${item.group}`.toLowerCase();
    return query
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .every((word) => hay.includes(word));
};

/*
 * ⌘K: jump to any section, project or link, or flip a setting, from the
 * keyboard. The pattern Linear, Vercel and Raycast made familiar.
 */
const CommandMenu = ({ open, grid, onClose, projects, socials, email, home }) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { theme, toggleTheme } = useTheme();
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);
    const restoreRef = useRef(null);
    const uid = useId();

    // A fresh search every time the menu opens (adjusted while rendering, not in an effect).
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
        setWasOpen(open);
        if (open) {
            setQuery('');
            setActive(0);
        }
    }

    const items = useMemo(() => {
        const go = (to) => () => navigate(to);
        const section = (id) => go({ pathname: '/', hash: `#${id}` });
        // Notes is a section on home once something is published, and its own page otherwise.
        const notes = () => (home && document.getElementById('notes') ? navigate({ pathname: '/', hash: '#notes' }) : navigate('/blog'));
        return [
            { group: 'Go to', id: 'home', label: 'Home', hint: 'Profile', icon: FiHome, run: go('/') },
            { group: 'Go to', id: 'work', label: 'Selected work', hint: 'Section', icon: FiLayers, keywords: 'projects portfolio case', run: section('work') },
            { group: 'Go to', id: 'experience', label: 'Experience', hint: 'Section', icon: FiBriefcase, keywords: 'jobs career history', run: section('experience') },
            { group: 'Go to', id: 'toolbox', label: 'Toolbox', hint: 'Section', icon: FiTool, keywords: 'skills stack tech', run: section('toolbox') },
            { group: 'Go to', id: 'notes', label: 'Notes', hint: 'Write-ups', icon: FiPenTool, keywords: 'blog writing posts', run: notes },
            { group: 'Go to', id: 'contact', label: 'Contact', hint: 'Section', icon: FiMail, keywords: 'email hire talk', run: section('contact') },
            { group: 'Go to', id: 'resume', label: 'Résumé', hint: 'PDF', icon: FiFileText, keywords: 'cv resume pdf', run: go('/resume') },
            ...projects.map((p) => {
                const key = projectKey(p);
                return {
                    group: 'Projects',
                    id: `p-${key}`,
                    label: p.title,
                    hint: p.kicker,
                    icon: FiArrowRight,
                    keywords: (p.techStack || []).join(' '),
                    // On home the case opens over the page and Back closes it; from elsewhere it opens on home.
                    run: () =>
                        navigate({ pathname: '/', hash: `${PROJECT_HASH}${key}` }, pathname === '/' ? { state: { mo: 'case' } } : undefined),
                };
            }),
            ...socials.map((s) => ({
                group: 'Elsewhere',
                id: `s-${s.platform}`,
                label: s.platform,
                hint: host(s.url),
                icon: socialIcon(s.platform),
                run: () => window.open(s.url, '_blank', 'noopener,noreferrer'),
            })),
            {
                group: 'Elsewhere',
                id: 'mail',
                label: 'Write an email',
                hint: email,
                icon: FiMail,
                keywords: 'contact mail',
                run: () => {
                    window.location.href = `mailto:${email}`;
                },
            },
            {
                group: 'Actions',
                id: 'copy',
                label: 'Copy email address',
                hint: email,
                icon: FiCopy,
                run: async () => say((await copyText(email)) ? 'Email address copied' : `Couldn’t copy. It’s ${email}`),
            },
            {
                group: 'Actions',
                id: 'theme',
                label: theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode',
                hint: 'Theme',
                icon: theme === 'light' ? FiMoon : FiSun,
                keywords: 'theme dark light mode colour color',
                run: toggleTheme,
            },
            {
                group: 'Actions',
                id: 'grid',
                label: grid ? 'Hide the layout grid' : 'Show the layout grid',
                hint: 'G',
                icon: FiGrid,
                keywords: 'columns guides design',
                run: () => uiStore.set({ grid: !grid }),
            },
        ];
    }, [navigate, pathname, home, projects, socials, email, theme, toggleTheme, grid]);

    const shown = query.trim() ? items.filter((item) => matches(item, query.trim())) : items;
    const index = Math.min(active, Math.max(0, shown.length - 1));
    const groups = shown.reduce((acc, item, i) => {
        const last = acc[acc.length - 1];
        if (last && last.name === item.group) last.items.push({ item, i });
        else acc.push({ name: item.group, items: [{ item, i }] });
        return acc;
    }, []);
    const optionId = (i) => `${uid}-opt-${i}`;

    // Focus moves into the menu while it is open, and back where it was after.
    useEffect(() => {
        if (!open) return undefined;
        const root = document.documentElement;
        restoreRef.current = document.activeElement;
        root.classList.add('mo-lock-menu');
        const id = requestAnimationFrame(() => inputRef.current?.focus());
        return () => {
            cancelAnimationFrame(id);
            root.classList.remove('mo-lock-menu');
            const back = restoreRef.current;
            if (back && document.contains(back) && !document.documentElement.classList.contains('mo-lock-case')) back.focus?.();
        };
    }, [open]);

    useEffect(() => {
        if (!open) return;
        listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }, [open, index, query]);

    const run = (item) => {
        if (!item) return;
        onClose();
        item.run();
    };

    const onKeyDown = (e) => {
        const n = shown.length;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (n) setActive((index + 1) % n);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (n) setActive((index - 1 + n) % n);
        } else if (e.key === 'Home' && e.ctrlKey) {
            setActive(0);
        } else if (e.key === 'End' && e.ctrlKey) {
            setActive(Math.max(0, n - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            run(shown[index]);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onClose();
        } else if (e.key === 'Tab') {
            // The search box is the only stop inside the menu.
            e.preventDefault();
        }
    };

    return (
        <div
            className="mo-cmd"
            data-open={open}
            inert={!open}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="mo-cmd__box" role="dialog" aria-modal="true" aria-label="Command menu">
                <div className="mo-cmd__search">
                    <FiSearch aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="text"
                        role="combobox"
                        aria-expanded="true"
                        aria-controls={`${uid}-list`}
                        aria-activedescendant={shown.length ? optionId(index) : undefined}
                        aria-autocomplete="list"
                        aria-label="Search pages, projects and links"
                        placeholder="Search pages, projects, links…"
                        autoComplete="off"
                        spellCheck="false"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setActive(0);
                        }}
                        onKeyDown={onKeyDown}
                    />
                    <button type="button" className="mo-cmd__esc" onClick={onClose} tabIndex={-1}>
                        Esc
                    </button>
                </div>
                <div className="mo-cmd__list" id={`${uid}-list`} role="listbox" aria-label="Results" ref={listRef}>
                    {groups.map((g, gi) => (
                        <div role="group" aria-labelledby={`${uid}-g${gi}`} key={g.name} className="mo-cmd__group">
                            <p className="mo-cmd__group-name" id={`${uid}-g${gi}`}>
                                {g.name}
                            </p>
                            {g.items.map(({ item, i }) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.id}
                                        id={optionId(i)}
                                        role="option"
                                        aria-selected={i === index}
                                        className="mo-cmd__item"
                                        onMouseMove={() => i !== index && setActive(i)}
                                        onClick={() => run(item)}
                                    >
                                        <span className="mo-cmd__icon" aria-hidden="true">
                                            <Icon />
                                        </span>
                                        <span className="mo-cmd__label">{item.label}</span>
                                        {item.hint && <span className="mo-cmd__hint">{item.hint}</span>}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                    {!shown.length && <p className="mo-cmd__empty">Nothing matches “{query.trim()}”. Try a project, a section or a tool.</p>}
                </div>
                <p className="mo-cmd__foot" aria-hidden="true">
                    <span>
                        <kbd>↑</kbd>
                        <kbd>↓</kbd> move
                    </span>
                    <span>
                        <kbd>↵</kbd> open
                    </span>
                    <span>
                        <kbd>esc</kbd> close
                    </span>
                </p>
            </div>
        </div>
    );
};

export default CommandMenu;
