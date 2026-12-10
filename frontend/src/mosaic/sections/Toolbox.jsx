import SectionHead from './Head';
import { iconFor } from '../icons';
import { useSeen } from '../lib';

/*
 * The stack as a Swiss table: one row per kind of work, each tool with its mark.
 */
const Toolbox = ({ skills, groups, n }) => {
    const [ref, seen] = useSeen();
    const known = new Set(groups.map((g) => g.key));
    const rows = groups
        .map((g) => ({ ...g, items: skills.filter((s) => (known.has(s.category) ? s.category : 'Other') === g.key) }))
        .filter((row) => row.items.length);

    return (
        <section id="toolbox" className="mo-sec mo-toolbox" aria-labelledby="toolbox-title">
            <div className="mo-wrap">
                <SectionHead
                    n={n}
                    label="Toolbox"
                    titleId="toolbox-title"
                    title="The stack, sorted by the job it does."
                    aside={<p className="mo-label mo-label--meta">{skills.length} tools</p>}
                />
                <div className={`mo-table mo-rise ${seen ? 'is-seen' : ''}`} ref={ref}>
                    {rows.map((row, i) => (
                        <div className="mo-table__row" key={row.key} style={{ '--i': i }}>
                            <div className="mo-table__head">
                                <span className="mo-table__no">{String(i + 1).padStart(2, '0')}</span>
                                <h3>{row.label}</h3>
                                {row.note && <p>{row.note}</p>}
                            </div>
                            <ul className="mo-table__tools">
                                {row.items.map((s) => {
                                    const Icon = iconFor(s.name);
                                    return (
                                        <li key={s._id || s.name} className="mo-tool">
                                            <Icon aria-hidden="true" />
                                            {s.name}
                                        </li>
                                    );
                                })}
                            </ul>
                            <span className="mo-table__count" aria-hidden="true">
                                {row.items.length}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Toolbox;
