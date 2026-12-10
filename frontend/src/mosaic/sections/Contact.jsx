import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiCheck, FiCopy } from 'react-icons/fi';
import { SiGithub, SiLeetcode } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import Sticker from '../Sticker';
import { copyText, say, useClock, useSeen } from '../lib';

const ICONS = { github: SiGithub, linkedin: FaLinkedinIn, leetcode: SiLeetcode };
const iconOf = (platform = '') => ICONS[Object.keys(ICONS).find((k) => platform.toLowerCase().includes(k))] || FiArrowUpRight;

/*
 * The last tile is the loudest: the whole contact card in the accent colour.
 */
const Contact = ({ email, socials, n, lede }) => {
    const { time } = useClock();
    const [copied, setCopied] = useState(false);
    const [ref, seen] = useSeen();
    const copy = async () => {
        const ok = await copyText(email);
        say(ok ? 'Email address copied' : `Couldn’t copy. It’s ${email}`);
        if (!ok) return;
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <section id="contact" className="mo-sec mo-contact-sec" aria-labelledby="contact-title">
            <div className="mo-wrap">
                <div className={`mo-contact mo-rise ${seen ? 'is-seen' : ''}`} ref={ref}>
                    <div className="mo-tile__head">
                        <span className="mo-label">({n}) Contact</span>
                        <span className="mo-label mo-label--meta">Surat · {time} IST</span>
                    </div>
                    <Sticker text="SAY HELLO ✦ OPEN TO WORK ✦" arrow="sw" className="mo-sticker--contact" />
                    <h2 id="contact-title" className="mo-contact__title">
                        Got a backend that needs <em>building?</em>
                    </h2>
                    <div className="mo-contact__grid">
                        <p className="mo-contact__lede">{lede}</p>
                        <div className="mo-contact__mail">
                            <a href={`mailto:${email}`} className="mo-contact__email">
                                {email}
                            </a>
                            <button type="button" className="mo-btn mo-btn--ink" onClick={copy}>
                                {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                                {copied ? 'Copied' : 'Copy'}
                            </button>
                        </div>
                    </div>
                    <ul className="mo-contact__links">
                        {socials.map((s) => {
                            const Icon = iconOf(s.platform);
                            return (
                                <li key={s.platform}>
                                    <a href={s.url} target="_blank" rel="noreferrer" className="mo-pill">
                                        <Icon aria-hidden="true" /> {s.platform} <FiArrowUpRight aria-hidden="true" className="mo-pill__go" />
                                    </a>
                                </li>
                            );
                        })}
                        <li>
                            <Link to="/resume" className="mo-pill">
                                Résumé <FiArrowUpRight aria-hidden="true" className="mo-pill__go" />
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </section>
    );
};

export default Contact;
