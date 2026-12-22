import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { reducedMotion } from '../lib';
import { fontsReady } from '../fonts';
import { onScroll } from '../motion';
import { canPress } from './press';

/*
 * Runs a paper scene in a canvas that sits in the page, so it scrolls with the page and
 * never trails behind it. The scene is made when its section comes near, thrown away when it
 * is far off (a pad of projects would otherwise hold a lot of paper in memory), drawn only
 * while it is on screen, and drawn a little softer if frames start arriving late. A scene
 * that says it has come to rest stops drawing until the page scrolls or the pointer moves.
 * With reduced motion it draws single frames, when something changes.
 *
 * A phone may take the graphics memory back while the page is away. The scene is then made
 * again from scratch, on a new canvas (that is what onGone asks for), a few times at most.
 *
 * factory(canvas, { still, invalidate }) returns null (no WebGL) or
 * { resize(w, h, dpr, cssW, cssH), frame(seconds, dt, passed) → true to keep going, destroy() }.
 * `dt` is kept short so springs stay steady; `passed` is the time that has really gone by, for
 * anything that has to finish on time even when the machine is slow.
 */
export const useSheet = (canvasRef, factory, { maxDpr = 2, minDpr = 0.8, key = '', keep = false, near = 60, far = 220, onGone } = {}) => {
    const [status, setStatus] = useState(() => (canPress() ? 'idle' : 'failed')); // idle | live | failed
    const losses = useRef(0);
    const make = useRef(factory);
    const gone = useRef(onGone);
    const handle = useRef({ scene: null, kick: () => {} });

    useLayoutEffect(() => {
        make.current = factory;
        gone.current = onGone;
    });

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !canPress()) return undefined;
        const still = reducedMotion();
        const t0 = performance.now();
        let scene = null;
        let raf = 0;
        let visible = false;
        let wanted = false;
        let alive = true;
        let dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
        let last = 0;
        let late = 0;

        const size = () => {
            if (!scene) return;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (w < 2 || h < 2) return;
            scene.resize(Math.round(w * dpr), Math.round(h * dpr), dpr, w, h);
        };

        const frame = (now) => {
            raf = 0;
            if (!alive || !scene) return;
            const passed = last ? Math.min(0.25, (now - last) / 1000) : 1 / 60;
            const dt = Math.min(0.05, passed);
            if (!still && last) {
                late = now - last > 26 ? late + 1 : Math.max(0, late - 2);
                if (late > 45 && dpr > minDpr) {
                    dpr = Math.max(minDpr, dpr * 0.8);
                    late = 0;
                    size();
                }
            }
            last = now;
            let more;
            try {
                more = scene.frame((now - t0) / 1000, dt, passed);
            } catch (err) {
                console.error(err);
                scene = null;
                handle.current.scene = null;
                setStatus('failed');
                return;
            }
            if (visible && !document.hidden && !still && more !== false) raf = requestAnimationFrame(frame);
            else last = 0;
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
            size();
            setStatus('live');
            kick();
        };
        const discard = () => {
            cancelAnimationFrame(raf);
            raf = 0;
            last = 0;
            try {
                scene?.destroy();
            } catch {
                /* a lost context has nothing left to free */
            }
            scene = null;
            handle.current.scene = null;
        };

        const onNear = new IntersectionObserver(
            ([e]) => {
                wanted = e.isIntersecting;
                if (wanted && !scene) {
                    fontsReady().then(() => {
                        if (alive && wanted && !scene) create();
                    });
                }
            },
            { rootMargin: `${near}% 0px` }
        );
        const onFar = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting && scene && !keep) {
                    discard();
                    setStatus('idle');
                    gone.current?.();
                }
            },
            { rootMargin: `${far}% 0px` }
        );
        const onScreen = new IntersectionObserver(
            ([e]) => {
                visible = e.isIntersecting;
                if (visible) kick();
            },
            { rootMargin: '4% 0px' }
        );
        onNear.observe(canvas);
        onFar.observe(canvas);
        onScreen.observe(canvas);

        const ro = new ResizeObserver(() => {
            size();
            kick();
        });
        ro.observe(canvas);
        const wake = () => {
            if (visible) kick();
        };
        const unscroll = onScroll(wake);
        window.addEventListener('pointermove', wake, { passive: true });
        const onVisibility = () => {
            if (!document.hidden) kick();
        };
        document.addEventListener('visibilitychange', onVisibility);
        // Light and carbon print in different inks: draw again when the theme changes.
        const themeWatch = new MutationObserver(() => {
            scene?.retint?.();
            kick();
        });
        themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        const lost = () => {
            if (!scene) return;
            cancelAnimationFrame(raf);
            raf = 0;
            scene = null;
            handle.current.scene = null;
            losses.current += 1;
            const again = gone.current && losses.current < 4;
            setStatus(again ? 'idle' : 'failed');
            if (again) gone.current();
        };
        canvas.addEventListener('webglcontextlost', lost);
        handle.current.kick = kick;

        return () => {
            alive = false;
            canvas.removeEventListener('webglcontextlost', lost);
            discard();
            onNear.disconnect();
            onFar.disconnect();
            onScreen.disconnect();
            ro.disconnect();
            themeWatch.disconnect();
            unscroll();
            window.removeEventListener('pointermove', wake);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [canvasRef, maxDpr, minDpr, key, keep, near, far]);

    return [status, handle];
};
