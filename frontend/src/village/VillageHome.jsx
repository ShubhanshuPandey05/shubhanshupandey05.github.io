import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource/nanum-pen-script/400.css';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/national-park';
import './village.css';
import { useHomeData } from '../data/useHomeData';
import * as content from '../data/content';
import { hud, notes } from './ui/store';
import Hud, { Prompt } from './ui/Hud';
import Journal from './ui/Journal';
import MapView from './ui/MapView';
import Touch from './ui/Touch';
import Life from './ui/Life';
import { slug, useTitle } from './lib';

/*
 * Village: the portfolio as a valley you can walk around. A painted countryside of meadows,
 * rice paddies, a river, ponds, a lake and mountains, with Shubhanshu's house, a workshop
 * for each project, a notice board of jobs, a skills farm and a post box. You can walk,
 * run, swim and fly, ride a bicycle or the red moped, drive a kei truck or a tractor, take
 * a boat or a swan boat out, or go up in the hot-air balloon, in first or third person, finish
 * tasks for achievements, and travel anywhere from the map. The whole portfolio is also
 * one press away as a plain journal (J), and is the page itself where WebGL is missing.
 */
const MOST_PROJECTS = 24;

const unique = (list, by) => {
    const seen = new Set();
    return list.filter((x) => {
        const k = by(x).trim().toLowerCase();
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
    });
};

const withKeys = (projects) => {
    const seen = new Map();
    return projects.map((p) => {
        const base = slug(p.key || p.title) || 'project';
        const n = (seen.get(base) || 0) + 1;
        seen.set(base, n);
        return { ...p, k: n > 1 ? `${base}-${n}` : base };
    });
};

const readSettings = () => {
    const base = { music: 0.55, sfx: 0.8, weather: 'auto', outfit: 'male', sensitivity: 1, invertY: false, quality: null };
    try {
        return { ...base, ...JSON.parse(localStorage.getItem('village_settings_v1') || '{}') };
    } catch {
        return base;
    }
};

