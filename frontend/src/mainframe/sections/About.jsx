import { useState } from 'react';
import Crt from '../displays/Crt';
import Nixie from '../displays/Nixie';
import { Unit } from '../Rack';
import { useSettings } from '../../context/SettingsContext';
import { PORTRAITS, portraitUrl } from '../../ascii/portraits';
import { education } from '../../data/content';
import { roleFrom, softwareFirst } from '../lib';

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

    return (
        <Unit id="about" model="SP-101" name="Operator" finish="cream" u={5} labelledby="about-title" className="mf-about" watch={preface.paragraphs.join('')}>
            <div className="mf-about__main">
                <Crt photos={photos} name={profile.name} role={role} />
                <div className="mf-about__text">
                    <h2 id="about-title" className="mf-title">
                        Both sides of the panel.
                    </h2>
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
