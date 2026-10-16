// This fork has no login: a request without any cookie is the one profile, created on first use.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boundPort } from './helpers.mjs';

const API = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('no cookie: /api/me makes the one profile, and every request after is it', async t => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-nologin-'));
  const child = spawn(process.execPath, ['server.js'], { cwd: API, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost' } });
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  let log = '';
  child.stdout.on('data', d => { log += d; });
  child.stderr.on('data', d => { log += d; });
  const base = `http://127.0.0.1:${await boundPort(child, () => log)}`;

  const me = await (await fetch(`${base}/api/me`)).json();
  assert.ok(me.user?.id);
  assert.equal((await (await fetch(`${base}/api/me`)).json()).user.id, me.user.id, 'one profile, not one per request');
  const h = { 'content-type': 'application/json' };
  const put = await fetch(`${base}/api/data`, { method: 'PUT', headers: h, body: JSON.stringify({ state: { workouts: [], routines: [] }, baseRev: 0 }) });
  assert.equal(put.status, 200);
  assert.equal((await (await fetch(`${base}/api/data/rev`)).json()).rev, 1);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dataDir, 'db.json'))).users.length, 1);
});
