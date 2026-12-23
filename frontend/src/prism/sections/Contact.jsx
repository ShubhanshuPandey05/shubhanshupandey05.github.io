import { useCallback, useEffect, useRef, useState } from 'react';
import { FiArrowUp, FiArrowUpRight, FiCopy } from 'react-icons/fi';
import { Glass } from '../Shell';
import { Band } from '../ui';
import { useReveals } from '../reveal';
import { scrollTo } from '../motion';
import { useScene } from '../gl/useScene';
import { fluidScene } from '../gl/fluid';
import { measure, paint } from '../gl/text';
import { DISPLAY } from '../fonts';
import { copyText, useClock, useMedia } from '../lib';
import { say } from '../store';

/*
 * Contact. The headline floats on a sheet of light that you can stir with the pointer (or
 * a finger): colour runs through the frame and the letters ripple where it passes. Below
 * it, the ways to get in touch, and the colophon.
 */
const LINES = ['Let’s make', 'light work', 'of it.'];

const Contact = ({ profile, socials, n }) => {
    const root = useRef(null);
    const canvas = useRef(null);
    const lineRefs = useRef([]);
    const narrow = useMedia('(max-width: 720px)');
    const fine = useMedia('(hover: hover) and (pointer: fine)');
    const [painted, setPainted] = useState(false);
    const { time } = useClock();
    useReveals(root, socials);

    const factory = useCallback(
        (el, opts) =>
            fluidScene({
                small: narrow,
                text: (c, w, h, dpr) => {
                    if (!canvas.current || !document.fonts?.check(`700 100px ${DISPLAY}`)) return false;
                    const lines = measure(lineRefs.current, canvas.current);
                    if (!lines.length) return false;
                    paint(lines, w, h, dpr, c);
                    setPainted(true);
                    return true;
                },
            })(el, opts),
        [narrow]
    );
    const [status, handle] = useScene(canvas, factory, { maxDpr: 1.5, key: narrow ? 'n' : 'w' });

    useEffect(() => {
        const refresh = () => {
            handle.current.scene?.refresh?.();
            handle.current.kick();
        };
        let alive = true;
        document.fonts?.load(`700 100px ${DISPLAY}`).then(() => alive && refresh());
        const ro = new ResizeObserver(refresh);
        lineRefs.current.forEach((el) => el && ro.observe(el));
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [handle, status]);

    const copy = async () => {
        const ok = await copyText(profile.email);
        say(ok ? 'Email copied' : profile.email);
    };

    return (
        <section id="contact" ref={root} className="pr-contact" aria-labelledby="contact-title">
            <div className={`pr-contact__stage ${status === 'live' && painted ? 'is-gl' : ''}`}>
                <canvas ref={canvas} className="pr-contact__gl" aria-hidden="true" />
                <div className="pr-wrap pr-contact__inner">
                    <div className="pr-contact__band">
                        <Band id="contact" n={n} label="Contact" />
                    </div>
                    <h2 id="contact-title" className="pr-contact__title">
                        {LINES.map((l, i) => (
                            <span key={l} className="pr-contact__line" ref={(el) => (lineRefs.current[i] = el)}>
                                {l}
                            </span>
                        ))}
                    </h2>
                    <p className="pr-contact__hint" aria-hidden="true">
                        <span className="pr-hero__sun" />
                        {fine ? 'Stir the light: move across it.' : 'Stir the light: swipe sideways across it.'}
                    </p>
                </div>
            </div>
            <div className="pr-wrap pr-contact__body">
                <p className="pr-contact__lede" data-rv="rise">
                    Open to software and forward-deployed engineering roles. Email is the quickest way to reach me.
                </p>
                <div className="pr-contact__ctas" data-rv="rise" style={{ '--d': 1 }}>
                    <Glass as="a" tone="ink" href={`mailto:${profile.email}`}>
                        Write to me <FiArrowUpRight aria-hidden="true" />
                    </Glass>
                    <Glass onClick={copy} aria-label={`Copy ${profile.email}`}>
                        {profile.email} <FiCopy aria-hidden="true" />
                    </Glass>
                </div>
                <ul className="pr-contact__socials" data-rv="kids">
                    {socials.map((s) => (
                        <li key={s.platform}>
                            <a href={s.url} target="_blank" rel="noreferrer">
                                <span>{s.platform}</span>
                                <FiArrowUpRight aria-hidden="true" />
                            </a>
                        </li>
                    ))}
                    <li className="pr-contact__clock">
                        <span>
                            {profile.location} · <time>{time}</time> IST
                        </span>
                    </li>
                </ul>
            </div>
            <footer className="pr-foot">
                <div className="pr-wrap pr-foot__in">
                    <p>
                        © {new Date().getFullYear()} {profile.name}
                    </p>
                    <p className="pr-foot__colophon">Set in Funnel Display, Funnel Sans and Martian Mono. The glass, the light and the fluid are drawn live in WebGL 2.</p>
                    <button type="button" className="pr-foot__top" onClick={() => scrollTo(0)}>
                        Back to the top <FiArrowUp aria-hidden="true" />
                    </button>
                </div>
            </footer>
        </section>
    );
};

export default Contact;
