import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { inspectInstalledAsar } from '../../scripts/agypulse.mjs';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..', '..');

const hudSource = fs.readFileSync(path.join(REPO_ROOT, 'dist/agypulse.js'), 'utf8');
const cssSource = fs.readFileSync(path.join(REPO_ROOT, 'dist/agypulse.css'), 'utf8');
const cliSource = fs.readFileSync(path.join(REPO_ROOT, 'scripts/agypulse.mjs'), 'utf8');
const hookSource = fs.readFileSync(path.join(REPO_ROOT, 'scripts/session-start-hook.mjs'), 'utf8');

function loadEffortHarness() {
  const tokenMatch = hudSource.match(/const EFFORT_TOKEN_SRC =[\s\S]*?function stripEffortSuffix[\s\S]*?\n  \}/);
  const blockMatch = hudSource.match(/const EFFORT_RANK =[\s\S]*?function upsertOrchBadge[\s\S]*?\n  \}/);
  assert.ok(tokenMatch && blockMatch, 'Failed to locate effort helpers in dist/agypulse.js');

  return new Function(
    'document',
    `${tokenMatch[0]}\n${blockMatch[0]}\nreturn { stripEffortSuffix, parseEffortTag, normalizeEffortKey, tagEffortBadge, EFFORT_RANK, EFFORT_DESC };`,
  );
}

function createMockButton({ modelLabel, prefixText, subText }) {
  let writeCount = 0;
  const textNode = {
    nodeType: 3,
    _val: subText,
    get nodeValue() { return this._val; },
    set nodeValue(v) { writeCount += 1; this._val = v; },
  };
  const injectedBadges = [];
  const makeSpan = (initialClasses = [], isSub = false) => {
    const cls = new Set(initialClasses);
    const attrs = new Map();
    const dataset = {};
    let _text = '';
    const el = {
      tagName: 'SPAN',
      childElementCount: 0,
      childNodes: isSub ? [textNode] : [],
      dataset,
      classList: {
        contains: (c) => cls.has(c),
        add: (c) => { if (!cls.has(c)) writeCount += 1; cls.add(c); },
        remove: (c) => { if (cls.has(c)) writeCount += 1; cls.delete(c); },
      },
      set className(val) {
        writeCount += 1;
        cls.clear();
        String(val).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c));
      },
      get className() { return [...cls].join(' '); },
      setAttribute: (k, v) => { if (attrs.get(k) !== String(v)) writeCount += 1; attrs.set(k, String(v)); },
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      removeAttribute: (k) => { if (attrs.has(k)) writeCount += 1; attrs.delete(k); },
      get textContent() { return isSub ? textNode.nodeValue : _text; },
      set textContent(v) {
        if (isSub) textNode.nodeValue = String(v);
        else { if (_text !== String(v)) writeCount += 1; _text = String(v); }
      },
      remove: () => {
        writeCount += 1;
        const idx = injectedBadges.indexOf(el);
        if (idx >= 0) injectedBadges.splice(idx, 1);
      },
    };
    return el;
  };

  const outerSpan = makeSpan(['min-w-0'], false);
  outerSpan.childElementCount = 1;
  const subSpan = makeSpan(['opacity-70'], true);

  const btn = {
    dataset: { modelLabel },
    get textContent() {
      return `${prefixText}${subSpan.textContent}${injectedBadges.map((b) => b.textContent).join('')}`;
    },
    querySelectorAll(sel) {
      if (sel === 'span:not([data-agypulse-orch-badge="true"])') return [outerSpan, subSpan];
      if (sel === '[data-agypulse-orch-badge="true"]') return [...injectedBadges];
      return [];
    },
    querySelector(sel) {
      if (sel === '[data-agypulse-orch-badge="true"]') return injectedBadges[0] || null;
      return null;
    },
    appendChild(el) { writeCount += 1; injectedBadges.push(el); return el; },
    insertBefore(el) { writeCount += 1; injectedBadges.push(el); return el; },
  };

  const doc = {
    querySelector: (sel) => (sel === '[data-testid="model-selector-trigger"]' ? btn : null),
    createElement: () => makeSpan([], false),
  };

  return {
    doc,
    subSpan,
    getInjectedBadges: () => injectedBadges,
    getWriteCount: () => writeCount,
    resetWrites: () => { writeCount = 0; },
  };
}

