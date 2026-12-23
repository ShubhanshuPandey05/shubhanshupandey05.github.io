import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { reducedMotion } from './lib';
import { store } from './store';

/*
 * Motion plumbing: GSAP for the few timelines (the opening, page changes) and Lenis for
 * scrolling with some weight, which is what makes the auto feel like it has an engine.
 */
gsap.registerPlugin(CustomEase);
CustomEase.create('rk-out', 'M0,0 C0.16,1 0.3,1 1,1');
CustomEase.create('rk-swing', 'M0,0 C0.7,0 0.2,1 1,1');

export { gsap };

let lenis = null;
let tick = null;

export const smooth = {
    get: () => lenis,
    start() {
        if (lenis || store.get().calm) return lenis;
        lenis = new Lenis({ lerp: 0.085, smoothWheel: true, anchors: false, stopInertiaOnNavigate: true });
        tick = (time) => lenis?.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        return lenis;
    },
    stop() {
        if (!lenis) return;
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenis = null;
        gsap.ticker.lagSmoothing(500, 33);
    },
};

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const scrollTo = (target, { immediate = false, offset = 0, duration = 1.7 } = {}) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el == null) return;
    const top = typeof el === 'number' ? el : el.getBoundingClientRect().top + window.scrollY + offset;
    if (lenis) {
        lenis.scrollTo(top, { immediate, force: true, duration: immediate ? 0 : duration, easing: easeInOut });
        return;
    }
    window.scrollTo({ top, behavior: immediate || reducedMotion() ? 'instant' : 'smooth' });
};

let locks = 0;
export const lockScroll = (on) => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    const locked = locks > 0;
    document.documentElement.classList.toggle('rk-lock', locked);
    if (locked) lenis?.stop();
    else lenis?.start();
};
