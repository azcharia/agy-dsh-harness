import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOK_DIR = path.dirname(fileURLToPath(import.meta.url));

const REPO_ROOT = path.resolve(HOOK_DIR, '..', '..');

const ALLOWED_STOP_REASONS = new Set(['NO_TOOL_CALL', 'model_stop']);

/** Emit single-line JSON decision allowing the agent loop to stop. */
function allow() {
  process.stdout.write('{"decision":"allow"}\n');
  process.exit(0);
}

/** Emit single-line JSON decision asking the agent loop to continue and fix gate failures. */
function requestContinue(reason) {
  process.stdout.write(JSON.stringify({ decision: 'continue', reason }) + '\n');
  process.exit(0);
}

let raw = '';

try {
  raw = fs.readFileSync(0, 'utf8');
} catch {
  allow();
}

if (!raw || !raw.trim()) allow();

let payload;

try {
  payload = JSON.parse(raw);
} catch {
  allow();
}

const isNormalStop = ALLOWED_STOP_REASONS.has(payload?.terminationReason);
const isIdle = payload?.fullyIdle === true;
const isContinuation = payload?.continuationActive === true;
const executionNum = Number(payload?.executionNum ?? 0);

if (!isNormalStop || !isIdle || isContinuation || executionNum >= 2) {
  allow();
}

const verifyCliPath = path.join(REPO_ROOT, 'scripts', 'verify-cli.mjs');

if (!fs.existsSync(verifyCliPath)) {
  allow();
}

const result = spawnSync(process.execPath, [verifyCliPath, 'gate'], {
  cwd: REPO_ROOT,
  encoding: 'utf8',
  timeout: 12000,
  windowsHide: true,
});

if (result.status === 0) {
  allow();
}

const combined = `${result.stdout || ''} ${result.stderr || ''}`.replace(/\s+/g, ' ').trim();
const summary = combined ? combined.slice(0, 320) : `exit code ${result.status ?? 'unknown'}`;

requestContinue(`Poteto stop-verify-gate failed: ${summary}`);
