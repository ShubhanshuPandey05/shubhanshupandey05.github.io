import { useEffect, useMemo, useRef, useState } from 'react';
import { TbBackpack, TbHammer, TbMusic, TbX, TbRotateClockwise, TbHandGrab, TbCheck, TbLock, TbFish, TbFishHook, TbBucketDroplet, TbCoin } from 'react-icons/tb';
import { TbSparkles, TbCarrot, TbAxe, TbPick, TbMushroom, TbBuildingCottage, TbToolsKitchen2, TbCoins, TbClipboardCheck, TbArmchair } from 'react-icons/tb';
import { addTaskIcons } from './icons';
import { lifeStore, useLife } from '../game/life/store';
import { BUILDS, CROPS, DISHES, FISH, REQUESTS, cropById, item, itemName, nameFor, sellPrice, sortIds, yen } from '../game/life/items';
import { costText } from '../game/life/building';
import { thumb } from '../game/life/thumbs';
import './life.css';

// The village life tasks, in the task list and the journal.
addTaskIcons({
    lifefish: TbFishHook,
    lifefishkinds: TbFish,
    lifekoi: TbSparkles,
    lifegrow: TbCarrot,
    lifewood: TbAxe,
    lifestone: TbPick,
    lifeforage: TbMushroom,
    lifebuild: TbHammer,
    lifecabin: TbBuildingCottage,
    lifecook: TbToolsKitchen2,
    lifesell: TbCoins,
    liferequest: TbClipboardCheck,
    lifesit: TbArmchair,
    lifedance: TbMusic,
});

/*
 * What village life puts on the screen: your purse and bag, the pick-up feed, the fishing
 * line's strain and the catch card, the build menu, and the panels for the farm stand,
 * the stove, the request board and the bag. It reads the life layer's own store and
 * calls the life layer (game.life) for anything that changes the world.
 */

const Thumb = ({ game, id, kind, size = 44, dim = false }) => {
    const url = useMemo(() => thumb(game, id, kind), [game, id, kind]);
    if (!url) return <span className="vl-life-thumb is-empty" style={{ width: size, height: size }} aria-hidden="true" />;
    return <img className={`vl-life-thumb ${dim ? 'is-dim' : ''}`} src={url} width={size} height={size} alt="" draggable={false} />;
};

const Coins = ({ n }) => (
    <span className="vl-life-coins">
        <TbCoin aria-hidden="true" />
        {yen(n)}
    </span>
);

// ------------------------------------------------------------------ always on screen

const Pouch = ({ game, touch }) => {
    const coins = useLife((s) => s.coins);
    const bag = useLife((s) => s.bag);
    const build = useLife((s) => s.build);
    const busy = useLife((s) => s.busy);
    const n = Object.values(bag).reduce((a, b) => a + b, 0);
    const life = game?.life;
    if (build) return null;
    return (
        <div className={`vl-life-pouch ${touch ? 'is-touch' : ''}`}>
            <Coins n={coins} />
            <button type="button" onClick={() => life?.openBag()} title="Bag (I)" disabled={!!busy}>
                <TbBackpack aria-hidden="true" />
                <span>Bag</span>
                {n > 0 && <em>{n}</em>}
                {!touch && <kbd>I</kbd>}
            </button>
            <button type="button" className={build ? 'is-on' : ''} onClick={() => life?.toggleBuild()} title="Build (B)" disabled={!!busy && !build}>
                <TbHammer aria-hidden="true" />
                <span>Build</span>
                {!touch && <kbd>B</kbd>}
            </button>
            <button type="button" onClick={() => life?.dance()} title="Dance (G)" disabled={!!busy || !!build}>
                <TbMusic aria-hidden="true" />
                <span>Dance</span>
                {!touch && <kbd>G</kbd>}
            </button>
        </div>
    );
};

