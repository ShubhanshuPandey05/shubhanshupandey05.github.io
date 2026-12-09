import { fmtInt } from '../lib';

// The line a chart draws at a given depth (an isobath), marking where a section begins.
export const Isobath = ({ zone }) => (
    <div className="fx-isobath" aria-hidden="true">
        <span className="fx-isobath__depth fx-num">
            {fmtInt(zone.from)}
            <small>–{fmtInt(zone.to)} m</small>
        </span>
        <i />
        <span className="fx-isobath__zone">
            {zone.name}
            <small>{zone.latin}</small>
        </span>
    </div>
);

export const SectionHead = ({ id, n, label, title, children }) => (
    <header className="fx-head">
        <p className="fx-head__label">
            <span className="fx-num">{n}</span>
            {label}
        </p>
        <h2 className="fx-head__title" id={`${id}-title`}>
            {title}
        </h2>
        {children && <div className="fx-head__lede">{children}</div>}
    </header>
);
