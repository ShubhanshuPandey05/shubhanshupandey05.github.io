import {
    FaDev,
    FaDiscord,
    FaFacebookF,
    FaGithub,
    FaGoogle,
    FaHackerNews,
    FaInstagram,
    FaLinkedinIn,
    FaMedium,
    FaRedditAlien,
    FaSlack,
    FaStackOverflow,
    FaTelegram,
    FaThreads,
    FaWhatsapp,
    FaXTwitter,
    FaYahoo,
    FaYoutube,
} from 'react-icons/fa6';
import { FiBriefcase, FiCornerDownRight, FiFileText, FiGlobe, FiLink, FiMail, FiSearch } from 'react-icons/fi';
import { SiClaude, SiDuckduckgo, SiGooglegemini, SiIndeed, SiLeetcode, SiOpenai, SiPerplexity } from 'react-icons/si';

/*
 * Turns what the counter recorded into what the CMS shows. A visit says where it came from
 * in one of three ways: the name in a shared link ("resume"), the site or Android app that
 * linked here ("www.linkedin.com"), or the app whose own browser it opened in ("linkedinapp").
 * Each source below lists all the ones that mean the same place. A place that isn't listed
 * still counts, under its own address or name.
 */

export const DIRECT = 'Direct';

const SOURCES = [
    ['LinkedIn', FaLinkedinIn, 'linkedin linkedin.com lnkd.in com.linkedin.android linkedinapp'],
    ['GitHub', FaGithub, 'github github.com'],
    ['Résumé', FiFileText, 'resume cv'],
    ['Email', FiMail, 'email mail gmail outlook mail.google.com com.google.android.gm outlook.com outlook.live.com outlook.office.com mail.yahoo.com mail.zoho.com mail.zoho.in'],
    ['WhatsApp', FaWhatsapp, 'whatsapp whatsapp.com wa.me com.whatsapp waios wa4a'],
    ['Telegram', FaTelegram, 'telegram telegram.org t.me org.telegram.messenger'],
    ['Instagram', FaInstagram, 'instagram instagram.com com.instagram.android'],
    ['Threads', FaThreads, 'threads threads.net threads.com com.instagram.barcelona barcelona'],
    ['Facebook', FaFacebookF, 'facebook facebook.com fb.com messenger.com com.facebook.katana fban fb_iab'],
    ['X (Twitter)', FaXTwitter, 'x twitter x.com twitter.com t.co com.twitter.android'],
    ['Reddit', FaRedditAlien, 'reddit reddit.com com.reddit.frontpage'],
    ['YouTube', FaYoutube, 'youtube youtube.com youtu.be com.google.android.youtube'],
    ['Discord', FaDiscord, 'discord discord.com com.discord'],
    ['Slack', FaSlack, 'slack slack.com com.slack'],
    ['Google', FaGoogle, 'google google.com com.google.android.googlequicksearchbox'],
    ['Bing', FiSearch, 'bing bing.com'],
    ['DuckDuckGo', SiDuckduckgo, 'duckduckgo duckduckgo.com'],
    ['Yahoo', FaYahoo, 'yahoo yahoo.com'],
    ['ChatGPT', SiOpenai, 'chatgpt chatgpt.com chat.openai.com'],
    ['Claude', SiClaude, 'claude claude.ai'],
    ['Gemini', SiGooglegemini, 'gemini gemini.google.com'],
    ['Perplexity', SiPerplexity, 'perplexity perplexity.ai'],
    ['LeetCode', SiLeetcode, 'leetcode leetcode.com'],
    ['Stack Overflow', FaStackOverflow, 'stackoverflow stackoverflow.com'],
    ['Hacker News', FaHackerNews, 'hackernews news.ycombinator.com'],
    ['Medium', FaMedium, 'medium medium.com'],
    ['DEV', FaDev, 'dev dev.to'],
    ['Naukri', FiBriefcase, 'naukri naukri.com'],
    ['Indeed', SiIndeed, 'indeed indeed.com'],
    ['Internshala', FiBriefcase, 'internshala internshala.com'],
    ['Wellfound', FiBriefcase, 'wellfound wellfound.com angel.co'],
];

const KNOWN = new Map(SOURCES.flatMap(([name, icon, places]) => places.split(' ').map((place) => [place, { name, icon }])));

export const sourceOf = (from) => {
    if (!from || from === 'direct') return { name: DIRECT, icon: FiCornerDownRight };
    // Every country has its own Google (google.co.in, google.de).
    let place = from.replace(/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/, '$1google.com');
    // in.linkedin.com is LinkedIn too, so drop subdomains until something matches.
    while (place) {
        if (KNOWN.has(place)) return KNOWN.get(place);
        const parent = place.slice(place.indexOf('.') + 1);
        place = parent.includes('.') ? parent : '';
    }
    if (from.includes('.')) return { name: from.replace(/^www\./, ''), icon: FiGlobe };
    const words = from.replace(/[-_]+/g, ' ').trim();
    return { name: words.charAt(0).toUpperCase() + words.slice(1), icon: FiLink };
};

// The name a shared link carries: "Diwali post" gives ?ref=diwali-post, and its visitors are
// listed under "Diwali post". Accents are dropped, so "Résumé" gives a plain "resume".
export const linkName = (text) =>
    text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .normalize('NFC')
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
        .slice(0, 60)
        .replace(/^-|-$/g, '');

// Days on the CMS are the owner's own, so the API needs to know where they are.
export const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

const pad = (n) => String(n).padStart(2, '0');
const dayOf = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const dateOf = (day) => {
    const [year, month, date] = day.split('-').map(Number);
    return new Date(year, month - 1, date);
};

// More days than this and the chart shows months instead.
const MOST_DAYS = 92;

/*
 * The numbers for the last `days` days, or for all time without it.
 * `visits` is what GET /api/visits returns: [{ day, from, visitors, first }].
 */
export const summarise = (visits, days) => {
    const now = new Date();
    const daysAgo = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
    const since = visits.length ? dateOf(visits[0].day) : now;
    // All time starts at the first visitor, but never shows less than a week.
    const start = days ? daysAgo(days - 1) : new Date(Math.min(daysAgo(6), since));
    const monthly = start < daysAgo(MOST_DAYS);

    // One column per day (or month), including the ones without visitors.
    const columns = new Map();
    const [year, month, date] = [start.getFullYear(), start.getMonth(), start.getDate()];
    for (let i = 0; ; i++) {
        const from = monthly ? new Date(year, month + i, 1) : new Date(year, month, date + i);
        if (from > now) break;
        columns.set(monthly ? dayOf(from).slice(0, 7) : dayOf(from), { date: from, visitors: 0, sources: {} });
    }

    const sources = new Map();
    let visitors = 0;
    let first = 0;
    visits.forEach((visit) => {
        const column = columns.get(monthly ? visit.day.slice(0, 7) : visit.day);
        if (!column) return;
        const { name, icon } = sourceOf(visit.from);
        const source = sources.get(name) || { name, icon, visitors: 0 };
        source.visitors += visit.visitors;
        sources.set(name, source);
        column.sources[name] = (column.sources[name] || 0) + visit.visitors;
        column.visitors += visit.visitors;
        visitors += visit.visitors;
        first += visit.first;
    });

    return {
        visitors,
        first,
        direct: sources.get(DIRECT)?.visitors || 0,
        sources: [...sources.values()].sort((a, b) => b.visitors - a.visitors),
        columns: [...columns.values()],
        monthly,
        // The day counting began, when that falls inside this period.
        began: since > start || !days ? since : null,
    };
};
