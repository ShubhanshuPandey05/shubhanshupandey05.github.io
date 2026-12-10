import { useEffect } from 'react';
import { gsap } from './motion';
import { linesOf, useRevealed } from './type';
import { reducedMotion } from './lib';

/*
 * Scroll-in entrances. Anything marked data-rv="<kind>" waits, hidden by the stylesheet,
 * until its top reaches the lower part of the screen, then plays its kind of entrance
 * once. Arriving below it (a #link, a reload half way down) shows it at once instead.
 */

// Calls fn('enter') when the element comes into view, or fn('past') if the page is already beyond it.
export const onView = (el, fn, { margin = '-12%' } = {}) => {
    if (!el) return () => {};
    const io = new IntersectionObserver(
        ([e]) => {
            if (e.isIntersecting) {
                io.disconnect();
                fn('enter');
            } else if (e.boundingClientRect.top < 0) {
                io.disconnect();
                fn('past');
            }
        },
        { rootMargin: `0px 0px ${margin} 0px` }
    );
    io.observe(el);
    return () => io.disconnect();
};

const rise = { y: 0 };

export const KINDS = {
    // Letters climb out of their own masks (Joffrey Spitzer's char reveal).
    chars: (el) =>
        gsap
            .timeline()
            .fromTo(el.querySelectorAll('.kn-c__in'), { ...rise, yPercent: 112 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.018 }),
    // Lines rise one after another, measured as they are now (fonts loaded, width known).
    words: (el) => {
        const tl = gsap.timeline();
        linesOf(el).forEach((line, i) => {
            tl.fromTo(line, { ...rise, yPercent: 108 }, { yPercent: 0, duration: 1, ease: 'expo.out' }, i * 0.075);
        });
        return tl;
    },
    fade: (el) => gsap.timeline().fromTo(el, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }),
    kids: (el) =>
        gsap.timeline().fromTo(el.children, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.95, ease: 'power3.out', stagger: 0.07 }),
    // Media unmasked like a blind coming down, settling from a slight zoom (Andrea Aurelio Napoli).
    clip: (el) =>
        gsap
            .timeline()
            .fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' })
            .fromTo(el.firstElementChild, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.1),
    // A rule that draws itself across.
    rule: (el) => gsap.timeline().fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut', transformOrigin: '0% 50%' }),
};

const finish = (el, tl) => {
    el.classList.add('is-in');
    if (!tl) return;
    const targets = new Set();
    tl.getChildren(true, true, false).forEach((t) => t.targets().forEach((x) => x instanceof Element && targets.add(x)));
    gsap.set([...targets], { clearProps: 'transform,opacity,visibility,clipPath' });
};

// Plays build(el) once the element scrolls into view; returns a cleanup.
export const revealOn = (el, build, opts) => {
    let tl = null;
    const stop = onView(
        el,
        (mode) => {
            if (mode === 'past' || reducedMotion()) {
                finish(el, null);
                return;
            }
            tl = build(el);
            if (!tl) finish(el, null);
            else tl.eventCallback('onComplete', () => finish(el, tl));
        },
        opts
    );
    return () => {
        stop();
        tl?.kill();
    };
};

/*
 * Arms every [data-rv] inside the ref'd element, once the page may play entrances.
 * `key` re-scans when new content renders (live data arriving).
 */
export const useReveals = (ref, key) => {
    const revealed = useRevealed();
    useEffect(() => {
        const root = ref.current;
        if (!revealed || !root) return undefined;
        const stops = [...root.querySelectorAll('[data-rv]')]
            .filter((el) => !el.classList.contains('is-in'))
            .map((el) => revealOn(el, KINDS[el.dataset.rv] || KINDS.fade, { margin: el.dataset.rvMargin || '-12%' }));
        return () => stops.forEach((s) => s());
    }, [revealed, ref, key]);
};
