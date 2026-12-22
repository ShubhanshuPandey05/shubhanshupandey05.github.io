import { useCallback, useEffect, useRef, useState } from 'react';
import Crt from '../displays/Crt';
import Nixie from '../displays/Nixie';
import Inside from './Inside';
import { Unit } from '../Rack';
import { Key } from '../controls';
import { useSettings } from '../../context/SettingsContext';
import { PORTRAITS, portraitUrl } from '../../ascii/portraits';
import { education } from '../../data/content';
import { roleFrom, softwareFirst } from '../lib';
import { play } from '../sound';
import { scrollToEl } from '../scroll';

const STATS = [
    ['yearsOfExperience', 'Years'],
    ['projectsCompleted', 'Projects'],
    ['technologiesUsed', 'Technologies'],
    ['codeCommits', 'Commits'],
];

const About = ({ profile, preface }) => {
    const { portrait } = useSettings();
    const role = roleFrom(profile.title);
    // The photo chosen in the CMS is on channel 1; the other one is a turn of the knob away.
    const [first] = useState(portrait);
    const photos = [portraitUrl(portrait || first), ...Object.keys(PORTRAITS).filter((k) => k !== (portrait || first)).map(portraitUrl)];

    const [open, setOpen] = useState(false);
    const [opened, setOpened] = useState(false); // what is behind is only built once somebody looks
    const openKey = useRef(null);
    const closeKey = useRef(null);
    const openPanel = () => {
        setOpened(true);
        // Two frames: the inside has to be on the page, shut, before the door can swing.
        requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
        play('breaker');
        const el = document.getElementById('about');
        if (Math.abs(el.getBoundingClientRect().top - 64) > 24) scrollToEl(el);
    };
    const closePanel = useCallback(() => {
        setOpen(false);
        play('lever');
    }, []);
    useEffect(() => {
        if (!open) return undefined;
        closeKey.current?.focus({ preventScroll: true });
        const onKey = (e) => e.key === 'Escape' && closePanel();
        window.addEventListener('keydown', onKey);
        const back = openKey.current;
        return () => {
            window.removeEventListener('keydown', onKey);
            // The face has to stop being inert first.
            requestAnimationFrame(() => back?.focus({ preventScroll: true }));
        };
    }, [open, closePanel]);

    return (
        <Unit
            id="about"
            model="SP-101"
            name="Operator"
            finish="cream"
            u={5}
            labelledby="about-title"
            className="mf-about"
            watch={preface.paragraphs.join('')}
            open={open}
            behind={opened && <Inside open={open} onClose={closePanel} closeRef={closeKey} />}
        >
            <div className="mf-about__main">
                <Crt photos={photos} name={profile.name} role={role} />
                <div className="mf-about__text">
                    <div className="mf-about__title">
                        <h2 id="about-title" className="mf-title">
                            Both sides of the panel.
                        </h2>
                        <Key ref={openKey} tone="yellow" onClick={openPanel} aria-expanded={open}>
                            Open the panel
                        </Key>
                    </div>
                    <div>
                        {preface.paragraphs.map((p, i) => (
                            <p key={i} className="mf-copy">
                                {softwareFirst(p)}
                            </p>
                        ))}
                    </div>
                    <dl className="mf-tally">
                        {STATS.filter(([key]) => profile.stats[key]).map(([key, label]) => (
                            <Nixie key={key} value={profile.stats[key]} label={label} />
                        ))}
                    </dl>
                </div>
            </div>
            <ul className="mf-school">
                {education.map((e) => (
                    <li key={e.school}>
                        <b>{e.school}</b>
                        <span>
                            {e.degree}, {e.years}
                        </span>
                        <small>{e.note}</small>
                    </li>
                ))}
            </ul>
        </Unit>
    );
};

export default About;
