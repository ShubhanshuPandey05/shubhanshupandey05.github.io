import { useLayoutEffect, useMemo, useRef } from 'react';
import { gsap, ScrollTrigger } from '../motion';
import { Split } from '../type';
import { useReveals } from '../reveal';
import { clamp, pad, plain, statementParts, useStage } from '../lib';

/*
 * The statement, told by scrolling. After Codrops' "Choreographing Kinetic Typography on
 * Scroll": each marked word flies up through a held screen on a slow-motion ease, grows
 * out of the distance, and drags six ghost copies of every letter behind it, shading from
 * bone into deep violet. The rest of the sentence frames it: the lead steps back to the
 * top, the tail lands at the end.
 */
const GHOSTS = ['#372486', '#503f93', '#695aa0', '#8275ad', '#9b90ba', '#b4abc7'];

// Timeline units are vh of scroll. A word's trip takes FLIGHT; the next one leaves the
// floor GAP later, as the last one starts to climb away, so only one is ever read at once.
const LEAD = 34;
const GAP = 62;
const FLIGHT = 84;
const TAIL = 56;

const Statement = ({ statement }) => {
    const { lead, words, tail } = useMemo(() => statementParts(statement), [statement]);
    const { calm } = useStage();
    const still = calm || words.length === 0;
    const root = useRef(null);
    const count = useRef(null);
    const bar = useRef(null);
    const total = LEAD + Math.max(0, words.length - 1) * GAP + FLIGHT + TAIL;

    useReveals(root, statement);

    useLayoutEffect(() => {
        const el = root.current;
        if (!el || still) return undefined;
        const ctx = gsap.context(() => {
            const vh = () => window.innerHeight;
            const leadEl = el.querySelector('.kn-statement__lead');
            const tailWords = el.querySelectorAll('.kn-statement__tail .kn-w__in');
            const flies = [...el.querySelectorAll('.kn-fly')];
            const tl = gsap.timeline({ defaults: { ease: 'none' } });

            // The lead makes room, stepping back to the top of the screen.
            tl.to(leadEl, { y: () => -vh() * 0.33, scale: 0.46, duration: LEAD + GAP * 0.5, ease: 'power2.inOut' }, 0);

            flies.forEach((fly, i) => {
                const s = LEAD + i * GAP;
                const chars = [...fly.querySelectorAll('.kn-fly__c')];
                const each = Math.min(1.6, 16 / Math.max(1, chars.length));
                const travel = FLIGHT - each * (chars.length - 1);
                // In from the distance, out past the camera, gone before the next word arrives.
                tl.fromTo(fly, { autoAlpha: 0, scale: 0.28 }, { autoAlpha: 1, scale: 1, duration: FLIGHT * 0.5, ease: 'kn-zoom' }, s + FLIGHT * 0.04).to(
                    fly,
                    { autoAlpha: 0, scale: 1.4, duration: FLIGHT * 0.18, ease: 'power1.in' },
                    s + FLIGHT * 0.62
                );
                // Each letter climbs the screen with its six ghosts a beat behind (the letter
                // itself is last in the markup and leaves first), so speed shows up as a trail
                // that folds back into the letter while it hangs in the middle. One tween per
                // piece, not a stagger, so every piece waits below the screen from the start.
                chars.forEach((c, j) => {
                    const parts = [...c.children];
                    parts.forEach((part, k) => {
                        tl.fromTo(
                            part,
                            { y: () => vh() * 0.62 },
                            { y: () => -vh() * 0.62, duration: travel, ease: 'slow(0.5, 0.9, false)' },
                            s + j * each + (parts.length - 1 - k) * 0.9
                        );
                    });
                });
            });

            const tailAt = LEAD + Math.max(0, flies.length - 1) * GAP + FLIGHT * 0.86;
            tailWords.forEach((word, i) => {
                tl.fromTo(word, { yPercent: 110 }, { yPercent: 0, duration: TAIL * 0.45, ease: 'power3.out' }, tailAt + i * 1.2);
            });
            tl.set({}, {}, total);

            let shown = 0;
            ScrollTrigger.create({
                trigger: el,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.7,
                animation: tl,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                    const t = self.progress * total;
                    const k = clamp(Math.round((t - LEAD - FLIGHT * 0.5) / GAP), 0, flies.length - 1);
                    if (k !== shown && count.current) {
                        shown = k;
                        count.current.textContent = pad(k + 1);
                    }
                    if (bar.current) bar.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
                },
            });
        }, el);
        return () => ctx.revert();
    }, [still, total, words]);

    return (
        <section
            className={`kn-statement ${still ? 'is-still' : ''}`}
            ref={root}
            aria-labelledby="kn-statement-title"
            style={still ? undefined : { height: `calc(100svh + ${total}vh)` }}
        >
            {/* The lights change once the stage is nearly set, not while the hero is still in view. */}
            <span className="kn-scene-mark" data-scene="violet" aria-hidden="true" />
            <h2 id="kn-statement-title" className="kn-sr">
                {plain(statement)}
            </h2>
            <div className="kn-statement__stage" aria-hidden="true">
                <p className="kn-label kn-statement__label">What I build</p>
                <p className="kn-statement__lead" data-rv="words">
                    <Split text={lead} />
                </p>
                <div className="kn-statement__fly">
                    {words.map((w, i) => {
                        const lines = w.split(' ');
                        const len = Math.max(...lines.map((l) => l.length));
                        return (
                            <p className={`kn-fly ${lines.length > 1 ? 'kn-fly--rows' : ''}`} key={`${w}-${i}`} style={{ '--len': len }}>
                                {lines.map((line, li) => (
                                    <span className="kn-fly__line" key={li}>
                                        {[...line].map((ch, j) => (
                                            <span className="kn-fly__c" key={j}>
                                                {GHOSTS.map((color) => (
                                                    <span key={color} className="kn-fly__g" style={{ color }}>
                                                        {ch}
                                                    </span>
                                                ))}
                                                <span className="kn-fly__m">{ch}</span>
                                            </span>
                                        ))}
                                    </span>
                                ))}
                            </p>
                        );
                    })}
                </div>
                {tail && (
                    <p className="kn-statement__tail">
                        <Split text={tail} />
                    </p>
                )}
                {words.length > 0 && (
                    <div className="kn-statement__hud">
                        <span className="kn-statement__count">
                            <b ref={count}>01</b> / {pad(words.length)}
                        </span>
                        <span className="kn-statement__bar">
                            <i ref={bar} />
                        </span>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Statement;
