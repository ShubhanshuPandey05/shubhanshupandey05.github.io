import { useEffect } from 'react';
import { reducedMotion } from './lib';
import { useStore } from './store';

/*
 * Entrances, written as CSS transitions and switched on by an IntersectionObserver:
 *
 *   data-rv="focus"  comes into focus: blurred and split into colour, then sharp (headlines)
 *   data-rv="rise"   rises a little and clears
 *   data-rv="kids"   its children rise one after another
 *   data-rv="draw"   a rule or an outline draws itself
 *
 * Nothing waits while the intro or a page wipe is still on screen (the `revealed` flag),
 * and with reduced motion everything is simply there.
 */
export const useReveals = (rootRef, watch) => {
    const revealed = useStore((s) => s.revealed);
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;
        const els = [...root.querySelectorAll('[data-rv]')];
        els.forEach((el) => {
            if (el.dataset.rv === 'kids') [...el.children].forEach((kid, i) => kid.style.setProperty('--i', i));
        });
        if (reducedMotion()) {
            els.forEach((el) => el.classList.add('is-in'));
            return undefined;
        }
        if (!revealed) return undefined;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (!e.isIntersecting) return;
                    e.target.classList.add('is-in');
                    io.unobserve(e.target);
                });
            },
            { rootMargin: '0px 0px -8% 0px' }
        );
        els.forEach((el) => {
            if (!el.classList.contains('is-in')) io.observe(el);
        });
        return () => io.disconnect();
    }, [rootRef, revealed, watch]);
};
