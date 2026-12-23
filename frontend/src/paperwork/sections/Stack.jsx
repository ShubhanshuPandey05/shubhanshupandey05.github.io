import { useMemo } from 'react';
import '../css/stack.css';
import Kit from '../kit/Kit';
import Sheet from '../Sheet';
import { TLink } from '../Turn';
import { Cell, FormHead } from '../ui';
import { Stamp } from './stamps';
import { say, togglePick, useStore } from '../store';

/*
 * The skills as a sheet of stamps. Tear off the ones a job needs: they are kept, and turn up
 * as the postage on the envelope at the end of the pad.
 */
const inGroups = (skills, groups) => {
    const known = new Set(groups.map((g) => g.key));
    const seen = new Set();
    return groups
        .map((g) => ({
            ...g,
            items: skills
                .filter((s) => s.category === g.key || (g.key === 'Other' && !known.has(s.category)))
                .map((s) => String(s.name || '').trim())
                .filter((name) => name && !seen.has(name.toLowerCase()) && seen.add(name.toLowerCase())),
        }))
        .filter((g) => g.items.length);
};

// The word printed in the margin beside each group: short enough for big letters.
const WORDS = { Backend: 'backend', Frontend: 'frontend', Database: 'data', DevOps: 'infra', Tools: 'tools', Other: 'ai + api' };
const word = (g) => WORDS[g.key] || String(g.label).toLowerCase().split(/[^a-z0-9]/)[0];

const Stack = ({ skills, groups, sheet, order }) => {
    const picks = useStore((s) => s.picks);
    const sets = useMemo(() => inGroups(skills, groups), [skills, groups]);
    const all = sets.reduce((n, g) => n + g.items.length, 0);
    const tear = (name) => {
        const on = togglePick(name);
        say(on ? `${name} is on the envelope` : `${name} is back on the sheet`);
    };
    return (
        <Sheet id="stack" stock="pink" order={order} hold={12} className="stack" labelledby="stack-title">
            <div className="pw-wrap">
                <div className="form">
                    <FormHead id="stack-title" code="SP‑6" title="Stamps" hindi="कौशल" copy={`Pink copy: ${all} stamps, one for each skill`} sheet={sheet} />
                    <Cell className="stack__how">
                        <p data-in="rise">
                            Tear off what the job needs.
                            <span>
                                {picks.length ? (
                                    <>
                                        {picks.length} on <TLink to={{ pathname: '/', hash: '#contact' }}>the envelope</TLink> so far.
                                    </>
                                ) : (
                                    'They go on the envelope at the end.'
                                )}
                            </span>
                        </p>
                    </Cell>
                    <div className="stack__sheet">
                        {sets.map((g) => (
                            <section key={g.key} className="stack__set" aria-labelledby={`set-${g.key}`}>
                                <h3 id={`set-${g.key}`} className="stack__word">
                                    <span className="pw-sr">{g.label}</span>
                                    <Kit sr={false} tight data-in="print">
                                        {word(g)}
                                    </Kit>
                                </h3>
                                <ul className="stack__stamps" style={{ '--cols': Math.ceil(g.items.length / 2) }} data-in="stamps">
                                    {g.items.map((name, i) => {
                                        const torn = picks.includes(name);
                                        return (
                                            <li key={name} style={{ '--i': i }}>
                                                <span className="stack__gap" aria-hidden="true">
                                                    {name}
                                                </span>
                                                <button type="button" className={`stack__stamp ${torn ? 'is-torn' : ''}`} style={{ '--r': ((i * 37) % 9) - 4 }} onClick={() => tear(name)} aria-pressed={torn}>
                                                    <Stamp name={name} group={g.key} />
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>
                </div>
            </div>
        </Sheet>
    );
};

export default Stack;
