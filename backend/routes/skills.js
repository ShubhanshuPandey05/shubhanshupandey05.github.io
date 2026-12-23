import express from 'express';
import Skill from '../models/Skill.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { skillKey } from '../services/resumeSync.js';

const router = express.Router();

// Refuses a second entry for a skill that is already listed, such as "NodeJS" next to
// "Node.js", which would show twice on the site.
const refuseRepeat = async (req, res, next) => {
    try {
        const key = skillKey(req.body?.name);
        const listed = key && (await Skill.find()).find((s) => skillKey(s.name) === key && String(s._id) !== req.params.id);
        if (listed) return res.status(409).json({ message: `${listed.name} is already listed under ${listed.category}.` });
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
};

// GET /api/skills — public
router.get('/', async (req, res) => {
    try {
        const skills = await Skill.find().sort({ category: 1, order: 1 });
        res.json(skills);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// POST /api/skills — admin only
router.post('/', authMiddleware, refuseRepeat, async (req, res) => {
    try {
        const skill = await Skill.create(req.body);
        res.status(201).json(skill);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// PUT /api/skills/:id — admin only
router.put('/:id', authMiddleware, refuseRepeat, async (req, res) => {
    try {
        const skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!skill) return res.status(404).json({ message: 'Skill not found.' });
        res.json(skill);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// DELETE /api/skills/:id — admin only
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const skill = await Skill.findByIdAndDelete(req.params.id);
        if (!skill) return res.status(404).json({ message: 'Skill not found.' });
        res.json({ message: 'Skill deleted.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

export default router;
