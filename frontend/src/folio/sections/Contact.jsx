import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiCheck, FiCopy } from 'react-icons/fi';
import Section, { Row } from './Section';
import { copyText, shortUrl } from '../lib';
import { platformName } from '../links';

// One line of the directory: the label in the side column, the value beside it.
const Entry = ({ label, children, className = '' }) => (
    <div className={`fo-row fo-directory__row ${className}`}>
        <dt className="fo-row__side">{label}</dt>
        <dd className="fo-row__main">{children}</dd>
    </div>
);

/*
 * The last section is a plain directory: every way to get in touch, written out in
 * full, so nobody has to hover a link to find out where it goes.
 */
const Contact = ({ email, socials, lookingFor, time }) => {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        if (!(await copyText(email))) {
            window.location.href = `mailto:${email}`;
            return;
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Section id="contact" title="Contact" className="fo-contact">
            <Row side={null} className="fo-contact__lead">
                <p className="fo-contact__ask">Hiring for a software role, or need something built? Email me.</p>
                <p className="fo-contact__note">I’m looking for {lookingFor}. Email is the quickest way to reach me.</p>
            </Row>
            <dl className="fo-directory">
                <Entry label="Email" className="fo-directory__row--email">
                    <a href={`mailto:${email}`} className="fo-link fo-link--big">
                        {email}
                    </a>
                    <button type="button" className="fo-btn fo-btn--small fo-btn--line" onClick={copy} aria-live="polite">
                        {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                        {copied ? 'Copied' : 'Copy'}
                    </button>
                </Entry>
                <Entry label="Résumé">
                    <Link to="/resume" className="fo-link">
                        Read it here, or download the PDF
                    </Link>
                </Entry>
                {socials.map((s) => (
                    <Entry key={s.url} label={platformName(s.platform)}>
                        <a href={s.url} target="_blank" rel="noreferrer" className="fo-link">
                            {shortUrl(s.url)}
                            <FiArrowUpRight aria-hidden="true" />
                        </a>
                    </Entry>
                ))}
                <Entry label="Local time">
                    It’s <time>{time}</time> for me (India Standard Time, UTC+5:30)
                </Entry>
            </dl>
        </Section>
    );
};

export default Contact;
