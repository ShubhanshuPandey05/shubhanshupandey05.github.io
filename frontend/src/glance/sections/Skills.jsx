import Head from './Head';
import { listSentence, mainStack, shortName } from '../lib';

/*
 * The tools as a table: one row per kind of work, the names written out.
 * The main stack (the one the bio names) is set in bold.
 */
const Skills = ({ skills, groups, n }) => {
    const known = new Set(groups.map((g) => g.key));
    const rows = groups
        .map((g) => ({ ...g, items: skills.filter((s) => (known.has(s.category) ? s.category : 'Other') === g.key) }))
        .filter((row) => row.items.length);
    const main = mainStack(skills);
    const isMain = new Set(main);
    const count = skills.length;

    return (
        <section id="skills" className="gl-sec gl-skills" aria-labelledby="skills-title">
            <div className="gl-wrap">
                <Head n={n} q="What do you work with?" id="skills-title" title="The whole stack, from the server to the screen.">
                    <p>
                        Mostly <strong className="gl-strong">{listSentence(main.map(shortName))}</strong>, highlighted below. {count} tools
                        in all, sorted by the job they do.
                    </p>
                </Head>
                <div className="gl-table" role="list">
                    {rows.map((row) => (
                        <div className="gl-table__row" role="listitem" key={row.key}>
                            <div className="gl-table__head">
                                <h3>{row.label}</h3>
                                <p>
                                    {row.items.length} {row.items.length === 1 ? 'tool' : 'tools'}
                                </p>
                            </div>
                            <ul className="gl-table__items">
                                {row.items.map((s) => (
                                    <li key={s._id || s.name} className={isMain.has(s.name) ? 'is-main' : undefined}>
                                        {s.name}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Skills;
