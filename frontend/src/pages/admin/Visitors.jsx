import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiAlertTriangle, FiCornerDownRight, FiMapPin, FiUserPlus, FiUsers } from 'react-icons/fi';
import api from '../../utils/api';
import { DIRECT, TIME_ZONE, summarise } from '../../utils/visitors';
import { Card, EmptyState, PageHeader, Skeleton, errorText } from '../../components/admin/ui';
import ShareLinks from '../../components/admin/ShareLinks';
import VisitorsChart from '../../components/admin/VisitorsChart';

const RANGES = [
    { days: 7, label: '7 days' },
    { days: 30, label: '30 days' },
    { days: 90, label: '90 days' },
    { days: undefined, label: 'All time' },
];

const share = (part, whole) => {
    const percent = whole ? (part / whole) * 100 : 0;
    return percent > 0 && percent < 1 ? '<1%' : `${Math.round(percent)}%`;
};

const Tile = ({ label, icon: Icon, value, note, kind = '' }) => (
    <div className={`cms-stat cms-stat--still ${kind}`}>
        <span className="cms-stat__top">
            {label}
            <Icon aria-hidden="true" />
        </span>
        <span className="cms-stat__value">{value.toLocaleString()}</span>
        <span className="cms-stat__note">{note}</span>
    </div>
);

const Visitors = () => {
    const [visits, setVisits] = useState(null);
    // 'missing' when the server has no visitor count yet, or the message of a failed request.
    const [problem, setProblem] = useState(null);
    const [range, setRange] = useState(RANGES[1]);
    const [picked, setPicked] = useState(null);

    const load = useCallback(async () => {
        try {
            const { data } = await api.get('/visits', { params: { tz: TIME_ZONE } });
            setVisits(data);
            setProblem(null);
        } catch (error) {
            setProblem(error?.response?.status === 404 ? 'missing' : errorText(error));
        }
    }, []);

    useEffect(() => {
        document.title = 'Visitors · Studio';
        load();
        // Coming back to this tab brings the numbers up to date.
        window.addEventListener('focus', load);
        return () => window.removeEventListener('focus', load);
    }, [load]);

    const { visitors, first, direct, sources, columns, monthly, began } = useMemo(() => summarise(visits || [], range.days), [visits, range]);
    // The chosen source may have no visitors in another range.
    const selected = sources.some((s) => s.name === picked) ? picked : null;
    const period = began
        ? `Since ${began.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`
        : `In the last ${range.days} days`;

    return (
        <div>
            <PageHeader
                eyebrow="Overview"
                title="Visitors"
                description="Who opens the site, and where they come from."
                actions={
                    visits?.length > 0 && (
                        <div className="cms-tabs" role="tablist" aria-label="Period">
                            {RANGES.map((r) => (
                                <button key={r.label} type="button" role="tab" aria-selected={r === range} onClick={() => setRange(r)}>
                                    {r.label}
                                </button>
                            ))}
                        </div>
                    )
                }
            />

            {problem && (
                <div className={`cms-alert ${problem === 'missing' ? '' : 'cms-alert--err'}`} role="alert">
                    <FiAlertTriangle />
                    {problem === 'missing' ? (
                        <div>
                            <strong>The server doesn’t count visitors yet.</strong>
                            Counting starts once Vercel has the latest backend online, about a minute after a merge into main. If this message stays, redeploy it there.
                        </div>
                    ) : (
                        <div>
                            <strong>Couldn’t load the visitors.</strong>
                            {problem}
                        </div>
                    )}
                </div>
            )}

            {!visits && !problem && <Skeleton height={118} count={3} />}

            {visits?.length === 0 && (
                <EmptyState
                    icon={FiUsers}
                    title="No visitors counted yet"
                    body="To see it work, open the site in a private window and come back here. This browser isn’t counted, because you’re signed in."
                />
            )}

            {visits?.length > 0 && (
                <>
                    <div className="cms-grid cms-grid--4 cms-visits__tiles">
                        <Tile label="Visitors" icon={FiUsers} value={visitors} note={period} />
                        <Tile kind="is-known" label="Known source" icon={FiMapPin} value={visitors - direct} note={`${share(visitors - direct, visitors)} came from a link`} />
                        <Tile kind="is-direct" label={DIRECT} icon={FiCornerDownRight} value={direct} note={`${share(direct, visitors)} came without a source`} />
                        <Tile label="New visitors" icon={FiUserPlus} value={first} note={`${share(first, visitors)} here for the first time`} />
                    </div>

                    <div className="cms-visits">
                        <Card
                            title={`Visitors per ${monthly ? 'month' : 'day'}`}
                            actions={
                                <div className="cms-legend">
                                    <span className={selected === DIRECT ? 'is-direct' : 'is-known'}>{selected || 'Known source'}</span>
                                    <span className={selected ? 'is-rest' : 'is-direct'}>{selected ? 'Everyone else' : DIRECT}</span>
                                </div>
                            }
                        >
                            <VisitorsChart columns={columns} monthly={monthly} selected={selected} />
                        </Card>

                        <Card title="Where they come from" description="Choose one to see it in the chart." bodyClass="">
                            {sources.length === 0 && <p className="cms-visits__none">Nobody in this period.</p>}
                            <ul className="cms-list cms-visits__list">
                                {sources.map(({ name, icon: Icon, visitors: count }) => (
                                    <li key={name}>
                                        <button
                                            type="button"
                                            className={`cms-source ${name === DIRECT ? 'is-direct' : 'is-known'}`}
                                            aria-pressed={name === selected}
                                            onClick={() => setPicked(name === selected ? null : name)}
                                        >
                                            <Icon aria-hidden="true" />
                                            <span className="cms-source__name">{name}</span>
                                            <span className="cms-source__count">{count.toLocaleString()}</span>
                                            <span className="cms-source__share">{share(count, visitors)}</span>
                                            <span className="cms-source__bar" aria-hidden="true">
                                                <span style={{ width: `${(count / sources[0].visitors) * 100}%` }} />
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    </div>

                    <p className="cms-visits__note">
                        Each visitor counts once a day for every place they come from. Bots are left out, and so is any browser that has signed in to Studio at this
                        address.
                    </p>
                </>
            )}

            <ShareLinks />
        </div>
    );
};

export default Visitors;
