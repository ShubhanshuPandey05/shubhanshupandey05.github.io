import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUp, FiArrowUpRight, FiCheck, FiCopy, FiGithub, FiLink, FiLinkedin, FiMail, FiTwitter } from 'react-icons/fi';
import { SiLeetcode } from 'react-icons/si';
import { Isobath, SectionHead } from './Head';
import { role } from '../../data/content';
import { isobaths } from '../art/contours';
import { FLOOR, ZONES, fmtInt, fmtPressure, fmtTemp, reducedMotion, useSeen } from '../lib';

const ICONS = [
    [/github/i, FiGithub],
    [/linkedin/i, FiLinkedin],
    [/leetcode/i, SiLeetcode],
    [/twitter|^x$/i, FiTwitter],
    [/mail/i, FiMail],
];
const iconFor = (platform) => ICONS.find(([re]) => re.test(platform || ''))?.[1] || FiLink;

// The floor in cross-section: rolling sediment, then the trench, with a cable laid along it.
const FLOOR_PATH =
    'M0 210 C 120 196 210 222 330 206 S 520 176 640 192 S 820 214 900 222 C 960 230 990 262 1012 300 L 1032 318 L 1054 296 C 1080 254 1110 226 1170 214 S 1330 188 1420 200 S 1560 214 1600 206 L 1600 340 L 0 340 Z';
const CABLE_PATH =
    'M-10 204 C 120 191 210 216 330 200 S 520 170 640 186 S 820 208 900 216 C 960 224 992 258 1013 293 C 1022 307 1044 306 1052 291 C 1078 248 1110 220 1170 208 S 1330 182 1420 194 S 1560 208 1610 200';

const Seabed = () => {
    const lines = useMemo(() => isobaths({ seed: 11, width: 1600, height: 340, cell: 16, levels: 11 }), []);
    return (
        <svg className="fx-seabed" viewBox="0 0 1600 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id="fx-floor-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" style={{ stopColor: 'var(--fx-floor-1)' }} />
                    <stop offset="1" style={{ stopColor: 'var(--fx-floor-2)' }} />
                </linearGradient>
                <linearGradient id="fx-chart-fade-ramp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0" />
                    <stop offset="0.45" stopColor="#fff" stopOpacity="1" />
                </linearGradient>
                <mask id="fx-chart-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="340">
                    <rect width="1600" height="340" fill="url(#fx-chart-fade-ramp)" />
                </mask>
                <filter id="fx-cable-glow" x="-5%" y="-50%" width="110%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="b" />
                    <feMerge>
                        <feMergeNode in="b" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
            <g className="fx-seabed__chart" mask="url(#fx-chart-fade)">
                {lines.map((l) => (
                    <path key={l.key} d={l.d} className={l.major ? 'is-major' : ''} />
                ))}
            </g>
            <path d={FLOOR_PATH} fill="url(#fx-floor-fill)" className="fx-seabed__floor" />
            <path d={CABLE_PATH} className="fx-seabed__cable" />
            <path d={CABLE_PATH} className="fx-seabed__core" />
            {!reducedMotion() && <path d={CABLE_PATH} pathLength="1000" className="fx-seabed__pulse" filter="url(#fx-cable-glow)" />}
            <g className="fx-seabed__deep">
                <path d="M1032 318 V 134" />
                <circle cx="1032" cy="318" r="3.5" />
                <text x="1022" y="146">
                    Challenger Deep
                </text>
                <text x="1022" y="164" className="fx-num">
                    {fmtInt(FLOOR)} m
                </text>
            </g>
        </svg>
    );
};

const Contact = ({ email, socials, n, depth }) => {
    const [copied, setCopied] = useState(false);
    const [ref, seen] = useSeen();

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch {
            window.location.href = `mailto:${email}`;
        }
    };

    const resurface = () => {
        window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
        document.getElementById('fx-name')?.focus?.({ preventScroll: true });
    };

    return (
        <section id="contact" className="fx-sec fx-floor" data-depth={depth} aria-labelledby="contact-title">
            <Isobath zone={{ ...ZONES[4], from: depth }} />
            <div className={`fx-wrap fx-reveal ${seen ? 'is-seen' : ''}`} ref={ref}>
                <SectionHead id="contact" n={n} label="Contact" title="You’ve reached the bottom.">
                    <p className="fx-floor__readout fx-num" aria-label="Conditions at the floor">
                        <span>{fmtInt(FLOOR)} m</span>
                        <span>{fmtPressure(FLOOR)}</span>
                        <span>{fmtTemp(FLOOR)}</span>
                        <span>No sunlight</span>
                    </p>
                    <p>
                        Hiring a software engineer, or need something built? Write to me. Almost all of the internet’s traffic
                        between continents runs through cables like the one below, lying on the sea floor. Your email might, too.
                    </p>
                </SectionHead>

                <div className={`fx-signal ${copied ? 'is-sent' : ''}`}>
                    <a className="fx-signal__email" href={`mailto:${email}`}>
                        <FiMail aria-hidden="true" />
                        <span>{email}</span>
                    </a>
                    <button type="button" className="fx-signal__copy" onClick={copy} aria-live="polite">
                        {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                        {copied ? 'Copied' : 'Copy address'}
                    </button>
                </div>

                <ul className="fx-socials">
                    {socials.map((s) => {
                        const Icon = iconFor(s.platform);
                        return (
                            <li key={s._id || s.platform}>
                                <a href={s.url} target="_blank" rel="noreferrer">
                                    <Icon aria-hidden="true" />
                                    {s.platform}
                                    <FiArrowUpRight aria-hidden="true" className="fx-socials__arrow" />
                                </a>
                            </li>
                        );
                    })}
                    <li>
                        <Link to="/resume">
                            <FiArrowUpRight aria-hidden="true" />
                            Résumé
                        </Link>
                    </li>
                </ul>
            </div>

            <Seabed />

            <footer className="fx-footer">
                <div className="fx-wrap fx-footer__row">
                    <p>
                        © {new Date().getFullYear()} Shubhanshu Pandey
                        <span>{role} in Surat, India</span>
                    </p>
                    <button type="button" className="fx-btn fx-btn--line fx-footer__up" onClick={resurface}>
                        Back to the surface <FiArrowUp aria-hidden="true" />
                    </button>
                </div>
                <p className="fx-wrap fx-footer__note">
                    Zones and depths after NOAA; the gauge’s pressure, temperature and light are approximate. Every iceberg on this site is
                    generated from a seed, so it’s the same one each visit.
                </p>
            </footer>
        </section>
    );
};

export default Contact;
