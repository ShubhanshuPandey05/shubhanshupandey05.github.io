import { useEffect, useRef, useState } from 'react';
import { gsap } from './motion';
import { finePointer, reducedMotion } from './lib';

/*
 * After Cuberto's open-source mouse follower: one ball that trails the pointer and
 * stretches along the direction it travels (their "skewing"), grows over links,
 * carries a word over anything marked data-cursor="Open", and is pulled to the centre
 * of anything marked data-cursor-stick (their magnetic "stick").
 */
const SELECT = '[data-cursor], [data-cursor-stick], a, button, [role="button"], input, textarea, select, label, summary';

const Cursor = () => {
    const root = useRef(null);
    const ball = useRef(null);
    const label = useRef(null);
    const [enabled] = useState(() => finePointer());

    useEffect(() => {
        if (!enabled) return undefined;
        const html = document.documentElement;
        const el = root.current;
        const calm = reducedMotion();
        html.classList.add('kn-cursor');

        let x = -200;
        let y = -200;
        let cx = x;
        let cy = y;
        let shown = false;
        let text = '';
        let stick = null;
        const setX = gsap.quickSetter(el, 'x', 'px');
        const setY = gsap.quickSetter(el, 'y', 'px');

        const resolve = (target) => {
            const hit = target?.closest?.(SELECT);
            const field = hit && /^(INPUT|TEXTAREA|SELECT)$/.test(hit.tagName);
            const word = hit?.closest('[data-cursor]')?.getAttribute('data-cursor') || '';
            const hide = field || word === '-hide';
            el.classList.toggle('is-link', !!hit && !hide && !word);
            el.classList.toggle('is-word', !!word && !hide);
            el.classList.toggle('is-hidden', hide);
            const nextText = hide ? '' : word;
            if (nextText !== text) {
                text = nextText;
                label.current.textContent = nextText;
            }
            stick = hide ? null : hit?.closest('[data-cursor-stick]') || null;
            el.classList.toggle('is-stuck', !!stick);
        };

        const onMove = (e) => {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            x = e.clientX;
            y = e.clientY;
            if (!shown) {
                shown = true;
                cx = x;
                cy = y;
                el.classList.add('is-on');
            }
            resolve(e.target);
        };
        const onOut = (e) => {
            if (!e.relatedTarget) {
                shown = false;
                el.classList.remove('is-on');
            }
        };
        const onDown = () => el.classList.add('is-down');
        const onUp = () => el.classList.remove('is-down');
        // Scrolling moves things under a still pointer: look again.
        const onScroll = () => shown && resolve(document.elementFromPoint(x, y));

        const tick = () => {
            let tx = x;
            let ty = y;
            if (stick) {
                const r = stick.getBoundingClientRect();
                const mx = r.left + r.width / 2;
                const my = r.top + r.height / 2;
                tx = mx + (x - mx) * 0.22;
                ty = my + (y - my) * 0.22;
            }
            const nx = cx + (tx - cx) * 0.2;
            const ny = cy + (ty - cy) * 0.2;
            const vx = nx - cx;
            const vy = ny - cy;
            cx = nx;
            cy = ny;
            setX(cx);
            setY(cy);
            if (!calm) {
                const speed = Math.min(Math.hypot(vx, vy), 48) / 48;
                const s = text ? speed * 0.12 : speed * 0.42;
                const angle = (Math.atan2(vy, vx) * 180) / Math.PI;
                ball.current.style.transform = s > 0.004 ? `rotate(${angle.toFixed(1)}deg) scale(${(1 + s).toFixed(3)}, ${(1 - s * 0.55).toFixed(3)})` : '';
            }
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onDown);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('mouseout', onOut);
        gsap.ticker.add(tick);
        return () => {
            html.classList.remove('kn-cursor');
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('scroll', onScroll);
            document.removeEventListener('mouseout', onOut);
            gsap.ticker.remove(tick);
        };
    }, [enabled]);

    if (!enabled) return null;
    return (
        <div className="kn-cursor-el" ref={root} aria-hidden="true">
            <span className="kn-cursor-el__ball" ref={ball} />
            <span className="kn-cursor-el__label" ref={label} />
        </div>
    );
};

export default Cursor;
