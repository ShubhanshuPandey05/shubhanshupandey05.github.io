import { FiArrowUpRight, FiCopy } from 'react-icons/fi';
import { Block, Pop, Stop, Tag } from '../ui';
import { TLink } from '../Wipe';
import { copyText, useClock } from '../lib';
import { say } from '../store';

/* What every driver asks. */
const Contact = ({ profile, socials }) => {
    const time = useClock();
    const copy = async () => say((await copyText(profile.email)) ? 'Email copied' : profile.email);
    return (
        <Stop id="contact" anchor="contact" aria-labelledby="contact-title">
            <Tag data-skip="2">For hire</Tag>
            <h2 id="contact-title" className="rk-title rk-title--big">
                <Pop>Where to?</Pop>
            </h2>
            <p className="rk-lede">I’m open to software and forward-deployed engineering roles. Tell me where you’re headed, and I’ll tell you how I’d get us there.</p>
            <div className="rk-row">
                <Block as="a" tone="red" href={`mailto:${profile.email}`}>
                    Write to me
                </Block>
                <Block tone="paper" onClick={copy} aria-label={`Copy ${profile.email}`} className="rk-mail">
                    <span data-skip="3">{profile.email}</span> <FiCopy aria-hidden="true" />
                </Block>
            </div>
            <ul className="rk-links">
                {socials.map((s) => (
                    <li key={s.platform}>
                        <a href={s.url} target="_blank" rel="noreferrer">
                            {s.platform} <FiArrowUpRight aria-hidden="true" />
                        </a>
                    </li>
                ))}
                <li>
                    <TLink to="/resume">Résumé</TLink>
                </li>
            </ul>
            <p className="rk-clock" data-skip="1">
                {profile.location}, where it is <time>{time}</time>
            </p>
        </Stop>
    );
};

export default Contact;
