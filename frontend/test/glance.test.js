// The sentences the Glance design builds from the CMS content: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    duration,
    employer,
    isCurrent,
    listSentence,
    lookingFor,
    mainStack,
    monthIndex,
    numberWord,
    openTo,
    projectId,
    shortName,
    socialUrl,
} from '../src/glance/words.js';

test('a role lasts from its first month to its last, both counted', () => {
    const today = new Date(2026, 11, 24); // 24 Dec 2026
    assert.equal(duration({ start: 'May 2025', end: 'Aug 2025' }, today), '4 months');
    assert.equal(duration({ start: 'Sep 2025', end: 'Feb 2026' }, today), '6 months');
    assert.equal(duration({ start: 'Jul 2026', end: 'Present' }, today), '6 months');
    assert.equal(duration({ start: 'Mar 2025', end: 'Present' }, today), '1 year 10 months');
    assert.equal(duration({ start: 'Jan 2025', end: 'Dec 2025' }, today), '1 year');
    assert.equal(duration({ start: 'Jun 2026', end: 'Jun 2026' }, today), '1 month');
    assert.equal(duration({ start: 'sometime', end: 'Present' }, today), '');
    assert.equal(duration({ start: 'Aug 2026', end: 'May 2026' }, today), '');
});

test('months sort in calendar order', () => {
    assert.ok(monthIndex('May 2025') < monthIndex('Aug 2025'));
    assert.ok(monthIndex('Dec 2025') < monthIndex('Jan 2026'));
    assert.equal(monthIndex('2024'), 2024 * 12);
    assert.equal(monthIndex(''), null);
});

test('a role that has not ended reads as current', () => {
    for (const end of ['Present', 'present', ' Now ', 'Current', 'ongoing']) assert.equal(isCurrent(end), true);
    for (const end of ['Feb 2026', '', undefined]) assert.equal(isCurrent(end), false);
});

test('freelance work is named as such, companies by name', () => {
    assert.equal(employer({ company: 'Freelance' }), 'freelance');
    assert.equal(employer({ company: 'Freelancer' }), 'freelance');
    assert.equal(employer({ company: 'Digital Back Office' }), 'Digital Back Office');
});

test('lists read as a sentence', () => {
    assert.equal(listSentence([]), '');
    assert.equal(listSentence(['Python']), 'Python');
    assert.equal(listSentence(['Python', 'AWS']), 'Python and AWS');
    assert.equal(listSentence(['Python', 'Node.js', 'AWS']), 'Python, Node.js and AWS');
    assert.equal(numberWord(5), 'Five');
    assert.equal(numberWord(41), '41');
});

test('the status line comes from what the bio says he is looking for', () => {
    const preface = {
        paragraphs: ['First paragraph.', 'I own the deployment. I’m looking for software and forward-deployed engineering roles.'],
    };
    assert.equal(lookingFor(preface), 'I’m looking for software and forward-deployed engineering roles.');
    assert.equal(openTo(preface), 'Open to software and forward-deployed engineering roles');
    assert.equal(openTo({ paragraphs: ["I'm open to contract work."] }), 'Open to contract work');
    assert.equal(openTo({ paragraphs: ['Nothing about roles here.'] }), 'Open to software and forward-deployed engineering roles');
});

test('the main stack is the bio’s, spelled the way the CMS spells it', () => {
    const skills = ['Node.js', 'Python', 'TypeScript', 'FastAPI', 'React.js', 'Flutter', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker'].map(
        (name) => ({ name }),
    );
    assert.deepEqual(mainStack(skills), ['Python', 'FastAPI', 'Node.js', 'React.js', 'Flutter', 'PostgreSQL', 'MongoDB', 'AWS']);
    assert.equal(shortName('React.js'), 'React');
    // Too few of them in the CMS: the first eight it lists instead.
    const other = ['Go', 'Rust', 'Kafka'].map((name) => ({ name }));
    assert.deepEqual(mainStack(other), ['Go', 'Rust', 'Kafka']);
});

test('social links are found by platform, however it is spaced', () => {
    const socials = [
        { platform: 'GitHub', url: 'https://github.com/x' },
        { platform: 'Leet Code', url: 'https://leetcode.com/u/x' },
    ];
    assert.equal(socialUrl(socials, /leetcode/i), 'https://leetcode.com/u/x');
    assert.equal(socialUrl(socials, /linkedin/i), '');
});

test('each project has a stable anchor', () => {
    assert.equal(projectId({ key: 'geojobs', title: 'GeoJobs' }), 'project-geojobs');
    assert.equal(projectId({ title: 'Alpha Production & QC Platform' }), 'project-alpha-production-qc-platform');
});
