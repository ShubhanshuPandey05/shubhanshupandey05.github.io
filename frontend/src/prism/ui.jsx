import { BANDS, clamp, pad, wavelength } from './lib';

/*
 * Small pieces every section uses. A section is a band of the spectrum: its head shows a
 * little spectrometer with a mark at the section's wavelength, the wavelength itself, the
 * section's number and its name.
 */
export const Band = ({ id, n, label }) => {
    const nm = BANDS[id] ?? 560;
    const at = clamp((nm - 400) / 300, 0, 1);
    return (
        <p className="pr-band" aria-hidden="true">
            <span className="pr-band__scale" style={{ '--at': at }} />
            <span className="pr-band__nm" style={{ '--c': wavelength(nm) }}>
                <i />
                {nm} nm
            </span>
            <span>{n ? `${pad(n)} / ${label}` : label}</span>
        </p>
    );
};

export const SectionHead = ({ id, n, label, title, note, children }) => (
    <header className="pr-head">
        <Band id={id} n={n} label={label} />
        <h2 className="pr-head__title" id={`${id}-title`} data-rv="focus">
            {title}
        </h2>
        {note && (
            <p className="pr-head__note" data-rv="rise" style={{ '--d': 2 }}>
                {note}
            </p>
        )}
        {children}
    </header>
);
