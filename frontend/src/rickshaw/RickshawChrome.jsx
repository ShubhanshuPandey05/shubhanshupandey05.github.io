import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './fonts';
import './rickshaw.css';
import { WipeOverlay } from './Wipe';
import { scrollTo, smooth } from './motion';
import { useStore } from './store';

/*
 * What every Rickshaw page shares and keeps across route changes: smooth scrolling, the
 * ringed page change and the toast. Mounted once by App while this design is live.
 */
const SmoothScroll = () => {
    const { pathname, hash } = useLocation();
    const first = useRef(true);

    useEffect(() => {
        smooth.start();
        return () => smooth.stop();
    }, []);

    // A new page starts at the top (a hash link travels on its own, from the page).
    useLayoutEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        if (!hash) scrollTo(0, { immediate: true });
        // The hash is read, not tracked: same-page hash links must not jump to the top.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    return null;
};

const Toast = () => {
    const toast = useStore((s) => s.toast);
    return (
        <div className="rk-toast-region" role="status" aria-live="polite">
            {toast && (
                <p className="rk-toast" key={toast.id}>
                    {toast.msg}
                </p>
            )}
        </div>
    );
};

const RickshawChrome = () => (
    <div className="rk rk-global">
        <SmoothScroll />
        <WipeOverlay />
        <Toast />
    </div>
);

export default RickshawChrome;
