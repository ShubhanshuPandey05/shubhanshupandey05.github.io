import { useState } from 'react';
import { DIRECT } from '../../utils/visitors';

const plural = (n) => `${n.toLocaleString()} visitor${n === 1 ? '' : 's'}`;

// The step between grid lines: 1, 2, 5, 10, 20, 50… so there are never more than four.
const stepFor = (most) => {
    const rough = Math.max(most, 4) / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    return [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough);
};

const Tooltip = ({ column, title, style }) => {
    const sources = Object.entries(column.sources).sort((a, b) => b[1] - a[1]);
    return (
        <div className="cms-chart__tip" style={style} aria-hidden="true">
            <span>{title}</span>
            <strong>{plural(column.visitors)}</strong>
            {sources.slice(0, 5).map(([name, visitors]) => (
                <p key={name}>
                    <i className={name === DIRECT ? 'is-direct' : 'is-known'} />
                    {name}
                    <b>{visitors.toLocaleString()}</b>
                </p>
            ))}
            {sources.length > 5 && <p>and {sources.length - 5} more</p>}
        </div>
    );
};

/*
 * Visitors per day (or month) as stacked columns. Without `selected` a column splits into
 * known sources and direct; with it, into that source and everyone else.
 */
const VisitorsChart = ({ columns, monthly, selected }) => {
    const [active, setActive] = useState(null);

    const most = Math.max(...columns.map((c) => c.visitors));
    const step = stepFor(most);
    const top = Math.max(1, Math.ceil(most / step)) * step;
    const lines = Array.from({ length: top / step + 1 }, (_, i) => i * step);
    // About seven dates fit under the chart; today always gets one.
    const every = Math.ceil(columns.length / 7);

    const date = (column, long) =>
        column.date.toLocaleDateString(
            undefined,
            monthly
                ? { month: long ? 'long' : 'short', year: long || column.date.getMonth() === 0 ? 'numeric' : undefined }
                : { day: 'numeric', month: 'short', weekday: long ? 'short' : undefined }
        );

    const parts = (column) => {
        const direct = column.sources[DIRECT] || 0;
        if (!selected) return [['is-direct', direct], ['is-known', column.visitors - direct]];
        const own = column.sources[selected] || 0;
        return [['is-rest', column.visitors - own], [selected === DIRECT ? 'is-direct' : 'is-known', own]];
    };

    const onKeyDown = (e) => {
        const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!move) return;
        e.preventDefault();
        setActive((i) => Math.min(columns.length - 1, Math.max(0, (i ?? columns.length) + move)));
    };

    // A range with fewer columns can leave the pointer on one that is gone.
    const shown = columns[active];
    // The tooltip sits beside the column, on the side with more room.
    const beside =
        active < columns.length / 2
            ? { left: `calc(${((active + 1) / columns.length) * 100}% + 8px)` }
            : { right: `calc(${(1 - active / columns.length) * 100}% + 8px)` };

    return (
        <>
            <div
                className="cms-chart"
                role="img"
                aria-label={`Visitors per ${monthly ? 'month' : 'day'}. The same numbers follow in a table.`}
                tabIndex={0}
                onKeyDown={onKeyDown}
                onBlur={() => setActive(null)}
                // A finger leaves the screen after every tap, and the tooltip should stay.
                onPointerLeave={(e) => e.pointerType !== 'touch' && setActive(null)}
            >
                {lines.map((n) => (
                    <span key={n} className="cms-chart__line" style={{ bottom: `${(n / top) * 100}%` }}>
                        {n.toLocaleString()}
                    </span>
                ))}
                <div className="cms-chart__columns">
                    {columns.map((column, i) => (
                        <div
                            key={+column.date}
                            className={`cms-chart__column ${i === active ? 'is-active' : ''}`}
                            onPointerEnter={() => setActive(i)}
                        >
                            {parts(column).map(
                                ([kind, visitors]) => visitors > 0 && <i key={kind} className={kind} style={{ height: `${(visitors / top) * 100}%` }} />
                            )}
                            {(columns.length - 1 - i) % every === 0 && <span>{date(column)}</span>}
                        </div>
                    ))}
                </div>
                {shown && <Tooltip column={shown} title={date(shown, true)} style={beside} />}
            </div>
            <div className="cms-sr">
                <table>
                    <caption>Visitors per {monthly ? 'month' : 'day'}</caption>
                    <thead>
                        <tr>
                            <th>{monthly ? 'Month' : 'Day'}</th>
                            <th>Visitors</th>
                            <th>{selected || DIRECT}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {columns.map((column) => (
                            <tr key={+column.date}>
                                <th>{date(column, true)}</th>
                                <td>{column.visitors}</td>
                                <td>{column.sources[selected || DIRECT] || 0}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

export default VisitorsChart;
