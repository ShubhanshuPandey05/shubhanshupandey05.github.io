import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { setTimeout as wait } from 'timers/promises';

import authRoutes from './routes/auth.js';
import aboutRoutes from './routes/about.js';
import projectRoutes from './routes/projects.js';
import skillRoutes from './routes/skills.js';
import socialLinkRoutes from './routes/socialLinks.js';
import blogRoutes from './routes/blogs.js';
import uploadRoutes from './routes/uploads.js';
import settingsRoutes from './routes/settings.js';
import experienceRoutes from './routes/experience.js';
import visitRoutes from './routes/visits.js';
import resumeRoutes from './routes/resume.js';
import { runSiteUpdates } from './services/siteUpdates.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// The host's proxy passes the visitor's address on; without this, req.ip is the proxy's own.
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB, then bring the stored content up to date with this version of the site.
const upToDate = mongoose
    .connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('✅ MongoDB connected');
        // The site still works if an update fails.
        try {
            const ran = await runSiteUpdates();
            if (ran.length) console.log(`📄 Site updates applied: ${ran.join(', ')}`);
        } catch (err) {
            console.error('⚠️ Could not finish the site updates:', err.message);
        }
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    });

// The updates change what these routes return. Requests to them wait until the updates are done,
// because Vercel can pause a server that has nothing left to answer. That takes a few seconds,
// once per update. After eight seconds, visitors get the content as it is.
const ready = Promise.race([upToDate, wait(8000)]);
app.use(['/api/about', '/api/experience', '/api/projects', '/api/skills', '/api/resume'], (req, res, next) =>
    ready.then(() => next())
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/about', aboutRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/social-links', socialLinkRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/experience', experienceRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/visits', visitRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start listening without waiting for the database. Vercel stops a server that takes more than a
// few seconds to get here, and Mongoose holds each query until it is connected.
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
