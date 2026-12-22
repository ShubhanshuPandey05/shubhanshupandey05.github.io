import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './fonts';
import './css/base.css';
import './css/shell.css';
import { TurnOverlay } from './Turn';
import { scrollTo, smoothScroll, watchPointer } from './motion';
import { useStore } from './store';

/*
 * What every Paperwork page shares and keeps across route changes: inertial scrolling, the
 * pointer the sheets react to, the page turn and the typed slips at the bottom of the
 * screen. Mounted once by App while the Paperwork design is live.
 */
const Scrolling = () => {
    const { pathname, hash } = useLocation();
    const first = useRef(true);

    useEffect(() => {
        smoothScroll.start();
        const unwatch = watchPointer();
        return () => {
            unwatch();
            smoothScroll.stop();
        };
    }, []);

    // A new page starts at the top; a hash link finds its own place, from the page.
    useLayoutEffect(() => {
        if (first.current) first.current = false;
        else if (!hash) scrollTo(0, { immediate: true });
        // The hash is read, not tracked: links within a page must not jump to the top.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);
    return null;
};

const Toast = () => {
    const toast = useStore((s) => s.toast);
    return (
        <div className="pw-toast-region" role="status" aria-live="polite">
            {toast && (
                <p className="pw-toast" key={toast.id}>
                    {toast.msg}
                </p>
            )}
        </div>
    );
};

const PaperworkChrome = () => (
    <div className="pw pw-global">
        <Scrolling />
        <TurnOverlay />
        <Toast />
        <div className="pw-swatches" aria-hidden="true">
            {['white', 'canary', 'pink', 'green', 'blue', 'gold', 'board'].map((stock) => (
                <i key={stock} data-stock={stock} />
            ))}
        </div>
    </div>
);

export default PaperworkChrome;
