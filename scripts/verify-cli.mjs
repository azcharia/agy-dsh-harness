#!/usr/bin/env node
/**
 * Reusable Poteto Verification CLI for AGY-DSH Harness.
 * Subcommands: boundary | invariants | lint | runtime | gate | all
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

const ARTIFACTS_DIR = path.join(REPO_ROOT, '.verify-artifacts');

const IGNORED_LINT_PREFIXES = [
  '.agent/',
  '.agents/',
  '.claude/',
  '.codex/',
  '.continue/',
  '.cursor/',
  '.gemini/',
  '.handoff/',
  '.opencode/',
  '.pi/',
  '.roo/',
  '.verify-artifacts/',
  '.windsurf/',
  'logs/',
  'node_modules/',
  'tools/oxlint/anti-slop/',
  'tools/pixelcore-mascots/',
];

/** Read a UTF-8 file relative to the repository root. */
function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

/** Write a JSON artifact under .verify-artifacts/. */
function writeArtifact(fileName, data) {
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });

  const targetPath = path.join(ARTIFACTS_DIR, fileName);

  fs.writeFileSync(targetPath, JSON.stringify(data, null, 2) + '\n', 'utf8');

  return path.relative(REPO_ROOT, targetPath).replace(/\\/g, '/');
}

/** Collect JS/MJS files in top-level runtime directories. */
function listRuntimeCodeFiles(relDirs) {
  const files = [];

  for (const relDir of relDirs) {
    const absDir = path.join(REPO_ROOT, relDir);

    if (!fs.existsSync(absDir)) continue;

    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
        files.push(path.posix.join(relDir, entry.name));
      }
    }
  }

  return files;
}

