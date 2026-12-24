import About from '../models/About.js';
import { resume, resumeUrl, version } from '../data/resume.js';
import { applyResume } from './resumeSync.js';

// Applies the résumé bundled in data/resume.js once per version (see siteUpdates.js), and returns
// what it replaced or removed. About.bundledResume remembers the version applied.
//
// A résumé uploaded in the CMS since that version was written wins. If the sync has read it, the
// site already matches it. If the sync failed, the site still needs this content, but the
// uploaded file stays the one people download.
export const applyBundledResume = async () => {
    const about = (await About.findOne()) || (await About.create({}));
    const { status, attemptedAt } = about.resumeSync || {};
    const uploadedSince = attemptedAt > new Date(version);
    if (about.bundledResume === version || (uploadedSince && status === 'synced')) return null;

    const result = await applyResume(resume);
    const before = { bio: about.bio, resumeUrl: about.resumeUrl, repeats: result.repeats };
    about.bio = result.summary;
    about.bundledResume = version;
    if (!uploadedSince) {
        const now = new Date();
        about.resumeUrl = resumeUrl;
        about.resumeSync = {
            status: 'synced',
            resumeUrl,
            attemptedAt: now,
            syncedAt: now,
            error: '',
            counts: {
                projects: result.projects.count,
                skills: result.skills.count,
                experience: result.experience.count,
            },
        };
    }
    await about.save();
    return before;
};
