import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { SlowMo } from 'gsap/EasePack';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { clamp, finePointer, reducedMotion } from './lib';

/*
 * The motion engine behind Kinetic: GSAP for every tween, ScrollTrigger to read scroll
 * progress, Lenis for inertial scrolling (as on Brandon Yasin's and Joffrey Spitzer's
 * portfolios), and one shared, smoothed scroll velocity that type and frames lean into.
 */
gsap.registerPlugin(ScrollTrigger, CustomEase, SlowMo);

// One vocabulary of motion for the whole design.
CustomEase.create('kn-zoom', 'M0,0 C0.2,0.62 0.36,0.95 1,1');
CustomEase.create('kn-cut', 'M0,0 C0.76,0 0.24,1 1,1');
CustomEase.create('kn-parallax', 'M0,0 C0.65,0.05 0.36,1 1,1');

export { gsap, ScrollTrigger };

/* ---------- Smooth scrolling ---------- */

let lenis = null;
let lenisTick = null;

export const smooth = {
    get: () => lenis,
    start() {
        if (lenis || reducedMotion()) return lenis;
        lenis = new Lenis({ lerp: 0.105, smoothWheel: true, anchors: false, stopInertiaOnNavigate: true });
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

const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

// Scroll to a number, a selector or an element, smoothly unless told otherwise.
export const scrollTo = (target, { immediate = false, offset = 0 } = {}) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (lenis) {
        lenis.scrollTo(typeof target === 'number' ? target : el, {
            offset,
            immediate,
            force: true,
            duration: immediate ? 0 : 1.5,
            easing: easeOutQuart,
        });
        return;
    }
    const behavior = immediate || reducedMotion() ? 'instant' : 'smooth';
    if (typeof target === 'number') window.scrollTo({ top: target, behavior });
    else if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior });
};

// While a dialog or the menu is open, the page underneath stays put.
let locks = 0;
export const lockScroll = (on) => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    const locked = locks > 0;
    document.documentElement.classList.toggle('kn-lock', locked);
    if (locked) lenis?.stop();
    else lenis?.start();
};

/* ---------- Scroll velocity ---------- */

let lastY = 0;
let vel = 0;
const leaners = new Map();
let velRunning = 0;

const tickVelocity = () => {
    const y = window.scrollY;
    const dy = clamp(y - lastY, -140, 140);
    lastY = y;
    vel += (dy - vel) * 0.14;
    if (Math.abs(vel) < 0.02) vel = 0;
    leaners.forEach((amount, el) => {
        el.style.transform = vel ? `skewY(${clamp(-vel * 0.09 * amount, -7, 7).toFixed(3)}deg)` : '';
    });
};

// Smoothed pixels per frame; positive when scrolling down.
export const velocity = () => vel;

export const startVelocity = () => {
    if (velRunning++ === 0) {
        lastY = window.scrollY;
        gsap.ticker.add(tickVelocity);
    }
};

export const stopVelocity = () => {
    if (--velRunning <= 0) {
        velRunning = 0;
        gsap.ticker.remove(tickVelocity);
        vel = 0;
    }
};

// The element leans (skews) into the scroll, harder the faster you go.
export const useLean = (ref, amount = 1) => {
    useEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion()) return undefined;
        leaners.set(el, amount);
        return () => {
            leaners.delete(el);
            el.style.transform = '';
        };
    }, [ref, amount]);
};

/* ---------- Magnetic elements ---------- */

/*
 * Cuberto's magnetic buttons: the element (and, a little more, its [data-magnet-inner]
 * label) is pulled toward the pointer, then springs back when the pointer leaves.
 */
export const useMagnet = (ref, strength = 0.35) => {
    useEffect(() => {
        const el = ref.current;
        if (!el || !finePointer() || reducedMotion()) return undefined;
        const inner = el.querySelector('[data-magnet-inner]');
        const to = (target, prop) => gsap.quickTo(target, prop, { duration: 0.6, ease: 'power3.out' });
        const x = to(el, 'x');
        const y = to(el, 'y');
        const ix = inner && to(inner, 'x');
        const iy = inner && to(inner, 'y');
        const move = (e) => {
            const r = el.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            x(dx * strength);
            y(dy * strength);
            if (inner) {
                ix(dx * strength * 0.45);
                iy(dy * strength * 0.45);
            }
        };
        const leave = () => {
            gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: true });
            if (inner) gsap.to(inner, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: true });
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        return () => {
            el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerleave', leave);
            gsap.killTweensOf([el, inner].filter(Boolean));
            gsap.set([el, inner].filter(Boolean), { clearProps: 'transform' });
        };
    }, [ref, strength]);
};

/* ---------- Helpers for entrances ---------- */

// Marks a container as shown, so anything React renders into it later is shown too.
export const settle = (el, targets) => {
    if (!el) return;
    el.classList.add('is-in');
    if (targets) gsap.set(targets, { clearProps: 'transform,opacity,filter,clipPath' });
};

export const motionAllowed = () => !reducedMotion();
