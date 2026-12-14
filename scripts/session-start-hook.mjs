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
    // never block session start
  }
}

let stdoutWritten = false;
function writeOutputOnce() {
  if (stdoutWritten) return;
  stdoutWritten = true;
  try {
    process.stdout.write('{}\n');
  } catch {
    // ignore broken pipe on exit
  }
}

async function drainStdinBounded(timeoutMs = 300) {
  if (process.stdin.readableEnded) return;
  await Promise.race([
    (async () => {
      try {
        for await (const _chunk of process.stdin) {
          // consume stdin so parent hook runner does not encounter EPIPE
        }
      } catch {
        // ignore stdin errors
      }
    })(),
    new Promise((resolve) => {
      const timer = setTimeout(() => {
        try {
          process.stdin.pause();
          process.stdin.destroy();
        } catch {}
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
    await drainStdinBounded(300);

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
  } finally {
    clearTimeout(watchdog);
    writeOutputOnce();
  }
}

main();