const Feed = ({ touch }) => {
    const feed = useLife((s) => s.feed);
    if (!feed.length) return null;
    return (
        <ul className={`vl-life-feed ${touch ? 'is-touch' : ''}`} aria-live="polite">
            {feed.map((f) => (
                <li key={f.key} className={`is-${f.tone}`}>
                    {f.text}
                </li>
            ))}
        </ul>
    );
};

// The reel button for touch screens (and the mouse): hold it to wind in.
const ReelButton = ({ input, touch }) => {
    const on = (v) => (e) => {
        e.preventDefault();
        input?.hold('reel', v);
    };
    useEffect(() => () => input?.hold('reel', false), [input]);
    return (
        <button type="button" className={`vl-life-reel ${touch ? 'is-touch' : ''}`} onPointerDown={on(true)} onPointerUp={on(false)} onPointerCancel={on(false)} onPointerLeave={on(false)} onContextMenu={(e) => e.preventDefault()}>
            <TbFish aria-hidden="true" />
            Hold to reel
        </button>
    );
};

const FishMeter = ({ game, touch }) => {
    const f = useLife((s) => s.fishing);
    if (!f) return null;
    if (f.phase === 'cast') return null;
    if (f.phase === 'wait') return <p className={`vl-life-fishnote ${touch ? 'is-touch' : ''}`}>Waiting for a bite… {touch ? 'Tap the prompt to wind in.' : 'E to wind in.'}</p>;
    if (f.phase === 'bite')
        return (
            <div className="vl-life-bite" aria-live="assertive">
                <span>!</span>
                <small>{touch ? 'Tap Hook it!' : 'Press E!'}</small>
            </div>
        );
    const t = Math.round(f.tension * 100);
    const d = Math.round((1 - Math.min(1, f.dist)) * 100);
    return (
        <>
        <div className={`vl-life-meter ${touch ? 'is-touch' : ''} ${f.tension > 0.75 ? 'is-hot' : ''}`}>
            <div className="vl-life-meter__row">
                <span>Line</span>
                <div className="vl-life-bar vl-life-bar--strain">
                    <i style={{ width: `${t}%` }} />
                </div>
            </div>
            <div className="vl-life-meter__row">
                <span>Fish</span>
                <div className="vl-life-bar vl-life-bar--dist">
                    <i style={{ width: `${d}%` }} />
                </div>
            </div>
            <p>{f.pulling ? 'It’s pulling! Ease off the reel.' : touch ? 'It’s resting: reel in!' : 'It’s resting: hold E or Space to reel in!'}</p>
            {!touch && <ReelButton input={game?.input} />}
        </div>
        {touch && <ReelButton input={game?.input} touch />}
        </>
    );
};

const CatchCard = ({ game }) => {
    const card = useLife((s) => s.card);
    useEffect(() => {
        if (!card) return undefined;
        const t = setTimeout(() => lifeStore.set({ card: null }), 4200);
        return () => clearTimeout(t);
    }, [card]);
    if (!card) return null;
    return (
        <button type="button" className="vl-life-card" key={card.key} onClick={() => lifeStore.set({ card: null })}>
            <Thumb game={game} id={card.id} kind={card.junk ? 'junk' : 'fish'} size={96} />
            <span className="vl-life-card__text">
                {card.first && <small className="is-new">New!</small>}
                {card.record && <small className="is-new">Biggest yet!</small>}
                <strong>{card.name}</strong>
                {card.jp && <em>{card.jp}</em>}
                <span>
                    {card.junk ? 'Not a fish. Into the bag anyway.' : `${card.size} cm`} · {yen(card.price)}
                </span>
                {card.note && <span className="vl-life-card__note">{card.note}</span>}
            </span>
        </button>
    );
};

// ------------------------------------------------------------------ build mode