const VillageHome = () => {
    const data = useHomeData();
    useTitle();
    const canvasRef = useRef(null);
    const gameRef = useRef(null);
    const [phase, setPhase] = useState('loading'); // loading | ready | play | failed | flat
    const [load, setLoad] = useState({ p: 0, label: 'Getting ready' });
    const [overlay, setOverlay] = useState(null); // { kind: 'journal', tab, focus } | { kind: 'map' }
    const [tasks, setTasks] = useState([]);
    const [mapImage, setMapImage] = useState(null);
    const [mapPlaces, setMapPlaces] = useState([]);
    const [mapRides, setMapRides] = useState([]);
    const [muted, setMuted] = useState(false);
    const [settings, setSettings] = useState(readSettings);
    const [touch] = useState(() => typeof window !== 'undefined' && (matchMedia('(pointer: coarse)').matches || /[?&]touch/.test(window.location.search)));
    const [input, setInput] = useState(null);

    const projects = useMemo(() => withKeys(unique(data.projects, (p) => p.title || '')).slice(0, MOST_PROJECTS), [data.projects]);
    const jobs = useMemo(() => unique(data.experience, (j) => `${j.company} ${j.role} ${j.start}`), [data.experience]);
    const skills = useMemo(() => unique(data.skills, (s) => s.name || ''), [data.skills]);
    const journalData = useMemo(
        () => ({
            profile: { ...data.profile, name: content.profile.name, title: content.role.replace(/^./, (c) => c.toUpperCase()) },
            preface: data.preface,
            projects,
            jobs,
            skills,
            groups: content.skillGroups,
            education: content.education,
            socials: data.socials,
            blogs: data.blogs,
        }),
        [data, projects, jobs, skills]
    );

    const say = useCallback((text) => {
        notes.set((s) => ({ message: text, messageKey: s.messageKey + 1 }));
        clearTimeout(say.t);
        say.t = setTimeout(() => notes.set({ message: null }), 4200);
    }, []);

    const refreshTasks = useCallback(() => {
        if (gameRef.current?.quests) setTasks(gameRef.current.quests.list());
    }, []);

    // Build the game once, when the content has settled (or after a short wait).
    const [first] = useState(data);
    const [late, setLate] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setLate(true), 1300);
        return () => clearTimeout(t);
    }, []);
    const settled = late || data !== first;
    const projectsAtBuild = useRef(null);

    useEffect(() => {
        if (!settled || gameRef.current || phase === 'flat') return undefined;
        let cancelled = false;
        (async () => {
            const { Game, webglAvailable } = await import('./game/Game');
            if (cancelled) return;
            if (!webglAvailable()) {
                window.__villageError = 'WebGL 2 is not available';
                setPhase('flat');
                setOverlay({ kind: 'journal', tab: 'about' });
                return;
            }
            const game = new Game(canvasRef.current, {
                onLoad: (p, label) => setLoad({ p, label }),
                onHud: (s) => hud.set(s),
                onMessage: say,
                onTalk: (line) => {
                    notes.set({ talk: { ...line, key: Date.now() } });
                    clearTimeout(say.talk);
                    say.talk = setTimeout(() => notes.set({ talk: null }), 9000);
                },
                onOpen: ({ kind, place }) => {
                    if (kind === 'map') setOverlay({ kind: 'map' });
                    else if (kind === 'journal') setOverlay({ kind: 'journal', tab: 'about' });
                    else if (kind === 'tasks') setOverlay({ kind: 'journal', tab: 'tasks' });
                    else if (kind === 'escape') setOverlay(null);
                    else if (kind === 'about') setOverlay({ kind: 'journal', tab: 'about' });
                    else if (kind === 'project') setOverlay({ kind: 'journal', tab: 'work', focus: place.key });
                    else if (kind === 'experience') setOverlay({ kind: 'journal', tab: 'experience' });
                    else if (kind === 'skills') setOverlay({ kind: 'journal', tab: 'skills' });
                    else if (kind === 'contact') setOverlay({ kind: 'journal', tab: 'contact' });
                    else if (kind === 'notes') say('The bell rings out across the valley. Shubhanshu’s notes are on the Notes page, from the Contact tab.');
                    refreshTasks();
                },
                onAchievement: (task, n, total) => {
                    const key = Date.now() + Math.random();
                    notes.set((s) => ({ toasts: [...s.toasts, { key, id: task.id, title: task.title, n, total }] }));
                    setTimeout(() => notes.set((s) => ({ toasts: s.toasts.filter((t) => t.key !== key) })), 5200);
                    refreshTasks();
                },
                onView: (v) => hud.set({ view: v }),
                onReload: () => window.location.reload(),
                onLost: () => setPhase('failed'),
            });
            gameRef.current = game;
            if (/[?&]debug/.test(window.location.search)) window.__village = game;
            projectsAtBuild.current = projects;
            try {
                await game.init(projects);
            } catch (err) {
                console.error('The valley could not be built:', err);
                window.__villageError = `${err?.message || err}\n${err?.stack || ''}`;
                if (!cancelled) {
                    setPhase('flat');
                    setOverlay({ kind: 'journal', tab: 'about' });
                }
                return;
            }
            if (cancelled) return;
            const s = readSettings();
            game.audio.setVolume('music', s.music);
            game.audio.setVolume('sfx', s.sfx);
            game.weather.set(s.weather);
            game.setOutfit(s.outfit === 'anime' ? 'male' : s.outfit);
            game.input.sensitivity = s.sensitivity;
            game.input.invertY = s.invertY;
            setInput(game.input);
            setMapImage(game.mapImage);
            setMapPlaces(placesForMap(game));
            setTasks(game.quests.list());
            setPhase('ready');
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settled]);

    useEffect(
        () => () => {
            gameRef.current?.dispose();
            gameRef.current = null;
        },
        []
    );

    // Names on the workshop boards follow the CMS if it answers after the valley is built.
    useEffect(() => {
        const g = gameRef.current;
        if (g?.village && projectsAtBuild.current && projectsAtBuild.current !== projects) {
            g.village.setProjects(projects);
            projectsAtBuild.current = projects;
            setMapPlaces(placesForMap(g));
        }
    }, [projects, phase]);

    // Pause the world while a page of the journal or the map is open.
    useEffect(() => {
        const g = gameRef.current;
        if (!g || !g.input) return;
        g.setPaused(!!overlay);
    }, [overlay]);

    // Where the vehicles are now, each time the map opens.
    const mapOpen = overlay?.kind === 'map';
    useEffect(() => {
        if (mapOpen) setMapRides(gameRef.current?.ridesForMap?.() || []);
    }, [mapOpen]);

    // Keep tasks fresh while playing.
    useEffect(() => {
        if (phase !== 'play') return undefined;
        const id = setInterval(refreshTasks, 1500);
        return () => clearInterval(id);
    }, [phase, refreshTasks]);

    // Keys that work while the journal is open.
    useEffect(() => {
        const onKey = (e) => {
            if (!overlay || overlay.kind !== 'journal') return;
            if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
            if (e.key === 'j' || e.key === 'J') setOverlay(null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [overlay]);

    const start = () => {
        const g = gameRef.current;
        if (!g || phase !== 'ready') return;
        g.start(touch);
        setPhase('play');
        setOverlay(null);
        setTimeout(() => g.input && (g.input.enabled = true), 0);
    };

    const onSetting = (key, value) => {
        const g = gameRef.current;
        if (key === 'reset') {
            g?.quests.reset();
            g?.cranes.forEach((c) => (c.visible = true));
            refreshTasks();
            say('Tasks start again');
            return;
        }
        const next = { ...settings, [key]: value };
        setSettings(next);
        try {
            localStorage.setItem('village_settings_v1', JSON.stringify(next));
        } catch {
            /* fine */
        }
        if (!g) return;
        if (key === 'music' || key === 'sfx') g.audio.setVolume(key, value);
        if (key === 'weather') g.weather.set(value);
        if (key === 'outfit') g.setOutfit(value);
        if (key === 'sensitivity') g.input.sensitivity = value;
        if (key === 'invertY') g.input.invertY = value;
        if (key === 'quality') g.setQuality(value);
    };

    const openThing = (kind, tab) => setOverlay(kind === 'map' ? { kind: 'map' } : { kind: 'journal', tab: tab || 'about' });
    const teleport = (x, z, face) => {
        gameRef.current?.teleport(x, z, face);
        setOverlay(null);
    };
    const toggleMute = () => {
        const m = !muted;
        setMuted(m);
        gameRef.current?.audio.setMuted(m);
    };

    const flat = phase === 'flat';
    const tier = gameRef.current?.tierName;
    const currentSettings = { ...settings, quality: settings.quality || tier || 'medium' };

    return (
        <div className={`vl-root ${phase === 'play' ? 'is-playing' : ''} ${flat ? 'is-flat' : ''}`}>
            {!flat && <canvas className="vl-canvas" ref={canvasRef} aria-label="The valley, in 3D" />}
            <div className="vl-rays" aria-hidden="true" />

            {(phase === 'loading' || phase === 'ready') && (
                <div className="vl-start">
                    <div className="vl-start__card">
                        <p className="vl-hand">a valley you can walk around</p>
                        <h1 className="vl-title">
                            {content.profile.firstName} <span>{content.profile.lastName}</span>
                        </h1>
                        <p className="vl-role">Software engineer · {data.profile.location}</p>
                        <p className="vl-pitch">I build and run software end to end: web and mobile apps, APIs and voice AI agents. Walk into the village to see the work, or read it straight away.</p>
                        <div className="vl-who" role="radiogroup" aria-label="Play as">
                            <span>Play as</span>
                            {[
                                ['male', 'Man'],
                                ['female', 'Woman'],
                            ].map(([k, label]) => {
                                const on = (settings.outfit === 'anime' ? 'male' : settings.outfit) === k;
                                return (
                                    <button key={k} type="button" role="radio" aria-checked={on} className={`vl-who__opt ${on ? 'is-on' : ''}`} onClick={() => onSetting('outfit', k)}>
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="vl-row">
                            <button type="button" className="vl-btn vl-btn--red vl-btn--big" onClick={start} disabled={phase !== 'ready'}>
                                {phase === 'ready' ? 'Start exploring' : `${load.label}… ${Math.round(load.p * 100)}%`}
                            </button>
                            <button type="button" className="vl-btn vl-btn--big" onClick={() => setOverlay({ kind: 'journal', tab: 'about' })}>
                                Read the portfolio
                            </button>
                        </div>
                        {phase === 'loading' && (
                            <div className="vl-load" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(load.p * 100)}>
                                <span style={{ width: `${load.p * 100}%` }} />
                            </div>
                        )}
                        <p className="vl-start__keys">
                            {touch
                                ? 'Left thumb to walk, drag on the right to look. Soft music and the sounds of the valley start when you do.'
                                : 'WASD to walk, Space to jump (twice to fly), E to use things, M for the map. Soft music and the sounds of the valley start when you do.'}{' '}
                            <Link to="/resume">Résumé</Link>
                        </p>
                    </div>
                </div>
            )}

            {phase === 'play' && mapImage && (
                <Hud
                    image={mapImage}
                    tasks={tasks}
                    muted={muted}
                    onMute={toggleMute}
                    onOpen={openThing}
                    onView={() => gameRef.current?.toggleView()}
                    onAct={() => gameRef.current?.input.press('act')}
                    touch={touch}
                    profile={journalData.profile}
                />
            )}
            {phase === 'play' && touch && !overlay && <Touch input={input} />}
            {phase === 'play' && !overlay && <Life game={gameRef.current} touch={touch} />}
            {phase === 'play' && touch && !overlay && (
                <div className="vl-touchprompt">
                    <Prompt onAct={() => gameRef.current?.input.press('act')} touch />
                </div>
            )}

            {phase === 'failed' && (
                <div className="vl-start">
                    <div className="vl-start__card">
                        <h1 className="vl-title">The valley needs a moment</h1>
                        <p className="vl-pitch">Your device paused the 3D view. Reloading brings it back, or the portfolio can be read as it is.</p>
                        <div className="vl-row">
                            <button type="button" className="vl-btn vl-btn--red" onClick={() => window.location.reload()}>
                                Reload
                            </button>
                            <button type="button" className="vl-btn" onClick={() => setOverlay({ kind: 'journal', tab: 'about' })}>
                                Read the portfolio
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Journal
                open={overlay?.kind === 'journal' || flat}
                standalone={flat}
                tab={overlay?.tab || 'about'}
                focus={overlay?.focus}
                data={journalData}
                tasks={tasks}
                settings={currentSettings}
                onSetting={onSetting}
                onTab={(t) => setOverlay({ kind: 'journal', tab: t })}
                onClose={() => setOverlay(null)}
                say={say}
            />
            {flat && typeof window !== 'undefined' && /[?&]debug/.test(window.location.search) && <pre className="vl-debug">{window.__villageError}</pre>}
            <MapView open={overlay?.kind === 'map'} image={mapImage} places={mapPlaces} rides={mapRides} onTeleport={teleport} onClose={() => setOverlay(null)} />
        </div>
    );
};

// The places listed on the map, with where to arrive.
const placesForMap = (game) => {
    const out = [];
    const short = { home: 'Home', board: 'Notice board', post: 'Post box', skills: 'Skills farm', shrine: 'Shrine', summit: 'Summit', dock: 'Dock' };
    for (const p of game.places) {
        if (p.kind === 'vending') continue;
        const tone = p.kind === 'project' ? 'blue' : p.kind === 'summit' || p.kind === 'notes' ? 'red' : 'green';
        out.push({ id: p.id, label: p.label, short: short[p.id] || p.label, minor: p.kind === 'project' || ['home', 'board', 'post'].includes(p.id), x: p.x, z: p.z, tone, face: p.hx != null ? { x: p.hx, z: p.hz } : null });
    }
    out.push({ id: 'square', label: 'Village square', short: 'Village', x: 0, z: 2, tone: 'green', label_only: true });
    const shops = game.places.filter((p) => p.kind === 'project');
    if (shops.length) out.push({ id: 'workshops', label: 'The workshops', short: 'Workshops', x: shops.reduce((a, p) => a + p.x, 0) / shops.length, z: shops.reduce((a, p) => a + p.z, 0) / shops.length - 8, tone: 'blue', label_only: true });
    const L = game.layoutInfo();
    out.push({ id: 'lake', label: 'Island in Mirror lake', short: 'Island', x: L.lake.island.x, z: L.lake.island.z, tone: 'plain' });
    out.push({ id: 'paddies', label: 'Rice paddies', short: 'Paddies', x: 78, z: 104, tone: 'plain' });
    out.push({ id: 'wheat', label: 'Wheat field', short: 'Wheat', x: 207, z: 84, tone: 'plain' });
    out.push({ id: 'bridge', label: 'Red bridge', short: 'Red bridge', x: L.bridges[0].x + L.bridges[0].ax * 14, z: L.bridges[0].z + L.bridges[0].az * 14, tone: 'plain' });
    out.push({ id: 'willow', label: 'Willow pond', short: 'Pond', x: L.ponds[1].x + 30, z: L.ponds[1].z, tone: 'plain' });
    return out;
};

export default VillageHome;
