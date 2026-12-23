import { useEffect, useState } from 'react';
import { TbBook2, TbMap2, TbListCheck, TbVolume, TbVolumeOff, TbView360, TbUser, TbSettings, TbWind, TbCloudRain, TbSun, TbRainbow, TbFlame } from 'react-icons/tb';
import { useHud, useNotes } from './store';
import { TaskIcon } from './icons';

/* What stays on screen while you play: the bar along the top, the minimap and compass, what's in reach, your next tasks, and messages. */

const MiniMap = ({ image }) => {
    const x = useHud((s) => s.x);
    const z = useHud((s) => s.z);
    const heading = useHud((s) => s.heading);
    const facing = useHud((s) => s.facing);
    const size = typeof window !== 'undefined' && window.innerWidth <= 760 ? 104 : 148;
    const k = size / 420; // pixels per metre
    const full = 1400 * k;
    return (
        <div className="vl-mini" aria-hidden="true">
            <div
                className="vl-mini__map"
                style={{
                    backgroundImage: `url(${image})`,
                    backgroundSize: `${full}px ${full}px`,
                    backgroundPosition: `${size / 2 - (x + 700) * k}px ${size / 2 - (z + 700) * k}px`,
                }}
            />
            <svg className="vl-mini__me" viewBox="0 0 24 24" style={{ transform: `translate(-50%, -50%) rotate(${Math.PI - facing}rad)` }}>
                <path d="M12 2 L20 21 L12 16 L4 21 Z" />
            </svg>
            <span className="vl-mini__view" style={{ transform: `translate(-50%, -100%) rotate(${Math.PI - heading}rad)` }} />
            <span className="vl-mini__n">N</span>
        </div>
    );
};

const Status = () => {
    const weather = useHud((s) => s.weather);
    const wind = useHud((s) => s.wind);
    const mode = useHud((s) => s.mode);
    const alt = useHud((s) => s.alt);
    const speed = useHud((s) => s.speed);
    const vehicle = useHud((s) => s.vehicle);
    const rideAlt = useHud((s) => s.ride?.alt ?? 0);
    const climb = useHud((s) => s.ride?.climb ?? 0);
    const heat = useHud((s) => s.ride?.heat ?? 0);
    const Icon = /shower/i.test(weather) ? TbCloudRain : /rainbow/i.test(weather) ? TbRainbow : /breezy/i.test(weather) ? TbWind : TbSun;
    return (
        <div className="vl-status">
            <span>
                <Icon aria-hidden="true" /> {weather}
            </span>
            <span>
                <TbWind aria-hidden="true" /> {wind} m/s
            </span>
            {mode === 'fly' && <span>{alt} m up</span>}
            {vehicle && vehicle !== 'balloon' && <span>{speed} km/h</span>}
            {vehicle === 'balloon' && (
                <>
                    <span>
                        {rideAlt} m up, {climb > 0.2 ? `rising ${climb.toFixed(1)}` : climb < -0.2 ? `sinking ${(-climb).toFixed(1)}` : 'level'}
                        {Math.abs(climb) > 0.2 ? ' m/s' : ''}
                    </span>
                    <span>
                        <TbFlame aria-hidden="true" /> {heat}°C inside
                    </span>
                </>
            )}
        </div>
    );
};

export const Prompt = ({ onAct, touch }) => {
    const prompt = useHud((s) => s.prompt);
    if (!prompt) return null;
    return (
        <button type="button" className="vl-prompt" onClick={onAct}>
            {!touch && <kbd>E</kbd>}
            <span className="vl-prompt__verb">{prompt.verb}</span>
            <span className="vl-prompt__label">{prompt.label}</span>
        </button>
    );
};

const Tracker = ({ tasks, onOpen, touch }) => {
    const [open, setOpen] = useState(!touch);
    const next = tasks.filter((t) => !t.done).slice(0, 3);
    const done = tasks.filter((t) => t.done).length;
    return (
        <aside className={`vl-tracker ${open ? '' : 'is-closed'}`}>
            <button type="button" className="vl-tracker__head" onClick={() => setOpen(!open)} aria-expanded={open}>
                Tasks · {done}/{tasks.length}
            </button>
            {open && (
                <ul>
                    {next.map((t) => (
                        <li key={t.id}>
                            <button type="button" onClick={onOpen}>
                                <TaskIcon id={t.id} />
                                <span>
                                    {t.title}
                                    {t.goal > 1 && (
                                        <em>
                                            {' '}
                                            {Math.floor(t.count)}/{t.goal}
                                            {t.unit ? ` ${t.unit}` : ''}
                                        </em>
                                    )}
                                </span>
                            </button>
                        </li>
                    ))}
                    {next.length === 0 && <li className="vl-muted">Every task done. Thank you for exploring.</li>}
                </ul>
            )}
        </aside>
    );
};