test('multi-word effort parsing and zero-oscillation hold for standalone Extra High and Orchestrator', () => {
  const { parseEffortTag, stripEffortSuffix, normalizeEffortKey, EFFORT_RANK } =
    loadEffortHarness()({ querySelector: () => null });

  assert.deepEqual(parseEffortTag('Gemini 4 Hydrogen (Extra High)'), { base: 'Gemini 4 Hydrogen', effort: 'Extra High' });
  assert.equal(stripEffortSuffix('Gemini 4 Neon Extra High'), 'Gemini 4 Neon');
  assert.equal(EFFORT_RANK[normalizeEffortKey('Extra High')], 5);

  const standalone = createMockButton({
    modelLabel: 'Gemini 4 Hydrogen Extra High',
    prefixText: 'Gemini 4 Hydrogen',
    subText: ' Extra High',
  });
  const sHarness = loadEffortHarness()(standalone.doc);
  sHarness.tagEffortBadge();
  assert.equal(standalone.subSpan.textContent, ' Extra High');
  assert.equal(standalone.getInjectedBadges().length, 0);
  standalone.resetWrites();
  for (let i = 0; i < 10; i++) sHarness.tagEffortBadge();
  assert.equal(standalone.getWriteCount(), 0);

  const orch = createMockButton({
    modelLabel: 'Orchestrator Neon Extra High',
    prefixText: 'Orchestrator',
    subText: ' Neon Extra High',
  });
  orch.subSpan.classList.add('agypulse-effort-badge');
  const oHarness = loadEffortHarness()(orch.doc);
  oHarness.tagEffortBadge();
  assert.equal(orch.subSpan.textContent, ' Neon');
  assert.equal(orch.subSpan.classList.contains('agypulse-effort-badge'), false);
  assert.equal(orch.getInjectedBadges()[0].textContent, 'Extra High');
  orch.resetWrites();
  for (let i = 0; i < 10; i++) oHarness.tagEffortBadge();
  assert.equal(orch.getWriteCount(), 0);
});

test('agypulse preserves native Antigravity theme, removes all mascots, mounts inline beside model selector, and uses corner status sign', () => {
  assert.equal(cssSource.includes('data-agy-theme'), false);
  assert.equal(cssSource.includes('.agy-home::before'), false);
  assert.equal(cssSource.includes('nova-svg'), false);
  assert.equal(cssSource.includes('bit-svg'), false);
  assert.equal(cssSource.includes('#agypulse-inline-bar'), true);
  assert.equal(cssSource.includes('#agypulse-status-sign'), true);
  assert.equal(cssSource.includes('#agypulse-seal-pill'), false);
  assert.equal(cssSource.includes('@media (prefers-reduced-motion: reduce)'), true);

  assert.equal(hudSource.includes('setTitleBarOverlay'), false);
  assert.equal(hudSource.includes('initThemeVariables'), false);
  assert.equal(hudSource.includes("sealPillEl.id = 'agypulse-seal-pill'"), false);
  assert.equal(hudSource.includes('handleSealClick'), false);
  assert.equal(hudSource.includes('resolveInlineMountTarget(trigger)'), true);
  assert.equal(hudSource.includes('repositionOpenPopoversOnZoom'), true);
  assert.equal(hudSource.includes('agypulse-hero-ring'), true);
  assert.equal(hudSource.includes('agy-ring-40-wrap'), false);
  assert.equal(hudSource.includes("sign.id = 'agypulse-status-sign'"), true);
  assert.equal(hudSource.includes('STATUS_MORPH_PAUSE_MS'), true);
  assert.equal(hudSource.includes("responding: 'Streaming response'"), true);
  assert.equal(hudSource.includes("waiting: 'Awaiting input'"), true);
  assert.equal(hudSource.includes('agypulse-sign-label'), false);
  assert.equal(hudSource.includes('if (document.hidden) return;'), true);
});

test('version-first ASAR engine supports both unpackDir and root unpack files (v2.41.1 icon.ico) without touching dist/utils.js or app_storage.json', () => {
  assert.equal(cliSource.includes('if (unpack) opts.unpack = unpack;'), true);
  assert.equal(cliSource.includes('if (unpackDir) opts.unpackDir = unpackDir;'), true);
  assert.equal(cliSource.includes('start "" "%APP_EXE%"'), true);
  assert.equal(cliSource.includes('armAutonomousExitSwapper'), true);
  assert.equal(cliSource.includes('Wait-Process'), true);
  assert.equal(
    /document\.body\?\.removeAttribute\(['"]data-agy-theme['"]\)/.test(cliSource),
    false,
    'Never unconditionally strip native Antigravity v2.41.1+ body[data-agy-theme]',
  );
  assert.equal(cliSource.includes('app_storage.json'), false);
  assert.equal(cliSource.includes('setBackgroundColor'), false);
  assert.equal(cliSource.includes('sourceMtimeMs'), true);
  assert.equal(cliSource.includes("code: 'EBUSY_SKIPPED'"), true);
  assert.equal(hookSource.includes('recentlyHealed'), true);

  const report = inspectInstalledAsar();
  if (report.installed) {
    assert.ok(report.version, 'Installed Antigravity version should be detected');
    assert.equal(report.mainCompat.hasElectronRequire, true);
    if (report.unpackedCount > 0) {
      assert.ok(report.unpackDir || report.unpack, 'Unpacked layout must discover unpackDir and/or root unpack files');
    }
  }
});