const BuildBar = ({ game, touch }) => {
    const build = useLife((s) => s.build);
    const bag = useLife((s) => s.bag);
    const coins = useLife((s) => s.coins);
    const life = game?.life;
    const listRef = useRef(null);
    useEffect(() => {
        const el = listRef.current?.querySelector('.is-picked');
        el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }, [build?.pick]);
    if (!build || !life) return null;
    const def = BUILDS.find((b) => b.id === build.pick);
    const afford = (b) => Object.entries(b.stages ? b.stages[0] : b.cost).every(([k, n]) => (k === 'coins' ? coins >= n : (bag[k] || 0) >= n));
    return (
        <div className={`vl-life-build ${touch ? 'is-touch' : ''}`}>
            <div className="vl-life-build__head">
                <strong>Build</strong>
                <span className={build.ok ? 'is-ok' : 'is-bad'}>{build.ok ? `${def?.name || 'It'} fits here · ${build.cost}` : build.why}</span>
                <span className="vl-life-build__have">
                    {bag.wood || 0} wood · {bag.stone || 0} stone · {yen(coins)}
                </span>
            </div>
            <ul className="vl-life-build__list" ref={listRef}>
                {BUILDS.map((b, i) => (
                    <li key={b.id}>
                        <button type="button" className={`${b.id === build.pick ? 'is-picked' : ''} ${afford(b) ? '' : 'is-short'}`} onClick={() => life.building.choose(b.id)} title={b.note}>
                            <Thumb game={game} id={b.id} kind="build" size={46} />
                            <span>{b.name}</span>
                            <small>{costText(b.stages ? b.stages[0] : b.cost)}</small>
                            {!touch && i < 10 && <kbd>{(i + 1) % 10}</kbd>}
                        </button>
                    </li>
                ))}
            </ul>
            <div className="vl-life-build__keys">
                <button type="button" onClick={() => life.building.rotate(1)}>
                    <TbRotateClockwise aria-hidden="true" /> Turn {!touch && <kbd>R</kbd>}
                </button>
                <button type="button" className="is-main" disabled={!build.ok} onClick={() => life.building.place()}>
                    <TbHammer aria-hidden="true" /> Build {!touch && <kbd>E</kbd>}
                </button>
                <button type="button" disabled={!build.canPick} onClick={() => life.building.pickUp()} title={build.canPick ? `Pick up the ${build.canPick.toLowerCase()}` : 'Stand by something you built to pick it up'}>
                    <TbHandGrab aria-hidden="true" /> Pick up {!touch && <kbd>X</kbd>}
                </button>
                <button type="button" onClick={() => life.building.close()}>
                    <TbCheck aria-hidden="true" /> Done {!touch && <kbd>B</kbd>}
                </button>
            </div>
        </div>
    );
};

// ------------------------------------------------------------------ panels

const Need = ({ what, n, have }) => (
    <span className={`vl-life-need ${have >= n ? 'is-ok' : ''}`}>
        {n} {what === 'fish' ? 'fish (any kind)' : nameFor(what, n).toLowerCase()}
        <small>
            {' '}
            ({Math.min(have, n)}/{n})
        </small>
    </span>
);

