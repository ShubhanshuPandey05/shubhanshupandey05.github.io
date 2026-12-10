import { useLayoutEffect, useRef } from 'react';
import { portraitUrl } from '../../ascii/portraits';
import { gsap } from '../motion';
import { Split, useRevealed } from '../type';
import { revealOn, useReveals } from '../reveal';
import { reducedMotion } from '../lib';

const STATS = [
    { key: 'yearsOfExperience', label: 'Years shipping to production' },
    { key: 'projectsCompleted', label: 'Projects shipped' },
    { key: 'technologiesUsed', label: 'Technologies in daily use' },
    { key: 'codeCommits', label: 'Commits this year' },
];

const DIGITS = [...'01234567890123456789'];

/*
 * Rolling digits: every figure spins up through a strip of numbers and lands on its
 * value, one column after another, like an odometer.
 */
const Odometer = ({ value }) => {
    const text = String(value ?? '');
    return (
        <span className="kn-odo">
            <span className="kn-sr">{text}</span>
            <span className="kn-odo__vis" aria-hidden="true">
                {[...text].map((ch, i) =>
                    /\d/.test(ch) ? (
                        <span className="kn-odo__col" key={i} style={{ '--d': Number(ch) }}>
                            <span className="kn-odo__strip">
                                {DIGITS.map((d, k) => (
                                    <span key={k}>{d}</span>
                                ))}
                            </span>
                        </span>
                    ) : (
                        <span className="kn-odo__sym" key={i}>
                            {ch}
                        </span>
                    )
                )}
            </span>
        </span>
    );
};

const About = ({ preface, profile, portrait, n }) => {
    const root = useRef(null);
    const revealed = useRevealed();
    useReveals(root, preface);

    // The portrait steps out of its frame: the panel rises, the cut-out follows, then drifts.
    useLayoutEffect(() => {
        const el = root.current;
        if (!el || !revealed) return undefined;
        const frame = el.querySelector('.kn-about__frame');
        const stats = el.querySelector('.kn-stats');
        const stops = [];
        stops.push(
            revealOn(frame, (f) =>
                gsap
                    .timeline()
                    .fromTo(f.querySelector('.kn-about__panel'), { scaleY: 0 }, { scaleY: 1, duration: 1.3, ease: 'expo.inOut', transformOrigin: '50% 100%' })
                    .fromTo(f.querySelector('.kn-about__cut'), { y: 0, yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.6, ease: 'expo.out' }, 0.45)
                    .fromTo(f.querySelector('.kn-about__tag'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 1)
            )
        );
        stops.push(
            revealOn(stats, (s) => {
                const tl = gsap.timeline();
                s.querySelectorAll('.kn-stat').forEach((stat, i) => {
                    const strips = stat.querySelectorAll('.kn-odo__strip');
                    strips.forEach((strip, j) => {
                        const d = Number(strip.parentElement.style.getPropertyValue('--d')) || 0;
                        tl.fromTo(strip, { y: 0, yPercent: 0 }, { yPercent: -((10 + d) / 20) * 100, duration: 2.2, ease: 'expo.out' }, i * 0.12 + j * 0.09);
                    });
                    tl.fromTo(stat.querySelector('.kn-stat__rule'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut', transformOrigin: '0% 50%' }, i * 0.12);
                    tl.fromTo(stat.querySelector('.kn-stat__label'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, i * 0.12 + 0.3);
                });
                return tl;
            })
        );
        let ctx;
        if (!reducedMotion()) {
            ctx = gsap.context(() => {
                gsap.fromTo(
                    '.kn-about__cut-in',
                    { yPercent: 8 },
                    { yPercent: -8, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } }
                );
            }, el);
        }
        return () => {
            stops.forEach((s) => s());
            ctx?.revert();
        };
    }, [revealed]);

    const paragraphs = preface.paragraphs || [];
    const other = portrait === 'blazer' ? 'sunset' : 'blazer';

    return (
        <section id="about" className="kn-about" ref={root} data-scene="contrast" aria-labelledby="kn-about-title">
            <div className="kn-wrap kn-about__grid">
                <header className="kn-about__head">
                    <p className="kn-label kn-sec-label" data-rv="fade">
                        <span>({n})</span> About
                    </p>
                    <h2 id="kn-about-title" className="kn-about__title" data-rv="chars">
                        <Split by="chars" text="I like systems that keep *moving* when nobody is watching." />
                    </h2>
                </header>

                <figure className="kn-about__frame">
                    <span className="kn-about__panel" aria-hidden="true" />
                    <span className="kn-about__cut">
                        <span className="kn-about__cut-in">
                            <img src={portraitUrl(other)} alt={`Another portrait of ${profile.name}`} loading="lazy" decoding="async" />
                        </span>
                    </span>
                    <figcaption className="kn-about__tag">
                        <span className="kn-label">Based in</span> {profile.location}
                    </figcaption>
                </figure>

                <div className="kn-about__copy">
                    {paragraphs.map((p, i) => (
                        <p key={i} className={i === 0 ? 'kn-about__lede' : ''} data-rv="words">
                            <Split text={p} />
                        </p>
                    ))}
                </div>

                <ul className="kn-stats">
                    {STATS.map((s) => (
                        <li className="kn-stat" key={s.key}>
                            <i className="kn-stat__rule" aria-hidden="true" />
                            <p className="kn-stat__value">
                                <Odometer value={profile.stats?.[s.key] ?? '—'} />
                            </p>
                            <p className="kn-stat__label">{s.label}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default About;
