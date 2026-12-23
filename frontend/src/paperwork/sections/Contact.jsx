import { useMemo, useRef, useState } from 'react';
import { FiArrowUpRight, FiCheck, FiCopy, FiSend } from 'react-icons/fi';
import '../css/contact.css';
import Kit from '../kit/Kit';
import Sheet from '../Sheet';
import { TLink } from '../Turn';
import { Cell, External, FormHead, Label } from '../ui';
import { Stamp } from './stamps';
import { NAME, ROLE, copyText, reducedMotion, suratDate, useClock } from '../lib';
import { say, store, useStore } from '../store';

const letter = (email, message, picks) => {
    const lines = ['Hello Shubhanshu,', '', message.trim() || 'We are looking for a software engineer.'];
    if (picks.length) lines.push('', `What the job needs: ${picks.join(', ')}.`);
    return `mailto:${email}?subject=${encodeURIComponent('A job for a software engineer')}&body=${encodeURIComponent(lines.join('\n'))}`;
};

// The mark a post office leaves: town, day and time in a ring, and the waves beside it.
const Postmark = ({ time }) => (
    <svg className="postmark" viewBox="0 0 330 120" aria-hidden="true">
        <defs>
            <path id="pm-top" d="M17 60a43 43 0 0 1 86 0" />
            <path id="pm-low" d="M11 60a49 49 0 0 0 98 0" />
        </defs>
        <g fill="none" stroke="currentColor">
            <circle cx="60" cy="60" r="56" strokeWidth="3" />
            <circle cx="60" cy="60" r="34" strokeWidth="1.6" />
            {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} strokeWidth="2.6" d={`M122 ${28 + i * 16}c14-9 24-9 38 0s24 9 38 0 24-9 38 0 24 9 38 0 24-9 38 0`} />
            ))}
        </g>
        <g fill="currentColor" textAnchor="middle">
            <text fontSize="15" fontWeight="700" letterSpacing="1.5">
                <textPath href="#pm-top" startOffset="50%">
                    SURAT <tspan lang="hi">सूरत</tspan>
                </textPath>
            </text>
            <text fontSize="13.5" fontWeight="700">
                <textPath href="#pm-low" startOffset="50%" lang="gu">
                    સુરત
                </textPath>
            </text>
            <text x="60" y="57" fontSize="13" fontWeight="700">
                {suratDate().slice(0, 6).toUpperCase()}
            </text>
            <text x="60" y="74" fontSize="15" fontWeight="700">
                {time}
            </text>
        </g>
    </svg>
);

/*
 * The last form: write a line, and it goes in an envelope with the stamps torn off earlier.
 * Posting it opens the visitor's own mail program with the letter written; nothing is sent
 * from here.
 */
const Contact = ({ email, socials, groupOf, sheet, order }) => {
    const picks = useStore((s) => s.picks);
    const message = useStore((s) => s.letter);
    const [copied, setCopied] = useState(false);
    const [posted, setPosted] = useState(0);
    const timer = useRef(0);
    const time = useClock();
    // The address has a cell of its own.
    const elsewhere = socials.filter((s) => s.url && !/^mailto:/i.test(s.url));
    const href = useMemo(() => letter(email, message, picks), [email, message, picks]);

    const copy = async () => {
        const ok = await copyText(email);
        say(ok ? 'Email address copied' : `Couldn’t copy. It’s ${email}`);
        if (!ok) return;
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
    };
    const post = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        clearTimeout(timer.current);
        setPosted((n) => n + 1);
        timer.current = setTimeout(
            () => {
                window.location.href = href;
                say('Your mail program has the letter');
            },
            reducedMotion() ? 0 : 900
        );
    };

    return (
        <Sheet id="contact" stock="gold" order={order} hold={10} className="contact" labelledby="contact-title">
            <div className="pw-wrap">
                <div className="form">
                    <FormHead id="contact-title" code="SP‑8" title="Reply" hindi="संपर्क" copy="Gold copy: return to sender" sheet={sheet} />
                    <div className="contact__grid">
                        <Cell className="contact__write">
                            <div className="contact__title" data-in="print">
                                <Kit tight>write to me</Kit>
                            </div>
                            <p className="contact__lead" data-in="rise">
                                I’m open to software and forward-deployed engineering roles. Tell me what is still on paper.
                            </p>
                            <label className="contact__field" data-in="rise">
                                <Label n="12">Message</Label>
                                <textarea className="pw-typed" rows={4} maxLength={600} value={message} onChange={(e) => store.set({ letter: e.target.value })} placeholder="We are looking for a software engineer." />
                            </label>
                            <div className="contact__send" data-in="rise">
                                <a href={href} className="pw-btn" onClick={post}>
                                    <FiSend aria-hidden="true" /> Post it
                                </a>
                                <span className="contact__note">Opens in your own mail program.</span>
                            </div>
                        </Cell>
                        <div className="contact__table">
                            <div className={`envelope ${posted ? 'is-posted' : ''} ${picks.length ? 'has-stamps' : ''}`} key={posted} data-stock="white" data-in={posted ? undefined : 'envelope'}>
                                <p className="envelope__from">
                                    <Label hindi="प्रेषक">From</Label>
                                    <span className="pw-typed">You</span>
                                </p>
                                <address className="envelope__to">
                                    <Label hindi="सेवा में">To</Label>
                                    <span className="pw-typed">
                                        {NAME}
                                        <br />
                                        {ROLE}
                                        <br />
                                        Surat, Gujarat
                                        <br />
                                        India
                                    </span>
                                </address>
                                <div className="envelope__stamps">
                                    {picks.length ? (
                                        picks.slice(-6).map((name, i) => (
                                            <span key={name} style={{ '--i': i, '--r': ((i * 5) % 7) - 3 }}>
                                                <Stamp name={name} group={groupOf(name)} />
                                            </span>
                                        ))
                                    ) : (
                                        <TLink to={{ pathname: '/', hash: '#stack' }} className="envelope__affix">
                                            Affix stamps here <span lang="hi">डाक टिकट</span>
                                        </TLink>
                                    )}
                                </div>
                                <Postmark time={time} />
                            </div>
                        </div>
                    </div>
                    <ul className="contact__direct">
                        <Cell as="li" label="By e-mail" className="contact__mail">
                            <a href={`mailto:${email}`} className="pw-typed">
                                {email}
                            </a>
                            <button type="button" onClick={copy} aria-label="Copy the email address">
                                {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                            </button>
                        </Cell>
                        {elsewhere.map((s) => (
                            <Cell as="li" key={s.platform} label="Or on">
                                <External href={s.url} className="pw-typed">
                                    {s.platform} <FiArrowUpRight aria-hidden="true" />
                                </External>
                            </Cell>
                        ))}
                        <Cell as="li" label="On file">
                            <TLink to="/resume" className="pw-typed">
                                Résumé
                            </TLink>
                        </Cell>
                    </ul>
                </div>
            </div>
        </Sheet>
    );
};

export default Contact;
