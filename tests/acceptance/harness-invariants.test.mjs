import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..', '..');

/** Read a UTF-8 file relative to the repository root. */
function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

/** Collect JS/MJS files from repository directories that contain runtime code. */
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

test('all JSON configuration manifests are valid JSON', () => {
  const manifests = [
    'package.json',
    'plugin.json',
    'hooks.json',
    '.oxlintrc.json',
    '.agents/project-profile.json',
    '.agents/hooks.json',
  ];
  for (const relPath of manifests) {
    const raw = readRepoFile(relPath);
    assert.doesNotThrow(() => JSON.parse(raw), `Invalid JSON in ${relPath}`);
  }
});

test('zero background daemon and auto-spawn invariants hold', () => {
  const pluginManifest = JSON.parse(readRepoFile('plugin.json'));
  assert.equal(pluginManifest.name, 'agypulse');
  assert.equal(
    Object.prototype.hasOwnProperty.call(pluginManifest, 'mcpServers'),
    false,
    'plugin.json must not declare mcpServers (Zero Background Daemon invariant)',
  );

  for (const relPath of listRuntimeCodeFiles(['scripts', 'mcp', 'dist'])) {
    const source = readRepoFile(relPath);
    assert.equal(
      /\bfs\.watch(?:File)?\s*\(/.test(source),
      false,
      `Permanent file watcher found in ${relPath}`,
    );
  }
});

test('runtime scripts and agypulse.js pass syntax checks', () => {
  const nodeTargets = [
    'scripts/agypulse.mjs',
    'scripts/session-start-hook.mjs',
    'scripts/verify-cli.mjs',
    'mcp/agypulse-server.mjs',
    'tools/system-health.mjs',
    '.agents/hooks/protect-acceptance.mjs',
    '.agents/hooks/stop-verify-gate.mjs',
  ];

  for (const relPath of nodeTargets) {
    const absPath = path.join(REPO_ROOT, relPath);
    assert.doesNotThrow(
      () => execFileSync(process.execPath, ['--check', absPath], { stdio: 'pipe' }),
      `Syntax check failed for ${relPath}`,
    );
  }

  const hudSource = readRepoFile('dist/agypulse.js');
  assert.doesNotThrow(() => new vm.Script(hudSource, { filename: 'dist/agypulse.js' }));
});

test('agypulse.css preserves native Antigravity theme and zero-blur rules', () => {
  const rawCss = readRepoFile('dist/agypulse.css');
  const strippedCss = rawCss.replace(/\/\*[\s\S]*?\*\//g, '');

  assert.equal(/backdrop-filter\s*:\s*blur\s*\(/i.test(strippedCss), false);
  assert.equal(/(?:^|[},;\s])body\s+\*\s*\{/im.test(strippedCss), false);
  assert.equal(/data-agy-theme="dsh-matte"|\.agy-home::before/i.test(strippedCss), false);
  assert.equal(strippedCss.includes('#agypulse-inline-bar'), true);
  assert.equal(strippedCss.includes('#agypulse-status-sign'), true);
});

test('agypulse.js maintains Hub guard, teardown, timeout tracking, and quota TTL', () => {
  const hudSource = readRepoFile('dist/agypulse.js');
  assert.equal(hudSource.includes('isAntigravityHub'), true);
  assert.equal(hudSource.includes('disconnectAll'), true);
  assert.equal(hudSource.includes('timeouts: new Set()'), true);
  assert.equal(hudSource.includes('QUOTA_TTL_MS'), true);
});

test('module dependency boundaries enforce unidirectional layering', () => {
  const hudSource = readRepoFile('dist/agypulse.js');
  assert.equal(/\bfrom\s+['"](?:node:|(?:\.\.\/)+(?:scripts|mcp))/.test(hudSource), false);

  for (const relPath of listRuntimeCodeFiles(['scripts'])) {
    const source = readRepoFile(relPath);
    assert.equal(/\bfrom\s+['"][^'"]*\/mcp\//.test(source), false, `${relPath} must not depend on mcp/`);
  }
});

test('MCP server gates dynamic tools and system_health exports contract', async () => {
  const serverSource = readRepoFile('mcp/agypulse-server.mjs');
  assert.equal(serverSource.includes('AGYPULSE_ALLOW_DYNAMIC_TOOLS'), true);

  const healthUrl = pathToFileURL(path.join(REPO_ROOT, 'tools/system-health.mjs')).href;
  const healthMod = await import(healthUrl);
  assert.equal(healthMod.metadata?.name, 'system_health');
  assert.equal(healthMod.execute instanceof Function, true);
});

test('.agents/feature-map.md defines the 3-column contract table', () => {
  const featureMap = readRepoFile('.agents/feature-map.md');
  assert.equal(
    featureMap.includes('| Feature | How User Reaches It (Route/ARIA/Endpoint) | Proof Oracle |'),
    true,
  );
});
