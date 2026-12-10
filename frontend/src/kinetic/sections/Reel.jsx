import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowDown, FiArrowUp, FiArrowUpRight } from 'react-icons/fi';
import Cover from '../Cover';
import { caseOrigin } from '../hash';
import { MagnetButton } from '../Shell';
import { gsap, ScrollTrigger, scrollTo } from '../motion';
import { Roll, Split } from '../type';
import { useReveals } from '../reveal';
import { PROJECT_HASH, clamp, lerp, pad, projectKey, range, reducedMotion, useStage } from '../lib';

/*
 * The work, on a reel. Mathias Adolfsson's portfolio bends its gallery with the speed of
 * the scroll and opens a case study out of the slide you click. Here the projects ride a
 * 3D drum that turns as you scroll (or as you drag it), notching onto each project,
 * blurring into a spin when you go fast, and the front card grows into its case study.
 * Phones and reduced motion get a swipeable strip that curves at its edges instead.
 */
const STEP = 56; // vh of scroll per project
const DWELL = 0.07; // share of the scroll held on the first and on the last project

// Lingers on each project, turns quickly in between.
const notch = (x) => {
    const i = Math.floor(x);
    const f = x - i;
    return i + (f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2);
};

export const useOpenCase = () => {
    const navigate = useNavigate();
    return (project, el) => {
        caseOrigin.set(el?.getBoundingClientRect());
        navigate({ pathname: '/', hash: `${PROJECT_HASH}${projectKey(project)}` }, { state: { kn: 'case' } });
    };
};

