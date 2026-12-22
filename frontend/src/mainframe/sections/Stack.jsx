import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { skillGroups } from '../../data/content';
import { Unit, usePower } from '../Rack';
import { Key, Knob, Label } from '../controls';
import { projectKey, reducedMotion, skillKey, uniqueSkills } from '../lib';
import { play } from '../sound';
import { TAPE_COLORS } from '../Tape';

/*
 * An annunciator: the wall of engraved windows that tells an operator what is going on. Each
 * window is something Shubhanshu builds with, lit in the colour of its group. The selector
 * lights one group; a project key lights what that project runs on. New lamps flash before
 * they settle, as they do in a control room.
 */
const ORDER = ['Frontend', 'Backend', 'Database', 'DevOps', 'Other', 'Tools'];
const LIGHT = { Frontend: 'amber', Backend: 'green', Database: 'blue', DevOps: 'orange', Other: 'red', Tools: 'white' };
const place = (category) => {
    const i = ORDER.indexOf(category);
    return i < 0 ? ORDER.length : i;
};

const shortName = (p) => (p.stage?.length ? p.stage.map((w) => (w.length > 2 ? w[0] + w.slice(1).toLowerCase() : w)).join(' ') : p.title.split(/\s+/).slice(0, 2).join(' ').replace(/\s*&$/, ''));

const list = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

