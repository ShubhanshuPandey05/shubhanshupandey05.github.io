import { useEffect } from 'react';
import './fonts';
import './css/base.css';
import './css/controls.css';
import { Shutter } from './Shutter';
import { store, useStore } from './store';

/*
 * What every Mainframe page shares and keeps across route changes: the roller shutter
 * between pages and the message strip at the bottom. Mounted once by App while the design
 * is live.
 */
const Toast = () => {
    const toast = useStore((s) => s.toast);
    return (
        <div className="mf-toast-region" role="status" aria-live="polite">
            {toast && (
                <p className="mf-toast" key={toast.id}>
                    {toast.msg}
                </p>
            )}
        </div>
    );
};

const MainframeChrome = () => {
    useEffect(() => () => store.set({ menu: false, toast: null }), []);
    return (
        <div className="mf mf-global">
            <Shutter />
            <Toast />
        </div>
    );
};

export default MainframeChrome;
