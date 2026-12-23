import { useLayoutEffect, useRef, useState } from 'react';
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi';
import { portraitUrl } from '../../ascii/portraits';
import { TLink } from '../Cut';
import { MagnetButton } from '../Shell';
import { Roll, Split, useRevealed } from '../type';
import { gsap } from '../motion';
import { useSwell } from '../swell';
import { reducedMotion, useClock } from '../lib';
import { store } from '../store';
import Marquee from './Marquee';

const FIRST_SENTENCE = /^[^.!?]+[.!?]/;

/*
 * A type sandwich: the first name, set wide and heavy across the whole screen, sits
 * behind the portrait; the last name, in an italic serif, sits in front of it. The name
 * opens like an accordion on the width and weight axes, then swells thinner wherever the
 * pointer goes. On the way out the layers part at different speeds.
 */
const Hero = ({ profile, preface, portrait, ticker }) => {
    const root = useRef(null);
    const first = useRef(null);
    const ruler = useRef(null);
    const revealed = useRevealed();
    const [settled, setSettled] = useState(false);
    const [fromIntro] = useState(() => store.get().intro);
    const { time } = useClock();

    const firstName = (profile.firstName || profile.name.split(' ')[0] || '').toUpperCase();
    const lastName = profile.lastName || profile.name.split(' ').slice(1).join(' ');
    const intro = preface.paragraphs?.[0]?.match(FIRST_SENTENCE)?.[0] || 'I’m a software engineer who ships production systems end to end.';

    // The first name always fills the width, whatever the screen and the font's state.
    useLayoutEffect(() => {
        const box = first.current;
        const rule = ruler.current;
        const host = root.current;
        if (!box || !rule || !host) return undefined;
        let width = -1;
        const fit = (force) => {
            const avail = box.clientWidth;
            if (!force && avail === width) return;
            width = avail;
            rule.style.fontSize = '100px';
            const w = rule.getBoundingClientRect().width;
            // Set on the section: the surname is sized from it too.
            if (w > 0) host.style.setProperty('--fit', `${(((100 * avail) / w) * 0.995).toFixed(2)}px`);
        };
        fit(true);
        let alive = true;
        document.fonts?.ready.then(() => alive && fit(true));
        const ro = new ResizeObserver(() => fit(false));
        ro.observe(host);
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [firstName]);

    // The entrance, once the intro (or a page cut) lets the page show itself.
    useLayoutEffect(() => {
        const el = root.current;
        if (!el || !revealed || reducedMotion()) return undefined;
        const glyphs = el.querySelectorAll('.kn-hero__g');
        const lastChars = el.querySelectorAll('.kn-hero__last .kn-c__in');
        const fades = el.querySelectorAll('[data-hero-fade]');
        const frame = el.querySelector('.kn-hero__portrait');
        const photo = frame.querySelector('img');
        const band = el.querySelector('.kn-hero__band');
        const wd = parseFloat(getComputedStyle(el).getPropertyValue('--kn-name-wd')) || 125;
        const tl = gsap.timeline({
            onComplete: () => {
                el.classList.add('is-in');
                gsap.set([...glyphs, ...lastChars, ...fades, frame, photo, band], { clearProps: 'transform,opacity,visibility,clipPath' });
                gsap.set(glyphs, { clearProps: '--wd,--wg' });
                setSettled(true);
            },
        });
        tl.fromTo(
            glyphs,
            { y: 0, yPercent: 104, '--wd': wd < 100 ? 125 : 75, '--wg': 200 },
            { yPercent: 0, '--wd': wd, '--wg': 860, duration: 1.7, ease: 'expo.out', stagger: { each: 0.055, from: 'center' } },
            0
        );
        if (fromIntro) {
            tl.fromTo(photo, { scale: 1.08 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0);
        } else {
            tl.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0.05).fromTo(
                photo,
                { scale: 1.2 },
                { scale: 1, duration: 2, ease: 'expo.out' },
                0.15
            );
        }
        tl.fromTo(lastChars, { y: 0, yPercent: 118, rotate: 10 }, { yPercent: 0, rotate: 0, duration: 1.4, ease: 'expo.out', stagger: 0.05 }, 0.5)
            .fromTo(fades, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.07 }, 0.7)
            .fromTo(band, { yPercent: 100 }, { yPercent: 0, duration: 1.3, ease: 'expo.out' }, 0.8);
        return () => tl.kill();
    }, [revealed, fromIntro]);

    // On the way out, the layers separate: name slow, portrait steady, surname fast.
    useLayoutEffect(() => {
        const el = root.current;
        if (!el || reducedMotion()) return undefined;
        const mm = gsap.matchMedia();
        mm.add(
            '(min-width: 900px)',
            () => {
                gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
                    .to('.kn-hero__first', { yPercent: 60 }, 0)
                    .to('.kn-hero__portrait-in', { yPercent: -8, scale: 0.94 }, 0)
                    .to('.kn-hero__last', { yPercent: -140, xPercent: -6 }, 0)
                    .to('[data-hero-drift]', { y: -90, opacity: 0 }, 0);
            },
            el
        );
        // Phones read the intro below the portrait, so only the poster above it moves.
        mm.add(
            '(max-width: 899px)',
            () => {
                gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${window.innerHeight}`, scrub: true } })
                    .to('.kn-hero__first', { yPercent: 40 }, 0)
                    .to('.kn-hero__portrait-in', { yPercent: -6, scale: 0.95 }, 0);
            },
            el
        );
        return () => mm.revert();
    }, []);

    useSwell(first, { cells: '.kn-hero__ch', rest: 860, near: 220, radius: 320, ready: settled });

    return (
        <section className={`kn-hero ${fromIntro ? 'from-intro' : ''}`} ref={root} data-scene="base" aria-labelledby="kn-hero-title">
            <div className="kn-hero__meta" data-hero-drift="">
                <p className="kn-hero__role" data-hero-fade="">
                    {profile.title} <span aria-hidden="true">/</span> {profile.location}
                </p>
                <p className="kn-hero__status" data-hero-fade="">
                    <i className="kn-pulse" aria-hidden="true" /> Open to engineering roles
                </p>
            </div>

            <h1 id="kn-hero-title" className="kn-hero__title">
                <span className="kn-sr">
                    {profile.name}, {profile.title.toLowerCase()}
                </span>
                <span className="kn-hero__first" ref={first} aria-hidden="true" data-cursor="-hide">
                    {[...firstName].map((ch, i) => (
                        <span className="kn-hero__ch" key={i}>
                            <span className="kn-hero__g">{ch}</span>
                        </span>
                    ))}
                </span>
                <span className="kn-hero__last" aria-hidden="true">
                    <Split by="chars" text={lastName} />
                </span>
            </h1>
            <span className="kn-hero__ruler" ref={ruler} aria-hidden="true">
                {firstName}
            </span>

            <figure className="kn-hero__portrait" data-kn-iris="">
                <span className="kn-hero__portrait-in">
                    <img src={portraitUrl(portrait)} alt={`Portrait of ${profile.name}`} fetchPriority="high" decoding="async" />
                </span>
            </figure>

            <div className="kn-hero__foot" data-hero-drift="">
                <p className="kn-hero__intro" data-hero-fade="">
                    {intro}
                </p>
                <div className="kn-hero__ctas" data-hero-fade="">
                    <MagnetButton as={TLink} to={{ pathname: '/', hash: '#work' }} className="kn-btn kn-btn--accent" strength={0.3}>
                        See the work <FiArrowDown aria-hidden="true" />
                    </MagnetButton>
                    <TLink to="/resume" className="kn-link kn-roll-host">
                        <Roll>Résumé</Roll> <FiArrowUpRight aria-hidden="true" />
                    </TLink>
                </div>
                <p className="kn-hero__clock" data-hero-fade="">
                    <span className="kn-label">Local time</span>
                    <span>
                        Surat, India · <time>{time}</time> IST
                    </span>
                </p>
                <p className="kn-hero__cue" data-hero-fade="" aria-hidden="true">
                    <span>Scroll</span>
                    <i />
                </p>
            </div>

            <div className="kn-hero__band">
                <Marquee items={ticker} />
            </div>
        </section>
    );
};

export default Hero;
