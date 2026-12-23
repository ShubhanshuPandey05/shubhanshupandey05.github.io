// The names and numbers behind the Visitors page of the CMS: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT, linkName, sourceOf, summarise } from '../src/utils/visitors.js';

const nameOf = (from) => sourceOf(from).name;

test('every way a place can appear is one source', () => {
    for (const from of ['www.linkedin.com', 'in.linkedin.com', 'lnkd.in', 'com.linkedin.android', 'linkedinapp', 'linkedin']) {
        assert.equal(nameOf(from), 'LinkedIn');
    }
    assert.equal(nameOf('www.google.co.in'), 'Google');
    assert.equal(nameOf('mail.google.com'), 'Email');
    assert.equal(nameOf('wa4a'), 'WhatsApp');
    assert.equal(nameOf(''), DIRECT);
});

test('a place that is not listed keeps its own name', () => {
    assert.equal(nameOf('www.someblog.dev'), 'someblog.dev');
    assert.equal(nameOf('notlinkedin.com'), 'notlinkedin.com');
    assert.equal(nameOf('dev-meetup-surat'), 'Dev meetup surat');
});

test('a shared link carries a short name that reads the same in the list', () => {
    assert.equal(linkName('Résumé'), 'resume');
    assert.equal(linkName('  Dev Meetup, Surat! '), 'dev-meetup-surat');
    assert.equal(nameOf(linkName('दिवाली पोस्ट')), 'दिवाली पोस्ट');
    assert.equal(linkName('!!!'), '');
});

// The calendar day `n` days ago, written the way the API writes it.
const daysAgo = (n) => {
    const date = new Date();
    date.setDate(date.getDate() - n);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
};

const VISITS = [
    { day: daysAgo(400), from: 'github.com', visitors: 5, first: 5 },
    { day: daysAgo(7), from: '', visitors: 4, first: 1 },
    { day: daysAgo(6), from: 'lnkd.in', visitors: 1, first: 0 },
    { day: daysAgo(0), from: 'www.linkedin.com', visitors: 3, first: 2 },
    { day: daysAgo(0), from: '', visitors: 2, first: 1 },
];

test('a week is seven columns that end today, and leaves out the day before it', () => {
    const { visitors, first, direct, sources, columns, monthly } = summarise(VISITS, 7);
    assert.deepEqual({ visitors, first, direct, monthly }, { visitors: 6, first: 3, direct: 2, monthly: false });
    assert.deepEqual(sources.map((s) => [s.name, s.visitors]), [['LinkedIn', 4], [DIRECT, 2]]);
    assert.deepEqual(columns.map((c) => c.visitors), [1, 0, 0, 0, 0, 0, 5]);
});

test('all time starts at the first visitor, and is drawn in months once it is long', () => {
    const all = summarise(VISITS);
    assert.equal(all.visitors, 15);
    assert.equal(all.monthly, true);
    assert.equal(all.columns[0].visitors, 5);
    assert.equal(all.columns.reduce((sum, c) => sum + c.visitors, 0), 15);

    const firstDay = summarise(VISITS.slice(-1));
    assert.equal(firstDay.columns.length, 7);
    assert.equal(firstDay.monthly, false);
});
