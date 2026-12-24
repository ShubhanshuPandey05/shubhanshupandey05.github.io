import { useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useHud } from './store';
import { RideIcon } from './icons';
import './rides.css';

/*
 * The map: the valley painted from above (the same picture the ground is painted with,
 * with the hills shaded). Press anywhere on it, or a place in the list, to be there at once.
 * Every vehicle is marked where it is now; press one to arrive beside it.
 */
const HALF = 700;
const pct = (v) => `${((v + HALF) / (HALF * 2)) * 100}%`;

const Player = () => {
    const x = useHud((s) => s.x);
    const z = useHud((s) => s.z);
    const facing = useHud((s) => s.facing);
    return (
        <span className="vl-map__me" style={{ left: pct(x), top: pct(z), transform: `translate(-50%, -50%) rotate(${Math.PI - facing}rad)` }} aria-label="You are here">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2 L20 21 L12 16 L4 21 Z" />
            </svg>
        </span>
    );
};

// The vehicles, each where it is now. The balloon, when it's up, can only be looked at.
const Rides = ({ rides, onTeleport }) =>
    rides
        .filter((r) => !r.ridden)
        .map((r) => (
            <button
                key={r.id}
                type="button"
                className={`vl-map__ride ${r.up ? 'is-up' : ''}`}
                style={{ left: pct(r.x), top: pct(r.z) }}
                disabled={r.up}
                onClick={(e) => {
                    e.stopPropagation();
                    onTeleport(r.ax, r.az, { x: r.x, z: r.z });
                }}
                title={r.up ? `${r.label}, up in the air` : `Travel to the ${r.label.toLowerCase()}`}
                aria-label={r.up ? `${r.label}, up in the air` : `Travel to the ${r.label.toLowerCase()}`}
            >
                <RideIcon kind={r.kind} />
            </button>
        ));

// One line per kind of vehicle, which takes you to the nearest one of that kind.
const RideList = ({ rides, onTeleport }) => {
    const x = useHud((s) => s.x);
    const z = useHud((s) => s.z);
    const kinds = new Map();
    for (const r of rides) {
        if (r.ridden || r.up) continue;
        const d = Math.hypot(r.x - x, r.z - z);
        const k = kinds.get(r.kind);
        if (!k) kinds.set(r.kind, { ...r, d, n: 1 });
        else {
            k.n += 1;
            if (d < k.d) Object.assign(k, { ...r, d, n: k.n });
        }
    }
    if (!kinds.size) return null;
    return (
        <>
            <p className="vl-map__group">Rides</p>
            <ul>
                {[...kinds.values()].map((r) => (
                    <li key={r.kind}>
                        <button type="button" onClick={() => onTeleport(r.ax, r.az, { x: r.x, z: r.z })} title={`Travel to the nearest ${r.label.toLowerCase()}`}>
                            <span className="vl-map__rideicon">
                                <RideIcon kind={r.kind} />
                            </span>
                            {r.label}
                            {r.n > 1 ? <em className="vl-map__count">{r.n}</em> : null}
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
};

const MapView = ({ open, image, places, rides = [], onTeleport, onClose }) => {
    const box = useRef(null);
    const [hover, setHover] = useState(null);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);
    if (!open) return null;

    const toWorld = (e) => {
        const r = box.current.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * HALF * 2 - HALF;
        const z = ((e.clientY - r.top) / r.height) * HALF * 2 - HALF;
        return { x, z };
    };
    const reachable = ({ x, z }) => Math.hypot(x, z) < 640;

    return (
        <div className="vl-map" role="dialog" aria-modal="true" aria-label="Map of the valley">
            <button type="button" className="vl-scrim" aria-label="Close the map" onClick={onClose} />
            <div className="vl-map__frame">
                <header className="vl-map__head">
                    <div>
                        <p className="vl-hand">Map of the valley</p>
                        <p className="vl-muted">Press anywhere to travel there at once.</p>
                    </div>
                    <button type="button" className="vl-icon" onClick={onClose} aria-label="Close the map">
                        <FiX />
                    </button>
                </header>
                <div className="vl-map__body">
                    <div
                        className="vl-map__img"
                        ref={box}
                        onClick={(e) => {
                            const w = toWorld(e);
                            if (reachable(w)) onTeleport(w.x, w.z);
                        }}
                        onMouseMove={(e) => {
                            const w = toWorld(e);
                            setHover(reachable(w) ? w : null);
                        }}
                        onMouseLeave={() => setHover(null)}
                    >
                        <img src={image} alt="" draggable="false" />
                        {places.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                className={`vl-map__pin vl-map__pin--${p.tone || 'plain'} ${p.minor ? 'vl-map__pin--minor' : ''}`}
                                style={{ left: pct(p.x), top: pct(p.z) }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onTeleport(p.x, p.z, p.face);
                                }}
                                title={`Travel to ${p.label}`}
                            >
                                <span>{p.short || p.label}</span>
                            </button>
                        ))}
                        <Rides rides={rides} onTeleport={onTeleport} />
                        <Player />
                        {hover && <span className="vl-map__cursor" style={{ left: pct(hover.x), top: pct(hover.z) }} aria-hidden="true" />}
                    </div>
                    <nav className="vl-map__list" aria-label="Places">
                        <ul>
                            {places.filter((p) => !p.label_only).map((p) => (
                                <li key={p.id}>
                                    <button type="button" onClick={() => onTeleport(p.x, p.z, p.face)}>
                                        <span className={`vl-dot vl-dot--${p.tone || 'plain'}`} aria-hidden="true" />
                                        {p.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <RideList rides={rides} onTeleport={onTeleport} />
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default MapView;
