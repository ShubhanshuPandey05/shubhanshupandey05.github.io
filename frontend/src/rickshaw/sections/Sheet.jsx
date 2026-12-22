import { useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { reducedMotion, trapTab } from '../lib';
import { lockScroll } from '../motion';
import { stage } from '../stage';

/*
 * The inside of a building. The camera moves in on it while a hoarding swings round beside
 * it: the panel is made of upright slats, like the tri-vision board the driver's portrait
 * hangs on, and they turn over one after another. On a phone it comes up from below and
 * the building stays in view above it.
 */
const SLATS = 7;

const Sheet = ({ open, id, focus, labelledby, onClose, onKey, children }) => {
    const root = useRef(null);
    const last = useRef(null);
    // Stay in the page while the slats turn back.
    const [here, setHere] = useState(open);
    if (open && !here) setHere(true);

    useEffect(() => {
        if (!open) return undefined;
        const el = root.current;
        last.current = document.activeElement;
        lockScroll(true);
        document.documentElement.classList.add('rk-inside');
        const timer = setTimeout(() => el.querySelector('.rk-sheet__close')?.focus({ preventScroll: true }), reducedMotion() ? 0 : 60);
        return () => {
            clearTimeout(timer);
            lockScroll(false);
            document.documentElement.classList.remove('rk-inside');
            stage.focus(null);
            if (last.current?.isConnected) last.current.focus({ preventScroll: true });
            setTimeout(() => !document.querySelector('.rk-sheet.is-open') && setHere(false), 700);
        };
    }, [open]);

    useEffect(() => {
        if (open && focus) stage.focus(focus);
    }, [open, focus]);

    useEffect(() => {
        if (!open) return undefined;
        const key = (e) => {
            if (e.key === 'Escape') onClose();
            else onKey?.(e);
            trapTab(e, root.current);
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    });

    return (
        <div className={`rk-sheet ${open ? 'is-open' : ''}`} id={id} ref={root} inert={!open} hidden={!here}>
            <div className="rk-sheet__veil" onClick={onClose} />
            <article className="rk-sheet__panel" role="dialog" aria-modal="true" aria-labelledby={labelledby}>
                <div className="rk-sheet__slats" aria-hidden="true">
                    {Array.from({ length: SLATS }, (_, i) => (
                        <span key={i} style={{ '--i': i }} />
                    ))}
                </div>
                <div className="rk-sheet__scroll" data-lenis-prevent>
                    {children}
                </div>
                <button type="button" className="rk-sheet__close" onClick={onClose} aria-label="Close">
                    <FiX aria-hidden="true" />
                </button>
            </article>
        </div>
    );
};

export default Sheet;
