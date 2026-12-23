import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi';
import Iceberg from '../art/Iceberg';
import { emphasize, reducedMotion, useClock } from '../lib';

// The hero's iceberg: a small tip, a very large mass.
const HERO_ICE = { seed: 7, width: 640, tip: 74, depth: 760, span: 0.34, offset: 0.1, peaks: 2, detail: 1.2 };

// Where the waterline cuts the surname, as a share of its cap height from the top.
// An iceberg floats with most of itself under water; so does this name.
const CUT = 0.42;

// Exactly where, in the line box, the capitals start and stop.
const capBox = (el) => {
    const style = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    try {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const m = ctx.measureText('HPANDEY');
        if (!m.fontBoundingBoxAscent) throw new Error('no font metrics');
        const lineHeight = parseFloat(style.lineHeight) || box.height;
        const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
        const baseline = (lineHeight - content) / 2 + m.fontBoundingBoxAscent;
        return { top: box.top + baseline - m.actualBoundingBoxAscent, height: m.actualBoundingBoxAscent };
    } catch {
        return { top: box.top + box.height * 0.14, height: box.height * 0.72 };
    }
};

// Distant floes on the horizon, for scale.
const Floes = () => (
    <svg className="fx-floes" viewBox="0 0 1000 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M64 20 L70 13 L78 11 L86 14 L92 20 Z" />
        <path d="M118 20 L121 16 L127 15 L131 20 Z" />
        <path d="M884 20 L889 12 L897 8 L903 11 L909 9 L916 20 Z" />
        <path d="M934 20 L937 17 L942 16 L945 20 Z" />
    </svg>
);

const Sky = () => (
    <div className="fx-sky" aria-hidden="true">
        <div className="fx-sky__sun" />
        <div className="fx-sky__stars" />
        <div className="fx-sky__stars fx-sky__stars--far" />
        <svg className="fx-aurora" viewBox="0 0 1200 400" preserveAspectRatio="none" focusable="false">
            <defs>
                <linearGradient id="fx-aurora-a" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#7d6bff" stopOpacity="0" />
                    <stop offset="0.45" stopColor="#58f0b5" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#58f0b5" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="fx-aurora-b" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#a66bff" stopOpacity="0" />
                    <stop offset="0.5" stopColor="#6ae0ff" stopOpacity="0.4" />
                    <stop offset="1" stopColor="#6ae0ff" stopOpacity="0" />
                </linearGradient>
                <filter id="fx-aurora-blur" x="-10%" y="-30%" width="120%" height="160%">
                    <feGaussianBlur stdDeviation="14" />
                </filter>
            </defs>
            <g filter="url(#fx-aurora-blur)">
                <path className="fx-aurora__a" d="M-50 210 C 180 120 330 260 560 170 S 900 90 1250 170 L 1250 290 C 920 220 760 330 540 290 S 160 300 -50 330 Z" fill="url(#fx-aurora-a)" />
                <path className="fx-aurora__b" d="M-50 120 C 220 60 420 170 640 110 S 1000 40 1250 90 L 1250 170 C 980 130 830 220 620 190 S 200 170 -50 220 Z" fill="url(#fx-aurora-b)" />
            </g>
        </svg>
        <div className="fx-sky__moon" />
    </div>
);

