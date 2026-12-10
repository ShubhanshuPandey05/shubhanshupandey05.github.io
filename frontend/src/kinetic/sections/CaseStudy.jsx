import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGithub, FiX } from 'react-icons/fi';
import { useLive } from '../../hooks/useLive';
import { iconFor } from '../../mosaic/icons';
import Cover from '../Cover';
import { caseOrigin } from '../hash';
import { MagnetButton } from '../Shell';
import { gsap, lockScroll } from '../motion';
import { Roll, Split } from '../type';
import { PROJECT_HASH, host, pad, projectKey, reducedMotion, typing } from '../lib';

const STATUS = {
    live: 'Answering right now',
    checking: 'Checking if it’s up',
    silent: 'Didn’t answer just now (free hosting can take a moment to wake)',
};

const LiveLink = ({ url }) => {
    const status = useLive(url);
    if (!url) return null;
    return (
        <a className="kn-case__link kn-roll-host" href={url} target="_blank" rel="noreferrer" title={STATUS[status]}>
            <i className={`kn-lamp kn-lamp--${status}`} aria-hidden="true" />
            <Roll>{`Visit ${host(url)}`}</Roll> <FiArrowUpRight aria-hidden="true" />
            <span className="kn-sr">({STATUS[status]})</span>
        </a>
    );
};

