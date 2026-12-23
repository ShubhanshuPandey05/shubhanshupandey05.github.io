import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Shell from './Shell';
import Hud from './Hud';
import Intro from './Intro';
import FlatPlanet from './FlatPlanet';
import Hero from './sections/Hero';
import About from './sections/About';
import Work from './sections/Work';
import Experience from './sections/Experience';
import Stack from './sections/Stack';
import Notes from './sections/Notes';
import Contact from './sections/Contact';
import Round from './sections/Round';
import CaseSheet from './sections/CaseSheet';
import MoreSheet from './sections/MoreSheet';
import { useHashScroll } from './hash';
import { wipeTo } from './Wipe';
import { PROJECT_HASH, ROLE, useTitle, withKeys } from './lib';
import { stage } from './stage';
import { store, useStore } from './store';
import { useHomeData } from '../data/useHomeData';
import { useSettings } from '../context/SettingsContext';
import { portraitUrl } from '../ascii/portraits';
import * as content from '../data/content';

/*
 * Rickshaw: a portfolio you ride through. A small lacquered planet, one place on it for
 * everything there is to tell, and an auto-rickshaw that goes round as you scroll.
 * README.md lists whose ideas it borrows and how it is put together.
 */
const MOST_PROJECTS = 24;
const MOST_JOBS = 12;

const unique = (list, by) => {
    const seen = new Set();
    return list.filter((x) => {
        const k = by(x).trim().toLowerCase();
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
    });
};

const RickshawHome = () => {
    const data = useHomeData();
    const { portrait } = useSettings();
    const navigate = useNavigate();
    const root = useRef(null);
    const skyRef = useRef(null);
    const hostRef = useRef(null);
    const probe = useRef(null);
    const intro = useStore((s) => s.intro);
    const world = useStore((s) => s.world);
    const [more, setMore] = useState(null);
    useTitle();

    const projects = useMemo(() => withKeys(unique(data.projects, (p) => p.title || '')).slice(0, MOST_PROJECTS), [data.projects]);
    const jobs = useMemo(() => unique(data.experience, (j) => `${j.company} ${j.role} ${j.start}`).slice(0, MOST_JOBS), [data.experience]);
    const skills = useMemo(() => unique(data.skills, (s) => s.name || ''), [data.skills]);
    const { profile, preface, socials, blogs } = data;
    const { education, skillGroups } = content;

    const openCase = useCallback((k) => navigate({ hash: `${PROJECT_HASH}${k}` }, { state: { rk: 'keep' } }), [navigate]);
    const closeMore = useCallback(() => setMore(null), []);

    // A press on a building: go in.
    const enter = useCallback(
        (id) => {
            const [kind, rest] = id.split(':');
            if (kind === 'project') openCase(rest);
            else if (kind === 'job') setMore({ job: Number(rest) });
            else if (kind === 'notes') wipeTo('/blog', 'Notes', navigate);
            else stage.honk();
        },
        [openCase, navigate]
    );
    const visit = useCallback((id) => stage.drive(false, id.startsWith('project:') ? () => openCase(id.slice(8)) : null), [openCase]);

    const pressed = useRef(null);
    useEffect(() => {
        pressed.current = enter;
    }, [enter]);

    useLayoutEffect(() => {
        stage.mount({ root: root.current, host: hostRef.current, sky: skyRef.current, probe: probe.current }, { open: (id) => pressed.current?.(id) });
        return () => stage.unmount();
    }, []);
    useHashScroll();

    // The planet is made from the live content if that comes quickly, from the curated copy
    // if it does not, and again if the two turn out to differ.
    const [first] = useState(data);
    const [late, setLate] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setLate(true), 1300);
        return () => clearTimeout(timer);
    }, []);
    const settled = late || data !== first;
    const planet = useMemo(
        () => ({
            name: profile.firstName,
            last: profile.lastName,
            title: ROLE,
            city: profile.location,
            portrait: portraitUrl(portrait),
            stats: [
                [profile.stats?.yearsOfExperience, 'years building'],
                [profile.stats?.projectsCompleted, 'projects shipped'],
                [profile.stats?.technologiesUsed, 'tools in the box'],
            ]
                .filter(([v]) => v != null)
                .map(([value, label]) => ({ value: String(value), label })),
            projects: projects.map((p) => ({ id: p.k, key: p.key || null, title: p.title })),
            jobs: jobs.map(({ company, place, start, end }) => ({ company, place, start, end })),
            education: education.map(({ school, degree }) => ({ school, degree })),
            skills: skills.map(({ name, category }) => ({ name, category })),
            notes: blogs.length > 0 ? 1 : 0,
        }),
        [profile, portrait, projects, jobs, skills, blogs.length, education]
    );
    useEffect(() => {
        if (settled) stage.load(planet);
    }, [settled, planet]);
    useEffect(() => stage.remeasure(), [data]);
    useEffect(() => store.set({ contact: { email: profile.email, socials } }), [profile.email, socials]);

    const places = useMemo(
        () => [
            { id: 'home', label: 'Shubhanshu Pandey', verb: 'Stop here' },
            { id: 'about', label: 'Meet your driver', verb: 'Stop here' },
            ...projects.map((p) => ({ id: `project:${p.k}`, label: p.title, verb: 'Look inside' })),
            ...jobs.map((j, i) => ({ id: `job:${i}`, label: j.company, verb: 'Stop here' })),
            ...(education.length ? [{ id: 'school', label: 'School days', verb: 'Stop here' }] : []),
            { id: 'stack', label: 'Every kite is a skill', verb: 'Stop here' },
            ...(blogs.length ? [{ id: 'notes', label: 'Notes over chai', verb: 'Stop here' }] : []),
            { id: 'contact', label: 'Where to?', verb: 'Stop here' },
            { id: 'end', label: 'The whole planet' },
        ],
        [projects, jobs, blogs.length, education.length]
    );

    return (
        <Shell home>
            <canvas className="rk-sky" ref={skyRef} aria-hidden="true" />
            <span className="rk-probe" ref={probe} aria-hidden="true" />
            <main id="main" className="rk-main" ref={root}>
                <Hero profile={profile} />
                <About profile={profile} preface={preface} onMore={() => setMore({ about: true })} />
                <Work projects={projects} onOpen={openCase} />
                <Experience jobs={jobs} education={education} onMore={(job) => setMore({ job })} />
                <Stack skills={skills} groups={skillGroups} />
                {blogs.length > 0 && <Notes blogs={blogs} />}
                <Contact profile={profile} socials={socials} />
                <Round profile={profile} />
            </main>
            <div className={`rk-world ${world === 'ready' ? 'is-ready' : ''}`} ref={hostRef}>
                {world === 'flat' && <FlatPlanet />}
            </div>
            <Hud places={places} onVisit={visit} />
            <CaseSheet projects={projects} />
            <MoreSheet more={more} jobs={jobs} preface={preface} onClose={closeMore} />
            {intro && <Intro />}
        </Shell>
    );
};

export default RickshawHome;
