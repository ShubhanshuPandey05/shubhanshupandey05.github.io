// Merges live CMS data over the curated copy in content.js. Shared by every design.
import * as content from './content';

export const byOrder = (list) => [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

// The first of each, by the name `keyOf` gives it. The same thing saved twice shows once.
const once = (list, keyOf) => {
    const seen = new Set();
    return list.filter((item) => {
        const key = keyOf(item);
        if (key && seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};

// "Node.js", "NodeJS" and "node js" are the same skill. Matches skillKey in the backend's resumeSync.js.
const skillKey = (name = '') =>
    name
        .toLowerCase()
        .replace(/[^a-z0-9+#]/g, '')
        .replace(/(.)js$/, '$1');

export const skillsFrom = (remote) => (remote.length ? once(byOrder(remote), (s) => skillKey(s.name)) : content.skills);

// Pair an API project with its curated, rewritten copy (matched by repo URL or title).
// Once the résumé sync owns a project (source: 'resume'), the résumé's words win and the
// curated entry only lends its design touches (stage letters, kicker, key).
export const curate = (apiProject) => {
    const haystack = `${apiProject.githubUrl || ''} ${apiProject.title || ''}`.toLowerCase();
    const curated = content.projects.find((c) => c.match.some((m) => haystack.includes(m)));
    const fromResume = apiProject.source === 'resume';
    if (curated && !fromResume) {
        return {
            ...curated,
            githubUrl: apiProject.githubUrl || curated.githubUrl,
            liveUrl: apiProject.liveUrl || curated.liveUrl,
        };
    }
    return {
        key: curated?.key ?? null,
        stage: curated?.stage,
        title: curated?.title || apiProject.title,
        kicker: curated?.kicker || apiProject.category || 'Project',
        year: curated?.year || (apiProject.createdAt ? String(new Date(apiProject.createdAt).getFullYear()) : ''),
        deck: apiProject.description,
        body: apiProject.longDescription ? [apiProject.longDescription] : [],
        techStack: apiProject.techStack || [],
        githubUrl: apiProject.githubUrl || curated?.githubUrl,
        liveUrl: apiProject.liveUrl || curated?.liveUrl,
        category: apiProject.category,
    };
};

export const projectsFrom = (remote) =>
    remote.length ? once(byOrder(remote).map(curate), (p) => `${p.title} ${p.githubUrl || ''}`.toLowerCase()) : content.projects;

// Work history from the résumé sync, or the curated list until the first sync.
export const experienceFrom = (remote) =>
    Array.isArray(remote) && remote.length
        ? once(byOrder(remote), (job) => `${job.company} ${job.role} ${job.start}`.toLowerCase()).map((job) => ({
              company: job.company,
              role: job.role,
              place: job.place || '',
              start: job.start || '',
              end: job.end || '',
              summary: job.summary || '',
              points: job.points || [],
              tags: job.tags || [],
          }))
        : content.experience;

// The About copy: after a résumé sync, its summary replaces the curated paragraphs.
export const prefaceFrom = (about) => {
    const bio = about?.resumeSync?.syncedAt ? (about.bio || '').trim() : '';
    if (!bio) return content.preface;
    const paragraphs = bio
        .split(/\n\s*\n/)
        .map((p) => p.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
    return { ...content.preface, paragraphs };
};
