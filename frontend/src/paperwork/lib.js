import { useEffect, useState, useSyncExternalStore } from 'react';

/* Small helpers shared by every Paperwork page. */

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a || 1));
    return t * t * (3 - 2 * t);
};
// Frame-rate independent easing toward a target (rate: how quickly, per second).
export const damp = (current, target, rate, dt) => lerp(current, target, 1 - Math.exp(-rate * dt));

const media = (query) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null);
export const reducedMotion = () => !!media('(prefers-reduced-motion: reduce)')?.matches;
export const finePointer = () => !!media('(hover: hover) and (pointer: fine)')?.matches;
export const useMedia = (query) =>
    useSyncExternalStore(
        (cb) => {
            const m = media(query);
            m?.addEventListener('change', cb);
            return () => m?.removeEventListener('change', cb);
        },
        () => !!media(query)?.matches,
        () => false
    );

export const isDark = () => !document.documentElement.classList.contains('light');

/* ---------- Words ---------- */

export const NAME = 'Shubhanshu Pandey';
export const ROLE = 'Software engineer';

// He is a software engineer. Older copy in the CMS may still introduce him as a backend
// engineer or developer, so his own introduction is read with that corrected. The titles of
// jobs he has held are left alone.
export const introduce = (text = '') =>
    String(text)
        .replace(/\b([Bb])ack-?end\s+([Ee]ngineer|[Dd]eveloper)\b/g, (_, b, noun) => `${b === 'B' ? 'S' : 's'}oftware ${noun[0] === 'E' || noun[0] === 'D' ? 'E' : 'e'}ngineer`)
        .replace(/\bbackend and forward-deployed engineering roles\b/g, 'software and forward-deployed engineering roles');

export const useTitle = (title) => {
    useEffect(() => {
        document.title = title ? `${title} · ${NAME}` : `${NAME} · Software Engineer`;
    }, [title]);
};

export const slug = (s = '') =>
    String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
export const PROJECT_HASH = '#project/';
export const projectKey = (p) => slug(p.key || p.title);

const NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
export const inWords = (n) => NUMBERS[n] || String(n);
export const pad = (n, len = 2) => String(n).padStart(len, '0');
export const host = (url) => {
    try {
        return new URL(url).host.replace(/^www\./, '');
    } catch {
        return '';
    }
};
export const isCurrent = (end) => /^(present|now|current|today)$/i.test(String(end || '').trim());

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
// "Jul 2026" → a count of months, so jobs can be placed on one time sheet. Present is now.
export const monthOf = (text) => {
    if (isCurrent(text)) {
        const now = new Date();
        return now.getFullYear() * 12 + now.getMonth();
    }
    const m = String(text || '').match(/([a-z]{3})[a-z]*\.?\s*,?\s*(\d{4})/i);
    if (m) {
        const k = MONTHS.indexOf(m[1].toLowerCase());
        if (k >= 0) return Number(m[2]) * 12 + k;
    }
    const year = String(text || '').match(/(\d{4})/);
    return year ? Number(year[1]) * 12 : null;
};
export const monthName = (n) => `${MONTHS[((n % 12) + 12) % 12].replace(/^./, (c) => c.toUpperCase())}`;

export const noteDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const readTime = (post) => {
    const words = (post.content || '').trim().split(/\s+/).filter(Boolean).length;
    return words ? `${Math.max(1, Math.round(words / 220))} min read` : '';
};
export const excerpt = (post, length = 160) =>
    post.excerpt || `${(post.content || '').replace(/[#>*`_[\]()-]/g, '').replace(/\s+/g, ' ').trim().slice(0, length)}…`;

export const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
};

// True while the visitor is typing somewhere: shortcuts stay out of the way.
export const typing = (e) => {
    const t = e.target;
    return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
};

/* ---------- The clock in Surat ---------- */

const surat = (opts) => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', ...opts });
// "22 dec 2026", for the rubber stamps
export const suratDate = () => {
    const [day, month, year] = new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'numeric', year: 'numeric' }).split('/');
    return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
};
export const useClock = () => {
    const [time, setTime] = useState(() => surat());
    useEffect(() => {
        const id = setInterval(() => setTime(surat()), 10000);
        return () => clearInterval(id);
    }, []);
    return time;
};

/* ---------- Ink and paper colours, read from the stylesheet so there is one list of them ---------- */

const parse = (value) => {
    const v = value.trim();
    if (v.startsWith('#')) {
        const h = v.length === 4 ? [...v.slice(1)].map((c) => c + c).join('') : v.slice(1);
        return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    }
    const n = v.match(/[\d.]+/g)?.map(Number) || [0, 0, 0];
    return n.slice(0, 3).map((c) => c / 255);
};
export const readColors = (el, names) => {
    const css = getComputedStyle(el);
    return names.map((name) => parse(css.getPropertyValue(name) || '#000'));
};
