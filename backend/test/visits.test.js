// Runs the visit counter over HTTP with the database call stubbed out: node --test
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import Visit from '../models/Visit.js';
import visitRoutes, { HOURLY_LIMIT } from '../routes/visits.js';

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

let saved = [];
Visit.create = async (visit) => saved.push(visit);

let server;
let url;
before(async () => {
    const app = express();
    app.set('trust proxy', 1);
    app.use('/api/visits', visitRoutes);
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    url = `http://127.0.0.1:${server.address().port}/api/visits`;
});
after(() => server.close());
beforeEach(() => {
    saved = [];
});

const visit = (body, { browser = CHROME, address = '203.0.113.1' } = {}) =>
    fetch(url, { method: 'POST', headers: { 'User-Agent': browser, 'X-Forwarded-For': address }, body: new URLSearchParams(body) });

test('a visit is saved with where it came from', async () => {
    const res = await visit({ from: 'www.linkedin.com', first: '1' });
    assert.equal(res.status, 204);
    await visit({ from: '', first: '' });
    assert.deepEqual(saved, [
        { from: 'www.linkedin.com', first: true },
        { from: '', first: false },
    ]);
});

test('only what a site address or link name can hold is kept', async () => {
    await visit({ from: 'Diwali-Post' });
    await visit({ from: '<img src=x onerror=alert(1)>' });
    await visit({ from: 'दिवाली' });
    await visit({ from: 'a'.repeat(500) });
    assert.deepEqual(
        saved.map((v) => v.from),
        ['diwali-post', 'imgsrcxonerroralert1', 'दिवाली', 'a'.repeat(60)]
    );
});

test('crawlers and scripts are not counted', async () => {
    for (const browser of ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'HeadlessChrome/143.0', 'curl/8.5.0']) {
        assert.equal((await visit({ from: '' }, { browser })).status, 204);
    }
    assert.equal(saved.length, 0);
});

test('one address can only add so many visitors an hour', async () => {
    const address = '198.51.100.7';
    for (let i = 0; i < HOURLY_LIMIT; i++) await visit({ from: 'loop' }, { address });
    assert.equal((await visit({ from: 'loop' }, { address })).status, 429);
    assert.equal(saved.length, HOURLY_LIMIT);
    assert.equal((await visit({ from: 'someone-else' }, { address: '198.51.100.8' })).status, 204);
});

test('reading the numbers needs a sign-in', async () => {
    assert.equal((await fetch(url)).status, 401);
});
