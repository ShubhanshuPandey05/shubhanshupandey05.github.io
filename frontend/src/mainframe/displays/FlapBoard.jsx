import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { createBoard, typeset } from './flaps';
import { LETTERING } from '../fonts';
import { reducedMotion } from '../lib';
import { play } from '../sound';
import { tick } from '../ticker';

export const ROWS = [10, 8];

/*
 * The board itself. It fills its box: ten cells on the first row, eight on the second (the
 * lever has the last two). `ref` offers show(text) and flick(x, y). While nothing is
 * turning, it costs nothing.
 */
const FlapBoard = ({ ref, first = '', className = '' }) => {
    const box = useRef(null);
    const canvas = useRef(null);
    const board = useRef(null);
    const stop = useRef(null);
    const text = useRef(first);

    const run = () => {
        if (stop.current || !board.current) return;
        stop.current = tick((_, dt) => {
            if (!board.current.step(dt)) {
                stop.current?.();
                stop.current = null;
            }
        });
    };

    useLayoutEffect(() => {
        const el = box.current;
        const b = createBoard(canvas.current, { onFlap: () => play('flap') });
        board.current = b;
        let shown = false;
        const layout = () => {
            const width = el.clientWidth;
            const height = el.clientHeight;
            if (!width || !height) return;
            const gap = parseFloat(getComputedStyle(el).columnGap) || 6;
            const bleed = 8;
            const w = (width - gap * (ROWS[0] - 1)) / ROWS[0];
            const h = (height - gap * (ROWS.length - 1)) / ROWS.length;
            const boxes = ROWS.flatMap((n, r) => Array.from({ length: n }, (_, i) => ({ x: bleed + i * (w + gap), y: bleed + r * (h + gap) })));
            b.layout({ width: width + bleed * 2, height: height + bleed * 2, boxes, w, h, ratio: Math.min(window.devicePixelRatio || 1, 2) });
            if (!shown) {
                shown = true;
                b.show(typeset(text.current, ROWS), { instant: true });
            }
        };
        layout();
        const ro = new ResizeObserver(layout);
        ro.observe(el);
        let alive = true;
        document.fonts?.load(`720 80px ${LETTERING}`, 'SHUBHANU').then(() => alive && b.repaint());
        return () => {
            alive = false;
            ro.disconnect();
            stop.current?.();
            stop.current = null;
            board.current = null;
        };
    }, []);

    useImperativeHandle(ref, () => ({
        show(next, opts) {
            text.current = next;
            board.current?.show(typeset(next, ROWS), { instant: reducedMotion(), ...opts });
            run();
        },
        flick(clientX, clientY) {
            if (reducedMotion() || !board.current) return;
            const r = canvas.current.getBoundingClientRect();
            const i = board.current.hit(clientX - r.left, clientY - r.top);
            if (i >= 0) {
                board.current.flick(i);
                run();
            }
        },
    }));

    useEffect(() => () => stop.current?.(), []);

    return (
        <div className={`mf-flaps ${className}`} ref={box} aria-hidden="true">
            <canvas ref={canvas} />
        </div>
    );
};

export default FlapBoard;
