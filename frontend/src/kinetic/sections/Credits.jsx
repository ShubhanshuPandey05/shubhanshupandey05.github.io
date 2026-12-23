import { useLayoutEffect, useRef } from 'react';
import { FiArrowUp, FiArrowUpRight, FiCopy } from 'react-icons/fi';
import { TLink } from '../Cut';
import { MagnetButton } from '../Shell';
import { gsap, scrollTo } from '../motion';
import { Roll, Split } from '../type';
import { useReveals } from '../reveal';
import { useSwell } from '../swell';
import { copyText, reducedMotion, useClock } from '../lib';
import { say } from '../store';

const DOME = 'M0 100 Q50 -4 100 100 Z';
const FLAT = 'M0 100 Q50 100 100 100 Z';

/*
 * The end credits. The violet rises into the page as a dome and flattens as it arrives
 * (the curved section edge from Dennis Snellenberg's site, turned upside down). The
 * headline is set light and swells to black under the pointer; the round button is
 * magnetic, as on Cuberto's. The dock steps aside here (R—K ’26).
 */
const Credits = ({ email, socials, n }) => {
    const root = useRef(null);
    const curve = useRef(null);
    const title = useRef(null);
    const { time } = useClock();
    useReveals(root, email);
    useSwell(title, { cells: '.kn-c', rest: 300, near: 880, radius: 220 });

    useLayoutEffect(() => {
        const el = root.current;
        const path = curve.current;
        if (!el || !path || reducedMotion()) return undefined;
        const tween = gsap.fromTo(
            path,
            { attr: { d: DOME } },
            { attr: { d: FLAT }, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 0.6 } }
        );
        return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
        };
    }, []);

    const copy = async () => {
        const ok = await copyText(email);
        say(ok ? 'Email copied' : email);
    };

    const year = new Date().getFullYear();

    return (
        <section id="contact" className="kn-contact" ref={root} data-scene="violet" data-dock-hide="" aria-labelledby="kn-contact-title">
            <svg className="kn-contact__curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path ref={curve} d={reducedMotion() ? FLAT : DOME} />
            </svg>
            <div className="kn-wrap kn-contact__inner">
                <p className="kn-label kn-sec-label" data-rv="fade">
                    <span>({n})</span> Contact
                </p>
                <h2 id="kn-contact-title" className="kn-contact__title" ref={title} data-rv="chars">
                    <Split by="chars" text="Got something that needs to *move?*" />
                </h2>
                <div className="kn-contact__row">
                    <div className="kn-contact__cta-wrap" data-rv="fade">
                        <MagnetButton as="a" href={`mailto:${email}`} className="kn-contact__cta" strength={0.45}>
                            <span>Get in touch</span>
                            <FiArrowUpRight aria-hidden="true" />
                        </MagnetButton>
                    </div>
                    <div className="kn-contact__lines" data-rv="kids">
                        <p className="kn-contact__lede">
                            I’m looking for software and forward-deployed engineering roles. Tell me what you’re building and I’ll get back to you.
                        </p>
                        <button type="button" className="kn-contact__mail kn-roll-host" onClick={copy}>
                            <Roll>{email}</Roll>
                            <FiCopy aria-hidden="true" />
                            <span className="kn-sr">(copy the address)</span>
                        </button>
                        <ul className="kn-contact__social">
                            {socials.map((s) => (
                                <li key={s.platform}>
                                    <a href={s.url} target="_blank" rel="noreferrer" className="kn-roll-host">
                                        <Roll>{s.platform}</Roll> <FiArrowUpRight aria-hidden="true" />
                                    </a>
                                </li>
                            ))}
                            <li>
                                <TLink to="/resume" className="kn-roll-host">
                                    <Roll>Résumé</Roll> <FiArrowUpRight aria-hidden="true" />
                                </TLink>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
            <footer className="kn-wrap kn-foot">
                <p>© {year} Shubhanshu Pandey</p>
                <p>
                    Surat, India · <time>{time}</time> IST
                </p>
                <p className="kn-foot__colophon">Set in Mona Sans and Fraunces. Moved by GSAP, Lenis and Matter.js.</p>
                <button type="button" className="kn-foot__top kn-roll-host" onClick={() => scrollTo(0)}>
                    <Roll>Back to top</Roll> <FiArrowUp aria-hidden="true" />
                </button>
            </footer>
        </section>
    );
};

export default Credits;
