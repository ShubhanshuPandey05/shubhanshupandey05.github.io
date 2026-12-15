import { useCallback, useEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import Shell from '../Shell';
import { Glass } from '../Shell';
import { TLink } from '../Wipe';
import { useScene } from '../gl/useScene';
import { heroScene } from '../gl/heroScene';
import { measure } from '../gl/text';
import { DISPLAY } from '../fonts';
import { finePointer, useMedia, useTitle } from '../lib';

/*
 * Not found: the hero's glass again, over a 404 this time. The lens sits on the zero.
 */
const NotFound = () => {
    const canvas = useRef(null);
    const num = useRef(null);
    const lines = useRef(null);
    const [painted, setPainted] = useState(false);
    const narrow = useMedia('(max-width: 720px)');
    useTitle('Not found');

    const factory = useCallback(
        (el, opts) =>
            heroScene({
                taps: narrow ? 4 : 6,
                drop: finePointer(),
                lines: () => {
                    if (!canvas.current || !num.current || !document.fonts?.check(`800 100px ${DISPLAY}`)) return null;
                    lines.current = measure([num.current], canvas.current);
                    return lines.current;
                },
                layout: (cw, ch, t, scroll, still) => {
                    const a = lines.current?.[0];
                    const unit = a ? a.height : ch * 0.3;
                    const x = a ? a.x : cw * 0.2;
                    const w = a ? a.width : cw * 0.6;
                    const top = a ? a.top : ch * 0.3;
                    const bob = (i, amt) => (still ? 0 : Math.sin(t * 0.6 + i * 2) * amt);
                    return {
                        unit,
                        lens: { x: x + w * 0.5, y: top + unit * 0.5 + bob(0, unit * 0.03), r: unit * 0.4 },
                        prism: { x: x + w * 0.96, y: top + unit * 0.86 + bob(1, unit * 0.03), s: unit * 0.3, rot: 0.3 + (still ? 0 : Math.sin(t * 0.3) * 0.08) },
                        pill: { x: x + w * 0.13, y: top + unit * 0.3 + bob(2, unit * 0.03), h: unit * 0.17, rot: -0.5 },
                        drop: unit * 0.12,
                    };
                },
                expose: () => 1,
                painted: () => setPainted(true),
            })(el, opts),
        [narrow]
    );
    const [status, handle] = useScene(canvas, factory, { maxDpr: 2, key: narrow ? 'n' : 'w' });

    useEffect(() => {
        const refresh = () => {
            handle.current.scene?.refresh?.();
            handle.current.kick();
        };
        let alive = true;
        document.fonts?.load(`800 100px ${DISPLAY}`).then(() => alive && refresh());
        const ro = new ResizeObserver(refresh);
        if (num.current) ro.observe(num.current);
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [handle, status]);

    return (
        <Shell>
            <main id="main" className={`pr-404 ${status === 'live' && painted ? 'is-gl' : ''}`}>
                <canvas ref={canvas} className="pr-404__gl" aria-hidden="true" />
                <div className="pr-wrap pr-404__inner">
                    <p className="pr-label">Error · 404 nm is not a colour you can see</p>
                    <h1 className="pr-404__title">
                        <span className="pr-404__num" ref={num}>
                            404
                        </span>
                        <span className="pr-sr">Page not found</span>
                    </h1>
                    <p className="pr-404__lede">This page has been refracted out of existence. The light is still on at home.</p>
                    <div className="pr-404__ctas">
                        <Glass as={TLink} tone="ink" to="/" label="Home">
                            <FiArrowLeft aria-hidden="true" /> Back home
                        </Glass>
                        <Glass as={TLink} to={{ pathname: '/', hash: '#work' }} label="Work">
                            See the work <FiArrowRight aria-hidden="true" />
                        </Glass>
                    </div>
                </div>
            </main>
        </Shell>
    );
};

export default NotFound;
