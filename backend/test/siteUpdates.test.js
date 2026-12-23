// Runs the start-up updates against an in-memory stand-in for MongoDB: node --test
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import About from '../models/About.js';
import Experience from '../models/Experience.js';
import Project from '../models/Project.js';
import SiteUpdate from '../models/SiteUpdate.js';
import Skill from '../models/Skill.js';
import { resume, version } from '../data/resume.js';
import { skillKey } from '../services/resumeSync.js';
import { runSiteUpdates } from '../services/siteUpdates.js';
import { asSoftwareEngineer } from '../services/wording.js';

// Every call takes a moment, as it does over a network, so that instances starting
// together really do run in between each other's calls.
const stores = new Map();
const matches = (doc, filter) =>
    Object.entries(filter).every(([field, want]) => {
        const value = doc[field] ?? null;
        if (want?.$in) return want.$in.map(String).includes(String(value));
        if (want?.$lt) return value < want.$lt;
        if (want?.$ne === null) return value !== null;
        return want === null ? value === null : String(value) === String(want);
    });
for (const Model of [About, Experience, Project, SiteUpdate, Skill]) {
    const rows = () => stores.get(Model.modelName);
    Model.find = async (filter = {}) => {
        await wait(1);
        return rows().filter((doc) => matches(doc, filter));
    };
    Model.findOne = async (filter = {}) => (await Model.find(filter))[0] || null;
    Model.create = async (data) => {
        await wait(1);
        const doc = new Model(data);
        if (rows().some((row) => String(row._id) === String(doc._id))) throw Object.assign(new Error('E11000'), { code: 11000 });
        rows().push(doc);
        return doc;
    };
    Model.insertMany = async (list) => Promise.all(list.map((data) => Model.create(data)));
    Model.deleteMany = async (filter = {}) => {
        await wait(1);
        stores.set(Model.modelName, rows().filter((doc) => !matches(doc, filter)));
    };
    Model.findOneAndUpdate = async (filter, changes) => {
        await wait(1);
        const doc = rows().find((row) => matches(row, filter)) || null;
        doc?.set(changes);
        return doc;
    };
    Model.updateOne = Model.findOneAndUpdate;
    Model.prototype.save = async function save() {
        await wait(1);
        await this.validate();
        return this;
    };
}

const seed = async (Model, list) => {
    stores.set(Model.modelName, []);
    for (const data of list) await Model.create(data);
};
const minutesAgo = (n) => new Date(Date.now() - n * 60 * 1000);

// How the site stood before the résumé sync: a profile and a few skills added by hand.
beforeEach(async () => {
    await seed(About, [
        {
            name: 'Shubhanshu Pandey',
            title: 'Backend Developer',
            subtitle: 'Building scalable & robust server-side architectures',
            bio: 'Old bio.',
        },
    ]);
    await seed(Skill, [
        { name: 'Node.js', category: 'Backend', proficiency: 90 },
        { name: 'Postman', category: 'Tools' },
    ]);
    await seed(Project, []);
    await seed(Experience, []);
    await seed(SiteUpdate, []);
});
afterEach(() => {
    delete process.env.VERCEL_ENV;
});

test('instances that start together add the résumé’s skills once, not once each', async () => {
    const ran = (await Promise.all(Array.from({ length: 7 }, runSiteUpdates))).flat();
    assert.equal(ran.length, 3, 'each update runs on one instance only');

    const keys = (await Skill.find()).map((s) => skillKey(s.name));
    assert.equal(new Set(keys).size, keys.length, 'no skill is stored twice');
    assert.equal(keys.length, resume.skills.length + 1, 'the résumé’s skills, and Postman');
    assert.equal((await Project.find()).length, resume.projects.length);
    assert.equal((await Experience.find()).length, resume.experience.length);

    const [about] = await About.find();
    assert.equal(about.title, 'Software Engineer');
    assert.equal(about.subtitle, new About().subtitle);
    assert.equal(about.bio, resume.summary);
    assert.equal(about.bundledResume, version);

    assert.deepEqual(await runSiteUpdates(), [], 'nothing is left for the next start');
});

