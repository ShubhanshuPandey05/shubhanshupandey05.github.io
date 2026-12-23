import mongoose from 'mongoose';

// One row per counted visitor, written by routes/visits.js: when they came and from where.
// Nothing here says who they were, so there is no IP address, browser or ID to look after.
const visitSchema = new mongoose.Schema(
    {
        at: { type: Date, default: Date.now },
        // The name in a shared link (?ref=resume gives 'resume'), the site that linked here
        // ('www.linkedin.com'), the app it was opened in ('linkedinapp'), or '' for a direct visit.
        from: { type: String, default: '' },
        // The first time this browser has ever been counted.
        first: { type: Boolean, default: false },
    },
    { versionKey: false }
);

export default mongoose.model('Visit', visitSchema);