const insetFrom = (r) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, vw - r.left - r.width)}px ${Math.max(0, vh - r.top - r.height)}px ${Math.max(0, r.left)}px round 14px)`;
};

/*
 * A project's case study, grown out of the card that opened it (the clip expands from
 * the card's frame to the whole screen). Its address is /#project/<name>, so it can be
 * shared, and Back closes it. Arrow keys step through the projects.
 */
const CaseStudy = ({ projects }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const panel = useRef(null);
    const closeBtn = useRef(null);
    const restore = useRef(null);

    const key = location.hash.startsWith(PROJECT_HASH) ? decodeURIComponent(location.hash.slice(PROJECT_HASH.length)) : null;
    const index = key ? projects.findIndex((p) => projectKey(p) === key) : -1;
    const project = index >= 0 ? projects[index] : null;
    const open = !!project;

    // The last project stays on screen while the panel closes, and every opening replays the entrance.
    const [last, setLast] = useState({ project, index });
    if (project && (project !== last.project || index !== last.index)) setLast({ project, index });
    const [opens, setOpens] = useState(0);
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
        setWasOpen(open);
        if (open) setOpens(opens + 1);
    }
    const shown = project || last.project;
    const at = project ? index : last.index;
    const total = projects.length;
    const next = total > 1 && shown ? projects[(at + 1) % total] : null;

    const close = () => {
        if (location.state?.kn === 'case') navigate(-1);
        else navigate({ pathname: '/', hash: '' }, { replace: true, state: { kn: 'keep' } });
    };
    const goTo = (i) => {
        const p = projects[(i + total) % total];
        if (p) navigate({ pathname: '/', hash: `${PROJECT_HASH}${projectKey(p)}` }, { replace: true, state: location.state });
    };

    useLayoutEffect(() => {
        const el = panel.current;
        if (!el || !open) return undefined;
        const calm = reducedMotion();
        restore.current = document.activeElement;
        lockScroll(true);
        el.classList.add('is-open');
        el.scrollTop = 0;
        const origin = caseOrigin.take();
        const tl = gsap.timeline();
        tl.fromTo(
            el,
            { clipPath: origin ? insetFrom(origin) : 'inset(100% 0% 0% 0% round 0px)' },
            { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: calm ? 0 : 1.05, ease: 'expo.inOut' }
        );
        const focus = setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), calm ? 0 : 300);
        return () => {
            clearTimeout(focus);
            tl.kill();
            lockScroll(false);
            gsap.to(el, {
                clipPath: 'inset(0% 0% 100% 0% round 0px)',
                duration: calm ? 0 : 0.75,
                ease: 'expo.inOut',
                onComplete: () => el.classList.remove('is-open'),
            });
            const back = restore.current;
            restore.current = null;
            if (back?.isConnected) back.focus?.({ preventScroll: true });
        };
    }, [open]);

    // A new case starts at its top.
    useLayoutEffect(() => {
        if (key && panel.current) panel.current.scrollTop = 0;
    }, [key]);

    const onKeyDown = (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            close();
        } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !typing(e) && !e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            goTo(at + (e.key === 'ArrowRight' ? 1 : -1));
        } else if (e.key === 'Tab') {
            const focusable = [...panel.current.querySelectorAll('a[href], button:not([disabled])')];
            if (!focusable.length) return;
            const first = focusable[0];
            const lastEl = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                lastEl.focus();
            } else if (!e.shiftKey && document.activeElement === lastEl) {
                e.preventDefault();
                first.focus();
            }
        }
    };

    return (
        <div
            className="kn-case"
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="kn-case-title"
            inert={!open}
            onKeyDown={onKeyDown}
            data-lenis-prevent=""
        >
            <div className="kn-case__bar">
                <p className="kn-label">
                    Case {pad(at + 1)} / {pad(total)}
                </p>
                <div className="kn-case__nav">
                    <button type="button" className="kn-icon-btn" onClick={() => goTo(at - 1)} aria-label="Previous project" data-cursor-stick="">
                        <FiArrowLeft aria-hidden="true" />
                    </button>
                    <button type="button" className="kn-icon-btn" onClick={() => goTo(at + 1)} aria-label="Next project" data-cursor-stick="">
                        <FiArrowRight aria-hidden="true" />
                    </button>
                    <MagnetButton className="kn-btn kn-btn--light kn-case__close" onClick={close} ref={closeBtn} strength={0.25}>
                        <FiX aria-hidden="true" /> Close
                    </MagnetButton>
                </div>
            </div>

            {shown && (
                <article className="kn-case__body" key={`${projectKey(shown)}-${opens}`}>
                    <header className="kn-case__head">
                        <p className="kn-case__kicker kn-case__in" style={{ '--d': 0 }}>
                            <span>{shown.kicker}</span>
                            {shown.year && <span>{shown.year}</span>}
                            {shown.category && <span>{shown.category}</span>}
                        </p>
                        <h2 id="kn-case-title" className="kn-case__title">
                            <Split by="chars" text={shown.title} />
                        </h2>
                    </header>
                    <div className="kn-case__cover kn-case__in" style={{ '--d': 2 }}>
                        <Cover project={shown} index={at} live={open} />
                    </div>
                    {shown.deck && (
                        <p className="kn-case__deck kn-case__in" style={{ '--d': 3 }}>
                            {shown.deck}
                        </p>
                    )}
                    <div className="kn-case__grid">
                        <div className="kn-case__text kn-case__in" style={{ '--d': 4 }}>
                            {(shown.body || []).map((para, i) => (
                                <p key={i}>{para}</p>
                            ))}
                        </div>
                        <aside className="kn-case__aside kn-case__in" style={{ '--d': 5 }}>
                            {(shown.liveUrl || shown.githubUrl) && (
                                <div className="kn-case__links">
                                    <p className="kn-label">Links</p>
                                    <LiveLink url={shown.liveUrl} />
                                    {shown.githubUrl && (
                                        <a className="kn-case__link kn-roll-host" href={shown.githubUrl} target="_blank" rel="noreferrer">
                                            <FiGithub aria-hidden="true" /> <Roll>Source on GitHub</Roll>
                                        </a>
                                    )}
                                </div>
                            )}
                            {shown.techStack?.length > 0 && (
                                <div>
                                    <p className="kn-label">Built with</p>
                                    <ul className="kn-tags">
                                        {shown.techStack.map((t) => {
                                            const Icon = iconFor(t);
                                            return (
                                                <li key={t} className="kn-tag">
                                                    <Icon aria-hidden="true" /> {t}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            )}
                        </aside>
                    </div>
                    {next && (
                        <button type="button" className="kn-case__next" onClick={() => goTo(at + 1)} data-cursor="Next">
                            <span className="kn-label">Next case</span>
                            <span className="kn-case__next-title">{next.title}</span>
                            <FiArrowRight aria-hidden="true" className="kn-case__next-arrow" />
                        </button>
                    )}
                </article>
            )}
        </div>
    );
};

export default CaseStudy;