const Market = ({ game, panel }) => {
    const life = game.life;
    const bag = useLife((s) => s.bag);
    const coins = useLife((s) => s.coins);
    const upgrades = useLife((s) => s.upgrades);
    const [tab, setTab] = useState(panel.tab || 'sell');
    const ids = sortIds(Object.keys(bag));
    const shop = useMemo(() => life.shop(), [life, upgrades]);
    const fishIds = ids.filter((id) => ['fish', 'junk'].includes(item(id)?.kind));
    return (
        <>
            <div className="vl-life-tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'sell'} onClick={() => setTab('sell')}>
                    Sell
                </button>
                <button type="button" role="tab" aria-selected={tab === 'buy'} onClick={() => setTab('buy')}>
                    Buy
                </button>
            </div>
            {tab === 'sell' && (
                <>
                    {!ids.length && <p className="vl-life-empty">Nothing to sell yet. Fish, grow, forage or cook something, then bring it here.</p>}
                    {fishIds.length > 1 && (
                        <button type="button" className="vl-life-wide" onClick={() => fishIds.forEach((id) => life.sell(id, bag[id]))}>
                            Sell all the fish · {yen(fishIds.reduce((a, id) => a + sellPrice(id) * bag[id], 0))}
                        </button>
                    )}
                    <ul className="vl-life-rows">
                        {ids.map((id) => (
                            <li key={id}>
                                <Thumb game={game} id={id} />
                                <span className="vl-life-rows__name">
                                    <strong>{itemName(id)}</strong>
                                    <small>
                                        × {bag[id]} · {yen(sellPrice(id))} each
                                    </small>
                                </span>
                                <button type="button" onClick={() => life.sell(id, 1)}>
                                    Sell 1
                                </button>
                                {bag[id] > 1 && (
                                    <button type="button" onClick={() => life.sell(id, bag[id])}>
                                        All · {yen(sellPrice(id) * bag[id])}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {tab === 'buy' && (
                <>
                    <h3 className="vl-life-h3">Seeds</h3>
                    <ul className="vl-life-rows">
                        {shop.seeds.map((s) => {
                            const c = cropById(s.id.slice(5));
                            return (
                                <li key={s.id}>
                                    <Thumb game={game} id={s.id} />
                                    <span className="vl-life-rows__name">
                                        <strong>{c.name}</strong>
                                        <small>
                                            Ripe in {c.grow < 90 ? `${c.grow} s` : `${Math.round(c.grow / 60)} min`} · sells for {yen(c.price)} × {c.yield}
                                        </small>
                                    </span>
                                    <button type="button" disabled={coins < s.price} onClick={() => life.buy(s.id, 1)}>
                                        {yen(s.price)}
                                    </button>
                                    <button type="button" disabled={coins < s.price * 5} onClick={() => life.buy(s.id, 5)}>
                                        5 · {yen(s.price * 5)}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    <h3 className="vl-life-h3">Wood, stone and rice</h3>
                    <ul className="vl-life-rows">
                        {shop.goods.map((g) => (
                            <li key={g.id}>
                                <Thumb game={game} id={g.id} />
                                <span className="vl-life-rows__name">
                                    <strong>{itemName(g.id)}</strong>
                                    <small>{item(g.id)?.note}</small>
                                </span>
                                <button type="button" disabled={coins < g.price} onClick={() => life.buy(g.id, 1)}>
                                    {yen(g.price)}
                                </button>
                                <button type="button" disabled={coins < g.price * 5} onClick={() => life.buy(g.id, 5)}>
                                    5 · {yen(g.price * 5)}
                                </button>
                            </li>
                        ))}
                    </ul>
                    <h3 className="vl-life-h3">Better tools</h3>
                    <ul className="vl-life-rows">
                        {shop.tools.map((t) => (
                            <li key={t.id}>
                                <span className="vl-life-thumb is-icon" aria-hidden="true">
                                    {t.id === 'can2' ? <TbBucketDroplet /> : <TbFishHook />}
                                </span>
                                <span className="vl-life-rows__name">
                                    <strong>{t.name}</strong>
                                    <small>{t.note}</small>
                                </span>
                                {t.owned ? (
                                    <span className="vl-life-tag">Yours</span>
                                ) : t.locked ? (
                                    <span className="vl-life-tag">
                                        <TbLock aria-hidden="true" /> Carbon rod first
                                    </span>
                                ) : (
                                    <button type="button" disabled={coins < t.price} onClick={() => life.buy(t.id)}>
                                        {yen(t.price)}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </>
    );
};

const Cook = ({ game, panel }) => {
    const life = game.life;
    useLife((s) => s.bag);
    return (
        <>
            <p className="vl-life-lead">What shall we make? Dishes sell for more than what goes into them, and the villagers ask for some.</p>
            <ul className="vl-life-rows">
                {DISHES.map((d) => {
                    const ok = life.canCook(d);
                    return (
                        <li key={d.id} className={ok ? '' : 'is-short'}>
                            <Thumb game={game} id={d.id} dim={!ok} />
                            <span className="vl-life-rows__name">
                                <strong>{d.name}</strong>
                                <small>
                                    {d.need.map(([w, n], i) => (
                                        <span key={w}>
                                            {i > 0 && ' + '}
                                            <Need what={w} n={n} have={life.haveWhat(w)} />
                                        </span>
                                    ))}
                                    {' · '}sells for {yen(d.price)}
                                </small>
                            </span>
                            <button type="button" disabled={!ok} onClick={() => life.cook(d.id, panel.station)}>
                                Cook
                            </button>
                        </li>
                    );
                })}
            </ul>
        </>
    );
};

const Board = ({ game }) => {
    const life = game.life;
    const requests = useLife((s) => s.requests);
    useLife((s) => s.bag);
    return (
        <>
            <p className="vl-life-lead">Notes pinned up by the neighbours. Bring what they ask for and they pay well.</p>
            <ul className="vl-life-notes">
                {requests.map((r, i) => {
                    const def = REQUESTS[r.i];
                    const ready = def.want.every(([w, n]) => life.haveWhat(w) >= n);
                    return (
                        <li key={`${r.i}-${i}`}>
                            <p className="vl-life-notes__text">“{def.text}”</p>
                            <p className="vl-life-notes__who">— {def.who}</p>
                            <p className="vl-life-notes__want">
                                {def.want.map(([w, n]) => (
                                    <Need key={w} what={w} n={n} have={life.haveWhat(w)} />
                                ))}
                            </p>
                            <button type="button" disabled={!ready} onClick={() => life.fulfil(i)}>
                                Give · {yen(def.reward)}
                            </button>
                        </li>
                    );
                })}
            </ul>
        </>
    );
};

const Bag = ({ game, panel }) => {
    const life = game.life;
    const bag = useLife((s) => s.bag);
    const log = useLife((s) => s.log);
    const [tab, setTab] = useState(panel.tab || 'items');
    const [sel, setSel] = useState(null);
    const ids = sortIds(Object.keys(bag));
    const caught = FISH.filter((f) => log[f.id]).length;
    const it = sel && bag[sel] ? item(sel) : null;
    return (
        <>
            <div className="vl-life-tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'items'} onClick={() => setTab('items')}>
                    Bag
                </button>
                <button type="button" role="tab" aria-selected={tab === 'log'} onClick={() => setTab('log')}>
                    Fish log · {caught}/{FISH.length}
                </button>
            </div>
            {tab === 'items' && (
                <>
                    {!ids.length && <p className="vl-life-empty">Empty. Fish, grow, gather and forage to fill it.</p>}
                    <ul className="vl-life-grid">
                        {ids.map((id) => (
                            <li key={id}>
                                <button type="button" className={sel === id ? 'is-picked' : ''} onClick={() => setSel(id)}>
                                    <Thumb game={game} id={id} size={52} />
                                    <span>{itemName(id)}</span>
                                    <em>{bag[id]}</em>
                                </button>
                            </li>
                        ))}
                    </ul>
                    {it && (
                        <div className="vl-life-detail">
                            <strong>{it.name}</strong>
                            <span>{it.note || ''}</span>
                            <span className="vl-life-muted">Sells for {yen(sellPrice(sel))} at the farm stand.</span>
                            {it.kind === 'dish' && (
                                <button type="button" onClick={() => life.eat(sel)}>
                                    Eat it
                                </button>
                            )}
                            {it.kind === 'seed' && <span className="vl-life-muted">Plant it in a bed in your garden, west of the house.</span>}
                        </div>
                    )}
                </>
            )}
            {tab === 'log' && (
                <ul className="vl-life-grid vl-life-grid--log">
                    {FISH.map((f) => {
                        const l = log[f.id];
                        return (
                            <li key={f.id} className={l ? '' : 'is-unknown'}>
                                <div className="vl-life-logcard">
                                    <Thumb game={game} id={f.id} kind="fish" size={64} dim={!l} />
                                    <strong>{l ? f.name : '???'}</strong>
                                    <small>{l ? `${l.n} caught · best ${l.best} cm` : `Lives in: ${f.pond || f.where.map((w) => (w === 'stream' ? 'the mountain stream' : `the ${w}`)).join(', ')}${f.rain ? ', in the rain' : ''}`}</small>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
};

const Seeds = ({ game, panel }) => {
    const life = game.life;
    const bag = useLife((s) => s.bag);
    const kinds = CROPS.filter((c) => bag[`seed:${c.id}`] > 0);
    return (
        <>
            <p className="vl-life-lead">Which seeds go in this bed?</p>
            <ul className="vl-life-rows">
                {kinds.map((c) => (
                    <li key={c.id}>
                        <Thumb game={game} id={`seed:${c.id}`} />
                        <span className="vl-life-rows__name">
                            <strong>{c.name}</strong>
                            <small>
                                × {bag[`seed:${c.id}`]} · ripe in {c.grow < 90 ? `${c.grow} s` : `${Math.round(c.grow / 60)} min`} if watered
                            </small>
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                life.closePanel();
                                life.garden.plant(panel.bed, c.id);
                            }}
                        >
                            Plant
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
};

const TITLES = { market: ['Farm stand', 'Mujin hanbaijo · leave the coins in the box'], cook: ['Cooking', 'Something warm from the valley'], board: ['Request board', 'The neighbours need a hand'], bag: ['Your bag', 'Everything you’ve caught, grown and made'], seeds: ['Plant', 'Seeds from your bag'] };

const Panel = ({ game }) => {
    const panel = useLife((s) => s.panel);
    const coins = useLife((s) => s.coins);
    const life = game?.life;
    useEffect(() => {
        if (!panel) return undefined;
        const onKey = (e) => {
            if (e.code === 'Escape' || (e.code === 'KeyI' && panel.kind === 'bag')) {
                e.preventDefault();
                life?.closePanel();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [panel, life]);
    if (!panel || !life) return null;
    const [title, sub] = TITLES[panel.kind] || ['', ''];
    return (
        <div className="vl-life-panel" role="dialog" aria-modal="true" aria-label={title} onPointerDown={(e) => e.target === e.currentTarget && life.closePanel()}>
            <div className="vl-life-panel__card">
                <header>
                    <span>
                        <small>{sub}</small>
                        <strong>{title}</strong>
                    </span>
                    <Coins n={coins} />
                    <button type="button" className="vl-life-close" onClick={() => life.closePanel()} aria-label="Close">
                        <TbX aria-hidden="true" />
                    </button>
                </header>
                <div className="vl-life-panel__body">
                    {panel.kind === 'market' && <Market game={game} panel={panel} />}
                    {panel.kind === 'cook' && <Cook game={game} panel={panel} />}
                    {panel.kind === 'board' && <Board game={game} />}
                    {panel.kind === 'bag' && <Bag game={game} panel={panel} />}
                    {panel.kind === 'seeds' && <Seeds game={game} panel={panel} />}
                </div>
            </div>
        </div>
    );
};

const Life = ({ game, touch }) => {
    const ready = useLife((s) => s.ready);
    if (!ready || !game?.life) return null;
    return (
        <div className="vl-life">
            <Pouch game={game} touch={touch} />
            <Feed touch={touch} />
            <FishMeter game={game} touch={touch} />
            <CatchCard game={game} />
            <BuildBar game={game} touch={touch} />
            <Panel game={game} />
        </div>
    );
};

export default Life;
