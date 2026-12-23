import { useEffect, useMemo, useState } from 'react';
import { Bits, Pop, Stop, Tag } from '../ui';
import { stage } from '../stage';
import { useStore } from '../store';

/*
 * Skills, on Uttarayan: the January day when all of Gujarat is on its roofs flying kites.
 * Every kite carries one name. Choosing a group pulls its kites in and lets the others
 * climb; the names are always here as text too.
 */
const Stack = ({ skills, groups }) => {
    const [group, setGroup] = useState(null);
    const world = useStore((s) => s.world);
    const list = useMemo(() => {
        const keys = [...new Set(skills.map((s) => s.category))];
        const known = groups.filter((g) => keys.includes(g.key));
        const rest = keys.filter((k) => !groups.some((g) => g.key === k)).map((k) => ({ key: k, label: k || 'More' }));
        return [...known, ...rest].map((g) => ({ ...g, names: skills.filter((s) => s.category === g.key).map((s) => s.name) }));
    }, [skills, groups]);

    useEffect(() => {
        const place = stage.place('stack');
        if (!place?.kites) return;
        place.kites.filter(group);
        if (stage.world?.state.still) {
            place.settle?.();
            stage.redraw();
        }
    }, [group, world]);

    const lift = (name) => stage.place('stack')?.kites?.lift(name);
    const chosen = list.find((g) => g.key === group);

    return (
        <Stop id="stack" anchor="stack" aria-labelledby="stack-title">
            <Tag tone="rani" data-skip="1">
                What I work with
            </Tag>
            <h2 id="stack-title" className="rk-title rk-title--kites">
                <Pop>Every kite is a skill</Pop>
            </h2>
            <div data-few="2">
                <p className="rk-lede">
                    <Bits>In January the whole of Surat climbs onto its roofs to fly kites. These are mine. Pull in one group at a time.</Bits>
                </p>
            </div>
            <div className="rk-kites" role="group" aria-label="Groups of skills">
                <button type="button" aria-pressed={!group} onClick={() => setGroup(null)}>
                    All <span>{skills.length}</span>
                </button>
                {list.map((g) => (
                    <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(group === g.key ? null : g.key)}>
                        {g.label} <span>{g.names.length}</span>
                    </button>
                ))}
            </div>
            <div className="rk-kites__names" aria-live="polite" data-spare>
                {chosen ? (
                    <p key={chosen.key} onPointerLeave={() => lift(null)}>
                        {chosen.names.map((n, i) => (
                            <span key={n} onPointerEnter={() => lift(n)}>
                                {n}
                                {i < chosen.names.length - 1 ? ', ' : ''}
                            </span>
                        ))}
                    </p>
                ) : (
                    <dl className="rk-sr">
                        {list.map((g) => (
                            <div key={g.key}>
                                <dt>{g.label}</dt>
                                <dd>{g.names.join(', ')}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </Stop>
    );
};

export default Stack;
