import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiCopy, FiGithub, FiX, FiCheck, FiMail } from 'react-icons/fi';
import { TaskIcon } from './icons';

/*
 * The journal: the whole portfolio as a booklet you can open at any time (J), and the
 * page each place in the valley opens to. Everything a recruiter needs is here in plain
 * HTML, readable without playing: who he is, the work, the jobs, the tools, how to reach
 * him, and the résumé.
 */
const TABS = [
    ['about', 'About'],
    ['work', 'Work'],
    ['experience', 'Experience'],
    ['skills', 'Skills'],
    ['contact', 'Contact'],
    ['tasks', 'Tasks'],
    ['settings', 'Settings'],
];

const plain = (s = '') => s.replace(/\*/g, '');
const host = (url) => {
    try {
        return new URL(url).host.replace(/^www\./, '');
    } catch {
        return '';
    }
};

const About = ({ profile, preface, education, onTab }) => (
    <section className="vl-sec">
        <p className="vl-hand">The house on the square</p>
        <h2 className="vl-h2">{profile.name}</h2>
        <p className="vl-role">
            {profile.title} · {profile.location}
        </p>
        <p className="vl-lede">{plain(preface.statement)}</p>
        {preface.paragraphs.map((p) => (
            <p key={p.slice(0, 30)}>{p}</p>
        ))}
        {profile.stats && (
            <dl className="vl-stats">
                {profile.stats.yearsOfExperience != null && (
                    <div>
                        <dt>Years building</dt>
                        <dd>{profile.stats.yearsOfExperience}</dd>
                    </div>
                )}
                {profile.stats.projectsCompleted != null && (
                    <div>
                        <dt>Projects shipped</dt>
                        <dd>{profile.stats.projectsCompleted}</dd>
                    </div>
                )}
                {profile.stats.technologiesUsed != null && (
                    <div>
                        <dt>Tools in use</dt>
                        <dd>{profile.stats.technologiesUsed}</dd>
                    </div>
                )}
            </dl>
        )}
        {education?.length > 0 && (
            <>
                <h3 className="vl-h3">School</h3>
                <ul className="vl-plain">
                    {education.map((e) => (
                        <li key={e.school}>
                            <strong>{e.school}</strong> · {e.degree}
                            {e.years ? ` · ${e.years}` : ''}
                            {e.note && <span className="vl-muted"> {e.note}</span>}
                        </li>
                    ))}
                </ul>
            </>
        )}
        <div className="vl-row">
            <button type="button" className="vl-btn vl-btn--red" onClick={() => onTab('work')}>
                See the work
            </button>
            <Link className="vl-btn" to="/resume">
                Résumé
            </Link>
        </div>
    </section>
);