/** Check architectural, manifest, CSS, and dependency-direction boundaries. */
function runBoundary() {
  const violations = [];

  const manifests = [
    'package.json',
    'plugin.json',
    'hooks.json',
    '.oxlintrc.json',
    '.agents/project-profile.json',
    '.agents/hooks.json',
  ];

  for (const relPath of manifests) {
    try {
      JSON.parse(readRepoFile(relPath));
    } catch (err) {
      violations.push(
        `[manifest] ${relPath}: invalid JSON (${err.message}). Fix syntax before continuing.`,
      );
    }
  }

  try {
    const pluginJson = JSON.parse(readRepoFile('plugin.json'));

    if (Object.prototype.hasOwnProperty.call(pluginJson, 'mcpServers')) {
      violations.push(
        '[daemon-guard] plugin.json declares mcpServers; remove it to preserve Zero Background Daemon architecture (see docs/01-ARCHITECTURE-SPEC.md).',
      );
    }
  } catch {
    /** INVARIANT: JSON syntax errors are already reported by the manifest check above */
  }

  for (const relPath of listRuntimeCodeFiles(['scripts', 'mcp', 'dist'])) {
    const source = readRepoFile(relPath);

    if (/\bfs\.watch(?:File)?\s*\(/.test(source)) {
      violations.push(
        `[daemon-guard] ${relPath} uses fs.watch/fs.watchFile; use on-demand mtimeMs checks or SessionStart hook instead.`,
      );
    }
  }

  const strippedCss = readRepoFile('dist/custom-theme.css').replace(/\/\*[\s\S]*?\*\//g, '');

  if (/backdrop-filter\s*:\s*blur\s*\(/i.test(strippedCss)) {
    violations.push(
      '[css-perf] dist/custom-theme.css contains backdrop-filter: blur(); remove blur filters to protect compositor frame budget.',
    );
  }

  if (/(?:^|[},;\s])body\s+\*\s*\{/im.test(strippedCss)) {
    violations.push(
      '[css-perf] dist/custom-theme.css contains a universal body * selector; scope rules explicitly under body[data-agy-theme="dsh-matte"].',
    );
  }

  if (!strippedCss.includes('body[data-agy-theme="dsh-matte"]')) {
    violations.push(
      '[light-mode-guard] dist/custom-theme.css must scope dark overrides under body[data-agy-theme="dsh-matte"].',
    );
  }

  if (!strippedCss.includes('[data-has-browser-hole="true"]')) {
    violations.push(
      '[wcv-hole-guard] dist/custom-theme.css must preserve [data-has-browser-hole="true"] transparency rules.',
    );
  }

  const hudSource = readRepoFile('dist/hud-overlay.js');

  if (/\bfrom\s+['"](?:node:|(?:\.\.\/)+(?:scripts|mcp))/.test(hudSource)) {
    violations.push(
      '[layer-boundary] dist/hud-overlay.js runs in browser renderer and must not import node: built-ins, scripts/, or mcp/.',
    );
  }

  for (const relPath of listRuntimeCodeFiles(['scripts'])) {
    const source = readRepoFile(relPath);

    if (/\bfrom\s+['"][^'"]*\/mcp\//.test(source)) {
      violations.push(
        `[layer-boundary] ${relPath} must not import from mcp/; keep CLI scripts independent of MCP server.`,
      );
    }
  }

  const serverSource = readRepoFile('mcp/dsh-core-server.mjs');

  if (!serverSource.includes('DSH_ALLOW_DYNAMIC_TOOLS')) {
    violations.push(
      '[mcp-security] mcp/dsh-core-server.mjs must gate dynamic tool authoring behind DSH_ALLOW_DYNAMIC_TOOLS.',
    );
  }

  if (violations.length > 0) {
    console.log(`FAIL boundary (${violations.length} violations)`);

    for (const item of violations) {
      console.log(`  - ${item}`);
    }

    return 1;
  }

  console.log('PASS boundary (manifests, daemon-guard, css-isolation, layer-boundaries, mcp-security)');

  return 0;
}

/** Run the acceptance invariant test suite using node:test. */
function runInvariants() {
  const testFile = path.join(REPO_ROOT, 'tests', 'acceptance', 'harness-invariants.test.mjs');

  const res = spawnSync(process.execPath, ['--test', testFile], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    windowsHide: true,
  });

  const combined = `${res.stdout || ''}${res.stderr || ''}`.trim();
  const lines = combined.split(/\r?\n/).filter(Boolean);

  for (const line of lines.slice(-12)) {
    console.log(line);
  }

  if (res.status !== 0) {
    console.log('FAIL invariants');

    return res.status ?? 1;
  }

  console.log('PASS invariants');

  return 0;
}

/** Collect git-changed JS/MJS paths eligible for linting. */
function getChangedLintTargets() {
  const gitRes = spawnSync('git', ['status', '--porcelain'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    windowsHide: true,
  });

  if (gitRes.status !== 0) return [];

  const targets = [];

  for (const rawLine of (gitRes.stdout || '').split(/\r?\n/)) {
    if (!rawLine || rawLine.length < 4) continue;

    const status = rawLine.slice(0, 2);

    if (status.includes('D')) continue;

    let relPath = rawLine.slice(3).trim();

    if (relPath.includes(' -> ')) {
      relPath = relPath.split(' -> ').pop().trim();
    }

    relPath = relPath.replace(/^"|"$/g, '').replace(/\\/g, '/');

    if (!/\.(?:js|mjs|ts|tsx|jsx|cjs)$/.test(relPath)) continue;

    if (IGNORED_LINT_PREFIXES.some((prefix) => relPath.startsWith(prefix))) continue;

    if (fs.existsSync(path.join(REPO_ROOT, relPath))) {
      targets.push(relPath);
    }
  }

  return targets;
}

/** Execute oxlint against explicit paths, changed files, or the full repository. */
function runLint(extraArgs) {
  const oxlintBin = path.join(REPO_ROOT, 'node_modules', 'oxlint', 'bin', 'oxlint');

  if (!fs.existsSync(oxlintBin)) {
    console.log('FAIL lint (node_modules/oxlint/bin/oxlint not found; run npm install)');

    return 1;
  }

  const useChanged = extraArgs.includes('--changed');

  const explicitFiles = [];

  for (const arg of extraArgs) {
    if (!arg.startsWith('--')) explicitFiles.push(arg);
  }

  const targets = useChanged ? getChangedLintTargets() : explicitFiles;

  if (useChanged && targets.length === 0) {
    console.log('PASS lint --changed (0 eligible changed files)');

    return 0;
  }

  const cmdArgs = [oxlintBin, '--format', 'unix', ...targets];

  const res = spawnSync(process.execPath, cmdArgs, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    windowsHide: true,
  });

  const stdoutLines = (res.stdout || '').trim().split(/\r?\n/).filter(Boolean);
  const stderrLines = (res.stderr || '').trim().split(/\r?\n/).filter(Boolean);

  for (const line of stdoutLines.slice(0, 40)) {
    console.log(line);
  }

  if (stdoutLines.length > 40) {
    console.log(`... (${stdoutLines.length - 40} more oxlint lines truncated)`);
  }

  if (res.status !== 0 && stderrLines.length > 0) {
    for (const line of stderrLines.slice(-10)) {
      console.log(line);
    }
  }

  const scopeLabel = targets.length > 0 ? targets.join(', ') : 'repository';

  if (res.status !== 0) {
    console.log(`FAIL lint (${scopeLabel})`);

    return res.status ?? 1;
  }

  console.log(`PASS lint (${scopeLabel})`);

  return 0;
}

/** Run non-destructive runtime health + CDP status probe and save artifact. */
async function runRuntime(extraArgs) {
  const strictOnline = extraArgs.includes('--strict-online');
  const healthUrl = pathToFileURL(path.join(REPO_ROOT, 'tools', 'system-health.mjs')).href;
  const healthMod = await import(healthUrl);
  const health = await healthMod.execute({});

  const cdpStatusRes = spawnSync(
    process.execPath,
    [path.join(REPO_ROOT, 'scripts', 'cdp-injector.mjs'), 'status'],
    {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: 5000,
      windowsHide: true,
    },
  );

  const report = {
    checkedAt: new Date().toISOString(),
    health,
    cdpStatusCommand: {
      exitCode: cdpStatusRes.status,
      stdout: (cdpStatusRes.stdout || '').trim().slice(0, 1200),
      stderr: (cdpStatusRes.stderr || '').trim().slice(0, 400),
    },
  };

  const artifactRel = writeArtifact('runtime-status.json', report);
  const stateLabel = health.healthy ? 'ONLINE' : 'OFFLINE';

  console.log(
    `${stateLabel} runtime (antigravity=${health.antigravity.status}, cdp=${health.cdp.connected}, artifact=${artifactRel})`,
  );

  if (strictOnline && !health.healthy) {
    return 1;
  }

  return 0;
}

/** Run the Stop/pre-finish gate and write compact gate artifact. */
function runGate() {
  const boundaryCode = runBoundary();
  const invariantsCode = runInvariants();
  const lintCode = runLint([]);
  const ok = boundaryCode === 0 && invariantsCode === 0 && lintCode === 0;

  const artifactRel = writeArtifact('last-gate.json', {
    checkedAt: new Date().toISOString(),
    ok,
    boundaryCode,
    invariantsCode,
    lintCode,
    lintScope: 'repository',
  });

  console.log(`${ok ? 'PASS' : 'FAIL'} gate (artifact=${artifactRel})`);

  return ok ? 0 : 1;
}

/** Print CLI usage help. */
function printUsage() {
  console.log(
    'Usage: node scripts/verify-cli.mjs <boundary|invariants|lint|runtime|gate|all> [--changed] [--strict-online]',
  );
}

/** Dispatch CLI subcommands and return exit code. */
async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] || 'gate';
  const rest = args.slice(1);

  if (cmd === 'boundary') {
    process.exit(runBoundary());
  }

  if (cmd === 'invariants') {
    process.exit(runInvariants());
  }

  if (cmd === 'lint') {
    process.exit(runLint(rest));
  }

  if (cmd === 'runtime') {
    process.exit(await runRuntime(rest));
  }

  if (cmd === 'gate') {
    process.exit(runGate());
  }

  if (cmd === 'all') {
    const b = runBoundary();
    const i = runInvariants();
    const l = runLint([]);
    const r = await runRuntime(rest);

    process.exit(b === 0 && i === 0 && l === 0 && r === 0 ? 0 : 1);
  }

  printUsage();
  process.exit(1);
}

main();
