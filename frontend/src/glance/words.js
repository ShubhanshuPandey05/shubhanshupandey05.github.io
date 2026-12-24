/*
 * Plain functions that turn the CMS content into the short sentences Glance
 * shows. No React here, so the tests can run them directly (test/glance.test.js).
 */

export const host = (url) => {
    try {
        return new URL(url).host.replace(/^www\./, '');
    } catch {
        return '';
    }
};

export const slug = (s = '') =>
    String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

// The anchor of a project on the home page: /#project-geojobs.
export const projectId = (p) => `project-${slug(p.key || p.title)}`;

export const plain = (text = '') => text.replace(/\*/g, '');

export const isCurrent = (end) => /^(present|now|current|today|ongoing)$/i.test(String(end || '').trim());

// "Jul 2026" -> 2026. Anything without a year gives null.
export const yearOf = (s = '') => {
    const m = String(s).match(/(19|20)\d{2}/);
    return m ? Number(m[0]) : null;
};

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
// "Jul 2026" -> a sortable number (2026 * 12 + 6). Unknown months count as January.
export const monthIndex = (s = '') => {
    const year = yearOf(s);
    if (year === null) return null;
    const m = MONTHS.indexOf(String(s).trim().slice(0, 3).toLowerCase());
    return year * 12 + Math.max(0, m);
};

// How long a role lasted, counting both the first and last month: "6 months", "1 year 2 months".
export const duration = (job, today = new Date()) => {
    const start = monthIndex(job.start);
    const end = isCurrent(job.end) ? today.getFullYear() * 12 + today.getMonth() : monthIndex(job.end);
    if (start === null || end === null || end < start) return '';
    const months = end - start + 1;
    const y = Math.floor(months / 12);
    const m = months % 12;
    const part = (n, word) => (n ? `${n} ${word}${n === 1 ? '' : 's'}` : '');
    return [part(y, 'year'), part(m, 'month')].filter(Boolean).join(' ');
};

// The job's company as a reader would say it: "Digital Back Office", or "freelance".
export const employer = (job) => (/^freelanc/i.test(job.company || '') ? 'freelance' : job.company);

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
export const numberWord = (n) => WORDS[n] || String(n);

// "Python, Node.js and AWS".
export const listSentence = (items) => {
    if (items.length <= 1) return items.join('');
    return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
};

// "I'm looking for software and forward-deployed engineering roles." taken from the bio, if it says so.
export const lookingFor = (preface) => {
    const text = (preface?.paragraphs || []).join(' ');
    const sentence = text.match(/I[’']m (?:looking for|open to)[^.]*\./i)?.[0];
    return sentence || 'I’m looking for software and forward-deployed engineering roles.';
};

// "Open to software and forward-deployed engineering roles", the same sentence as a status line.
export const openTo = (preface) => {
    const sentence = lookingFor(preface).replace(/\.$/, '');
    const what = sentence.replace(/^I[’']m (?:looking for|open to)\s*/i, '');
    return what ? `Open to ${what}` : 'Open to engineering roles';
};

/*
 * The stack named in the bio ("Python (FastAPI) and Node.js, React and Flutter,
 * PostgreSQL and MongoDB ... on AWS and GCP"), as the CMS spells each skill.
 * Shown in bold and on the first screen.
 */
const MAIN = ['Python', 'FastAPI', 'Node.js', 'React', 'Flutter', 'PostgreSQL', 'MongoDB', 'AWS'];
const SHORT = { 'React.js': 'React', 'Express.js': 'Express' };
export const shortName = (name) => SHORT[name] || name;
export const mainStack = (skills) => {
    const names = skills.map((s) => s.name);
    const found = MAIN.map((m) => names.find((n) => n.toLowerCase().replace(/\.js$/, '') === m.toLowerCase().replace(/\.js$/, ''))).filter(
        Boolean,
    );
    return found.length >= 4 ? found : names.slice(0, 8);
};

// A social link by platform name ("LinkedIn", "Leet Code").
export const socialUrl = (socials, re) => socials.find((s) => re.test(String(s.platform || '').replace(/\s+/g, '')))?.url || '';
