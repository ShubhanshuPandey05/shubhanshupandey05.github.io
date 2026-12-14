import { useEffect, useMemo, useRef } from 'react';
import { gsap } from '../motion';
import { clamp, plain, reducedMotion, smoothstep } from '../lib';

/*
 * The statement, brought into focus. The sentence sits out of focus, its colours split
 * apart like a cheap lens, and the scroll pulls the focus through it: a focal plane rides
 * up the screen and every word it crosses snaps sharp, left to right, line by line. The marked words keep the spectrum. A readout at the side shows the focus
 * distance falling as you go, the way a lens barrel does.
 */
const words = (statement) =>
    statement
        .split(/(\*[^*]+\*)/g)
        .filter(Boolean)
        .flatMap((part) => {
            const marked = part.startsWith('*') && part.endsWith('*') && part.length > 2;
            const text = marked ? part.slice(1, -1) : part;
            return text
                .split(/(\s+)/)
                .filter((w) => w.length)
                .map((w) => ({ w, marked, space: /^\s+$/.test(w) }));
        });

const Statement = ({ statement }) => {
    const root = useRef(null);
    const readout = useRef(null);
    const list = useMemo(() => words(statement), [statement]);

    useEffect(() => {
        const el = root.current;
        if (!el) return undefined;
        const spans = [...el.querySelectorAll('.pr-word')];
        if (reducedMotion()) {
            spans.forEach((s) => s.style.setProperty('--f', 1));
            return undefined;
        }
        const focus = spans.map(() => 0);
        let lastF = -1;
        const tick = () => {
            const box = el.getBoundingClientRect();
            const vh = window.innerHeight;
            if (box.bottom < -vh * 0.2 || box.top > vh * 1.2) return;
            // The focal plane: a little below the middle of the screen.
            const plane = vh * 0.62;
            const band = vh * 0.22;
            let sum = 0;
            spans.forEach((s, i) => {
                const r = s.getBoundingClientRect();
                // Words further right on a line meet the plane a little later.
                const y = r.top + r.height * 0.5 + ((r.left - box.left) / Math.max(1, box.width)) * r.height * 1.4;
                // Above the plane a word is sharp, below it the focus falls away.
                const f = smoothstep(plane + band, plane - band * 0.2, y);
                if (Math.abs(f - focus[i]) > 0.001) {
                    focus[i] = f;
                    s.style.setProperty('--f', f.toFixed(3));
                }
                sum += focus[i];
            });
            const avg = sum / Math.max(1, spans.length);
            if (Math.abs(avg - lastF) > 0.002 && readout.current) {
                lastF = avg;
                const metres = 0.45 + Math.pow(1 - avg, 2) * 9.5;
                readout.current.textContent = avg > 0.995 ? 'In focus' : `${metres.toFixed(2)} m`;
                el.style.setProperty('--pr-focus', avg.toFixed(3));
            }
        };
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, [list]);

    return (
        <section className="pr-statement" ref={root} aria-label="In short">
            <div className="pr-wrap pr-statement__inner">
                <div className="pr-statement__meta" aria-hidden="true">
                    <span className="pr-label">Focus</span>
                    <span className="pr-statement__readout" ref={readout}>
                        9.95 m
                    </span>
                    <span className="pr-statement__ring">
                        <i />
                    </span>
                    <span className="pr-label">ƒ/1.4 · 50 mm</span>
                </div>
                <p className="pr-statement__text">
                    <span className="pr-sr">{plain(statement)}</span>
                    <span aria-hidden="true">
                        {list.map((t, i) =>
                            t.space ? (
                                ' '
                            ) : (
                                <span key={i} className={`pr-word ${t.marked ? 'is-marked' : ''}`} style={{ '--k': clamp(i / list.length, 0, 1) }}>
                                    {t.marked ? <em>{t.w}</em> : t.w}
                                </span>
                            )
                        )}
                    </span>
                </p>
            </div>
        </section>
    );
};

export default Statement;
