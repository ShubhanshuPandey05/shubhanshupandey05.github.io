import api from './api';

/*
 * Tells the API that a visitor arrived, and from where. main.jsx calls it once per page
 * load, outside React, so it works the same whichever design is live. The CMS shows the
 * numbers on its Visitors page.
 *
 * A browser is counted once a day for each place it comes from. All it remembers is the day
 * and those places; nothing that says who the visitor is, here or on the server.
 */

const KEY = 'portfolio_visits_v1';
const OWNER_KEY = 'portfolio_owner';

// These copies of the site use the live API too, but must not add to its numbers: the one on your
// own computer (unless it's given another API), and the preview that Vercel makes of each branch
// (shubhanshudev-git-my-branch-shubhanshu-pandeys-projects-be21878c.vercel.app).
const { hostname } = window.location;
const LOCAL = ['localhost', '127.0.0.1'].includes(hostname) && !import.meta.env.VITE_API_URL;
const PREVIEW = /-projects-\w+\.vercel\.app$/.test(hostname);

// Your own visits don't count. Signing in to the CMS marks the browser, and signing out keeps the mark.
const isOwner = () => {
    if (localStorage.getItem('portfolio_admin_token')) localStorage.setItem(OWNER_KEY, '1');
    return localStorage.getItem(OWNER_KEY) === '1';
};

// LinkedIn, Instagram, Threads, Facebook, X, Reddit and WhatsApp can open links in a browser of
// their own, often without a referrer. These are the names those browsers go by.
const APPS = /LinkedInApp|Instagram|Barcelona|FBAN|FB_IAB|Twitter|Reddit|WAiOS|WA4A/;

// The name in a shared link (?ref=resume), or else the site or app that the link was in.
// Empty for a direct visit.
const arrivedFrom = () => {
    const url = new URL(window.location.href);
    const name = url.searchParams.get('ref') || url.searchParams.get('utm_source');
    if (name) {
        // Take the name out of the address bar, so a visitor who copies the address doesn't pass it on.
        url.searchParams.delete('ref');
        url.searchParams.delete('utm_source');
        window.history.replaceState(window.history.state, '', url);
        return name;
    }
    // A reload still reports the old referrer, and a link within the site is not an arrival.
    const { type } = performance.getEntriesByType('navigation')[0] || {};
    if (type === 'reload' || type === 'back_forward') return '';
    const site = document.referrer.split('/')[2];
    if (site) return site === window.location.host ? '' : site;
    return navigator.userAgent.match(APPS)?.[0] || '';
};

const send = async (from) => {
    const day = new Date().toDateString();
    const last = JSON.parse(localStorage.getItem(KEY));
    const places = last?.day === day ? last.places : [];
    // A direct visit only counts if this browser hasn't already been counted today.
    if (from ? places.includes(from) : places.length) return;
    const response = await fetch(`${api.defaults.baseURL}/visits`, {
        method: 'POST',
        // A plain form goes out without a CORS preflight, and keepalive lets it finish even if the visitor leaves.
        body: new URLSearchParams({ from, first: last ? '' : '1' }),
        keepalive: true,
    });
    if (response.ok) localStorage.setItem(KEY, JSON.stringify({ day, places: [...places, from] }));
};

const countVisit = () => {
    try {
        if (isOwner() || LOCAL || PREVIEW || navigator.webdriver || window.location.pathname.startsWith('/admin')) return;
        const from = arrivedFrom();
        const count = () => send(from).catch(() => {});
        // A tab opened in the background counts when the visitor looks at it.
        if (document.visibilityState === 'visible') count();
        else document.addEventListener('visibilitychange', count, { once: true });
    } catch {
        /* storage blocked: the site matters more than the count */
    }
};

export default countVisit;
