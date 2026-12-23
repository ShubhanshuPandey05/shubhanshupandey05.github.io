// Starts the real server next to a database that never answers: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

test('the server listens without waiting for the database', async (t) => {
    const database = createServer().listen(0, '127.0.0.1');
    await once(database, 'listening');
    const server = spawn(process.execPath, ['server.js'], {
        cwd: fileURLToPath(new URL('..', import.meta.url)),
        env: { ...process.env, PORT: '0', MONGO_URI: `mongodb://127.0.0.1:${database.address().port}/test` },
    });
    t.after(() => {
        server.kill();
        database.close();
    });

    let output = '';
    for await (const chunk of server.stdout) {
        output += chunk;
        if (output.includes('Server running')) break;
    }
    assert.match(output, /Server running/);
    assert.doesNotMatch(output, /MongoDB connected/);
});