const Toasts = () => {
    const message = useNotes((s) => s.message);
    const key = useNotes((s) => s.messageKey);
    const toasts = useNotes((s) => s.toasts);
    return (
        <>
            {message && (
                <p key={key} className="vl-message" role="status">
                    {message}
                </p>
            )}
            <div className="vl-toasts" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.key} className="vl-toast">
                        <span className="vl-badge vl-badge--gold">
                            <TaskIcon id={t.id} />
                        </span>
                        <span>
                            <small>Achievement · {t.n} of {t.total}</small>
                            <strong>{t.title}</strong>
                        </span>
                    </div>
                ))}
            </div>
        </>
    );
};

// What a villager says to you, in a speech card above the prompt.
const Talk = ({ touch }) => {
    const talk = useNotes((s) => s.talk);
    if (!talk) return null;
    return (
        <div key={talk.key} className={`vl-talk ${touch ? 'vl-talk--touch' : ''}`} role="status" aria-live="polite">
            <p className="vl-talk__who">
                <strong>{talk.name}</strong> <span>{talk.role}</span>
            </p>
            <p className="vl-talk__text">{talk.text}</p>
            {talk.total > 1 && <p className="vl-talk__more">{touch ? 'Tap Talk again for more' : 'Press E again for more'}</p>}
        </div>
    );
};

const Help = ({ touch }) => {
    const [show, setShow] = useState(true);
    useEffect(() => {
        const t = setTimeout(() => setShow(false), 22000);
        return () => clearTimeout(t);
    }, []);
    if (touch) return null;
    return (
        <div className={`vl-help ${show ? '' : 'is-closed'}`}>
            <button type="button" className="vl-help__toggle" onClick={() => setShow(!show)} aria-expanded={show}>
                {show ? 'Hide keys' : 'Keys'}
            </button>
            {show && (
                <dl>
                    <div><dt>WASD</dt><dd>walk</dd></div>
                    <div><dt>Shift</dt><dd>run, or fly fast</dd></div>
                    <div><dt>Space</dt><dd>jump; twice to fly</dd></div>
                    <div><dt>F</dt><dd>fly or land</dd></div>
                    <div><dt>C</dt><dd>go down, dive</dd></div>
                    <div><dt>E</dt><dd>use, drive</dd></div>
                    <div><dt>V</dt><dd>first or third person</dd></div>
                    <div><dt>M</dt><dd>map and travel</dd></div>
                    <div><dt>J</dt><dd>portfolio</dd></div>
                    <div><dt>Mouse</dt><dd>click, then look; scroll to zoom</dd></div>
                </dl>
            )}
        </div>
    );
};

const Hud = ({ image, tasks, muted, onMute, onOpen, onView, onAct, touch, profile }) => {
    const view = useHud((s) => s.view);
    return (
        <div className="vl-hud">
            <header className="vl-bar">
                <button type="button" className="vl-name" onClick={() => onOpen('journal', 'about')}>
                    <span className="vl-name__mark">SP</span>
                    <span className="vl-name__text">
                        <strong>{profile.name}</strong>
                        <small>{profile.title}</small>
                    </span>
                </button>
                <nav className="vl-tools" aria-label="Game">
                    <button type="button" onClick={() => onOpen('journal', 'work')} title="Portfolio (J)">
                        <TbBook2 aria-hidden="true" />
                        <span>Portfolio</span>
                    </button>
                    <button type="button" onClick={() => onOpen('map')} title="Map (M)">
                        <TbMap2 aria-hidden="true" />
                        <span>Map</span>
                    </button>
                    <button type="button" className="vl-wide" onClick={() => onOpen('journal', 'tasks')} title="Tasks (T)">
                        <TbListCheck aria-hidden="true" />
                        <span>Tasks</span>
                    </button>
                    <button type="button" className="vl-wide" onClick={onView} title="Change view (V)" aria-label={view === 'first' ? 'Switch to third person' : 'Switch to first person'}>
                        {view === 'first' ? <TbView360 aria-hidden="true" /> : <TbUser aria-hidden="true" />}
                        <span>{view === 'first' ? 'Third person' : 'First person'}</span>
                    </button>
                    <button type="button" onClick={onMute} aria-label={muted ? 'Sound on' : 'Sound off'} title={muted ? 'Sound on' : 'Sound off'}>
                        {muted ? <TbVolumeOff aria-hidden="true" /> : <TbVolume aria-hidden="true" />}
                    </button>
                    <button type="button" onClick={() => onOpen('journal', 'settings')} aria-label="Settings" title="Settings">
                        <TbSettings aria-hidden="true" />
                    </button>
                </nav>
            </header>
            <div className="vl-corner">
                <MiniMap image={image} />
                <Status />
            </div>
            <Tracker tasks={tasks} touch={touch} onOpen={() => onOpen('journal', 'tasks')} />
            {!touch && <Prompt onAct={onAct} />}
            <Toasts />
            <Talk touch={touch} />
            <Help touch={touch} />
        </div>
    );
};

export default Hud;
