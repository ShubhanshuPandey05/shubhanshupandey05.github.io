import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiFileText, FiMail } from 'react-icons/fi';
import Copy from '../Copy';
import { lookingFor, useClock } from '../lib';

/*
 * The last section is the second blue band: the email address as the
 * heading, then every other way to reach him.
 */
const Contact = ({ email, socials, preface, n }) => {
    const time = useClock();
    return (
        <section id="contact" className="gl-sec gl-contact" aria-labelledby="contact-title">
            <div className="gl-wrap">
                <p className="gl-head__q">
                    <span className="gl-head__n">{n}</span>
                    How do I reach you?
                </p>
                <h2 id="contact-title" className="gl-contact__title">
                    <a href={`mailto:${email}`}>{email}</a>
                </h2>
                <p className="gl-contact__lede">
                    Email is quickest. {lookingFor(preface)} Tell me what you’re building and I’ll get back to you.
                </p>
                <div className="gl-ctas">
                    <a className="gl-btn gl-btn--white" href={`mailto:${email}`}>
                        <FiMail aria-hidden="true" /> Write an email
                    </a>
                    <Copy text={email} label="Copy address" hint="" className="gl-btn gl-btn--outline-white" />
                    <Link className="gl-btn gl-btn--outline-white" to="/resume">
                        <FiFileText aria-hidden="true" /> Résumé
                    </Link>
                </div>
                <ul className="gl-contact__links">
                    {socials.map((s) => (
                        <li key={s._id || s.platform}>
                            <a href={s.url} target="_blank" rel="noreferrer">
                                <span>{String(s.platform || 'Profile').replace(/^Leet\s*Code$/i, 'LeetCode')}</span>
                                <FiArrowUpRight aria-hidden="true" />
                            </a>
                        </li>
                    ))}
                    <li className="gl-contact__time">
                        <span>
                            It’s <strong>{time}</strong> here (IST, UTC+5:30)
                        </span>
                    </li>
                </ul>
            </div>
        </section>
    );
};

export default Contact;
