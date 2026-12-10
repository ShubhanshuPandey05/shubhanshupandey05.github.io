import { useEffect } from 'react';
import { gsap } from './motion';
import { finePointer, reducedMotion } from './lib';

/*
 * Variable-font swell: letters change weight (and lean toward the accent colour) as the
 * pointer comes near, the way kinetic type sites play with variable axes. Every letter
 * keeps the width it has at rest, so the line never reflows while it breathes.
 *
 * cells:  the boxes to measure (their first child is the glyph that changes)
 * rest:   the weight at rest; near: the weight under the pointer
 * radius: how far (px) the influence reaches
 */
export const useSwell = (ref, { cells = '.kn-c', rest = 300, near = 900, radius = 240, ready = true } = {}) => {
    useEffect(() => {
        const root = ref.current;
        if (!root || !ready || !finePointer() || reducedMotion()) return undefined;
        let items = [];
        let px = -1e4;
        let py = -1e4;
        let inside = false;
        let running = false;

        const measure = () => {
            const els = [...root.querySelectorAll(cells)];
            els.forEach((el) => {
                el.style.width = '';
            });
            const base = root.getBoundingClientRect();
            items = els.map((el) => {
                const r = el.getBoundingClientRect();
                return {
                    el,
                    g: el.firstElementChild || el,
                    x: r.left - base.left + r.width / 2,
                    y: r.top - base.top + r.height / 2,
                    w: r.width,
                    t: 0,
                    on: false,
                };
            });
            items.forEach((it) => {
                it.el.style.width = `${it.w}px`;
            });
        };

        const tick = () => {
            const base = root.getBoundingClientRect();
            const x = px - base.left;
            const y = py - base.top;
            let busy = false;
            for (const it of items) {
                const target = inside ? Math.max(0, 1 - Math.hypot(x - it.x, y - it.y) / radius) : 0;
                it.t += (target - it.t) * 0.14;
                if (target === 0 && it.t < 0.003) {
                    if (it.on) {
                        it.g.style.fontWeight = '';
                        it.g.style.removeProperty('--t');
                        it.on = false;
                    }
                    continue;
                }
                busy = true;
                it.on = true;
                const e = it.t * it.t * (3 - 2 * it.t);
                it.g.style.fontWeight = String(Math.round(rest + (near - rest) * e));
                it.g.style.setProperty('--t', e.toFixed(3));
            }
            if (!busy && !inside && running) {
                running = false;
                gsap.ticker.remove(tick);
            }
        };

        const onMove = (e) => {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            px = e.clientX;
            py = e.clientY;
            const r = root.getBoundingClientRect();
            inside = px > r.left - radius && px < r.right + radius && py > r.top - radius && py < r.bottom + radius;
            if (inside && !running) {
                running = true;
                gsap.ticker.add(tick);
            }
        };
        const onLeave = () => {
            inside = false;
        };

        measure();
        let alive = true;
        document.fonts?.ready.then(() => alive && measure());
        let timer = 0;
        const onResize = () => {
            clearTimeout(timer);
            timer = setTimeout(measure, 120);
        };
        window.addEventListener('resize', onResize);
        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('mouseleave', onLeave);
        return () => {
            alive = false;
            clearTimeout(timer);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('pointermove', onMove);
            document.removeEventListener('mouseleave', onLeave);
            gsap.ticker.remove(tick);
            items.forEach((it) => {
                it.el.style.width = '';
                it.g.style.fontWeight = '';
                it.g.style.removeProperty('--t');
            });
        };
    }, [ref, cells, rest, near, radius, ready]);
};
