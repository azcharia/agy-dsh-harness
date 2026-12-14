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

test('runtime scripts and hud-overlay pass syntax checks', () => {
  const nodeTargets = [
    'scripts/cdp-injector.mjs',
    'scripts/session-start-hook.mjs',
    'scripts/verify-cli.mjs',
    'mcp/dsh-core-server.mjs',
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

  const hudSource = readRepoFile('dist/hud-overlay.js');

  assert.doesNotThrow(() => new vm.Script(hudSource, { filename: 'dist/hud-overlay.js' }));
});

test('custom-theme.css preserves Light Mode isolation, WCV holes, and zero-blur rules', () => {
  const rawCss = readRepoFile('dist/custom-theme.css');
  const strippedCss = rawCss.replace(/\/\*[\s\S]*?\*\//g, '');

  assert.equal(
    /backdrop-filter\s*:\s*blur\s*\(/i.test(strippedCss),
    false,
    'dist/custom-theme.css must not use backdrop-filter: blur()',
  );

  assert.equal(
    /(?:^|[},;\s])body\s+\*\s*\{/im.test(strippedCss),
    false,
    'dist/custom-theme.css must not use universal body * selectors',
  );

  assert.equal(strippedCss.includes('body[data-agy-theme="dsh-matte"]'), true);
  assert.equal(strippedCss.includes('[data-has-browser-hole="true"]'), true);
});

test('hud-overlay.js maintains Hub guard, teardown, timeout tracking, and quota TTL', () => {
  const hudSource = readRepoFile('dist/hud-overlay.js');

  assert.equal(hudSource.includes('isAntigravityHub'), true);
  assert.equal(hudSource.includes('disconnectAll'), true);
  assert.equal(hudSource.includes('timeouts: new Set()'), true);
  assert.equal(hudSource.includes('QUOTA_TTL_MS'), true);
});

test('module dependency boundaries enforce unidirectional layering', () => {
  const hudSource = readRepoFile('dist/hud-overlay.js');

  assert.equal(
    /\bfrom\s+['"](?:node:|(?:\.\.\/)+(?:scripts|mcp))/.test(hudSource),
    false,
    'dist/hud-overlay.js must not import node: built-ins, scripts/, or mcp/',
  );

  for (const relPath of listRuntimeCodeFiles(['scripts'])) {
    const source = readRepoFile(relPath);

    assert.equal(
      /\bfrom\s+['"][^'"]*\/mcp\//.test(source),
      false,
      `${relPath} must not depend on mcp/`,
    );
  }
});

test('MCP server gates dynamic tools and system_health exports contract', async () => {
  const serverSource = readRepoFile('mcp/dsh-core-server.mjs');

  assert.equal(serverSource.includes('DSH_ALLOW_DYNAMIC_TOOLS'), true);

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