test('repeats already stored are removed: the copy edited last stays, the others are kept on record', async () => {
    await seed(About, [{ title: 'Software Engineer', bundledResume: version }]);
    await seed(Skill, [
        { name: 'WebRTC', category: 'Backend', proficiency: 80, updatedAt: minutesAgo(1) },
        { name: 'WebRTC', category: 'Backend', updatedAt: minutesAgo(9) },
        { name: 'Express', category: 'Backend', updatedAt: minutesAgo(5) },
        { name: 'Express.js', category: 'Backend', updatedAt: minutesAgo(2) },
        { name: 'C', category: 'Backend' },
        { name: 'C++', category: 'Backend' },
    ]);
    await seed(Project, [
        { title: 'Alpha QC', description: 'a', updatedAt: minutesAgo(3) },
        { title: 'Alpha QC', description: 'b', liveUrl: 'https://alpha.example.com', updatedAt: minutesAgo(1) },
        { title: 'Portfolio', description: 'first', githubUrl: 'https://github.com/me/portfolio' },
        { title: 'Portfolio', description: 'second', githubUrl: 'https://github.com/me/portfolio-v2' },
    ]);
    await seed(Experience, [
        { company: 'Bizcompass', role: 'Backend Engineer Intern', start: 'Sep 2025' },
        { company: 'Bizcompass', role: 'Backend Engineer Intern', start: 'Sep 2025' },
        { company: 'Bizcompass', role: 'Software Engineer', start: 'Mar 2026' },
    ]);
    await runSiteUpdates();

    const skills = await Skill.find();
    assert.deepEqual(skills.map((s) => s.name).sort(), ['C', 'C++', 'Express.js', 'WebRTC']);
    assert.equal(skills.find((s) => s.name === 'WebRTC').proficiency, 80);
    assert.deepEqual((await Project.find()).map((p) => p.description).sort(), ['b', 'first', 'second']);
    assert.deepEqual((await Experience.find()).map((j) => j.role).sort(), ['Backend Engineer Intern', 'Software Engineer']);

    const [{ before }] = await SiteUpdate.find({ _id: 'remove-repeats-2026-12-22' });
    assert.deepEqual(before.skills.map((s) => s.name).sort(), ['Express', 'WebRTC']);
    assert.equal(before.projects[0].description, 'a');
    assert.equal(before.experience.length, 1);
});

test('the profile stops saying backend, and what was written by hand stays', async () => {
    const old = [
        'I’m a backend engineer who ships production systems end to end, from multi-tenant SaaS to real-time voice AI agents. Right now I’m building an AI voice receptionist for UK dental practices at Digital Back Office, and running the production, QC and purchasing platform for a PET recycling plant as a freelancer.',
        'I work in Python (FastAPI) and Node.js, PostgreSQL and MongoDB, WebSockets and LLM tool-calling, on AWS and GCP. I own the architecture, the deployment and the iteration after launch, and I like working directly with the people who use what I build. I’m looking for backend and forward-deployed engineering roles.',
    ].join('\n\n');
    await seed(About, [{ title: 'Backend Engineer', subtitle: 'thinking human', bio: old, bundledResume: version }]);
    await runSiteUpdates();
    const [about] = await About.find();
    assert.equal(about.title, 'Software Engineer');
    assert.equal(about.subtitle, 'thinking human');
    assert.equal(about.bio, resume.summary, 'the résumé text stored in November becomes the current one');
    const [{ before }] = await SiteUpdate.find({ _id: 'software-engineer-2026-12-22' });
    assert.deepEqual(before, { title: 'Backend Engineer', subtitle: 'thinking human', bio: old });

    // Once only, so a title set in the CMS afterwards is his to choose.
    about.title = 'Backend Engineer';
    await runSiteUpdates();
    assert.equal(about.title, 'Backend Engineer');
});

test('a preview deployment leaves the stored content alone', async () => {
    process.env.VERCEL_ENV = 'preview';
    assert.deepEqual(await runSiteUpdates(), []);
    assert.equal((await About.find())[0].title, 'Backend Developer');
    assert.equal((await SiteUpdate.find()).length, 0);

    process.env.VERCEL_ENV = 'production';
    assert.equal((await runSiteUpdates()).length, 3);
});

test('an update cut short is taken over later, not straight away', async () => {
    const name = `bundled-resume-${version}`;
    await seed(SiteUpdate, [{ _id: name, startedAt: minutesAgo(1) }]);
    assert.deepEqual(await runSiteUpdates(), [], 'the instance that claimed it may still be working');

    await seed(SiteUpdate, [{ _id: name, startedAt: minutesAgo(3) }]);
    const ran = (await Promise.all([runSiteUpdates(), runSiteUpdates()])).flat();
    assert.equal(ran.length, 3);
    assert.equal(new Set(ran).size, 3, 'only one instance takes it over');
});

test('text that introduces him says software engineer; the rest keeps its backends', () => {
    const cases = {
        'Backend Developer': 'Software Engineer',
        'Senior Back-end Engineer': 'Senior Software Engineer',
        'BACKEND ENGINEER': 'SOFTWARE ENGINEER',
        'Backend engineer who ships production systems': 'Software engineer who ships production systems',
        'one of the backend software engineers there': 'one of the software engineers there',
        'targeting backend and forward-deployed engineering roles.': 'targeting software and forward-deployed engineering roles.',
        'open to backend, platform or AI roles': 'open to software, platform or AI roles',
        'Previously a Backend Engineer Intern at Bizcompass.': 'Previously a Backend Engineer Intern at Bizcompass.',
        'A Flutter app and a FastAPI backend.': 'A Flutter app and a FastAPI backend.',
        'I build backends.': 'I build backends.',
        '': '',
    };
    for (const [text, expected] of Object.entries(cases)) assert.equal(asSoftwareEngineer(text), expected);
});
