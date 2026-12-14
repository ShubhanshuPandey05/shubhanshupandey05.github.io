import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { reducedMotion } from './lib';

/*
 * Prism's motion plumbing: GSAP for tweens, ScrollTrigger to read scroll progress, Lenis
 * for inertial scrolling, and one pointer that every canvas and every glass surface reads
 * in the same frame (the "pointer bus" HAOQI.DESIGN describes), so the light on the DOM
 * and the light in WebGL always agree.
 */
gsap.registerPlugin(ScrollTrigger, CustomEase);

// The vocabulary: glass settles with a soft overshoot, light sweeps on a long out-ease.
CustomEase.create('pr-glass', 'M0,0 C0.22,1.24 0.36,1.02 1,1');
CustomEase.create('pr-sweep', 'M0,0 C0.7,0 0.16,1 1,1');
CustomEase.create('pr-out', 'M0,0 C0.16,1 0.3,1 1,1');

export { gsap, ScrollTrigger };

/* ---------- Smooth scrolling ---------- */

let lenis = null;
let lenisTick = null;

export const smooth = {
    get: () => lenis,
    start() {
        if (lenis || reducedMotion()) return lenis;
        lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: false, stopInertiaOnNavigate: true });
        lenis.on('scroll', ScrollTrigger.update);
        lenisTick = (time) => lenis?.raf(time * 1000);
        gsap.ticker.add(lenisTick);
        gsap.ticker.lagSmoothing(0);
        return lenis;
    },
    stop() {
        if (!lenis) return;
        gsap.ticker.remove(lenisTick);
        lenis.destroy();
        lenis = null;
        gsap.ticker.lagSmoothing(500, 33);
    },
};

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export const scrollTo = (target, { immediate = false, offset = 0 } = {}) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (lenis) {
        lenis.scrollTo(typeof target === 'number' ? target : el, {
            offset,
            immediate,
            force: true,
            duration: immediate ? 0 : 1.6,
            easing: easeOutExpo,
        });
        return;
    }
    const behavior = immediate || reducedMotion() ? 'instant' : 'smooth';
    if (typeof target === 'number') window.scrollTo({ top: target, behavior });
    else if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior });
};

let locks = 0;
export const lockScroll = (on) => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    const locked = locks > 0;
    document.documentElement.classList.toggle('pr-lock', locked);
    if (locked) lenis?.stop();
    else lenis?.start();
};

/* ---------- The pointer bus ---------- */

export const pointer = {
    x: typeof window !== 'undefined' ? window.innerWidth * 0.3 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.25 : 0,
    active: false, // a mouse or pen is over the page, or a finger is down
    touch: false,
    moved: 0, // time of the last move (performance.now())
};

let pointerUsers = 0;
const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.touch = e.pointerType === 'touch';
    pointer.active = e.pointerType !== 'touch' || e.buttons > 0 || e.type === 'pointerdown';
    pointer.moved = performance.now();
};
const onLeave = (e) => {
    if (e.pointerType === 'touch' || !e.relatedTarget) pointer.active = false;
};
const onUp = (e) => {
    if (e.pointerType === 'touch') pointer.active = false;
};

export const watchPointer = () => {
    if (pointerUsers++ === 0) {
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onMove, { passive: true });
        window.addEventListener('pointerup', onUp, { passive: true });
        window.addEventListener('pointercancel', onUp, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeave, { passive: true });
    }
    return () => {
        if (--pointerUsers === 0) {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerdown', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            document.documentElement.removeEventListener('pointerleave', onLeave);
        }
    };
};
