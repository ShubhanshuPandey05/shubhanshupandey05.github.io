import { Suspense } from 'react';
import { useSettings } from '../context/SettingsContext';

// The colour each design's pages open on, so loading never flashes another design.
const BOOT = {
    fathom: { light: '#c4dbe6', dark: '#030915' },
    mosaic: { light: '#ecece7', dark: '#0b0b0a' },
    kinetic: { light: '#f1ede6', dark: '#0b0a0f' },
    prism: { light: '#f3f3f0', dark: '#070709' },
    mainframe: { light: '#2a322d', dark: '#0d120f' }, // the machine is off until its page switches it on
    paperwork: { light: '#f8f8f4', dark: '#15171d' },
    rickshaw: { light: '#ffc52e', dark: '#2c0f3d' },
    village: { light: '#3f95f0', dark: '#3f95f0' }, // the valley is always in daylight
    folio: { light: '#f6f4ef', dark: '#141413' },
    glance: { light: '#f5f5f1', dark: '#0d0e12' },
    default: { light: '#f4f3ef', dark: '#0b0b0c' },
};

// A plain page in the theme's background colour while the design (or its code) loads.
export const BootScreen = () => {
    const { design, ready } = useSettings();
    const light = typeof document !== 'undefined' && document.documentElement.classList.contains('light');
    const colors = (ready && BOOT[design]) || BOOT.default;
    return <div aria-busy="true" aria-label="Loading" style={{ position: 'fixed', inset: 0, background: light ? colors.light : colors.dark }} />;
};

// Renders the page from whichever design the CMS has selected (ASCII when unknown).
const Designed = ({ ascii, classic, fathom, mosaic, kinetic, prism, mainframe, paperwork, rickshaw, village, folio, glance }) => {
    const { design, ready } = useSettings();
    if (!ready) return <BootScreen />;
    const pages = { ascii, classic, fathom, mosaic, kinetic, prism, mainframe, paperwork, rickshaw, village, folio, glance };
    const Page = pages[design] || ascii;
    return (
        <Suspense fallback={<BootScreen />}>
            <Page />
        </Suspense>
    );
};

// Shown on preview links (?design=…&portrait=…) so a preview is never mistaken for the live site.
export const PreviewBadge = () => {
    const { preview } = useSettings();
    const keys = Object.keys(preview);
    if (!keys.length) return null;
    const label = keys.map((k) => `${k}: ${preview[k]}`).join(' · ');
    return (
        <a
            href={window.location.pathname}
            style={{
                position: 'fixed',
                left: '50%',
                transform: 'translateX(-50%)',
                bottom: 12,
                zIndex: 300,
                padding: '8px 12px',
                borderRadius: 999,
                background: '#131313',
                color: '#f4f3ef',
                font: '500 12px/1 "JetBrains Mono", ui-monospace, monospace',
                textDecoration: 'none',
                boxShadow: '0 6px 24px rgba(0,0,0,.25)',
            }}
        >
            Preview · {label} · exit ✕
        </a>
    );
};

export default Designed;
