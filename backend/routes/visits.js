import express from 'express';
import { isbot } from 'isbot';
import Visit from '../models/Visit.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Anyone can call the counter, so one address can only add so many visitors an hour. That is
// room for a whole office or classroom, but not for a script in a loop. Kept in memory only.
export const HOURLY_LIMIT = 100;
const HOUR = 60 * 60 * 1000;
let hour = { start: 0, counts: new Map() };

const overLimit = (address) => {
    if (Date.now() - hour.start > HOUR) hour = { start: Date.now(), counts: new Map() };
    const count = (hour.counts.get(address) || 0) + 1;
    hour.counts.set(address, count);
    return count > HOURLY_LIMIT;
};

// Keeps what a site address or a link name can hold, and drops the rest.
const cleanFrom = (value) =>
    String(value || '')
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}.:_-]/gu, '')
        .slice(0, 60);

// POST /api/visits — public. The site calls it when a visitor arrives, at most once a day
// for each place they come from (frontend/src/utils/countVisit.js). Accepts { from, first }.
router.post('/', express.urlencoded({ extended: false, limit: '1kb' }), async (req, res) => {
    const browser = req.get('user-agent');
    if (!browser || isbot(browser)) return res.status(204).end();
    if (overLimit(req.ip)) return res.status(429).json({ message: 'Too many visits.' });
    try {
        await Visit.create({ from: cleanFrom(req.body.from), first: req.body.first === '1' });
        res.status(204).end();
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// GET /api/visits?tz=Asia/Kolkata — admin only. For every day that had visitors, how many
// came from each place. Days are calendar days in the reader's time zone.
router.get('/', authMiddleware, async (req, res) => {
    try {
        const timezone = String(req.query.tz || 'UTC');
        const visits = await Visit.aggregate([
            {
                $group: {
                    _id: { day: { $dateToString: { date: '$at', format: '%Y-%m-%d', timezone } }, from: '$from' },
                    visitors: { $sum: 1 },
                    first: { $sum: { $cond: ['$first', 1, 0] } },
                },
            },
            { $project: { _id: 0, day: '$_id.day', from: '$_id.from', visitors: 1, first: 1 } },
            { $sort: { day: 1, visitors: -1 } },
        ]);
        res.json(visits);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

export default router;
