import { useEffect, useMemo, useRef, useState } from 'react';
import { iconFor } from '../../mosaic/icons';
import { createPit } from '../pit';
import { Split } from '../type';
import { useReveals } from '../reveal';
import { useStage } from '../lib';

/*
 * The stack as a physics toy: every tool is a chip in a box with gravity. Pick a group
 * and the rest fall through the floor; drag a chip to throw it. Matter.js loads only
 * when the box is about to appear. Reduced motion (and the moment before the engine
 * arrives) shows the same chips neatly wrapped instead.
 */
const Stack = ({ skills, groups, n }) => {
    const { calm } = useStage();
    const root = useRef(null);
    const pitRef = useRef(null);
    const api = useRef(null);
    const keysRef = useRef([]);
    useReveals(root, skills);

    const tabs = useMemo(() => {
        const present = groups.filter((g) => skills.some((s) => s.category === g.key));
        const extra = [...new Set(skills.map((s) => s.category))]
            .filter((c) => c && !groups.some((g) => g.key === c))
            .map((c) => ({ key: c, label: c }));
        return [{ key: 'all', label: 'Everything' }, ...present, ...extra];
    }, [skills, groups]);

    // Phones start on one group: a whole stack in a small box is a crowd, not a toy.
    const [tab, setTab] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 700 ? 'Backend' : 'all'));
    const current = tabs.some((t) => t.key === tab) ? tab : 'all';
    const inTab = (s) => current === 'all' || s.category === current;
    const shown = skills.filter(inTab);
    const keyList = shown.map((s) => s.name).join('\n');
    const label = tabs.find((t) => t.key === current)?.label || 'Everything';

    useEffect(() => {
        keysRef.current = keyList ? keyList.split('\n') : [];
        api.current?.show(keysRef.current);
    }, [keyList]);

    useEffect(() => {
        const el = pitRef.current;
        if (!el || calm) return undefined;
        let alive = true;
        let pit = null;
        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                io.disconnect();
                import('matter-js')
                    .then((mod) => {
                        if (!alive) return;
                        pit = createPit(mod.default || mod, el);
                        api.current = pit;
                        el.classList.add('is-physics');
                        pit.show(keysRef.current);
                    })
                    .catch(() => {
                        /* no engine: the chips stay neatly wrapped */
                    });
            },
            { rootMargin: '300px 0px' }
        );
        io.observe(el);
        return () => {
            alive = false;
            io.disconnect();
            pit?.destroy();
            api.current = null;
            el.classList.remove('is-physics');
        };
    }, [calm, skills]);

    return (
        <section id="stack" className="kn-stack" ref={root} data-scene="contrast" aria-labelledby="kn-stack-title">
            <header className="kn-wrap kn-sec-head">
                <p className="kn-label kn-sec-label" data-rv="fade">
                    <span>({n})</span> Stack
                </p>
                <h2 id="kn-stack-title" className="kn-sec-title" data-rv="chars">
                    <Split by="chars" text="A box of tools. *Throw* them around." />
                </h2>
            </header>
            <div className="kn-wrap">
                <div className="kn-stack__bar" data-rv="fade">
                    <div className="kn-tabs" role="group" aria-label="Show a group of tools">
                        {tabs.map((t) => {
                            const count = t.key === 'all' ? skills.length : skills.filter((s) => s.category === t.key).length;
                            return (
                                <button
                                    type="button"
                                    key={t.key}
                                    className={`kn-tab ${current === t.key ? 'is-on' : ''}`}
                                    aria-pressed={current === t.key}
                                    onClick={() => setTab(t.key)}
                                >
                                    {t.label}
                                    <sup>{count}</sup>
                                </button>
                            );
                        })}
                    </div>
                    <p className="kn-stack__hint">
                        {calm ? 'Everything I reach for, sorted by what it’s for.' : 'Drag a tool to throw it. Press anywhere else in the box to kick the pile.'}
                    </p>
                </div>
                <div className="kn-pit" ref={pitRef} aria-hidden="true" data-rv="fade" data-rv-margin="-8%">
                    {skills.map((s) => {
                        const Icon = iconFor(s.name);
                        return (
                            <span key={s.name} className="kn-chip" data-k={s.name} data-on={inTab(s)} data-cursor="Throw">
                                <Icon aria-hidden="true" />
                                {s.name}
                            </span>
                        );
                    })}
                </div>
                <div className="kn-sr">
                    <h3>{label}</h3>
                    <ul>
                        {shown.map((s) => (
                            <li key={s.name}>{s.name}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
};

export default Stack;