const Drum = ({ projects, sectionRef, onOpen }) => {
    const N = projects.length;
    const F = N * Math.max(1, Math.ceil(10 / N));
    const step = 360 / F;
    const faces = useMemo(() => Array.from({ length: F }, (_, i) => ({ i, k: i % N, p: projects[i % N], dup: i >= N })), [projects, F, N]);
    const drumRef = useRef(null);
    const axisRef = useRef(null);
    const motion = useRef({ cur: 0, target: 0, st: null, faceH: 400, dragged: false });
    const [active, setActive] = useState(0);

    const yFor = (k) => {
        const st = motion.current.st;
        if (!st) return null;
        const t = N > 1 ? clamp(k, 0, N - 1) / (N - 1) : 0;
        return st.start + (DWELL + (1 - 2 * DWELL) * t) * (st.end - st.start);
    };
    const go = (k) => {
        const y = yFor(((k % N) + N) % N);
        if (y !== null) scrollTo(y);
    };

    useEffect(() => {
        const drum = drumRef.current;
        const axis = axisRef.current;
        const section = sectionRef.current;
        if (!drum || !axis || !section) return undefined;
        const m = motion.current;
        const els = [...axis.querySelectorAll('.kn-face')];
        const covers = els.map((f) => f.querySelector('.kn-cover'));
        const state = els.map(() => ({ live: false, front: false }));

        const measure = () => {
            m.faceH = els[0]?.offsetHeight || 400;
            const r = (m.faceH * 1.08) / (2 * Math.sin(Math.PI / F));
            axis.style.setProperty('--r', `${r.toFixed(1)}px`);
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(drum);

        const toTarget = (p) => range(p, DWELL, 1 - DWELL, 0, N - 1);
        m.st = ScrollTrigger.create({
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
                m.target = toTarget(self.progress);
            },
        });
        m.target = toTarget(m.st.progress);
        m.cur = m.target;

        let seen = false;
        const io = new IntersectionObserver(
            ([e]) => {
                seen = e.isIntersecting;
            },
            { rootMargin: '25% 0px' }
        );
        io.observe(section);

        let shownK = -1;
        let painted = false;
        const tick = () => {
            if (!seen && painted) return;
            painted = true;
            const prev = m.cur;
            m.cur += (m.target - m.cur) * 0.09;
            if (Math.abs(m.target - m.cur) < 0.0004) m.cur = m.target;
            const shown = lerp(m.cur, notch(m.cur), 0.62);
            axis.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(${(shown * step).toFixed(3)}deg)`;
            // Spinning fast stretches the reel and fades its edges a little.
            drum.style.setProperty('--spin', clamp(Math.abs(m.cur - prev) * 9, 0, 1).toFixed(3));
            els.forEach((el, i) => {
                let a = (shown - i) * step;
                a = ((((a + 180) % 360) + 360) % 360) - 180;
                const abs = Math.abs(a);
                el.style.setProperty('--shade', clamp(abs / 70, 0, 1).toFixed(3));
                const live = abs < 48;
                const front = abs < step / 2;
                if (live !== state[i].live) {
                    state[i].live = live;
                    covers[i]?.classList.toggle('is-live', live);
                }
                if (front !== state[i].front) {
                    state[i].front = front;
                    el.classList.toggle('is-front', front);
                }
            });
            const k = ((Math.round(m.cur) % N) + N) % N;
            if (k !== shownK) {
                shownK = k;
                setActive(k);
            }
        };
        gsap.ticker.add(tick);

        // Drag the reel like a slot machine; let go and it keeps spinning for a moment.
        let start = null;
        let dragging = false;
        let lastY = 0;
        let lastT = 0;
        let v = 0;
        const perPx = () => {
            const st = m.st;
            if (!st || N < 2) return 1;
            return ((st.end - st.start) * (1 - 2 * DWELL)) / (N - 1) / m.faceH;
        };
        const down = (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            start = { y: e.clientY, scroll: window.scrollY, id: e.pointerId };
            lastY = e.clientY;
            lastT = performance.now();
            v = 0;
            dragging = false;
        };
        const move = (e) => {
            if (!start || e.pointerId !== start.id) return;
            const dy = e.clientY - start.y;
            if (!dragging && Math.abs(dy) > 6) {
                dragging = true;
                drum.setPointerCapture?.(e.pointerId);
                drum.classList.add('is-dragging');
            }
            if (!dragging) return;
            const now = performance.now();
            v = lerp(v, (e.clientY - lastY) / Math.max(1, now - lastT), 0.5);
            lastY = e.clientY;
            lastT = now;
            scrollTo(start.scroll - dy * perPx(), { immediate: true });
        };
        const up = (e) => {
            if (!start || e.pointerId !== start.id) return;
            if (dragging) {
                drum.classList.remove('is-dragging');
                m.dragged = true;
                setTimeout(() => {
                    m.dragged = false;
                }, 60);
                const fling = clamp(-v * 320, -900, 900) * perPx();
                if (Math.abs(fling) > 8) scrollTo(window.scrollY + fling);
            }
            start = null;
            dragging = false;
        };
        drum.addEventListener('pointerdown', down);
        drum.addEventListener('pointermove', move);
        drum.addEventListener('pointerup', up);
        drum.addEventListener('pointercancel', up);

        return () => {
            gsap.ticker.remove(tick);
            ro.disconnect();
            io.disconnect();
            m.st?.kill();
            m.st = null;
            drum.removeEventListener('pointerdown', down);
            drum.removeEventListener('pointermove', move);
            drum.removeEventListener('pointerup', up);
            drum.removeEventListener('pointercancel', up);
        };
    }, [F, N, step, sectionRef]);

    const click = (k, el) => {
        if (motion.current.dragged) return;
        if (k === active) onOpen(projects[k], el);
        else go(k);
    };
    const onKey = (e) => {
        const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (by) {
            e.preventDefault();
            go(clamp(active + by, 0, N - 1));
        } else if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            go(e.key === 'Home' ? 0 : N - 1);
        }
    };

    const p = projects[active] || projects[0];
    return (
        <>
            <div className="kn-work__info">
                <p className="kn-work__count" aria-hidden="true">
                    <b>{pad(active + 1)}</b>
                    <span>/ {pad(N)}</span>
                </p>
                <div className="kn-work__detail" key={projectKey(p)}>
                    <p className="kn-label">
                        {p.kicker}
                        {p.year && ` · ${p.year}`}
                    </p>
                    <h3 className="kn-work__name">
                        <Split by="chars" text={p.title} />
                    </h3>
                    {p.deck && <p className="kn-work__deck">{p.deck}</p>}
                </div>
                <div className="kn-work__actions">
                    <MagnetButton className="kn-btn kn-btn--accent" onClick={(e) => onOpen(p, drumRef.current?.querySelector('.kn-face.is-front') || e.currentTarget)}>
                        Open the case study
                    </MagnetButton>
                    <span className="kn-work__hint" aria-hidden="true">
                        Scroll or drag the reel
                    </span>
                </div>
            </div>

            <div className="kn-drum" ref={drumRef} onKeyDown={onKey} role="group" aria-label="Projects" data-cursor="Drag">
                <div className="kn-drum__axis" ref={axisRef}>
                    {faces.map(({ i, k, p: fp, dup }) => (
                        <button
                            type="button"
                            className="kn-face"
                            key={i}
                            style={{ transform: `rotateX(${(-i * step).toFixed(3)}deg) translateZ(var(--r))` }}
                            tabIndex={dup ? -1 : 0}
                            aria-hidden={dup || undefined}
                            aria-label={`${fp.title}, open the case study`}
                            data-cursor="Open"
                            onClick={(e) => click(k, e.currentTarget)}
                            onFocus={() => k !== active && go(k)}
                        >
                            <Cover project={fp} index={k} />
                            <span className="kn-face__bar">
                                <b>{pad(k + 1)}</b>
                                <span>{fp.title}</span>
                                <span>{fp.year}</span>
                            </span>
                            <span className="kn-face__shade" />
                        </button>
                    ))}
                </div>
            </div>

            <nav className="kn-work__dots" aria-label="Jump to a project">
                <button type="button" className="kn-work__arrow" onClick={() => go(Math.max(0, active - 1))} aria-label="Previous project" disabled={active === 0}>
                    <FiArrowUp aria-hidden="true" />
                </button>
                <ol>
                    {projects.map((pr, k) => (
                        <li key={projectKey(pr)}>
                            <button type="button" className={k === active ? 'is-on' : ''} onClick={() => go(k)} aria-label={pr.title} aria-current={k === active || undefined}>
                                {pad(k + 1)}
                            </button>
                        </li>
                    ))}
                </ol>
                <button type="button" className="kn-work__arrow" onClick={() => go(Math.min(N - 1, active + 1))} aria-label="Next project" disabled={active === N - 1}>
                    <FiArrowDown aria-hidden="true" />
                </button>
            </nav>
        </>
    );
};

// Small screens: a strip you swipe, with cards turning away as they leave the middle.
const Strip = ({ projects, onOpen }) => {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const cards = [...el.querySelectorAll('.kn-strip__card')];
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.target.querySelector('.kn-cover')?.classList.toggle('is-live', e.isIntersecting)),
            { threshold: 0.45 }
        );
        cards.forEach((c) => io.observe(c));
        if (reducedMotion()) return () => io.disconnect();
        let raf = 0;
        const update = () => {
            raf = 0;
            const r = el.getBoundingClientRect();
            const mid = r.left + r.width / 2;
            cards.forEach((c) => {
                const b = c.getBoundingClientRect();
                const off = clamp((b.left + b.width / 2 - mid) / r.width, -1, 1);
                c.style.setProperty('--off', off.toFixed(3));
                c.style.setProperty('--abs', Math.abs(off).toFixed(3));
            });
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        el.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(raf);
            io.disconnect();
            el.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [projects]);

    return (
        <ul className="kn-strip" ref={ref} data-rv="kids">
            {projects.map((p, i) => (
                <li className="kn-strip__item" key={projectKey(p)}>
                    <button type="button" className="kn-strip__card" onClick={(e) => onOpen(p, e.currentTarget)} data-cursor="Open">
                        <Cover project={p} index={i} />
                        <span className="kn-strip__meta">
                            <b>{pad(i + 1)}</b>
                            <span>{p.year}</span>
                        </span>
                        <span className="kn-strip__title">{p.title}</span>
                        <span className="kn-strip__kicker">{p.kicker}</span>
                        <span className="kn-strip__go">
                            Open the case study <FiArrowUpRight aria-hidden="true" />
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    );
};

const Reel = ({ projects, github, n }) => {
    const { full } = useStage();
    const open = useOpenCase();
    const root = useRef(null);
    useReveals(root, projects);
    const N = projects.length;
    const drum = full && N > 1;

    return (
        <section
            id="work"
            ref={root}
            className={`kn-work ${drum ? 'is-drum' : 'is-strip'}`}
            data-scene="base"
            aria-labelledby="kn-work-title"
            style={drum ? { height: `calc(100svh + ${(N - 1) * STEP + 30}vh)` } : undefined}
        >
            <div className="kn-work__stage">
                <header className="kn-work__head">
                    <p className="kn-label kn-sec-label" data-rv="fade">
                        <span>({n})</span> Selected work
                    </p>
                    <h2 id="kn-work-title" className="kn-work__title" data-rv="chars">
                        <Split by="chars" text="Things I’ve *shipped*" />
                    </h2>
                </header>
                {drum ? <Drum projects={projects} sectionRef={root} onOpen={open} /> : <Strip projects={projects} onOpen={open} />}
                {github && (
                    <a className="kn-work__more kn-link kn-roll-host" href={github} target="_blank" rel="noreferrer">
                        <Roll>More on GitHub</Roll> <FiArrowUpRight aria-hidden="true" />
                    </a>
                )}
            </div>
        </section>
    );
};

export default Reel;
