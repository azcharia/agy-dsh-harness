#!/usr/bin/env node
/**
 * Google Antigravity SessionStart Hook for agypulse (v4.0.0)
 * Drains hook payload from stdin within 80ms, triggers detached background self-heal
 * with 3s dedup cooldown, and always returns `{}` on stdout.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cliPath = path.resolve(__dirname, 'agypulse.mjs');
const logPath = path.resolve(rootDir, 'logs', 'self-heal.log');
const MAX_LOG_BYTES = 65536;

function logHookEvent(msg) {
  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    if (fs.existsSync(logPath)) {
      const st = fs.statSync(logPath);
      if (st.size > MAX_LOG_BYTES) {
        const tail = fs.readFileSync(logPath).subarray(-32768).toString('utf8');
        const nl = tail.indexOf('\n');
        fs.writeFileSync(logPath, nl >= 0 ? tail.slice(nl + 1) : tail, 'utf8');
      }
    }
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] [SessionStartHook] ${msg}\n`, 'utf8');
  } catch {
    /** INVARIANT: Logging must never block or fail SessionStart */
  }
}

let stdoutWritten = false;
function writeOutputOnce() {
  if (stdoutWritten) return;
  stdoutWritten = true;
  try {
    process.stdout.write('{}\n');
  } catch {
    /** INVARIANT: Ignore broken pipe if host closes stdout early */
  }
}

async function drainStdinBounded(timeoutMs = 80) {
  if (process.stdin.readableEnded) return;
  await Promise.race([
    (async () => {
      try {
        for await (const _chunk of process.stdin) {
          void _chunk;
        }
      } catch {
        /** INVARIANT: Ignore stdin stream errors during rapid exit */
      }
    })(),
    new Promise((resolve) => {
      const timer = setTimeout(() => {
        try {
          process.stdin.pause();
          process.stdin.destroy();
        } catch {
          /** INVARIANT: Safe cleanup on stdin timeout */
        }
        resolve();
      }, timeoutMs);
      timer.unref();
    }),
  ]);
}

const watchdog = setTimeout(() => {
  logHookEvent('Watchdog expired after 2500ms; returning fallback {}.');
  writeOutputOnce();
  process.exit(0);
}, 2500);
watchdog.unref();

async function main() {
  try {
    await drainStdinBounded(80);

    try {
      const recentlyHealed = fs.existsSync(logPath) && (Date.now() - fs.statSync(logPath).mtimeMs) < 3000;
      if (recentlyHealed) return;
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
  } finally {
    clearTimeout(watchdog);
    writeOutputOnce();
  }
}

main();
