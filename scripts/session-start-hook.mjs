#!/usr/bin/env node
/**
 * Antigravity 2.0 SessionStart Hook for AGY-DSH Harness
 * Drains hook payload from stdin, triggers silent injection, and returns `{}` on stdout.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cliPath = path.resolve(__dirname, 'cdp-injector.mjs');
const logPath = path.resolve(rootDir, 'logs', 'self-heal.log');

function logHookEvent(msg) {
  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] [SessionStartHook] ${msg}\n`, 'utf8');
  } catch {
    // never block session start
  }
}

async function main() {
  try {
    for await (const _chunk of process.stdin) {
      // consume stdin so parent hook runner does not encounter EPIPE
    }
  } catch {
    // ignore stdin errors
  }

  try {
    // Run self-heal in silent mode in background so live window is refreshed
    // and missing native patches (e.g. after official Antigravity update) are repaired
    const child = spawn(process.execPath, [cliPath, 'self-heal', '--silent'], {
      cwd: rootDir,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.on('error', (err) => logHookEvent(`spawn error: ${err?.message || err}`));
    child.unref();
    logHookEvent(`Triggered background self-heal (pid=${child.pid ?? 'unknown'}).`);
  } catch (err) {
    logHookEvent(`spawn failed: ${err?.message || err}`);
  }

  process.stdout.write('{}\n');
}

const watchdog = setTimeout(() => {
  process.exit(0);
}, 2500);
watchdog.unref();

main();
