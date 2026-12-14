import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './fonts';
import './prism.css';
import { WipeOverlay } from './Wipe';
import { ScrollTrigger, scrollTo, smooth, watchPointer } from './motion';
import { useStore } from './store';

/*
 * What every Prism page shares and keeps across route changes: inertial scrolling, the
 * pointer that the light follows, the frosted-glass page wipe and the toast. Mounted once
 * by App while the Prism design is live.
 */
const SmoothScroll = () => {
    const { pathname, hash } = useLocation();
    const first = useRef(true);

    useEffect(() => {
        smooth.start();
        const unwatch = watchPointer();
        return () => {
            unwatch();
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
        <div className="pr-toast-region" role="status" aria-live="polite">
            {toast && (
                <p className="pr-toast" key={toast.id}>
                    <span className="pr-toast__dot" aria-hidden="true" />
                    {toast.msg}
                </p>
            )}
        </div>
    );
};

const PrismChrome = () => (
    <div className="pr pr-global">
        <SmoothScroll />
        <WipeOverlay />
        <Toast />
    </div>
);

export default PrismChrome;
