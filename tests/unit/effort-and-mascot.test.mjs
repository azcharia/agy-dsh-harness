import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..', '..');

const hudSource = fs.readFileSync(path.join(REPO_ROOT, 'dist/hud-overlay.js'), 'utf8');
const cssSource = fs.readFileSync(path.join(REPO_ROOT, 'dist/custom-theme.css'), 'utf8');

/** Extract the live effort-parsing & badge-tagging functions from hud-overlay.js in a minimal DOM mock. */
function loadEffortHarness() {
  const tokenMatch = hudSource.match(/const EFFORT_TOKEN_SRC =[\s\S]*?function stripEffortSuffix[\s\S]*?\n  \}/);
  const blockMatch = hudSource.match(/const EFFORT_RANK =[\s\S]*?function upsertOrchBadge[\s\S]*?\n  \}/);
  assert.ok(tokenMatch && blockMatch, 'Failed to locate effort helpers in dist/hud-overlay.js');

  const factory = new Function(
    'document',
    `${tokenMatch[0]}\n${blockMatch[0]}\nreturn { stripEffortSuffix, parseEffortTag, normalizeEffortKey, tagEffortBadge, EFFORT_RANK, EFFORT_DESC };`,
  );

  return factory;
}

/** Create a lightweight fake DOM matching Antigravity's model-selector-trigger structure. */
function createMockButton({ modelLabel, prefixText, subText }) {
  let writeCount = 0;

  const textNode = {
    nodeType: 3,
    _val: subText,
    get nodeValue() {
      return this._val;
    },
    set nodeValue(v) {
      writeCount += 1;
      this._val = v;
    },
  };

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
        add: (c) => {
          if (!cls.has(c)) writeCount += 1;
          cls.add(c);
        },
        remove: (c) => {
          if (cls.has(c)) writeCount += 1;
          cls.delete(c);
        },
      },
      set className(val) {
        writeCount += 1;
        cls.clear();
        String(val).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c));
      },
      get className() {
        return [...cls].join(' ');
      },
      setAttribute: (k, v) => {
        if (attrs.get(k) !== String(v)) writeCount += 1;
        attrs.set(k, String(v));
      },
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      removeAttribute: (k) => {
        if (attrs.has(k)) writeCount += 1;
        attrs.delete(k);
      },
      get textContent() {
        return isSub ? textNode.nodeValue : _text;
      },
      set textContent(v) {
        if (isSub) {
          textNode.nodeValue = String(v);
        } else {
          if (_text !== String(v)) writeCount += 1;
          _text = String(v);
        }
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
  const injectedBadges = [];

  const btn = {
    dataset: { modelLabel },
    get textContent() {
      return `${prefixText}${subSpan.textContent}${injectedBadges.map((b) => b.textContent).join('')}`;
    },
    querySelectorAll(sel) {
      if (sel === 'span:not([data-agy-orch-badge="true"])') return [outerSpan, subSpan];
      if (sel === '[data-agy-orch-badge="true"]') return [...injectedBadges];
      return [];
    },
    querySelector(sel) {
      if (sel === '[data-agy-orch-badge="true"]') return injectedBadges[0] || null;
      return null;
    },
    appendChild(el) {
      writeCount += 1;
      injectedBadges.push(el);
      return el;
    },
    insertBefore(el) {
      writeCount += 1;
      injectedBadges.push(el);
      return el;
    },
  };

  const doc = {
    querySelector: (sel) => (sel === '[data-testid="model-selector-trigger"]' ? btn : null),
    createElement: () => makeSpan([], false),
  };

  return {
    doc,
    btn,
    subSpan,
    getInjectedBadges: () => injectedBadges,
    getWriteCount: () => writeCount,
    resetWrites: () => {
      writeCount = 0;
    },
  };
}

test('multi-word effort parsing handles Extra High, XHigh, and standard levels across all models', () => {
  const { parseEffortTag, stripEffortSuffix, normalizeEffortKey, EFFORT_RANK, EFFORT_DESC } =
    loadEffortHarness()({ querySelector: () => null });

  assert.deepEqual(parseEffortTag('Gemini 4 Hydrogen (Extra High)'), {
    base: 'Gemini 4 Hydrogen',
    effort: 'Extra High',
  });
  assert.deepEqual(parseEffortTag('Gemini 4 Hydrogen Extra High'), {
    base: 'Gemini 4 Hydrogen',
    effort: 'Extra High',
  });
  assert.deepEqual(parseEffortTag('Gemini 4 Neon (XHigh)'), {
    base: 'Gemini 4 Neon',
    effort: 'XHigh',
  });
  assert.deepEqual(parseEffortTag('Claude Opus 5.5 (High)'), {
    base: 'Claude Opus 5.5',
    effort: 'High',
  });

  assert.equal(stripEffortSuffix('Gemini 4 Hydrogen (Extra High)'), 'Gemini 4 Hydrogen');
  assert.equal(stripEffortSuffix('Gemini 4 Neon Extra High'), 'Gemini 4 Neon');
  assert.equal(normalizeEffortKey('Extra High'), 'extrahigh');
  assert.equal(EFFORT_RANK[normalizeEffortKey('Extra High')], 5);
  assert.ok(EFFORT_DESC[normalizeEffortKey('Extra High')]);
});