// How many spare windows it takes to fill the last row, at whatever width the wall has.
const useSpares = (wall, count) => {
    const [spares, setSpares] = useState(0);
    useLayoutEffect(() => {
        const measure = () => {
            const columns = getComputedStyle(wall.current.querySelector('.mf-windows')).gridTemplateColumns.split(' ').length;
            setSpares((columns - (count % columns)) % columns);
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(wall.current);
        return () => ro.disconnect();
    }, [wall, count]);
    return spares;
};

const Annunciator = ({ skills, projects }) => {
    const { on } = usePower();
    const lamps = useMemo(() => uniqueSkills(skills).map((s) => ({ ...s, id: skillKey(s.name) })).sort((a, b) => place(a.category) - place(b.category)), [skills]);
    const groups = useMemo(() => {
        const present = new Set(lamps.map((s) => s.category));
        const known = ORDER.filter((k) => present.has(k)).map((k) => ({ key: k, label: skillGroups.find((g) => g.key === k)?.label || k }));
        const extra = [...present].filter((k) => k && !ORDER.includes(k)).map((k) => ({ key: k, label: k }));
        return [{ key: 'all', label: 'Everything' }, ...known, ...extra];
    }, [lamps]);
    const usage = useMemo(() => {
        const uses = projects.map((p, i) => ({ key: projectKey(p), name: shortName(p), title: p.title, color: TAPE_COLORS[i % TAPE_COLORS.length], ids: new Set((p.techStack || []).map(skillKey)) }));
        // Projects whose stack has no lamp here would light nothing, so they get no key.
        return uses.filter((u) => lamps.some((l) => u.ids.has(l.id)));
    }, [projects, lamps]);

    const [group, setGroup] = useState(0);
    const [tape, setTape] = useState(null);
    const [test, setTest] = useState(false);
    const [near, setNear] = useState(null);
    const [flash, setFlash] = useState(0); // counts selections, so new lamps flash again
    const timer = useRef(0);
    const wall = useRef(null);
    const spares = useSpares(wall, lamps.length);

    const at = Math.min(group, groups.length - 1);
    const project = usage.find((u) => u.key === tape);
    const isLit = (lamp) => (project ? project.ids.has(lamp.id) : groups[at].key === 'all' || lamp.category === groups[at].key);
    const lit = lamps.filter(isLit);

    const pickGroup = (i) => {
        setTape(null);
        setGroup(i);
        setFlash((n) => n + 1);
    };
    const pickTape = (key) => {
        setTape((now) => (now === key ? null : key));
        setFlash((n) => n + 1);
    };
    const lampTest = () => {
        play('horn');
        setTest(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setTest(false), reducedMotion() ? 900 : 1500);
    };
    useEffect(() => () => clearTimeout(timer.current), []);

    const status = near
        ? (() => {
              const used = usage.filter((u) => u.ids.has(near.id)).map((u) => u.name);
              return used.length ? `${near.name}: in use on ${list(used)}` : `${near.name}: ${groups.find((g) => g.key === near.category)?.label || near.category}`;
          })()
        : test
          ? 'Lamp test: every one of them works'
          : project
            ? `${project.title} runs on ${lit.length} of these`
            : groups[at].key === 'all'
              ? `${lamps.length} lamps, all of them lit`
              : `${groups[at].label}: ${lit.length} lit`;

    // Positions around the selector, engraved on the panel; each is a key of its own.
    const sweep = Math.min(236, 46 * (groups.length - 1));

    return (
        <div className="mf-stack__main">
            <div className="mf-stack__side">
                <div>
                    <h2 id="stack-title" className="mf-title">
                        Every lamp works.
                    </h2>
                    <p className="mf-stack__copy">One window for each thing I build with. Pick a group to light it, or a project to see what it runs on.</p>
                </div>
                <div className="mf-rotary" role="group" aria-label="Light a group">
                    <Knob size="l" steps={groups.length} min={0} max={groups.length - 1} sweep={sweep} value={at} onChange={pickGroup} label="Group selector" text={groups[at].label} />
                    {groups.map((g, i) => {
                        const a = -sweep / 2 + (i / (groups.length - 1 || 1)) * sweep;
                        const x = Math.sin((a * Math.PI) / 180);
                        const y = -Math.cos((a * Math.PI) / 180);
                        return (
                            <button
                                key={g.key}
                                type="button"
                                aria-pressed={!project && i === at}
                                className={`mf-rotary__at ${!project && i === at ? 'is-on' : ''}`}
                                style={{ '--x': x.toFixed(4), '--y': y.toFixed(4), '--anchor': x < -0.2 ? '-100%' : x > 0.2 ? '0%' : '-50%' }}
                                data-light={LIGHT[g.key] || 'white'}
                                onClick={() => {
                                    play('detent');
                                    pickGroup(i);
                                }}
                            >
                                {g.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mf-wall" ref={wall}>
                <ul className={`mf-windows ${test ? 'is-test' : ''}`} key={flash} onPointerLeave={() => setNear(null)}>
                    {lamps.map((lamp, i) => {
                        const shining = on && (test || isLit(lamp));
                        return (
                            <li
                                key={lamp.id}
                                className={`mf-window ${shining ? 'is-lit' : ''} ${flash && shining && !test ? 'is-new' : ''}`}
                                data-light={LIGHT[lamp.category] || 'white'}
                                style={{ '--i': i }}
                                onPointerEnter={() => setNear(lamp)}
                            >
                                {/* A word joiner keeps "Multi-tenant" on one line. */}
                                <span>{lamp.name.replace(/-/g, '-\u2060')}</span>
                            </li>
                        );
                    })}
                    {Array.from({ length: spares }, (_, i) => (
                        <li key={`spare-${i}`} className={`mf-window mf-window--spare ${on && test ? 'is-lit' : ''}`} data-light="white" style={{ '--i': lamps.length + i }} aria-hidden="true" />
                    ))}
                </ul>
                <div className="mf-wall__desk">
                    <p className="mf-wall__status" role="status">
                        {on ? status : ''}
                    </p>
                    <Key tone="black" className="mf-wall__test" onClick={lampTest} disabled={!on}>
                        Lamp test
                    </Key>
                </div>
                {usage.length > 0 && (
                    <div className="mf-wall__tapes" role="group" aria-label="Light what a project runs on">
                        <Label aria-hidden="true">Runs on</Label>
                        {usage.map((u) => (
                            <button key={u.key} type="button" aria-pressed={tape === u.key} title={u.title} className={`mf-chip mf-tape--${u.color} ${tape === u.key ? 'is-on' : ''}`} onPointerDown={() => play('key')} onClick={() => pickTape(u.key)}>
                                <i aria-hidden="true" />
                                {u.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const Stack = ({ skills, projects }) => (
    <Unit id="stack" model="SP-505" name="Annunciator" finish="cream" u={4} labelledby="stack-title" className="mf-stack" watch={skills.length + projects.length}>
        <Annunciator skills={skills} projects={projects} />
    </Unit>
);

export default Stack;
