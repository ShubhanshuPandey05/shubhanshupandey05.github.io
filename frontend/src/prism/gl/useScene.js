import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { reducedMotion } from '../lib';

/*
 * Runs a WebGL scene in a canvas that sits in the page, so it scrolls with the page on
 * the compositor and never trails behind it. The scene is created when its section comes
 * near, drawn every frame only while it is on screen (and the tab is visible), resized
 * with its box, and drawn at a lower resolution if frames start arriving late. Under
 * reduced motion it draws single frames, when something changes.
 *
 * factory(canvas, { still, invalidate }) returns null (no WebGL) or
 * { resize(w, h, dpr, cssW, cssH), frame(seconds, dt), destroy() }.
 */
export const useScene = (canvasRef, factory, { maxDpr = 2, minDpr = 0.75, key = '' } = {}) => {
    const [status, setStatus] = useState('idle'); // idle | live | failed
    const make = useRef(factory);
    const handle = useRef({ kick: () => {}, scene: null });

    useLayoutEffect(() => {
        make.current = factory;
    });

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const still = reducedMotion();
        let scene = null;
        let raf = 0;
        let visible = false;
        let alive = true;
        let dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
        let last = 0;
        let late = 0;
        const t0 = performance.now();

        const size = () => {
            if (!scene) return;
            const r = canvas.getBoundingClientRect();
            if (r.width < 2 || r.height < 2) return;
            scene.resize(Math.round(r.width * dpr), Math.round(r.height * dpr), dpr, r.width, r.height);
        };

        const frame = (now) => {
            raf = 0;
            if (!alive || !scene) return;
            const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
            last = now;
            // Frames that keep arriving late (under ~40 fps) cost some sharpness, never smoothness.
            if (!still) {
                late = dt > 1 / 40 ? late + 1 : Math.max(0, late - 2);
                if (late > 40 && dpr > minDpr) {
                    dpr = Math.max(minDpr, dpr * 0.8);
                    late = 0;
                    size();
                }
            }
            try {
                scene.frame((now - t0) / 1000, dt);
            } catch (err) {
                console.error(err);
                scene = null;
                setStatus('failed');
                return;
            }
            if (visible && !still && !document.hidden) raf = requestAnimationFrame(frame);
        };

        const kick = () => {
            if (!raf && scene && alive) raf = requestAnimationFrame(frame);
        };

        const create = () => {
            try {
                scene = make.current(canvas, { still, invalidate: kick });
            } catch (err) {
                console.error(err);
                scene = null;
            }
            handle.current.scene = scene;
            if (!scene) {
                setStatus('failed');
                return;
            }
            setStatus('live');
            size();
            kick();
        };

        const io = new IntersectionObserver(
            ([e]) => {
                visible = e.isIntersecting;
                if (visible && !scene) create();
                if (visible) {
                    last = 0;
                    kick();
                }
            },
            { rootMargin: '30% 0px' }
        );
        io.observe(canvas);

        const ro = new ResizeObserver(() => {
            size();
            kick();
        });
        ro.observe(canvas);

        const onVisibility = () => {
            if (document.hidden) {
                cancelAnimationFrame(raf);
                raf = 0;
            } else {
                last = 0;
                kick();
            }
        };
        document.addEventListener('visibilitychange', onVisibility);

        // The theme changes the canvas colours: draw again (still scenes have no loop).
        const themeWatch = new MutationObserver(kick);
        themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        const lost = (e) => {
            e.preventDefault();
            cancelAnimationFrame(raf);
            raf = 0;
            scene = null;
        };
        const restored = () => create();
        canvas.addEventListener('webglcontextlost', lost);
        canvas.addEventListener('webglcontextrestored', restored);

        handle.current = { kick, scene: null };

        return () => {
            alive = false;
            cancelAnimationFrame(raf);
            io.disconnect();
            ro.disconnect();
            themeWatch.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            canvas.removeEventListener('webglcontextlost', lost);
            canvas.removeEventListener('webglcontextrestored', restored);
            try {
                scene?.destroy();
            } catch {
                /* a lost context has nothing left to free */
            }
            scene = null;
            handle.current = { kick: () => {}, scene: null };
        };
    }, [canvasRef, maxDpr, minDpr, key]);

    return [status, handle];
};
