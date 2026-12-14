import { useEffect, useRef } from 'react';
import { gsap } from './motion';
import { finishIntro, revealIntro } from './store';

// Mounted copies of the intro. React's development double mount unmounts it once on
// purpose; only an unmount that sticks may end the intro.
let mounted = 0;

/*
 * First light. The room is dark; a thread of light is drawn across it while a readout
 * counts through the visible spectrum, 380 to 780 nanometres. The thread opens into a
 * full band of colour, and the colours add up, as Newton showed they do, to white light,
 * which becomes the page. Plays once a session, on the home page; any key, click or
 * scroll skips it.
 */
const Intro = () => {
    const root = useRef(null);
    const line = useRef(null);
    const band = useRef(null);
    const white = useRef(null);
    const nm = useRef(null);
    const caption = useRef(null);

    useEffect(() => {
        const el = root.current;
        if (!el) return undefined;
        mounted += 1;
        const dark = !document.documentElement.classList.contains('light');
        const count = { v: 380 };
        let done = false;
        const end = () => {
            if (done) return;
            done = true;
            finishIntro();
        };
        const tl = gsap.timeline({ onComplete: end });
        tl.set(el, { autoAlpha: 1 })
            .fromTo(line.current, { scaleX: 0 }, { scaleX: 1, duration: 1.15, ease: 'pr-sweep' }, 0.25)
            .fromTo(
                count,
                { v: 380 },
                {
                    v: 780,
                    duration: 1.15,
                    ease: 'pr-sweep',
                    onUpdate: () => {
                        if (nm.current) nm.current.textContent = `${Math.round(count.v)} nm`;
                    },
                },
                0.25
            )
            .to(caption.current, { opacity: 1, duration: 0.4 }, 0.3)
            .to(line.current, { scaleY: 70, opacity: 0, duration: 0.6, ease: 'power2.in' }, 1.3)
            .fromTo(band.current, { scaleY: 0.004, opacity: 1 }, { scaleY: 1, duration: 0.65, ease: 'pr-out' }, 1.35)
            .to(caption.current, { opacity: 0, duration: 0.25 }, 1.45)
            .fromTo(white.current, { opacity: 0 }, { opacity: dark ? 0.9 : 1, duration: 0.45, ease: 'power2.in' }, 1.7)
            .set(band.current, { opacity: 0 }, 2.16)
            .add(() => revealIntro(), 2.2)
            .to(el, { autoAlpha: 0, duration: dark ? 0.55 : 0.75, ease: 'power2.out' }, 2.2);

        const skip = () => {
            tl.progress(1);
            end();
        };
        const onKey = (e) => {
            if (e.key === 'Tab') return;
            skip();
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('wheel', skip, { passive: true });
        window.addEventListener('touchmove', skip, { passive: true });
        return () => {
            mounted -= 1;
            tl.kill();
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('wheel', skip);
            window.removeEventListener('touchmove', skip);
            // Gone for good (say, the page changed mid-intro): let the page show itself.
            setTimeout(() => {
                if (!mounted) end();
            }, 0);
        };
    }, []);

    return (
        <div className="pr-intro" ref={root} aria-hidden="true" onClick={() => finishIntro()}>
            <span className="pr-intro__band" ref={band} />
            <span className="pr-intro__line" ref={line} />
            <span className="pr-intro__white" ref={white} />
            <p className="pr-intro__caption" ref={caption}>
                <span ref={nm}>380 nm</span>
                <span>Every colour, added up</span>
            </p>
        </div>
    );
};

export default Intro;
