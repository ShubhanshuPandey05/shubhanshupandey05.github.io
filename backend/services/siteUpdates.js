import SiteUpdate from '../models/SiteUpdate.js';
import { version as resumeVersion } from '../data/resume.js';
import { applyBundledResume } from './bundledResume.js';
import { removeRepeats } from './resumeSync.js';
import { rewordProfile } from './wording.js';

// Changes to the stored content that ship with a new version of the site. The server runs
// them on start-up, in this order and once each. Add new ones to the end.
//
// Vercel can start several instances at the same moment, so an instance claims an update
// before it runs it. Without that, every instance applied the bundled résumé for itself, and
// each new skill was stored once per instance.
const updates = [
    { name: `bundled-resume-${resumeVersion}`, run: applyBundledResume },
    { name: 'remove-repeats-2026-12-22', run: removeRepeats },
    { name: 'software-engineer-2026-12-22', run: rewordProfile },
];

// A claim this old with no finish means the instance was stopped part-way. Every update is
// safe to run again, so the next instance to start takes it over.
const STALLED_AFTER_MS = 2 * 60 * 1000;

const claim = async (name) => {
    const startedAt = new Date();
    try {
        await SiteUpdate.create({ _id: name, startedAt });
        return true;
    } catch (error) {
        if (error.code !== 11000) throw error;
    }
    const stalled = await SiteUpdate.findOneAndUpdate(
        { _id: name, doneAt: null, startedAt: { $lt: new Date(startedAt - STALLED_AFTER_MS) } },
        { startedAt }
    );
    return Boolean(stalled);
};

// Returns the names of the updates this instance ran.
export const runSiteUpdates = async () => {
    // A preview deployment can share the live database, and a branch must not change what is
    // stored there before it is merged.
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return [];

    const done = new Set((await SiteUpdate.find({ doneAt: { $ne: null } })).map((update) => update._id));
    const ran = [];
    for (const { name, run } of updates) {
        if (done.has(name)) continue;
        // Another instance has it, and will carry on with the ones after it.
        if (!(await claim(name))) break;
        const before = (await run()) || null;
        await SiteUpdate.updateOne({ _id: name }, { doneAt: new Date(), before });
        ran.push(name);
    }
    return ran;
};
