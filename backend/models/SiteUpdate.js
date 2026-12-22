import mongoose from 'mongoose';

// One document per update in services/siteUpdates.js. The update's name is the _id, so
// MongoDB lets only one server instance create it, and that instance runs the update.
const siteUpdateSchema = new mongoose.Schema({
    _id: { type: String },
    startedAt: { type: Date, required: true },
    doneAt: { type: Date },
    // What the update changed or removed, as it was before, in case it is wanted back.
    before: { type: mongoose.Schema.Types.Mixed },
});

export default mongoose.model('SiteUpdate', siteUpdateSchema);