test('standalone Extra High model never splits into [Extra] [High] or oscillates across repeated ticks', () => {
  const mock = createMockButton({
    modelLabel: 'Gemini 4 Hydrogen Extra High',
    prefixText: 'Gemini 4 Hydrogen',
    subText: ' Extra High',
  });
  const { tagEffortBadge } = loadEffortHarness()(mock.doc);

  tagEffortBadge();
  assert.equal(mock.subSpan.textContent, ' Extra High');
  assert.equal(mock.subSpan.classList.contains('agy-effort-badge'), true);
  assert.equal(mock.getInjectedBadges().length, 0);

  mock.resetWrites();
  for (let i = 0; i < 10; i++) {
    tagEffortBadge();
  }
  assert.equal(mock.getWriteCount(), 0, 'Steady-state tagEffortBadge must perform 0 DOM writes');
  assert.equal(mock.subSpan.textContent, ' Extra High');
  assert.equal(mock.getInjectedBadges().length, 0);
});

test('orchestrator Extra High splits cleanly once and performs zero DOM writes on subsequent ticks', () => {
  const mock = createMockButton({
    modelLabel: 'Orchestrator Neon Extra High',
    prefixText: 'Orchestrator',
    subText: ' Neon Extra High',
  });
  mock.subSpan.classList.add('agy-effort-badge');
  const { tagEffortBadge } = loadEffortHarness()(mock.doc);

  tagEffortBadge();
  assert.equal(mock.subSpan.textContent, ' Neon');
  assert.equal(mock.subSpan.classList.contains('agy-effort-badge'), false);
  assert.equal(mock.getInjectedBadges().length, 1);
  assert.equal(mock.getInjectedBadges()[0].textContent, 'Extra High');

  mock.resetWrites();
  for (let i = 0; i < 10; i++) {
    tagEffortBadge();
  }
  assert.equal(mock.getWriteCount(), 0, 'Steady-state orchestrator badge must perform 0 DOM writes');
  assert.equal(mock.subSpan.textContent, ' Neon');
  assert.equal(mock.getInjectedBadges()[0].textContent, 'Extra High');
});

test('single pure cat mascot anchors to outer .surface-composer with native Light/Dark tokens, keyboard a11y, and zero-compute sleeping', () => {
  assert.equal(hudSource.includes("card.closest('.surface-composer')"), true);
  assert.equal(hudSource.includes('buildMascotCatMarkup'), true);
  assert.equal(hudSource.includes('id="agy-cowork-buddy"'), false);
  assert.equal(hudSource.includes("mascot.setAttribute('role', 'button')"), true);
  assert.equal(cssSource.includes('bottom: calc(100% - 1px) !important;'), true);
  assert.equal(cssSource.includes('.bit-svg'), false);
  assert.equal(cssSource.includes('filter: invert('), false);
  assert.equal(cssSource.includes('[data-state="sleeping"] *'), true);
  assert.equal(cssSource.includes('@media (prefers-reduced-motion: reduce)'), true);
});

test('startup self-heal fast-path avoids redundant disk I/O and HUD pauses hidden-tab work', () => {
  const cdpSource = fs.readFileSync(path.join(REPO_ROOT, 'scripts/cdp-injector.mjs'), 'utf8');
  const hookSource = fs.readFileSync(path.join(REPO_ROOT, 'scripts/session-start-hook.mjs'), 'utf8');

  assert.equal(cdpSource.includes('sourceMtimeMs'), true);
  assert.equal(cdpSource.includes("code: 'EBUSY_SKIPPED'"), true);
  assert.equal(hookSource.includes('recentlyHealed'), true);
  assert.equal(hudSource.includes('if (document.hidden) return;'), true);
  assert.equal(hudSource.includes('if (!harness.storeUnsubscribe && harness.rootStore)'), true);
});