const Project = ({ p, open, onToggle }) => {
    const ref = useRef(null);
    useEffect(() => {
        if (open) ref.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, [open]);
    return (
        <li className={`vl-project ${open ? 'is-open' : ''}`} ref={ref}>
            <button type="button" className="vl-project__head" onClick={onToggle} aria-expanded={open}>
                <span className="vl-project__kicker">{[p.kicker, p.year].filter(Boolean).join(' · ')}</span>
                <span className="vl-project__title">{p.title}</span>
                <span className="vl-project__deck">{p.deck}</span>
            </button>
            {open && (
                <div className="vl-project__body">
                    {p.body?.map((b) => (
                        <p key={b.slice(0, 30)}>{b}</p>
                    ))}
                    {p.techStack?.length > 0 && (
                        <ul className="vl-tags" aria-label="Built with">
                            {p.techStack.map((t) => (
                                <li key={t}>{t}</li>
                            ))}
                        </ul>
                    )}
                    <div className="vl-row">
                        {p.liveUrl && (
                            <a className="vl-btn vl-btn--red" href={p.liveUrl} target="_blank" rel="noreferrer">
                                Open {host(p.liveUrl) || 'the live site'} <FiArrowUpRight aria-hidden="true" />
                            </a>
                        )}
                        {p.githubUrl && (
                            <a className="vl-btn" href={p.githubUrl} target="_blank" rel="noreferrer">
                                <FiGithub aria-hidden="true" /> Source
                            </a>
                        )}
                    </div>
                </div>
            )}
        </li>
    );
};

const Work = ({ projects, focus }) => {
    const [open, setOpen] = useState(focus || projects[0]?.k);
    useEffect(() => {
        if (focus) setOpen(focus);
    }, [focus]);
    return (
        <section className="vl-sec">
            <p className="vl-hand">The workshops on the east road</p>
            <h2 className="vl-h2">Work</h2>
            <p className="vl-lede">Every one of these is deployed and in use. Live links and source are one press away.</p>
            <ul className="vl-projects">
                {projects.map((p) => (
                    <Project key={p.k} p={p} open={open === p.k} onToggle={() => setOpen(open === p.k ? null : p.k)} />
                ))}
            </ul>
        </section>
    );
};

const Experience = ({ jobs }) => (
    <section className="vl-sec">
        <p className="vl-hand">Pinned to the notice board</p>
        <h2 className="vl-h2">Experience</h2>
        <ol className="vl-jobs">
            {jobs.map((j) => (
                <li key={`${j.company}-${j.start}`} className="vl-job">
                    <div className="vl-job__when">
                        {j.start}
                        {j.end ? ` – ${j.end}` : ''}
                    </div>
                    <h3 className="vl-h3">
                        {j.role} <span className="vl-muted">at</span> {j.company}
                    </h3>
                    {j.place && <p className="vl-muted">{j.place}</p>}
                    {j.summary && <p>{j.summary}</p>}
                    {j.points?.length > 0 && (
                        <ul className="vl-points">
                            {j.points.map((pt) => (
                                <li key={pt.slice(0, 40)}>{pt}</li>
                            ))}
                        </ul>
                    )}
                    {j.tags?.length > 0 && (
                        <ul className="vl-tags">
                            {j.tags.map((t) => (
                                <li key={t}>{t}</li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
        </ol>
    </section>
);

const Skills = ({ skills, groups }) => {
    const byGroup = groups
        .map((g) => ({ ...g, items: skills.filter((s) => (s.category || 'Other') === g.key) }))
        .filter((g) => g.items.length);
    const known = new Set(groups.map((g) => g.key));
    const rest = skills.filter((s) => !known.has(s.category || 'Other'));
    if (rest.length) byGroup.push({ key: 'more', label: 'More', note: '', items: rest });
    return (
        <section className="vl-sec">
            <p className="vl-hand">In the shed by the skills farm</p>
            <h2 className="vl-h2">Skills</h2>
            <p className="vl-lede">The tools he works with every week, row by row.</p>
            <div className="vl-groups">
                {byGroup.map((g) => (
                    <div key={g.key} className="vl-group">
                        <h3 className="vl-h3">{g.label}</h3>
                        {g.note && <p className="vl-muted">{g.note}</p>}
                        <ul className="vl-tags">
                            {g.items.map((s) => (
                                <li key={s.name}>{s.name}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    );
};

const Contact = ({ profile, socials, blogs, say }) => {
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(profile.email);
            say('Email address copied');
        } catch {
            say(profile.email);
        }
    };
    return (
        <section className="vl-sec">
            <p className="vl-hand">The red post box</p>
            <h2 className="vl-h2">Write to him</h2>
            <p className="vl-lede">He’s open to software and forward-deployed engineering roles, and to contract work. A letter reaches him the same day.</p>
            <div className="vl-row">
                <a className="vl-btn vl-btn--red" href={`mailto:${profile.email}`}>
                    <FiMail aria-hidden="true" /> {profile.email}
                </a>
                <button type="button" className="vl-btn" onClick={copy} aria-label={`Copy ${profile.email}`}>
                    <FiCopy aria-hidden="true" /> Copy
                </button>
            </div>
            <ul className="vl-links">
                {socials.map((s) => (
                    <li key={s.platform}>
                        <a href={s.url} target="_blank" rel="noreferrer">
                            {s.platform} <FiArrowUpRight aria-hidden="true" />
                        </a>
                    </li>
                ))}
                <li>
                    <Link to="/resume">Résumé</Link>
                </li>
                {blogs.length > 0 && (
                    <li>
                        <Link to="/blog">Notes</Link>
                    </li>
                )}
            </ul>
        </section>
    );
};

const Tasks = ({ tasks }) => {
    const done = tasks.filter((t) => t.done).length;
    const groups = ['Portfolio', 'Explore', 'Village life'];
    const titles = { Portfolio: 'Meet Shubhanshu', Explore: 'Explore', 'Village life': 'Village life' };
    return (
        <section className="vl-sec">
            <p className="vl-hand">Things to do in the valley</p>
            <h2 className="vl-h2">Tasks and achievements</h2>
            <div className="vl-progress" role="progressbar" aria-valuemin={0} aria-valuemax={tasks.length} aria-valuenow={done}>
                <span style={{ width: `${(done / tasks.length) * 100}%` }} />
            </div>
            <p className="vl-muted">
                {done} of {tasks.length} done. Finished tasks are your achievements, kept in this browser.
            </p>
            {groups.map((g) => (
                <div key={g}>
                    <h3 className="vl-h3">{titles[g] || g}</h3>
                    <ul className="vl-tasks">
                        {tasks
                            .filter((t) => t.group === g)
                            .map((t) => (
                                <li key={t.id} className={t.done ? 'is-done' : ''}>
                                    <span className="vl-badge" aria-hidden="true">
                                        {t.done ? <FiCheck /> : <TaskIcon id={t.id} />}
                                    </span>
                                    <span>
                                        <strong>{t.title}</strong>
                                        <span className="vl-muted">
                                            {t.done ? ' Done' : t.goal > 1 ? ` ${Math.floor(t.count)}${t.unit ? ' ' + t.unit : ''} of ${t.goal}${t.unit ? ' ' + t.unit : ''}. ${t.hint}` : ` ${t.hint}`}
                                        </span>
                                    </span>
                                </li>
                            ))}
                    </ul>
                </div>
            ))}
        </section>
    );
};

const Settings = ({ settings, onSetting }) => (
    <section className="vl-sec">
        <h2 className="vl-h2">Settings</h2>
        <div className="vl-settings">
            <label>
                <span>Music</span>
                <input type="range" min="0" max="1" step="0.05" value={settings.music} onChange={(e) => onSetting('music', Number(e.target.value))} />
            </label>
            <label>
                <span>Sounds of the valley</span>
                <input type="range" min="0" max="1" step="0.05" value={settings.sfx} onChange={(e) => onSetting('sfx', Number(e.target.value))} />
            </label>
            <label>
                <span>Weather</span>
                <select value={settings.weather} onChange={(e) => onSetting('weather', e.target.value)}>
                    <option value="auto">Changes by itself</option>
                    <option value="clear">Always fair</option>
                    <option value="breezy">Breezy</option>
                    <option value="rain">Rain</option>
                </select>
            </label>
            <label>
                <span>Character</span>
                <select value={settings.outfit === 'anime' ? 'male' : settings.outfit || 'male'} onChange={(e) => onSetting('outfit', e.target.value)}>
                    <option value="male">Man</option>
                    <option value="female">Woman</option>
                    <option value="simple">Simple (lighter to load)</option>
                </select>
            </label>
            <label>
                <span>Graphics</span>
                <select value={settings.quality} onChange={(e) => onSetting('quality', e.target.value)}>
                    <option value="low">Light (phones, older laptops)</option>
                    <option value="medium">Balanced</option>
                    <option value="high">Rich (a good graphics card)</option>
                </select>
            </label>
            <label>
                <span>Mouse sensitivity</span>
                <input type="range" min="0.3" max="2" step="0.05" value={settings.sensitivity} onChange={(e) => onSetting('sensitivity', Number(e.target.value))} />
            </label>
            <label className="vl-check">
                <input type="checkbox" checked={settings.invertY} onChange={(e) => onSetting('invertY', e.target.checked)} />
                <span>Invert looking up and down</span>
            </label>
            <button type="button" className="vl-btn" onClick={() => onSetting('reset', true)}>
                Start the tasks again
            </button>
        </div>
        <p className="vl-muted vl-small">
            How real it is: you fall at the real 9.81 m/s², can’t climb slopes steeper than about 45°, float when the water is deep, and the truck has engine, drag, tyre grip that runs out and suspension on each wheel. Flying, of course, is the one thing that isn’t real. Grass, trees and water move with one shared wind, worked out from a noise field rather than simulated air; grass you walk through stays pressed down and springs back over a few seconds. People move with clips from Quaternius’s free Universal Animation Library (CC0), fitted to each character: walking, jogging and sprinting blend by speed, feet stay planted where they land and follow the slope, and the body leans into turns. Animals, flying, hoeing, sweeping and fishing are posed by code. Hair and clothes swing with spring physics. The characters are VRoid models by Nathan Turner, TronSpectra, Hime11, owo, Tim and the VRoid Project, used with their permission. All music and sound, footsteps included, is made in your browser as it plays.
        </p>
        <p className="vl-muted vl-small">
            The other rides: a bicycle goes as fast as your legs’ power allows against the tyres, the air and the slope, and leans into a turn by as much as the turn needs; the moped has a small engine and three gears; the tractor’s governed diesel pulls through mud that bogs a truck down; the swan boats are pedalled; and the hot-air balloon flies on real buoyancy, since hot air is lighter, with no way to steer, so you climb or sink to find a wind that blows your way.
        </p>
    </section>
);

const Journal = ({ open, tab, focus, data, tasks, settings, onSetting, onTab, onClose, say, standalone }) => {
    const panel = useRef(null);
    useEffect(() => {
        if (!open) return undefined;
        panel.current?.focus();
        const onKey = (e) => {
            if (e.key === 'Escape' && !standalone) onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose, standalone]);
    if (!open) return null;
    const { profile, preface, projects, jobs, skills, groups, education, socials, blogs } = data;
    const tabs = standalone ? TABS.filter(([k]) => k !== 'tasks' && k !== 'settings') : TABS;
    return (
        <div className={`vl-journal ${standalone ? 'vl-journal--page' : ''}`} role="dialog" aria-modal={!standalone} aria-label="Portfolio">
            {!standalone && <button type="button" className="vl-scrim" aria-label="Close" onClick={onClose} />}
            <div className="vl-journal__book" ref={panel} tabIndex={-1}>
                <header className="vl-journal__top">
                    <nav className="vl-tabs" aria-label="Sections">
                        {tabs.map(([k, label]) => (
                            <button key={k} type="button" className={tab === k ? 'is-on' : ''} aria-current={tab === k ? 'page' : undefined} onClick={() => onTab(k)}>
                                {label}
                            </button>
                        ))}
                    </nav>
                    {!standalone && (
                        <button type="button" className="vl-icon" onClick={onClose} aria-label="Close the journal">
                            <FiX />
                        </button>
                    )}
                </header>
                <div className="vl-journal__page">
                    {tab === 'about' && <About profile={profile} preface={preface} education={education} onTab={onTab} />}
                    {tab === 'work' && <Work projects={projects} focus={focus} />}
                    {tab === 'experience' && <Experience jobs={jobs} />}
                    {tab === 'skills' && <Skills skills={skills} groups={groups} />}
                    {tab === 'contact' && <Contact profile={profile} socials={socials} blogs={blogs} say={say} />}
                    {tab === 'tasks' && <Tasks tasks={tasks} />}
                    {tab === 'settings' && <Settings settings={settings} onSetting={onSetting} />}
                </div>
            </div>
        </div>
    );
};

export default Journal;
