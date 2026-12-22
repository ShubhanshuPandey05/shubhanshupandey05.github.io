import { useEffect, useRef, useState } from 'react';
import { Unit, usePower } from '../Rack';
import { Arrow, Key, Label, Lamp, Meter } from '../controls';
import { copyText, dots, host, pad, reducedMotion, useClock } from '../lib';
import { play } from '../sound';
import { say } from '../store';

/*
 * The transmitter. Type on the liquid crystal, lift the guard, press the button: it opens the
 * visitor's own mail app with the message in it. Nothing is sent from the page, and the
 * button says so.
 */
const LIMIT = 280;

// Roughly what Shubhanshu is doing at this hour in Surat. "Probably" is doing real work here.
const HOURS = [
    [0, 'Probably asleep, so expect an answer in the morning.'],
    [7, 'Probably on the first coffee.'],
    [9, 'Probably at the desk, so this is a good time.'],
    [13, 'Probably at lunch.'],
    [14, 'Probably at the desk, so this is a good time.'],
    [20, 'Probably still at it, off the clock.'],
];
const doing = (h) => [...HOURS].reverse().find(([from]) => h >= from)[1];

const Clock = () => {
    const { h, m } = useClock();
    return (
        <div className="mf-clock">
            <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle className="mf-clock__case" cx="50" cy="50" r="48" />
                <circle className="mf-clock__face" cx="50" cy="50" r="42" />
                {Array.from({ length: 12 }, (_, i) => (
                    <line key={i} x1="50" y1="11" x2="50" y2={i % 3 ? 16 : 20} strokeWidth={i % 3 ? 1.6 : 3.4} transform={`rotate(${i * 30} 50 50)`} />
                ))}
                <line className="mf-clock__hand" x1="50" y1="56" x2="50" y2="28" strokeWidth="5" transform={`rotate(${(h % 12) * 30 + m / 2} 50 50)`} />
                <line className="mf-clock__hand" x1="50" y1="58" x2="50" y2="15" strokeWidth="3.4" transform={`rotate(${m * 6} 50 50)`} />
                <circle className="mf-clock__pin" cx="50" cy="50" r="3.6" />
            </svg>
            <p>
                <b>
                    {pad(h)}:{pad(m)} in Surat
                </b>
                {doing(h)}
            </p>
        </div>
    );
};

const Transmitter = ({ profile, socials }) => {
    const { on } = usePower();
    const [text, setText] = useState('');
    const [open, setOpen] = useState(false);
    const [sending, setSending] = useState(false);
    const meter = useRef(null);
    const button = useRef(null);
    const timers = useRef([]);
    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    const onType = (e) => {
        setText(e.target.value.slice(0, LIMIT));
        meter.current?.kick(3.4);
    };

    const lift = () => {
        play('toggle');
        setOpen((v) => !v);
        if (!open) setTimeout(() => button.current?.focus({ preventScroll: true }), 60);
    };

    const transmit = () => {
        if (sending || !on) return;
        play('transmit');
        setSending(true);
        meter.current?.set(0.94);
        const subject = encodeURIComponent('Message from your portfolio');
        const body = encodeURIComponent(text.trim());
        const go = () => {
            window.location.href = `mailto:${profile.email}?subject=${subject}${body ? `&body=${body}` : ''}`;
        };
        timers.current.push(
            setTimeout(go, reducedMotion() ? 0 : 900),
            setTimeout(() => {
                setSending(false);
                setOpen(false);
                meter.current?.set(0);
            }, 3400)
        );
    };

    const copy = async () => {
        const ok = await copyText(profile.email);
        say(ok ? 'Address copied' : profile.email);
    };

    return (
        <div className="mf-contact__main">
            <div className="mf-contact__say">
                <h2 id="contact-title" className="mf-title">
                    Say something.
                </h2>
                <p className="mf-contact__copy">I’m looking for software and forward-deployed engineering roles. If you have one, or a machine that needs both sides built, press the button.</p>
                <p className="mf-contact__mail">
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </p>
                <div className="mf-contact__keys">
                    <Key onClick={copy}>Copy address</Key>
                    {socials.map((s) => (
                        <Key key={s.url} as="a" tone="black" href={s.url} target="_blank" rel="noreferrer" title={host(s.url)}>
                            {s.platform} <Arrow dir="out" />
                        </Key>
                    ))}
                </div>
                <Clock />
            </div>

            <div className="mf-sender">
                <label className={`mf-lcd ${on ? 'is-on' : ''}`}>
                    <span className="mf-lcd__top">
                        <span>Message</span>
                        <span aria-hidden="true">{dots(pad(LIMIT - text.length, 3))}</span>
                    </span>
                    {sending ? (
                        <span className="mf-lcd__text" role="status">
                            Opening your mail app…
                        </span>
                    ) : (
                        <textarea className="mf-lcd__text" value={text} onChange={onType} maxLength={LIMIT} placeholder="Type here…" rows={4} spellCheck={false} disabled={!on} aria-label="Your message" />
                    )}
                </label>
                <div className="mf-sender__desk">
                    <div className="mf-sender__meter">
                        <Meter ref={meter} label="Output" unit="dB" scale={[-20, -10, -5, 0, 3]} red={0.75} lit={on} />
                    </div>
                    <div className={`mf-guard ${open ? 'is-open' : ''} ${sending ? 'is-sending' : ''}`}>
                        <span className="mf-guard__plate" aria-hidden="true" />
                        <button ref={button} type="button" className="mf-guard__button" onClick={transmit} tabIndex={open ? 0 : -1} aria-hidden={!open} disabled={!on}>
                            <span>
                                {sending ? 'On air' : 'Send'}
                                <small>opens your mail app</small>
                            </span>
                        </button>
                        <button type="button" className="mf-guard__cover" onClick={lift} aria-expanded={open} aria-label={open ? 'Close the guard' : 'Lift the guard over the send button'}>
                            <Label aria-hidden="true">Lift</Label>
                        </button>
                    </div>
                    <Lamp color="amber" on={sending} blink={sending} label="On air" className="mf-sender__lamp" />
                </div>
            </div>
        </div>
    );
};

const Contact = ({ profile, socials }) => (
    <Unit id="contact" model="SP-707" name="Transmitter" finish="signal" u={4} labelledby="contact-title" className="mf-contact" watch={socials.length}>
        <Transmitter profile={profile} socials={socials} />
    </Unit>
);

export default Contact;