const Hero = ({ profile, statement }) => {
    const heroRef = useRef(null);
    const nameRef = useRef(null);
    const cutRef = useRef(null);
    const turbRef = useRef(null);
    const time = useClock();

    // Lay the waterline exactly through the surname, however the type renders.
    useLayoutEffect(() => {
        const hero = heroRef.current;
        const name = nameRef.current;
        const line = cutRef.current;
        if (!hero || !name || !line) return undefined;
        const measure = () => {
            const caps = capBox(line);
            const y = caps.top + caps.height * CUT;
            const heroTop = hero.getBoundingClientRect().top;
            const nameTop = name.getBoundingClientRect().top;
            hero.style.setProperty('--wl', `${(y - heroTop).toFixed(1)}px`);
            name.style.setProperty('--cut', `${(y - nameTop).toFixed(1)}px`);
            hero.classList.add('is-measured');
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(hero);
        ro.observe(name);
        document.fonts?.ready?.then(measure);
        document.fonts?.addEventListener?.('loadingdone', measure);
        return () => {
            ro.disconnect();
            document.fonts?.removeEventListener?.('loadingdone', measure);
        };
    }, []);

    // The submerged half of the name wavers, as things seen through water do.
    useEffect(() => {
        const turb = turbRef.current;
        const hero = heroRef.current;
        if (!turb || !hero || reducedMotion()) return undefined;
        let raf = 0;
        let visible = true;
        let last = 0;
        const t0 = performance.now();
        const tick = (now) => {
            raf = requestAnimationFrame(tick);
            if (!visible || now - last < 33) return;
            last = now;
            const t = (now - t0) / 1000;
            const fx = 0.004 + 0.0011 * Math.sin(t * 0.55);
            const fy = 0.024 + 0.006 * Math.sin(t * 0.8 + 1.3);
            turb.setAttribute('baseFrequency', `${fx.toFixed(5)} ${fy.toFixed(5)}`);
        };
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
        });
        io.observe(hero);
        raf = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(raf);
            io.disconnect();
        };
    }, []);

    const first = profile.firstName || profile.name.split(' ')[0];
    const last = profile.lastName || profile.name.split(' ').slice(1).join(' ');

    return (
        <section className="fx-hero" ref={heroRef} id="top" aria-labelledby="fx-name">
            <Sky />
            <div className="fx-hero__sea" aria-hidden="true">
                <div className="fx-rays">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                </div>
            </div>

            <div className="fx-surface" data-depth="0" aria-hidden="true">
                <Floes />
                <span className="fx-surface__line" />
                <span className="fx-surface__swell" />
                <span className="fx-surface__mark fx-num">0 m</span>
            </div>

            <div className="fx-hero__ice" aria-hidden="true">
                <div className="fx-hero__tip">
                    <Iceberg {...HERO_ICE} part="tip" />
                </div>
                <div className="fx-hero__mass">
                    <Iceberg {...HERO_ICE} part="mass" fade={0.22} />
                </div>
                <span className="fx-ice-label fx-ice-label--air">What people see</span>
                <span className="fx-ice-label fx-ice-label--sea">
                    What it takes <small>about 90% of it</small>
                </span>
            </div>

            <div className="fx-wrap fx-hero__inner">
                <p className="fx-kicker fx-hero__kicker">
                    {profile.title} <span aria-hidden="true">·</span> {profile.location}
                </p>

                <h1 className="fx-name" id="fx-name" ref={nameRef} tabIndex={-1}>
                    <span className="fx-name__air">
                        <span className="fx-name__line">{first}</span>{' '}
                        <span className="fx-name__line" ref={cutRef}>
                            {last}
                        </span>
                    </span>
                    <span className="fx-name__sea" aria-hidden="true">
                        <span className="fx-name__line">{first}</span>{' '}
                        <span className="fx-name__line">{last}</span>
                    </span>
                </h1>

                <div className="fx-hero__below">
                    <p className="fx-statement">{emphasize(statement)}</p>
                    <div className="fx-ctas">
                        <a href="#work" className="fx-btn fx-btn--buoy">
                            Dive to the work <FiArrowDown aria-hidden="true" />
                        </a>
                        <Link to="/resume" className="fx-btn fx-btn--line">
                            Résumé <FiArrowUpRight aria-hidden="true" />
                        </Link>
                        <a href={`mailto:${profile.email}`} className="fx-btn fx-btn--text">
                            {profile.email}
                        </a>
                    </div>
                </div>

                <dl className="fx-hero__meta">
                    <div>
                        <dt>Based in</dt>
                        <dd>Surat, India · 21.17° N 72.83° E</dd>
                    </div>
                    <div>
                        <dt>Local time</dt>
                        <dd className="fx-num">{time} IST</dd>
                    </div>
                    <div className="fx-hero__cue">
                        <dt>Scroll</dt>
                        <dd>
                            to dive <span className="fx-cue" aria-hidden="true" />
                        </dd>
                    </div>
                </dl>
            </div>

            <svg className="fx-defs" aria-hidden="true" focusable="false">
                <filter id="fx-refract" x="-4%" y="-20%" width="108%" height="140%" colorInterpolationFilters="sRGB">
                    <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.004 0.024" numOctaves="1" seed="4" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
                </filter>
            </svg>
        </section>
    );
};

export default Hero;
