import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './fonts';
import './kinetic.css';
import Cursor from './Cursor';
import { CutOverlay } from './Cut';
import { ScrollTrigger, scrollTo, smooth, startVelocity, stopVelocity } from './motion';
import { useStore } from './store';

/*
 * What every Kinetic page shares and keeps across route changes: inertial scrolling,
 * the cursor, the page-cut overlay, the corner toast and a film grain over everything.
 * Mounted once by App while the Kinetic design is live (like the classic design's extras).
 */
const SmoothScroll = () => {
    const { pathname, hash } = useLocation();
    const first = useRef(true);

    useEffect(() => {
        smooth.start();
        startVelocity();
        return () => {
            stopVelocity();
            smooth.stop();
        };
    }, []);

    // A new page starts at the top (a hash link scrolls on its own, from the page).
    useLayoutEffect(() => {
        if (first.current) {
            first.current = false;
            return undefined;
        }
        if (!hash) scrollTo(0, { immediate: true });
        const id = requestAnimationFrame(() => ScrollTrigger.refresh());
        return () => cancelAnimationFrame(id);
        // The hash is read, not tracked: same-page hash links must not jump to the top.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    return null;
};

const Toast = () => {
    const toast = useStore((s) => s.toast);
    return (
        <div className="kn-toast-region" role="status" aria-live="polite">
            {toast && (
                <p className="kn-toast" key={toast.id}>
                    {toast.msg}
                </p>
            )}
        </div>
    );
};

const KineticChrome = () => (
    <div className="kn kn-global">
        <SmoothScroll />
        <CutOverlay />
        <Toast />
        <div className="kn-grain" aria-hidden="true" />
        <Cursor />
    </div>
);

export default KineticChrome;
