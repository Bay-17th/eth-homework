import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';

const host = '127.0.0.1';
const port = process.env.LIVE_MATCH_API_TEST_PORT ?? '3101';
const baseUrl = `http://${host}:${port}`;
const startupTimeoutMs = 120_000;
const storeDir = path.join(process.cwd(), '.data');
const storeFile = path.join(storeDir, 'live-matches.json');

function collectStream(stream, bucket) {
  stream.on('data', (chunk) => {
    bucket.push(chunk.toString());
    const combined = bucket.join('');

    if (combined.length > 10_000) {
      bucket.splice(0, bucket.length, combined.slice(-10_000));
    }
  });
}

function formatLogs(stdout, stderr) {
  const parts = [];

  if (stdout.length > 0) {
    parts.push(`stdout:\n${stdout.join('')}`);
  }

  if (stderr.length > 0) {
    parts.push(`stderr:\n${stderr.join('')}`);
  }

  return parts.join('\n---\n');
}

async function waitForServer(url, getExitCode) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < startupTimeoutMs) {
    if (getExitCode() !== null) {
      throw new Error(`Next server exited early with code ${getExitCode()}.`);
    }

    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (response.ok) {
        return;
      }
    } catch {
      // Server not ready yet.
    }

    await delay(1_000);
  }

  throw new Error(`Timed out waiting for Next server at ${url}`);
}

async function requestJson(input, init) {
  const response = await fetch(input, {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers,
    },
    cache: 'no-store',
  });

  const payload = await response.json().catch(() => null);
  return { payload, response };
}

async function waitForMatchStatus(matchId, expectedStatus) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < 15_000) {
    const { payload, response } = await requestJson(`${baseUrl}/api/matches`);
    assert.equal(response.status, 200, 'expected /api/matches poll to succeed');

    const match = Array.isArray(payload)
      ? payload.find((item) => item?.id === matchId)
      : null;

    if (match?.status === expectedStatus) {
      return match;
    }

    await delay(400);
  }

  throw new Error(`Timed out waiting for match ${matchId} to reach ${expectedStatus}.`);
}

async function readStoredMatches() {
  const raw = await readFile(storeFile, 'utf8');
  return JSON.parse(raw);
}

async function backupStoreFile() {
  try {
    await access(storeFile);
    return await readFile(storeFile, 'utf8');
  } catch {
    return null;
  }
}

async function restoreStoreFile(snapshot) {
  await mkdir(storeDir, { recursive: true });

  if (snapshot === null) {
    await rm(storeFile, { force: true });
    return;
  }

  await writeFile(storeFile, snapshot, 'utf8');
}

async function main() {
  const storeSnapshot = await backupStoreFile();
  const stdout = [];
  const stderr = [];
  const shell = process.env.SHELL ?? (os.platform() === 'win32' ? 'cmd.exe' : '/bin/zsh');
  const command = `NEXT_TELEMETRY_DISABLED=1 npm run dev -- --webpack --hostname ${host} --port ${port}`;
  const shellArgs = shell.endsWith('cmd.exe')
    ? ['/d', '/s', '/c', `set NEXT_TELEMETRY_DISABLED=1 && npm run dev -- --webpack --hostname ${host} --port ${port}`]
    : ['-lc', command];

  const server = spawn(shell, shellArgs, {
    cwd: process.cwd(),
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  collectStream(server.stdout, stdout);
  collectStream(server.stderr, stderr);

  let exitCode = null;
  server.on('exit', (code) => {
    exitCode = code;
  });

  try {
    await waitForServer(`${baseUrl}/api/matches`, () => exitCode);

    let result = await requestJson(`${baseUrl}/api/matches`, { method: 'DELETE' });
    assert.equal(result.response.status, 200);
    assert.deepEqual(result.payload, []);
    console.log('PASS: cleared server-backed live match store');

    result = await requestJson(`${baseUrl}/api/matches`, {
      method: 'POST',
      body: JSON.stringify({ invalid: true }),
    });
    assert.equal(result.response.status, 400);
    console.log('PASS: invalid match payload rejected');

    const createPayload = {
      problemId: 'py-204',
      leftAgentId: 'needle',
      leftSkillId: 'test-first',
      rightAgentId: 'forge',
      rightSkillId: 'safe-patch',
      potBnb: '0.08',
      lane: 'Ranked',
      creatorWallet: '0x1234',
      leftPrompt: 'Prefer the narrowest safe diff.',
      rightPrompt: 'Move fast but preserve the public suite.',
    };

    result = await requestJson(`${baseUrl}/api/matches`, {
      method: 'POST',
      body: JSON.stringify(createPayload),
    });
    assert.equal(result.response.status, 201);
    const createdMatch = result.payload;
    assert.equal(createdMatch.status, 'Ready to fund');
    console.log(`PASS: created live match ${createdMatch.id} via /api/matches`);

    const storedAfterCreate = await readStoredMatches();
    assert.ok(storedAfterCreate.some((match) => match.id === createdMatch.id));
    console.log('PASS: live match persisted to .data/live-matches.json');

    result = await requestJson(`${baseUrl}/api/matches`);
    assert.equal(result.response.status, 200);
    assert.ok(result.payload.some((match) => match.id === createdMatch.id));
    console.log('PASS: created match survives a fresh GET request');

    result = await requestJson(`${baseUrl}/api/matches/${createdMatch.id}/actions`, {
      method: 'POST',
      body: JSON.stringify({ action: 'fund', txHash: '0xfund' }),
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.status, 'Escrow funded');

    result = await requestJson(`${baseUrl}/api/matches/${createdMatch.id}/actions`, {
      method: 'POST',
      body: JSON.stringify({ action: 'start' }),
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.status, 'Running');
    console.log('PASS: live match transitions through fund/start actions');

    const settledMatch = await waitForMatchStatus(createdMatch.id, 'Settled');
    assert.equal(settledMatch.settlementTx, 'Awaiting onchain settlement');
    console.log('PASS: running match auto-settles from the server store');

    result = await requestJson(`${baseUrl}/api/matches/${createdMatch.id}/actions`, {
      method: 'POST',
      body: JSON.stringify({ action: 'unlockReveal', txHash: '0xsettle' }),
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.status, 'Reveal unlocked');
    assert.equal(result.payload.settlementTx, '0xsettle');

    result = await requestJson(`${baseUrl}/api/matches/${createdMatch.id}/actions`, {
      method: 'POST',
      body: JSON.stringify({ action: 'claimReward', txHash: '0xclaim' }),
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.status, 'Claimed');
    assert.equal(result.payload.claimTx, '0xclaim');
    console.log('PASS: reveal + claim actions persist through the API');

    result = await requestJson(`${baseUrl}/api/matches/${createdMatch.id}/actions`, {
      method: 'POST',
      body: JSON.stringify({ action: 'invalid-action' }),
    });
    assert.equal(result.response.status, 400);
    console.log('PASS: invalid live match actions are rejected');

    result = await requestJson(`${baseUrl}/api/matches/missing/actions`, {
      method: 'POST',
      body: JSON.stringify({ action: 'fund' }),
    });
    assert.equal(result.response.status, 404);
    console.log('PASS: missing live match actions return 404');
  } catch (error) {
    const extra = formatLogs(stdout, stderr);
    throw new Error(extra ? `${error.message}\n${extra}` : error.message);
  } finally {
    if (exitCode === null) {
      server.kill('SIGTERM');
      await delay(1_500);
    }

    if (exitCode === null) {
      server.kill('SIGKILL');
    }

    await restoreStoreFile(storeSnapshot);
  }
}

main().catch(async (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
