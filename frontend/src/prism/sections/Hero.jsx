import { useCallback, useEffect, useRef, useState } from 'react';
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi';
import { Glass } from '../Shell';
import { TLink } from '../Wipe';
import { scrollTo } from '../motion';
import { useScene } from '../gl/useScene';
import { heroScene } from '../gl/heroScene';
import { measure } from '../gl/text';
import { DISPLAY } from '../fonts';
import { finePointer, useClock, useMedia } from '../lib';
import { useStore } from '../store';

/*
 * The hero. Your name is set in the page, then painted again into a WebGL sheet of light,
 * where three pieces of glass (a prism, a lens and a capsule) lie on top of it and bend it,
 * split it into colour at their edges, and cast shadows with light pooled inside them.
 * The pointer is the sun: the highlights and shadows turn as it moves, and a drop of glass
 * follows it and melts into whichever piece it touches. Scrolling lifts the glass off the page
 * at different speeds.
 */

// Where the glass sits, from where the two lines of the name landed (CSS pixels, y down).
// The pieces frame the name rather than cover it: a prism in the indent before the
// surname, a lens past its end, a capsule across the tops of the first line. Scrolling
// lifts them off the page at different speeds, across the letters.
// The glass sets down with a little overshoot when the page is revealed.
const backOut = (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const layoutFor = (lines, cw, ch, narrow, shownAt) => (t, scroll, still) => {
    const a = lines.current?.[0];
    const b = lines.current?.[1];
    const since = shownAt.current ? (performance.now() - shownAt.current) / 1000 : -1;
    const grow = (delay) => (still ? 1 : since < 0 ? 0 : backOut(Math.min(1, Math.max(0, (since - delay) / 1.1))));
    const bob = (i, amt) => (still ? 0 : Math.sin(t * 0.55 + i * 1.9) * amt);
    const sway = (f, amt, phase = 0) => (still ? 0 : Math.sin(t * f + phase) * amt);
    const lift = scroll * ch;
    if (!a || !b) {
        const unit = ch * 0.2;
        return {
            unit,
            lens: { x: cw * 0.8, y: ch * 0.62, r: unit * 0.6 },
            prism: { x: cw * 0.2, y: ch * 0.62, s: unit * 0.6, rot: 0.1 },
            pill: { x: cw * 0.5, y: ch * 0.36, h: unit * 0.4, rot: -0.3 },
            drop: unit * 0.2,
        };
    }
    if (narrow) {
        const unit = b.height * 0.7;
        return {
            unit,
            lens: { x: a.x + a.width * 0.84, y: a.top - unit * 0.55 + bob(0, unit * 0.06) - lift * 0.5, r: unit * 0.78 * grow(0) },
            prism: { x: b.x + b.width * 0.16, y: b.top + b.height * 1.12 + bob(1, unit * 0.05) - lift * 0.3, s: unit * 0.62 * grow(0.15), rot: 0.18 + sway(0.21, 0.06) + scroll * 1.1 },
            pill: { x: a.x + a.width * 0.2, y: a.top - unit * 0.42 + bob(2, unit * 0.05) - lift * 0.8, h: unit * 0.42 * grow(0.3), rot: -0.42 + sway(0.3, 0.05) + scroll * 0.7 },
            drop: unit * 0.24,
        };
    }
    const unit = a.height;
    return {
        unit,
        prism: {
            x: b.x - unit * 0.3,
            y: b.top + b.height * 0.47 + bob(1, unit * 0.035) - lift * 0.3,
            s: unit * 0.62 * grow(0.15),
            rot: 0.1 + sway(0.21, 0.05) + scroll * 1.3 + (1 - grow(0.15)) * 0.8,
        },
        lens: {
            x: b.x + b.width - unit * 0.06,
            y: b.top + b.height * 0.28 + bob(0, unit * 0.04) - lift * 0.6,
            r: unit * 0.62 * grow(0),
        },
        pill: {
            x: a.x + a.width * 0.5,
            y: a.top + unit * 0.24 + bob(2, unit * 0.03) - lift * 0.9,
            h: unit * 0.42 * grow(0.3),
            rot: -0.3 + sway(0.3, 0.04, 1) + scroll * 0.8 - (1 - grow(0.3)) * 0.6,
        },
        drop: unit * 0.19,
    };
};

const Hero = ({ profile, preface }) => {
    const root = useRef(null);
    const canvas = useRef(null);
    const l1 = useRef(null);
    const l2 = useRef(null);
    const lines = useRef(null);
    const exposure = useRef({ at: 0, amount: 0 });
    const shownAt = useRef(0);
    const narrow = useMedia('(max-width: 720px)');
    const fine = useMedia('(hover: hover) and (pointer: fine)');
    const intro = useStore((s) => s.intro);
    const revealed = useStore((s) => s.revealed);
    const [painted, setPainted] = useState(false);
    const { time } = useClock();

    // The scene's host is built when the scene is, so nothing here runs during render.
    const factory = useCallback(
        (el, opts) =>
            heroScene({
                taps: narrow ? 4 : 6,
                drop: finePointer(),
                lines: () => {
                    if (!canvas.current || !document.fonts?.check(`800 100px ${DISPLAY}`)) return null;
                    lines.current = measure([l1.current, l2.current], canvas.current);
                    return lines.current;
                },
                layout: (cw, ch, t, scroll, still) => layoutFor(lines, cw, ch, narrow, shownAt)(t, scroll, still),
                expose: () => {
                    const e = exposure.current;
                    if (!e.at) return 1;
                    const k = Math.min(1, (performance.now() - e.at) / 1400);
                    return 1 + e.amount * Math.pow(1 - k, 2.2);
                },
                painted: () => setPainted(true),
            })(el, opts),
        [narrow]
    );

    const [status, handle] = useScene(canvas, factory, { maxDpr: 2, key: narrow ? 'narrow' : 'wide' });

    // The name is repainted into the canvas once its font has arrived, and after any reflow.
    useEffect(() => {
        const fonts = document.fonts;
        const refresh = () => {
            handle.current.scene?.refresh?.();
            handle.current.kick();
        };
        let alive = true;
        fonts?.load(`800 100px ${DISPLAY}`).then(() => alive && refresh());
        fonts?.addEventListener?.('loadingdone', refresh);
        const ro = new ResizeObserver(refresh);
        if (l1.current) ro.observe(l1.current);
        return () => {
            alive = false;
            fonts?.removeEventListener?.('loadingdone', refresh);
            ro.disconnect();
        };
    }, [handle, status]);

    // The glass sets down once the page is revealed; after the intro's flash the sheet is
    // a little overexposed and settles.
    const sawIntro = useRef(intro);
    useEffect(() => {
        if (intro) sawIntro.current = true;
        if (!revealed || shownAt.current) return;
        shownAt.current = performance.now();
        if (sawIntro.current) exposure.current = { at: performance.now(), amount: document.documentElement.classList.contains('light') ? 0.6 : 0.35 };
        handle.current.kick();
    }, [intro, revealed, handle]);

    const lede = (preface.paragraphs?.[0] || '').split(/(?<=\.)\s/)[0];

    return (
        <section
            id="top"
            ref={root}
            className={`pr-hero ${status === 'live' ? 'is-gl' : ''} ${status === 'live' && painted ? 'has-text' : ''} ${status === 'failed' ? 'is-flat' : ''} ${revealed ? 'is-up' : ''}`}
            aria-labelledby="pr-hero-name"
        >
            <canvas ref={canvas} className="pr-hero__gl" aria-hidden="true" />
            <div className="pr-hero__flat" aria-hidden="true">
                <span className="pr-hero__chip pr-hero__chip--lens" />
                <span className="pr-hero__chip pr-hero__chip--prism" />
                <span className="pr-hero__chip pr-hero__chip--pill" />
            </div>
            <div className="pr-wrap pr-hero__inner">
                <div className="pr-hero__top">
                    <p className="pr-hero__status pr-hero__in" style={{ '--d': 0 }}>
                        <span className="pr-live" aria-hidden="true" /> Open to engineering roles
                    </p>
                    <p className="pr-hero__where pr-hero__in" style={{ '--d': 1 }}>
                        {profile.title}
                        <span>
                            {profile.location} · <time>{time}</time> IST
                        </span>
                    </p>
                </div>
                <h1 id="pr-hero-name" className="pr-hero__name">
                    <span className="pr-hero__line" ref={l1}>
                        {profile.firstName}
                    </span>
                    <span className="pr-hero__line pr-hero__line--2" ref={l2}>
                        {profile.lastName}
                    </span>
                </h1>
                <div className="pr-hero__foot">
                    <p className="pr-hero__lede pr-hero__in" style={{ '--d': 2 }}>
                        {lede}
                    </p>
                    <div className="pr-hero__ctas pr-hero__in" style={{ '--d': 3 }}>
                        <Glass tone="ink" onClick={() => scrollTo('#work')}>
                            See the work <FiArrowDown aria-hidden="true" />
                        </Glass>
                        <Glass as={TLink} to="/resume" label="Résumé">
                            Résumé <FiArrowUpRight aria-hidden="true" />
                        </Glass>
                    </div>
                    <p className="pr-hero__hint pr-hero__in" style={{ '--d': 4 }} aria-hidden="true">
                        <span className="pr-hero__sun" />
                        {fine ? 'Your pointer is the light. Move it.' : 'Your finger is the light. Touch the glass.'}
                    </p>
                </div>
            </div>
        </section>
    );
};

export default Hero;
