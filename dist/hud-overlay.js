/**
 * AGY-DSH Harness HUD Overlay (v3.2.0 - Phase 6.3 Optimistic UI, Caret/Mascot Stability & Gray Tabby Nova)
 * Real Per-Model Window Basis, Post-Compact Optimistic Context, 1:1 Native Quota Sync,
 * Reactive Redux Store Subscription, Exact Enum-Mapped Per-Step Pricing, In-Composer View Usage,
 * Unified Segmented Effort Control, Layout-Synced Lexical Smooth Caret & Articulated Duo Mascots (Gray Tabby Nova & Bit)
 */

(() => {
  // 0. Strict Antigravity Hub DOM Guard (never run inside user web apps or embedded browser tabs)
  const isAntigravityHub = Boolean(
    document.getElementById('root') &&
    (
      document.body?.classList?.contains('theme-standalone') ||
      document.querySelector('.agy-sheet, .agy-home, [data-testid="sidebar-content"], [data-testid="autoscroll-viewport"], .surface-composer-card')
    )
  );
  if (!isAntigravityHub) return;

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Global Namespace & Emergency Circuit Breaker (Fault-Tolerant Teardown)
  // ─────────────────────────────────────────────────────────────────────────────
  if (window.__AGY_DSH_HARNESS__ && typeof window.__AGY_DSH_HARNESS__.disconnectAll === 'function') {
    try {
      window.__AGY_DSH_HARNESS__.disconnectAll();
    } catch {
      try { delete window.__AGY_DSH_HARNESS__; } catch {}
    }
  }

  // Hoist mutable state references safely before harness methods to prevent any TDZ ReferenceError
  let composerResizeObserver = null;
  let observedComposerTarget = null;
  let popoverHideTimer = null;
  let ctxPopoverEl = null;
  let isPopoverOpen = false;
  let isPopoverPinned = false;
  let pillBarEl = null;
  let miniPillEl = null;
  let sealPillEl = null;
  let totalsList = [];

  const harness = {
    version: '3.2.0',
    observers: [],
    intervals: [],
    timeouts: [],
    vpObserver: null,
    rootObserver: null,
    composerResizeObserver: null,
    storeUnsubscribe: null,
    resyncCaret: null,
    hideCaret: null,
    docClickHandler: null,
    docPointerHandler: null,
    zoomKeyHandler: null,
    visibilityHandler: null,
    beforeUnloadHandler: null,
    caretCleanup: null,
    effortCleanup: null,
    astroCatCleanup: null,
    agentService: null,
    rootStore: null,
    cachedBase: null,
    cachedBaseAt: 0,
    cachedQuota: null,
    cachedQuotaAt: 0,
    activeViewport: null,
    tickCount: 0,
    lastTickDurationMs: 0,
    checkComposerWidth() {
      if (typeof checkComposerWidth === 'function') checkComposerWidth();
    },
    setCompactMode(compact) {
      if (typeof setCompactMode === 'function') setCompactMode(compact);
    },
    getDiagnostics() {
      let catMode = null;
      let duoActive = false;
      let winSize = 1048576;
      let modName = null;
      let cacheSize = 0;
      try { catMode = astroCatState.mode; } catch {}
      try { duoActive = Boolean(astroCatState.el?.isConnected && document.getElementById('agy-cowork-buddy')); } catch {}
      try { winSize = lastUsageState.windowSize; modName = lastUsageState.modelName; } catch {}
      try { cacheSize = trajSummaryCache.size; } catch {}
      return {
        version: this.version,
        tickCount: this.tickCount,
        lastTickDurationMs: this.lastTickDurationMs,
        astroCatState: catMode,
        mascotDuoActive: duoActive,
        effectiveLimit: winSize,
        windowSize: winSize,
        modelName: modName,
        quotaLoaded: Boolean(this.cachedQuota),
        trajCacheSize: cacheSize,
        observersCount: this.observers.length + (this.vpObserver ? 1 : 0) + (this.rootObserver ? 1 : 0),
      };
    },
    disconnectAll() {
      if (this.vpObserver) {
        try { this.vpObserver.disconnect(); } catch {}
        this.vpObserver = null;
      }
      if (this.rootObserver) {
        try { this.rootObserver.disconnect(); } catch {}
        this.rootObserver = null;
      }
      if (typeof this.storeUnsubscribe === 'function') {
        try { this.storeUnsubscribe(); } catch {}
        this.storeUnsubscribe = null;
      }
      if (composerResizeObserver) {
        try { composerResizeObserver.disconnect(); } catch {}
        composerResizeObserver = null;
      }
      for (const obs of this.observers) {
        try { obs.disconnect(); } catch {}
      }
      this.observers = [];
      observedComposerTarget = null;
      this.composerResizeObserver = null;

      if (typeof checkComposerWidth === 'function') {
        try { window.removeEventListener('resize', checkComposerWidth); } catch {}
      }
      if (this.docClickHandler) {
        try {
          document.removeEventListener('click', this.docClickHandler, true);
        } catch {}
        this.docClickHandler = null;
      }
      if (this.docPointerHandler) {
        try {
          document.removeEventListener('pointerdown', this.docPointerHandler, true);
        } catch {}
        this.docPointerHandler = null;
      }
      if (this.zoomKeyHandler) {
        try { window.removeEventListener('keydown', this.zoomKeyHandler, { capture: true }); } catch {}
        this.zoomKeyHandler = null;
      }
      if (this.visibilityHandler) {
        try { document.removeEventListener('visibilitychange', this.visibilityHandler); } catch {}
        this.visibilityHandler = null;
      }
      if (this.beforeUnloadHandler) {
        try { window.removeEventListener('beforeunload', this.beforeUnloadHandler); } catch {}
        this.beforeUnloadHandler = null;
      }
      if (typeof flushTotalsWrite === 'function') {
        try { flushTotalsWrite(); } catch {}
      }
      if (typeof this.caretCleanup === 'function') {
        try { this.caretCleanup(); } catch {}
        this.caretCleanup = null;
      }
      if (typeof this.effortCleanup === 'function') {
        try { this.effortCleanup(); } catch {}
        this.effortCleanup = null;
      }
      if (typeof this.astroCatCleanup === 'function') {
        try { this.astroCatCleanup(); } catch {}
        this.astroCatCleanup = null;
      }
      for (const t of this.intervals) {
        try { clearInterval(t); } catch {}
      }
      this.intervals = [];
      for (const t of this.timeouts) {
        try { clearTimeout(t); } catch {}
      }
      this.timeouts = [];

      if (popoverHideTimer) {
        clearTimeout(popoverHideTimer);
        popoverHideTimer = null;
      }
      if (ctxPopoverEl) {
        try { ctxPopoverEl.remove(); } catch {}
        ctxPopoverEl = null;
      }
      isPopoverOpen = false;
      isPopoverPinned = false;
      document.querySelectorAll('#agy-dsh-pill-bar, #agy-mascot-duo, #agy-astro-cat, #agy-cowork-buddy, #agy-effort-popover, .agy-smooth-caret').forEach((el) => {
        try { el.remove(); } catch {}
      });
      document.querySelectorAll('#agy-mini-context-pill, #agy-seal-pill, #agy-events-pill, #agy-creator-pill').forEach((el) => {
        try { el.remove(); } catch {}
      });
      pillBarEl = null;
      miniPillEl = null;
      sealPillEl = null;
      document.querySelectorAll('[data-dsh-injected="true"]').forEach((el) => {
        try {
          if (el.id !== 'agy-dsh-theme-css') el.remove();
        } catch {}
      });
      document.querySelectorAll('.agy-code').forEach((el) => el.classList.remove('agy-code'));
      document.querySelectorAll('.agy-smooth-caret-host').forEach((el) => el.classList.remove('agy-smooth-caret-host'));
      document.querySelectorAll('.agy-effort-badge').forEach((el) => el.classList.remove('agy-effort-badge'));
      document.documentElement.removeAttribute('data-agy-code-lines');
      document.documentElement.removeAttribute('data-agy-code-nowrap');
      this.activeViewport = null;
      console.log('[AGY-DSH] Circuit breaker executed: All observers, listeners, and injected elements disconnected.');
    },
  };
  window.__AGY_DSH_HARNESS__ = harness;

  // 1.1 Native Windows Titlebar Control Synchronization (respects Light Mode)
  try {
    const isLight = Boolean(
      document.body?.classList?.contains('theme-light') ||
      document.documentElement?.classList?.contains('light-theme') ||
      document.documentElement?.getAttribute('data-theme') === 'light'
    );
    if (!isLight && window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      window.electronNative.setTitleBarOverlay({ color: '#0e0e10', symbolColor: '#dcdcde' });
    }
  } catch {}

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Constants & Helpers
  // ─────────────────────────────────────────────────────────────────────────────
  const WINDOWS = [
    [/gpt-oss/i, 131072],
    [/claude/i, 200000],
    [/gpt-5|codex/i, 272000],
    [/gemini/i, 1048576],
  ];
  const GROUP_NAMES = {
    1: 'System prompt', 2: 'Tools', 3: 'Rules', 4: 'MCP tools',
    5: 'Skills', 6: 'Subagents', 7: 'Messages', 8: 'Workflows',
    9: 'Plugins', 10: 'Flows',
  };
  const BASE_TTL_MS = 60000;
  const QUOTA_TTL_MS = 8000;
  const ASTRO_CAT_SLEEP_MS = 30000;
  const USAGE_STORAGE_KEY = 'agy-dsh-usage-v2';
  const CHEVRON_SVG = '<svg viewBox="0 -960 960 960" aria-hidden="true" style="width:14px;height:14px;fill:currentColor;flex:none;"><path d="M517.85-480l-184-184L376-706.15L602.15-480L376-253.85L333.85-296l184-184Z"/></svg>';
  const SEAL_ICON_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2.5h8a.8.8 0 0 1 .8.8v10.2l-4.8-2.9-4.8 2.9V3.3a.8.8 0 0 1 .8-.8Z"/></svg>';
  const WARN_ICON_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 5.2v3.3M8 10.9h.01"/></svg>';
  const CHECK_ICON_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4 6.6 11.4 12.5 4.8"/></svg>';
  const CLOSE_ICON_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" style="width:12px;height:12px;"><path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"/></svg>';

  const num = (v) => Number(v ?? 0) || 0;
  const fmt = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(n));
  const pct = (n, d) => {
    if (!d) return '0%';
    const p = (n / d) * 100;
    return p > 0 && p < 0.1 ? '<0.1%' : `${p.toFixed(p < 10 ? 1 : 0)}%`;
  };
  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const fiberOf = (el) => el && el[Object.keys(el).find((k) => k.startsWith('__reactFiber$'))];

  function getModelCatalogMaps() {
    const cfgs = harness.rootStore?.getState?.()?.userStatus?.cascadeModelConfigData?.clientModelConfigs;
    const byId = new Map();
    const byEnum = new Map();
    if (Array.isArray(cfgs)) {
      for (const c of cfgs) {
        if (c?.modelId) byId.set(String(c.modelId).toLowerCase(), c);
        const enumVal = c?.modelOrAlias?.choice?.value;
        if (enumVal !== undefined && enumVal !== null) byEnum.set(Number(enumVal), c);
      }
    }
    return { cfgs: Array.isArray(cfgs) ? cfgs : [], byId, byEnum };
  }

  function resolveStepModelId(usageObj, fallbackModel = '') {
    if (!usageObj) return String(fallbackModel || '');
    if (usageObj.responseModel && !/^MODEL_PLACEHOLDER/i.test(String(usageObj.responseModel))) {
      return String(usageObj.responseModel);
    }
    const enumVal = Number(usageObj.model || 0);
    if (enumVal > 0) {
      const cfg = getModelCatalogMaps().byEnum.get(enumVal);
      if (cfg?.modelId) return String(cfg.modelId);
    }
    return String(fallbackModel || '');
  }

  function formatModelDisplayName(modelName) {
    const raw = String(modelName || '').trim();
    if (!raw) return 'Standard Model';
    const { byId } = getModelCatalogMaps();
    const found = byId.get(raw.toLowerCase());
    if (found?.label) return found.label;
    return raw
      .replace(/[-_]+/g, ' ')
      .replace(/\b(xhigh)\b/gi, 'XHigh')
      .replace(/\b(gpt)\b/gi, 'GPT')
      .replace(/\b(oss)\b/gi, 'OSS')
      .replace(/\b(\d+)\s+(\d+)\b/g, '$1.$2')
      .replace(/\b([a-z])/g, (m) => m.toUpperCase());
  }

  function stripEffortSuffix(label) {
    return String(label || '')
      .replace(/\s*\((Minimal|Low|Medium|Med|High|XHigh|Extra|Max|Thinking)\)\s*$/i, '')
      .replace(/\s+(Minimal|Low|Medium|Med|High|XHigh|Extra|Max)\s*$/i, '')
      .trim();
  }

  function normalizeModelFamily(modelName) {
    const raw = String(modelName || '').trim();
    if (!raw) return 'Prior / Mixed';
    const { byId } = getModelCatalogMaps();
    const cfg = byId.get(raw.toLowerCase());
    if (cfg?.label) {
      const clean = stripEffortSuffix(cfg.label);
      if (clean) return clean;
    }
    const m = raw.toLowerCase();
    if (m.includes('orchestrator')) {
      if (m.includes('neon')) return 'Orchestrator (Neon)';
      if (m.includes('argon')) return 'Orchestrator (Argon)';
      return 'Orchestrator (Carbon)';
    }
    if (m.includes('neon')) return 'Gemini 4 Neon';
    if (m.includes('carbon')) return 'Gemini 4 Carbon';
    if (m.includes('hydrogen')) return 'Gemini 4 Hydrogen';
    if (m.includes('gemini-4') || m.includes('gemini 4')) return 'Gemini 4';
    if (m.includes('flash') || m.includes('3.8')) return 'Gemini Flash';
    if (m.includes('opus')) {
      const ver = m.match(/opus[-_\s]?(\d+)[-._](\d+)/);
      return ver ? `Claude Opus ${ver[1]}.${ver[2]}` : 'Claude Opus';
    }
    if (m.includes('sonnet')) {
      const ver = m.match(/sonnet[-_\s]?(\d+)[-._](\d+)/);
      return ver ? `Claude Sonnet ${ver[1]}.${ver[2]}` : 'Claude Sonnet';
    }
    if (m.includes('haiku')) return 'Claude Haiku';
    if (m.includes('claude')) return 'Claude';
    if (m.includes('gpt-oss')) return 'GPT-OSS 120B';
    if (m.includes('gpt-5') || m.includes('codex')) return 'GPT-5 / Codex';
    if (m.includes('3.1') || m.includes('2.5-pro') || m.includes('pro')) return 'Gemini Pro';
    return stripEffortSuffix(formatModelDisplayName(raw));
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 3. React Fiber Traversal, Root Store & Dynamic Model/Window Resolution
  // ─────────────────────────────────────────────────────────────────────────────
  function readSlice() {
    let f = fiberOf(document.querySelector('[data-testid="autoscroll-viewport"]'));
    for (let i = 0; f && i < 40; i++, f = f.return) {
      if (f.memoizedProps?.trajectorySlice) return f.memoizedProps.trajectorySlice;
    }
    return null;
  }

  function isAppRootStore(s) {
    if (!s || typeof s.getState !== 'function') return false;
    try {
      const st = s.getState();
      return Boolean(st && typeof st === 'object' && ('userStatus' in st || 'trajectorySummaries' in st));
    } catch {
      return false;
    }
  }

  function ensureHostHooks() {
    if (harness.agentService && harness.rootStore) {
      return { svc: harness.agentService, store: harness.rootStore };
    }
    const root = document.getElementById('root');
    const key = root && Object.keys(root).find((k) => k.startsWith('__reactContainer$'));
    const stack = [root?.[key]?.stateNode?.current ?? root?.[key]];
    const seen = new Set();
    let inspected = 0;

    while (stack.length && inspected++ < 30000) {
      const f = stack.pop();
      if (!f || seen.has(f)) continue;
      seen.add(f);

      const p = f.memoizedProps;
      const v = p?.value;
      if (!harness.agentService && v && typeof v.getTokenBase === 'function') {
        harness.agentService = v;
      }
      if (!harness.rootStore && p?.store && isAppRootStore(p.store)) {
        harness.rootStore = p.store;
      }
      if (!harness.rootStore && v?.store && isAppRootStore(v.store)) {
        harness.rootStore = v.store;
      }
      for (let d = f.dependencies?.firstContext; d; d = d.next) {
        const dv = d.memoizedValue;
        if (!dv || typeof dv !== 'object') continue;
        if (!harness.agentService && typeof dv.getTokenBase === 'function') {
          harness.agentService = dv;
        }
        if (!harness.rootStore && dv.store && isAppRootStore(dv.store)) {
          harness.rootStore = dv.store;
        }
      }
      if (harness.agentService && harness.rootStore) break;
      if (f.sibling) stack.push(f.sibling);
      if (f.child) stack.push(f.child);
    }
    return { svc: harness.agentService, store: harness.rootStore };
  }

  function isCheckpointStep(step) {
    return Boolean(step && (step.step?.case === 'checkpoint' || Number(step.type) === 23));
  }

  function readUsage(slice) {
    const steps = slice?.stepsInSlice ?? [];
    for (let i = steps.length - 1; i >= 0; i--) {
      const s = steps[i];
      const stepStatus = Number(s?.status || 0);
      const u = s?.metadata?.modelUsage;

      // Post-/compact checkpoint step: its modelUsage.inputTokens is the PRE-compaction
      // transcript fed to the summarizer, while outputTokens is the compact summary.
      // Show the optimistic compacted window immediately until the next plannerResponse arrives.
      if (isCheckpointStep(s)) {
        if (stepStatus === 3) {
          const summaryOut = num(u?.outputTokens);
          const compactedFrom = num(u?.inputTokens) + num(u?.cacheReadTokens) + num(u?.cacheWriteTokens);
          const baseTokens = Array.isArray(harness.cachedBase)
            ? harness.cachedBase.reduce((acc, g) => acc + num(g.tokens), 0)
            : 18500;
          const used = Math.max(summaryOut + baseTokens, summaryOut || 18500);
          return {
            used,
            inputTokens: used,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
            outputTokens: summaryOut,
            thinkingTokens: 0,
            cacheHitRate: 0,
            stepStatus,
            isCompacted: true,
            compactedFrom,
          };
        }
        continue;
      }

      if (u) {
        const inputTokens = num(u.inputTokens);
        const cacheReadTokens = num(u.cacheReadTokens);
        const cacheWriteTokens = num(u.cacheWriteTokens);
        const outputTokens = num(u.outputTokens);
        const thinkingTokens = num(u.thinkingOutputTokens);
        const used = inputTokens + cacheReadTokens + cacheWriteTokens;
        const cacheHitRate = used > 0 ? (cacheReadTokens / used) * 100 : 0;
        return {
          used,
          inputTokens,
          cacheReadTokens,
          cacheWriteTokens,
          outputTokens,
          thinkingTokens,
          cacheHitRate,
          stepStatus,
          isCompacted: false,
          compactedFrom: 0,
        };
      }
    }
    return null;
  }

  function readModelName(slice) {
    // 1. Optimistic priority: live selected model from Redux modelSelection (updates immediately on click)
    const convId = slice?.conversationId || slice?.cascadeId || slice?.trajectoryId || '';
    const st = harness.rootStore?.getState?.();
    const modelSel = st?.modelSelection;
    const selEnum = Number((convId && modelSel?.byConversation?.[convId]?.model) || modelSel?.default?.model || 0);
    if (selEnum > 0) {
      const cfg = getModelCatalogMaps().byEnum.get(selEnum);
      if (cfg?.modelId) return String(cfg.modelId);
    }

    // 2. Live DOM model selector trigger matched against catalog labels
    const fromBtn = document.querySelector('[data-testid="model-selector-trigger"]')?.textContent?.trim();
    if (fromBtn) {
      const btnLow = fromBtn.toLowerCase().replace(/\s+/g, ' ');
      const { cfgs } = getModelCatalogMaps();
      const matched = cfgs.find((c) => {
        const lbl = String(c.label || '').toLowerCase().replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
        return lbl && (btnLow === lbl || btnLow.includes(lbl));
      });
      if (matched?.modelId) return String(matched.modelId);
    }

    // 3. Trajectory planner / last-step fallbacks
    const gen = slice?.generatorMetadatasInSlice?.at(-1);
    const fromPlanner = gen?.plannerConfig?.modelName;
    const lastStepUsage = slice?.stepsInSlice?.at(-1)?.metadata?.modelUsage;
    const fromStep = resolveStepModelId(lastStepUsage, '');
    if (fromPlanner && !/^MODEL_PLACEHOLDER/i.test(fromPlanner)) return fromPlanner;
    if (fromStep) return fromStep;
    if (fromBtn) return fromBtn;
    return fromPlanner || 'Standard Model';
  }

  function matchConfigWindow(userStatus, modelName) {
    const cfgs = userStatus?.cascadeModelConfigData?.clientModelConfigs;
    if (!Array.isArray(cfgs) || !modelName) return 0;
    const low = modelName.toLowerCase();
    const match = cfgs.find((m) => {
      const mid = String(m.modelId || '').toLowerCase();
      const lbl = String(m.label || '').toLowerCase();
      return (mid && (low === mid || low.includes(mid))) || (lbl && low.includes(lbl.replace(/\s*\([^)]*\)\s*/g, '').trim()));
    });
    if (!match) return 0;
    const direct = num(match.maxTokens) || num(match.contextWindow) || num(match.maxContextTokens);
    if (direct > 0) return direct;
    if (Array.isArray(match.contextWindowOptions) && match.contextWindowOptions.length > 0) {
      const nums = match.contextWindowOptions.map((o) => num(o?.maxTokens || o?.tokens || o)).filter((n) => n > 0);
      if (nums.length) return Math.max(...nums);
    }
    return 0;
  }

  function resolveModelLimits(slice, modelName) {
    const genMeta = slice?.generatorMetadatasInSlice?.at(-1);
    const lastStepMeta = slice?.stepsInSlice?.at(-1)?.metadata;
    const fromMeta =
      num(slice?.contextWindowUsage?.maxContextTokens) ||
      num(genMeta?.contextWindowMetadata?.maxContextTokens) ||
      num(lastStepMeta?.contextWindowMetadata?.maxContextTokens) ||
      num(lastStepMeta?.modelInfo?.maxTokens);

    const userStatus = harness.rootStore?.getState?.()?.userStatus;
    const fromStatus = matchConfigWindow(userStatus, modelName);
    const fromRegex = WINDOWS.find(([re]) => re.test(String(modelName || '')))?.[1] ?? 1048576;

    const windowSize = fromMeta || fromStatus || fromRegex;
    return { windowSize, effectiveLimit: windowSize };
  }

  // API-equivalent USD per 1M tokens (supports >200k long-context tiering for Pro/Sonnet classes)
  function resolveModelPricing(modelName, promptTokens = 0) {
    const mLow = String(modelName || '').toLowerCase();
    const isLongCtx = num(promptTokens) > 200000;
    if (mLow.includes('opus')) {
      return { in: 5.00, out: 25.00, cacheRead: 0.50, cacheWrite: 6.25, label: '$5/$25' };
    }
    if (mLow.includes('sonnet')) {
      return isLongCtx
        ? { in: 6.00, out: 22.50, cacheRead: 0.60, cacheWrite: 7.50, label: '$6/$22.5' }
        : { in: 3.00, out: 15.00, cacheRead: 0.30, cacheWrite: 3.75, label: '$3/$15' };
    }
    if (mLow.includes('haiku')) {
      return { in: 1.00, out: 5.00, cacheRead: 0.10, cacheWrite: 1.25, label: '$1/$5' };
    }
    if (mLow.includes('gpt-oss')) {
      return { in: 0.20, out: 0.80, cacheRead: 0.05, cacheWrite: 0.20, label: '$0.2/$0.8' };
    }
    if (mLow.includes('gpt-5') || mLow.includes('codex')) {
      return { in: 1.25, out: 10.00, cacheRead: 0.125, cacheWrite: 1.25, label: '$1.25/$10' };
    }
    // Fast/light Gemini tier (Carbon, Flash, Orchestrator Carbon)
    if (mLow.includes('carbon') || mLow.includes('flash') || mLow.includes('3.8') || mLow === 'gemini-pro-orchestrator') {
      return { in: 0.50, out: 3.00, cacheRead: 0.05, cacheWrite: 0.50, label: '$0.5/$3' };
    }
    // Flagship Gemini 4 / Pro tier (Neon, Hydrogen, Orchestrator Neon/Argon, 3.1/2.5 Pro)
    if (
      mLow.includes('neon') ||
      mLow.includes('hydrogen') ||
      mLow.includes('argon') ||
      mLow.includes('gemini-4') ||
      mLow.includes('gemini 4') ||
      mLow.includes('3.1') ||
      mLow.includes('2.5-pro') ||
      mLow.includes('pro')
    ) {
      return isLongCtx
        ? { in: 4.00, out: 18.00, cacheRead: 0.40, cacheWrite: 4.00, label: '$4/$18 (>200k)' }
        : { in: 2.00, out: 12.00, cacheRead: 0.20, cacheWrite: 2.00, label: '$2/$12' };
    }
    return { in: 0.50, out: 2.00, cacheRead: 0.05, cacheWrite: 0.50, label: '$0.5/$2' };
  }

  function computeSingleUsageCost(u, modelId) {
    const tIn = num(u.input ?? u.inputTokens);
    const tOut = num(u.output ?? u.outputTokens);
    const tCacheR = num(u.cacheRead ?? u.cacheReadTokens ?? u.cache);
    const tCacheW = num(u.cacheWrite ?? u.cacheWriteTokens);
    const promptSize = tIn + tCacheR + tCacheW;
    const rate = resolveModelPricing(modelId, promptSize);
    const actual =
      (tIn / 1e6) * rate.in +
      (tOut / 1e6) * rate.out +
      (tCacheR / 1e6) * rate.cacheRead +
      (tCacheW / 1e6) * rate.cacheWrite;
    const raw =
      (promptSize / 1e6) * rate.in +
      (tOut / 1e6) * rate.out;
    return { actual, raw, saved: Math.max(0, raw - actual) };
  }

  let baseLoading = false;
  function refreshBase(slice, callback) {
    if (baseLoading) return;
    if (harness.cachedBase && Date.now() - harness.cachedBaseAt < BASE_TTL_MS) {
      return;
    }

    const { svc } = ensureHostHooks();
    if (!svc || typeof svc.getTokenBase !== 'function') return;

    baseLoading = true;
    const uris = slice?.metadata?.workspaceUris;
    svc.getTokenBase(Array.isArray(uris) ? { workspaceUris: uris } : {})
      .then((r) => {
        harness.cachedBase = (r.customizationTokenBase?.groups ?? [])
          .map((g) => ({
            type: g.type,
            name: GROUP_NAMES[g.type] || g.name,
            tokens: num(g.numTokens),
            children: (g.children ?? []).map((c) => ({ name: c.name, tokens: num(c.numTokens) })).sort((a, b) => b.tokens - a.tokens),
          }))
          .filter((g) => g.tokens > 0)
          .sort((a, b) => b.tokens - a.tokens);
        harness.cachedBaseAt = Date.now();
        if (callback) callback(harness.cachedBase);
      })
      .catch(() => {})
      .finally(() => { baseLoading = false; });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 3.1 Session Usage Accumulation (Debounced localStorage + Per-Step Multi-Model LRU Cache)
  // ─────────────────────────────────────────────────────────────────────────────
  const trajSummaryCache = new Map(); // cascadeId -> exact hydrated record
  const liveStepSnapshots = new Map(); // cascadeId -> Map(stepIdx -> { input, output, thinking, cacheRead, cacheWrite, model, actual, raw })
  const trajFetchInFlight = new Set();
  let totalsWriteTimer = null;
  let totalsDirty = false;

  function readLegacyCookieTotals() {
    try {
      const raw = (document.cookie.match(/(?:^|;\s*)agy-usage=([^;]*)/) || [])[1];
      if (!raw) return [];
      return decodeURIComponent(raw).split('|').map((entry) => {
        const [id, nums = ''] = entry.split(':');
        const [input, output, cacheRead, from, last] = nums.split('.').map((n) => parseInt(n, 36));
        return { id, input, output, thinking: 0, cacheRead, cacheWrite: 0, from, last };
      }).filter((r) => r.id && [r.input, r.output, r.cacheRead, r.from, r.last].every(Number.isFinite));
    } catch {
      return [];
    }
  }

  function readTotals() {
    try {
      const raw = localStorage.getItem(USAGE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    const migrated = readLegacyCookieTotals();
    if (migrated.length > 0) writeTotals(migrated, true);
    return migrated;
  }

  function flushTotalsWrite() {
    if (totalsWriteTimer) {
      clearTimeout(totalsWriteTimer);
      totalsWriteTimer = null;
    }
    if (!totalsDirty) return;
    totalsDirty = false;
    try {
      localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(totalsList.slice(0, 50)));
    } catch {}
  }

  function writeTotals(list, immediate = false) {
    totalsList = list.slice(0, 50);
    totalsDirty = true;
    if (immediate) {
      flushTotalsWrite();
      return;
    }
    if (!totalsWriteTimer) {
      totalsWriteTimer = setTimeout(() => {
        totalsWriteTimer = null;
        flushTotalsWrite();
      }, 2000);
    }
  }

  totalsList = readTotals();

  function summarizeFullSteps(steps, traj = null, fallbackModel = '') {
    let input = 0;
    let output = 0;
    let thinking = 0;
    let cacheRead = 0;
    let cacheWrite = 0;
    let turns = 0;
    let exactActual = 0;
    let exactRaw = 0;
    let model = '';
    let firstPrompt = 0;
    let lastPrompt = 0;
    let postCompactTurns = 0;
    const byModel = {};

    // Build fallback model hint from generatorMetadata if present
    const genMetas = traj?.generatorMetadata || traj?.generatorMetadatas || [];
    let plannerFallback = String(fallbackModel || '');
    for (let i = genMetas.length - 1; i >= 0; i--) {
      const mn = genMetas[i]?.plannerConfig?.modelName;
      if (mn && !/^MODEL_PLACEHOLDER/i.test(mn)) {
        plannerFallback = String(mn);
        break;
      }
    }

    for (const s of steps) {
      const isCp = isCheckpointStep(s);
      const u = s?.metadata?.modelUsage;
      if (!u) {
        if (isCp && Number(s?.status || 0) === 3) {
          firstPrompt = 0;
          lastPrompt = 0;
          postCompactTurns = 0;
        }
        continue;
      }
      const tIn = num(u.inputTokens);
      const tOut = num(u.outputTokens);
      const tThink = num(u.thinkingOutputTokens);
      const tCacheR = num(u.cacheReadTokens);
      const tCacheW = num(u.cacheWriteTokens);
      const stepModel = resolveStepModelId(u, model || plannerFallback);
      if (stepModel) model = stepModel;

      const stepCost = computeSingleUsageCost(
        { input: tIn, output: tOut, cacheRead: tCacheR, cacheWrite: tCacheW },
        stepModel || plannerFallback
      );

      input += tIn;
      output += tOut;
      thinking += tThink;
      cacheRead += tCacheR;
      cacheWrite += tCacheW;
      turns += 1;
      exactActual += stepCost.actual;
      exactRaw += stepCost.raw;

      if (isCp) {
        // Reset runway growth baseline at compaction boundary so post-compact runway stays accurate
        firstPrompt = 0;
        lastPrompt = 0;
        postCompactTurns = 0;
      } else {
        const promptSize = tIn + tCacheR + tCacheW;
        if (promptSize > 0) {
          if (!firstPrompt) firstPrompt = promptSize;
          lastPrompt = promptSize;
          postCompactTurns += 1;
        }
      }

      const bKey = stepModel || plannerFallback || 'unknown';
      if (!byModel[bKey]) {
        byModel[bKey] = { input: 0, output: 0, thinking: 0, cacheRead: 0, cacheWrite: 0, turns: 0, actual: 0, raw: 0 };
      }
      const b = byModel[bKey];
      b.input += tIn;
      b.output += tOut;
      b.thinking += tThink;
      b.cacheRead += tCacheR;
      b.cacheWrite += tCacheW;
      b.turns += 1;
      b.actual += stepCost.actual;
      b.raw += stepCost.raw;
    }

    if (!model && plannerFallback) model = plannerFallback;
    const avgGrowth = postCompactTurns >= 2 && lastPrompt > firstPrompt
      ? Math.round((lastPrompt - firstPrompt) / (postCompactTurns - 1))
      : 0;
    return {
      input,
      output,
      thinking,
      cacheRead,
      cacheWrite,
      turns,
      model,
      byModel,
      exactActual: +exactActual.toFixed(6),
      exactSaved: +Math.max(0, exactRaw - exactActual).toFixed(6),
      avgGrowth,
    };
  }

  function scheduleFullTrajectoryHydration(id, totalStepsLength, fallbackModel = '') {
    if (!id || trajFetchInFlight.has(id)) return;
    const cached = trajSummaryCache.get(id);
    if (cached && cached.totalSteps >= totalStepsLength && Date.now() - cached.fetchedAt < 10000) return;

    const { svc } = ensureHostHooks();
    if (!svc || typeof svc.getCascadeTrajectory !== 'function') return;

    trajFetchInFlight.add(id);
    svc.getCascadeTrajectory({ cascadeId: id })
      .then((res) => {
        const traj = res?.response?.trajectory || res?.trajectory || res;
        const steps = Array.isArray(traj?.steps) ? traj.steps : [];
        if (!steps.length) return;
        const sums = summarizeFullSteps(steps, traj, fallbackModel);
        const existing = totalsList.find((r) => r.id === id);
        const rec = {
          id,
          input: sums.input,
          output: sums.output,
          thinking: sums.thinking,
          cacheRead: sums.cacheRead,
          cacheWrite: sums.cacheWrite,
          turns: sums.turns,
          model: sums.model || existing?.model || fallbackModel || '',
          byModel: sums.byModel,
          exactActual: sums.exactActual,
          exactSaved: sums.exactSaved,
          avgGrowth: sums.avgGrowth,
          from: 0,
          last: steps.length - 1,
          totalSteps: Math.max(totalStepsLength || 0, steps.length),
          fetchedAt: Date.now(),
          updatedAt: Date.now(),
        };
        if (trajSummaryCache.has(id)) trajSummaryCache.delete(id);
        trajSummaryCache.set(id, rec);
        if (trajSummaryCache.size > 15) {
          const oldestKey = trajSummaryCache.keys().next().value;
          trajSummaryCache.delete(oldestKey);
        }
        writeTotals([rec, ...totalsList.filter((r) => r.id !== id)]);
        lastStateFingerprint = '';
        tick(true);
      })
      .catch(() => {})
      .finally(() => {
        trajFetchInFlight.delete(id);
      });
  }

  function countTotal(slice, modelName = '') {
    const id = slice?.conversationId || slice?.cascadeId || slice?.trajectoryId;
    if (!id) return null;
    const start = num(slice.stepsSlice?.startIndex);
    const length = num(slice.totalStepsLength);
    const stepsInSlice = slice.stepsInSlice ?? [];

    // If slice starts at 0 and covers all steps, summarize deterministically without missing in-place/out-of-order updates
    if (start === 0 && stepsInSlice.length > 0 && (!length || stepsInSlice.length >= length)) {
      const sums = summarizeFullSteps(stepsInSlice, { generatorMetadatas: slice.generatorMetadatasInSlice }, modelName);
      const existing = totalsList.find((r) => r.id === id);
      const changed = !existing ||
        existing.input !== sums.input ||
        existing.output !== sums.output ||
        existing.cacheRead !== sums.cacheRead ||
        existing.cacheWrite !== sums.cacheWrite ||
        existing.thinking !== sums.thinking ||
        existing.turns !== sums.turns ||
        existing.model !== (sums.model || modelName);
      const rec = {
        id,
        input: sums.input,
        output: sums.output,
        thinking: sums.thinking,
        cacheRead: sums.cacheRead,
        cacheWrite: sums.cacheWrite,
        turns: sums.turns,
        model: sums.model || existing?.model || modelName || '',
        byModel: sums.byModel,
        exactActual: sums.exactActual,
        exactSaved: sums.exactSaved,
        avgGrowth: sums.avgGrowth,
        from: 0,
        last: stepsInSlice.length - 1,
        totalSteps: Math.max(length, stepsInSlice.length),
        fetchedAt: Date.now(),
        updatedAt: Date.now(),
      };
      if (changed) {
        writeTotals([rec, ...totalsList.filter((r) => r.id !== id)]);
      }
      return rec;
    }

    const cachedFull = trajSummaryCache.get(id);
    if (cachedFull && cachedFull.totalSteps >= length && length > 0) {
      if (modelName && !cachedFull.model) cachedFull.model = modelName;
      return cachedFull;
    }

    // Windowed slice (start > 0): track per-step deltas in memory and trigger full trajectory hydration
    let stepMap = liveStepSnapshots.get(id);
    if (!stepMap) {
      stepMap = new Map();
      liveStepSnapshots.set(id, stepMap);
      if (liveStepSnapshots.size > 8) {
        liveStepSnapshots.delete(liveStepSnapshots.keys().next().value);
      }
    }

    let rec = totalsList.find((r) => r.id === id);
    let changed = false;
    if (!rec) {
      rec = { id, input: 0, output: 0, thinking: 0, cacheRead: 0, cacheWrite: 0, turns: 0, model: modelName || '', from: start, last: start - 1, totalSteps: length, updatedAt: Date.now() };
      changed = true;
    } else if (modelName && rec.model !== modelName && !/^Standard Model$/i.test(modelName)) {
      rec.model = modelName;
      changed = true;
    }

    stepsInSlice.forEach((s, i) => {
      const u = s?.metadata?.modelUsage;
      if (!u) return;
      const absIdx = start + i;
      const tIn = num(u.inputTokens);
      const tOut = num(u.outputTokens);
      const tThink = num(u.thinkingOutputTokens);
      const tCacheR = num(u.cacheReadTokens);
      const tCacheW = num(u.cacheWriteTokens);
      const stepModel = resolveStepModelId(u, modelName || rec.model);
      const prev = stepMap.get(absIdx);
      if (prev && prev.input === tIn && prev.output === tOut && prev.cacheRead === tCacheR && prev.cacheWrite === tCacheW) {
        return;
      }
      if (prev) {
        rec.input = Math.max(0, num(rec.input) - prev.input + tIn);
        rec.output = Math.max(0, num(rec.output) - prev.output + tOut);
        rec.thinking = Math.max(0, num(rec.thinking) - prev.thinking + tThink);
        rec.cacheRead = Math.max(0, num(rec.cacheRead ?? rec.cache) - prev.cacheRead + tCacheR);
        rec.cacheWrite = Math.max(0, num(rec.cacheWrite) - prev.cacheWrite + tCacheW);
      } else if (absIdx > rec.last) {
        rec.input = num(rec.input) + tIn;
        rec.output = num(rec.output) + tOut;
        rec.thinking = num(rec.thinking) + tThink;
        rec.cacheRead = num(rec.cacheRead ?? rec.cache) + tCacheR;
        rec.cacheWrite = num(rec.cacheWrite) + tCacheW;
        rec.turns = num(rec.turns) + 1;
      }
      stepMap.set(absIdx, { input: tIn, output: tOut, thinking: tThink, cacheRead: tCacheR, cacheWrite: tCacheW, model: stepModel });
      if (stepModel) rec.model = stepModel;
      if (absIdx > rec.last) rec.last = absIdx;
      rec.totalSteps = Math.max(num(rec.totalSteps), length);
      rec.updatedAt = Date.now();
      changed = true;
    });

    if (changed) {
      writeTotals([rec, ...totalsList.filter((r) => r !== rec)]);
    }
    if (start > 0 || (length > 0 && (!cachedFull || cachedFull.totalSteps < length))) {
      scheduleFullTrajectoryHydration(id, length, modelName);
    }
    return rec;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 3.2 Real-Time Empirical Model Quota Pool Telemetry (1:1 Native modelQuotaApi Sync)
  // ─────────────────────────────────────────────────────────────────────────────
  let quotaLoading = false;

  function formatResetEta(secondsVal) {
    const targetSec = num(secondsVal);
    if (!targetSec) return '';
    const diffSec = Math.max(0, Math.round(targetSec - Date.now() / 1000));
    if (diffSec < 60) return '<1m';
    const d = Math.floor(diffSec / 86400);
    const h = Math.floor((diffSec % 86400) / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  }

  function getFreshestQuotaGroups() {
    const qApiEntry = harness.rootStore?.getState?.()?.modelQuotaApi?.queries?.all;
    const apiTs = num(qApiEntry?.fulfilledTimeStamp);
    const apiGroups = Array.isArray(qApiEntry?.data?.groups) ? qApiEntry.data.groups : [];
    const cachedTs = num(harness.cachedQuotaAt);
    const cachedGroups = harness.cachedQuota?.response?.groups || harness.cachedQuota?.groups || [];

    if (apiGroups.length > 0 && apiTs >= cachedTs) {
      return { groups: apiGroups, updatedAt: apiTs, source: 'redux-live' };
    }
    if (Array.isArray(cachedGroups) && cachedGroups.length > 0) {
      return { groups: cachedGroups, updatedAt: cachedTs, source: 'rpc-live' };
    }
    if (apiGroups.length > 0) {
      return { groups: apiGroups, updatedAt: apiTs, source: 'redux-live' };
    }
    return { groups: [], updatedAt: 0, source: 'none' };
  }

  function isGroupActiveForModel(group, modelName) {
    const mLow = String(modelName || '').toLowerCase();
    const familyLow = normalizeModelFamily(modelName).toLowerCase();
    const isThirdParty = mLow.includes('claude') || mLow.includes('gpt');
    const desc = String(group?.description || '').toLowerCase();
    const name = String(group?.displayName || '').toLowerCase();
    if (familyLow && familyLow !== 'prior / mixed' && desc.includes(familyLow)) return true;
    const base = stripEffortSuffix(formatModelDisplayName(modelName)).toLowerCase();
    if (base && desc.includes(base)) return true;
    return isThirdParty ? name.includes('claude') || name.includes('gpt') : name.includes('gemini');
  }

  function parseAllQuotaPools(resp, modelName) {
    const explicitGroups = resp?.response?.groups || resp?.groups;
    const { groups: freshGroups, updatedAt } = Array.isArray(explicitGroups) && explicitGroups.length > 0
      ? { groups: explicitGroups, updatedAt: harness.cachedQuotaAt || Date.now() }
      : getFreshestQuotaGroups();

    if (freshGroups.length > 0) {
      let activeIdx = freshGroups.findIndex((g) => isGroupActiveForModel(g, modelName));
      if (activeIdx < 0) activeIdx = 0;

      const pools = freshGroups.map((g, idx) => {
        const buckets = Array.isArray(g.buckets) ? g.buckets : [];
        const b5h = buckets.find((b) => b.window === '5h' || String(b.bucketId).includes('5h'));
        const bWeek = buckets.find((b) => b.window === 'weekly' || String(b.bucketId).includes('weekly'));
        const pct5h = b5h?.remaining?.value != null ? Math.round(num(b5h.remaining.value) * 100) : null;
        const pctWeek = bWeek?.remaining?.value != null ? Math.round(num(bWeek.remaining.value) * 100) : null;
        return {
          groupName: g.displayName || 'Quota Pool',
          isActive: idx === activeIdx,
          pct5h,
          eta5h: formatResetEta(b5h?.resetTime?.seconds),
          pctWeek,
          etaWeek: formatResetEta(bWeek?.resetTime?.seconds),
        };
      });

      const activePool = pools[activeIdx] || pools[0];
      return {
        ...activePool,
        pools,
        updatedAt,
      };
    }

    const cfgs = harness.rootStore?.getState?.()?.userStatus?.cascadeModelConfigData?.clientModelConfigs || [];
    const mLow = String(modelName || '').toLowerCase();
    const cfgMatch = cfgs.find((m) => String(m.modelId || '').toLowerCase() === mLow);
    if (cfgMatch?.quotaInfo?.remainingFraction != null) {
      const single = {
        groupName: cfgMatch.label || 'Model Quota',
        isActive: true,
        pct5h: Math.round(num(cfgMatch.quotaInfo.remainingFraction) * 100),
        eta5h: formatResetEta(cfgMatch.quotaInfo.resetTime?.seconds),
        pctWeek: null,
        etaWeek: '',
      };
      return { ...single, pools: [single], updatedAt: Date.now() };
    }
    return null;
  }

  function fetchQuotaData(force, modelName, onDone) {
    // Emit optimistic/Redux-live snapshot immediately so UI never flashes "--"
    const immediate = parseAllQuotaPools(null, modelName);
    if (immediate && onDone) onDone(immediate);

    if (quotaLoading) return;
    const { updatedAt } = getFreshestQuotaGroups();
    if (!force && updatedAt && Date.now() - updatedAt < QUOTA_TTL_MS) {
      return;
    }
    const { svc } = ensureHostHooks();
    if (!svc || typeof svc.retrieveUserQuotaSummary !== 'function') {
      return;
    }
    quotaLoading = true;
    svc.retrieveUserQuotaSummary({})
      .then((res) => {
        harness.cachedQuota = res;
        harness.cachedQuotaAt = Date.now();
        if (onDone) onDone(parseAllQuotaPools(res, modelName));
      })
      .catch(() => {
        if (onDone) onDone(parseAllQuotaPools(null, modelName));
      })
      .finally(() => {
        quotaLoading = false;
      });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 4. Minimalist Micro-Strip (#agy-dsh-pill-bar), Circular Gauges & Popover
  // ─────────────────────────────────────────────────────────────────────────────
  // (pillBarEl, miniPillEl, sealPillEl, ctxPopoverEl, composerResizeObserver, observedComposerTarget,
  //  isPopoverOpen, isPopoverPinned, popoverHideTimer are hoisted at Section 1 for TDZ safety)
  let isCompactHUD = false;
  let activePopoverTab = 'session';

  let lastUsageState = {
    hasData: false,
    ctxPercent: '0',
    ratio: 0,
    used: 0,
    windowSize: 1048576,
    effectiveLimit: 1048576,
    modelName: 'Standard Model',
    displayModel: 'Standard Model',
    cachePercent: '0',
    level: 'normal',
    usage: null,
    convTotal: null,
    groups: null,
    currentId: '',
  };

  function initThemeVariables() {
    try {
      document.documentElement.style.setProperty('--dsh-accent', '#fab387');
      document.documentElement.style.setProperty('--dsh-doodle-opacity', '0.06');
    } catch {}
  }

  function levelColor(level) {
    if (level === 'critical') return '#f38ba8';
    if (level === 'warn') return '#fab387';
    return '#a6e3a1';
  }

  function buildRingMarkup(size, strokeWidth, radius) {
    const cx = size / 2;
    const circ = +(2 * Math.PI * radius).toFixed(3);
    return `<svg class="agy-ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle class="agy-ring-track" cx="${cx}" cy="${cx}" r="${radius}" stroke-width="${strokeWidth}"/>
      <circle class="agy-ring-arc" cx="${cx}" cy="${cx}" r="${radius}" stroke-width="${strokeWidth}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90 ${cx} ${cx})" data-circ="${circ}"/>
    </svg>`;
  }

  function updateRingVisual(container, ratio, color) {
    if (!container) return;
    const arc = container.querySelector('.agy-ring-arc');
    if (!arc) return;
    const circ = Number(arc.getAttribute('data-circ')) || 37.699;
    const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
    const offset = +(circ * (1 - clamped)).toFixed(2);
    const offsetStr = String(offset);
    if (arc.getAttribute('stroke-dashoffset') !== offsetStr) {
      arc.setAttribute('stroke-dashoffset', offsetStr);
    }
    if (color && arc.style.stroke !== color) {
      arc.style.stroke = color;
    }
  }

  function computeSessionCost(rec, fallbackModel = '') {
    const tIn = num(rec?.input);
    const tOut = num(rec?.output);
    const tCacheR = num(rec?.cacheRead ?? rec?.cache);
    const tCacheW = num(rec?.cacheWrite);
    const totalTokens = tIn + tOut + tCacheR + tCacheW;

    // 1. Exact per-step accumulated cost (handles multi-model sessions & >200k prompt tiering accurately)
    if (rec && typeof rec.exactActual === 'number' && Number.isFinite(rec.exactActual) && rec.exactActual >= 0 && (rec.exactActual > 0 || totalTokens === 0)) {
      return {
        actual: rec.exactActual,
        saved: Math.max(0, num(rec.exactSaved)),
        totalTokens,
        isExactPerStep: true,
      };
    }

    // 2. Per-model bucket fallback if byModel is present
    if (rec?.byModel && typeof rec.byModel === 'object' && Object.keys(rec.byModel).length > 0) {
      let actual = 0;
      let raw = 0;
      for (const [mKey, bucket] of Object.entries(rec.byModel)) {
        if (typeof bucket.actual === 'number' && typeof bucket.raw === 'number') {
          actual += bucket.actual;
          raw += bucket.raw;
        } else {
          const c = computeSingleUsageCost(bucket, mKey === 'unknown' ? fallbackModel : mKey);
          actual += c.actual;
          raw += c.raw;
        }
      }
      return { actual, saved: Math.max(0, raw - actual), totalTokens, isExactPerStep: true };
    }

    // 3. Single-model estimate fallback (for legacy records before v3.1.0)
    const rate = resolveModelPricing(rec?.model || fallbackModel);
    const actual =
      (tIn / 1e6) * rate.in +
      (tOut / 1e6) * rate.out +
      (tCacheR / 1e6) * rate.cacheRead +
      (tCacheW / 1e6) * rate.cacheWrite;
    const raw =
      ((tIn + tCacheR + tCacheW) / 1e6) * rate.in +
      (tOut / 1e6) * rate.out;
    return {
      actual,
      saved: Math.max(0, raw - actual),
      totalTokens,
      isExactPerStep: false,
    };
  }

  function fmtCost(val) {
    if (!val || isNaN(val) || val <= 0) return '~$0.000';
    return val < 0.01 ? `~$${val.toFixed(4)}` : val < 10 ? `~$${val.toFixed(3)}` : `~$${val.toFixed(2)}`;
  }

  function fmtSaved(val) {
    if (!val || isNaN(val) || val <= 0) return '~$0.00';
    return val < 0.01 ? `~$${val.toFixed(3)}` : `~$${val.toFixed(2)}`;
  }

  function cancelPopoverHide() {
    if (popoverHideTimer) {
      clearTimeout(popoverHideTimer);
      popoverHideTimer = null;
    }
  }

  function schedulePopoverHide() {
    cancelPopoverHide();
    if (isPopoverPinned) return;
    popoverHideTimer = setTimeout(() => {
      popoverHideTimer = null;
      if (!isPopoverPinned) closeCtxPopover();
    }, 130);
  }

  function syncPopoverStateAttrs() {
    if (miniPillEl) {
      miniPillEl.setAttribute('data-pinned', isPopoverPinned ? 'true' : 'false');
      miniPillEl.setAttribute('aria-expanded', isPopoverOpen ? 'true' : 'false');
    }
    if (ctxPopoverEl) {
      ctxPopoverEl.setAttribute('data-pinned', isPopoverPinned ? 'true' : 'false');
      ctxPopoverEl.querySelectorAll('.agy-pop-tab').forEach((btn) => {
        const isSel = btn.getAttribute('data-pop-tab') === activePopoverTab;
        btn.setAttribute('aria-selected', String(isSel));
      });
      ctxPopoverEl.querySelectorAll('.agy-pop-pane').forEach((pane) => {
        const isVis = pane.getAttribute('data-pop-pane') === activePopoverTab;
        pane.hidden = !isVis;
      });
      const hintEl = ctxPopoverEl.querySelector('.agy-pop-hint-text');
      if (hintEl) {
        const nextHint = isPopoverPinned ? 'Pinned · Esc' : 'Click pill to pin';
        if (hintEl.textContent !== nextHint) hintEl.textContent = nextHint;
      }
    }
  }

  function openCtxPopover(pin = false) {
    const pop = mountCtxPopover();
    if (!pop || !miniPillEl) return;
    cancelPopoverHide();
    isPopoverOpen = true;
    if (pin) isPopoverPinned = true;
    pop.style.display = 'block';
    pop.style.pointerEvents = 'auto';
    syncPopoverStateAttrs();
    if (activePopoverTab === 'usage') {
      renderViewUsageTab();
    } else {
      renderSessionTab();
    }
    positionCtxPopover(pop, miniPillEl);
    fetchQuotaData(true, lastUsageState.modelName, (q) => {
      renderQuotaInPopover(q);
      if (isPopoverOpen && ctxPopoverEl) positionCtxPopover(ctxPopoverEl, miniPillEl);
    });
  }

  function closeCtxPopover() {
    cancelPopoverHide();
    isPopoverOpen = false;
    isPopoverPinned = false;
    if (ctxPopoverEl) {
      ctxPopoverEl.style.display = 'none';
      ctxPopoverEl.style.pointerEvents = 'none';
    }
    syncPopoverStateAttrs();
  }

  function toggleCtxPopoverPin() {
    if (isPopoverOpen && isPopoverPinned) {
      closeCtxPopover();
    } else {
      openCtxPopover(true);
    }
  }

  function switchPopoverTab(tabName) {
    activePopoverTab = tabName === 'usage' ? 'usage' : 'session';
    isPopoverPinned = true;
    isPopoverOpen = true;
    if (ctxPopoverEl) {
      ctxPopoverEl.style.display = 'block';
      ctxPopoverEl.style.pointerEvents = 'auto';
    }
    syncPopoverStateAttrs();
    if (activePopoverTab === 'usage') {
      renderViewUsageTab();
    } else {
      renderSessionTab();
    }
    fetchQuotaData(false, lastUsageState.modelName, (q) => {
      renderQuotaInPopover(q);
      if (isPopoverOpen && ctxPopoverEl && miniPillEl) positionCtxPopover(ctxPopoverEl, miniPillEl);
    });
    if (ctxPopoverEl && miniPillEl) {
      positionCtxPopover(ctxPopoverEl, miniPillEl);
    }
  }

  function mountCtxPopover() {
    if (ctxPopoverEl && ctxPopoverEl.isConnected) return ctxPopoverEl;
    if (!ctxPopoverEl) {
      ctxPopoverEl = document.createElement('div');
      ctxPopoverEl.id = 'agy-ctx-popover';
      ctxPopoverEl.setAttribute('data-dsh-injected', 'true');
      ctxPopoverEl.setAttribute('role', 'dialog');
      ctxPopoverEl.setAttribute('aria-label', 'Context and Usage Analytics');
      ctxPopoverEl.style.cssText = 'position:fixed;z-index:2147483646;display:none;pointer-events:none;width:340px;background:#18181b;border:1px solid rgba(255,255,255,0.10);border-radius:12px;box-shadow:0 18px 42px -8px rgba(0,0,0,0.82);font-family:system-ui,sans-serif;font-size:11px;line-height:1.45;color:#dcdcde;overflow:hidden;';
      ctxPopoverEl.innerHTML = `
        <div class="agy-pop-header">
          <div class="agy-pop-tabs" role="tablist">
            <button type="button" class="agy-pop-tab" role="tab" data-pop-tab="session" aria-selected="true">Session</button>
            <button type="button" class="agy-pop-tab" role="tab" data-pop-tab="usage" aria-selected="false">View Usage</button>
          </div>
          <div class="agy-pop-hint">
            <span class="agy-pop-hint-text">Click pill to pin</span>
            <button type="button" class="agy-pop-close" title="Close (Esc)" aria-label="Close popover">${CLOSE_ICON_SVG}</button>
          </div>
        </div>
        <div class="agy-pop-body">
          <div class="agy-pop-pane" data-pop-pane="session">
            <div class="agy-pop-hero">
              <div class="agy-ring-40-wrap">
                ${buildRingMarkup(40, 3.2, 16.5)}
                <span class="agy-ring-40-pct">0%</span>
              </div>
              <div class="agy-hero-meta">
                <div class="agy-hero-model">Standard Model</div>
                <div class="agy-hero-sub">0 / 1M tokens</div>
              </div>
            </div>
            <div class="agy-metric-grid">
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Turn New In / Out</div>
                <div class="agy-metric-val pop-turn-io">--</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Cache Hit Rate</div>
                <div class="agy-metric-val pop-hit" style="color:#a6e3a1;">--</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Est. API Cost</div>
                <div class="agy-metric-val pop-cost" style="color:#89b4fa;">~$0.000</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Saved via Cache</div>
                <div class="agy-metric-val pop-saved" style="color:#a6e3a1;">~$0.00</div>
              </div>
            </div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Model Window</span><span class="agy-pop-val pop-win">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Pricing Basis</span><span class="agy-pop-val pop-rate">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Cache R / W</span><span class="agy-pop-val pop-cache-rw">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Base Context</span><span class="agy-pop-val pop-base">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Session Total</span><span class="agy-pop-val pop-total">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Est. Runway</span><span class="agy-pop-val pop-runway">--</span></div>
            <div class="agy-pop-divider"></div>
            <div class="agy-quota-pools pop-session-quotas">
              <div class="agy-quota-row">
                <div class="agy-quota-top"><span class="pop-quota-5h-lbl">Quota (5h)</span><span class="pop-val pop-quota-5h">--</span></div>
                <div class="agy-quota-track"><div class="agy-quota-fill pop-quota-bar-5h" style="width:0%"></div></div>
              </div>
              <div class="agy-quota-row">
                <div class="agy-quota-top"><span>Quota (Weekly)</span><span class="pop-val pop-quota-wk">--</span></div>
                <div class="agy-quota-track"><div class="agy-quota-fill pop-quota-bar-wk" style="width:0%"></div></div>
              </div>
            </div>
          </div>
          <div class="agy-pop-pane" data-pop-pane="usage" hidden>
            <div class="agy-section-label" style="margin-top:0;">Live Account Quota (Native)</div>
            <div class="agy-quota-pools pop-usage-quotas"></div>
            <div class="agy-pop-divider"></div>
            <div class="agy-section-label" style="margin-top:2px;">Local Session Analytics (API-Equiv Est.)</div>
            <div class="agy-usage-summary">
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Tracked</div>
                <div class="agy-metric-val usage-sessions-count">0</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Est. Cost</div>
                <div class="agy-metric-val usage-total-cost" style="color:#89b4fa;">~$0.00</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Cache Saved</div>
                <div class="agy-metric-val usage-total-saved" style="color:#a6e3a1;">~$0.00</div>
              </div>
            </div>
            <div class="agy-section-label">By Model Family</div>
            <div class="agy-model-bars"></div>
            <div class="agy-section-label">Recent Sessions</div>
            <div class="agy-usage-list"></div>
          </div>
        </div>
      `;

      ctxPopoverEl.addEventListener('mouseenter', cancelPopoverHide);
      ctxPopoverEl.addEventListener('mouseleave', schedulePopoverHide);
      ctxPopoverEl.addEventListener('click', (e) => {
        const tabBtn = e.target?.closest?.('.agy-pop-tab');
        if (tabBtn) {
          e.stopPropagation();
          switchPopoverTab(tabBtn.getAttribute('data-pop-tab'));
          return;
        }
        const closeBtn = e.target?.closest?.('.agy-pop-close');
        if (closeBtn) {
          e.stopPropagation();
          closeCtxPopover();
        }
      });
    }
    if (!ctxPopoverEl.isConnected) {
      document.body.appendChild(ctxPopoverEl);
    }
    return ctxPopoverEl;
  }

  function quotaBarColor(pctVal) {
    if (pctVal === null || pctVal === undefined) return { cls: '', color: '#71717a' };
    if (pctVal <= 10) return { cls: 'quota-danger', color: '#f38ba8' };
    if (pctVal <= 30) return { cls: 'quota-warn', color: '#fab387' };
    return { cls: 'quota-ok', color: '#a6e3a1' };
  }

  function buildQuotaPoolsHtml(pools, compact = false) {
    if (!Array.isArray(pools) || pools.length === 0) {
      return '<div class="agy-usage-empty" style="padding:6px 0;">Syncing live account quota...</div>';
    }
    return pools.map((p) => {
      const c5 = quotaBarColor(p.pct5h);
      const cw = quotaBarColor(p.pctWeek);
      const txt5 = p.pct5h != null ? (p.eta5h ? `${p.pct5h}% left · ${p.eta5h}` : `${p.pct5h}% left`) : '--';
      const txtW = p.pctWeek != null ? (p.etaWeek ? `${p.pctWeek}% left · ${p.etaWeek}` : `${p.pctWeek}% left`) : '--';
      const w5 = p.pct5h != null ? Math.max(0, Math.min(100, p.pct5h)) : 0;
      const wW = p.pctWeek != null ? Math.max(0, Math.min(100, p.pctWeek)) : 0;
      const badge = p.isActive ? '<span class="agy-pool-active-dot" title="Active model pool"></span>' : '';
      return `<div class="agy-quota-pool-card${p.isActive ? ' is-active' : ''}${compact ? ' is-compact' : ''}">
        <div class="agy-quota-pool-head">${badge}<span>${escapeHtml(p.groupName)}</span></div>
        <div class="agy-quota-row">
          <div class="agy-quota-top"><span>5h limit</span><span class="pop-val ${c5.cls}" style="color:${c5.color};">${txt5}</span></div>
          <div class="agy-quota-track"><div class="agy-quota-fill" style="width:${w5}%;background-color:${c5.color};"></div></div>
        </div>
        ${p.pctWeek != null ? `<div class="agy-quota-row">
          <div class="agy-quota-top"><span>Weekly limit</span><span class="pop-val ${cw.cls}" style="color:${cw.color};">${txtW}</span></div>
          <div class="agy-quota-track"><div class="agy-quota-fill" style="width:${wW}%;background-color:${cw.color};"></div></div>
        </div>` : ''}
      </div>`;
    }).join('');
  }

  function renderQuotaInPopover(quotaSummary) {
    if (!ctxPopoverEl) return;
    const summary = quotaSummary || parseAllQuotaPools(null, lastUsageState.modelName);
    if (!summary) return;
    const pools = Array.isArray(summary.pools) && summary.pools.length > 0 ? summary.pools : [summary];
    // Session tab shows active pool first (concise), View Usage tab shows all account pools 1:1 with native Usage
    const activePool = pools.find((p) => p.isActive) || pools[0];
    const sessionContainer = ctxPopoverEl.querySelector('.pop-session-quotas');
    if (sessionContainer) {
      const nextHtml = buildQuotaPoolsHtml([activePool], true);
      if (sessionContainer.innerHTML !== nextHtml) sessionContainer.innerHTML = nextHtml;
    }
    const usageContainer = ctxPopoverEl.querySelector('.pop-usage-quotas');
    if (usageContainer) {
      const nextHtml = buildQuotaPoolsHtml(pools, true);
      if (usageContainer.innerHTML !== nextHtml) usageContainer.innerHTML = nextHtml;
    }
  }

  function renderSessionTab() {
    if (!ctxPopoverEl) return;
    const { usage, windowSize, modelName, displayModel, cachePercent, ratio, used, ctxPercent, level, convTotal, groups } = lastUsageState;
    const ringColor = levelColor(level);
    updateRingVisual(ctxPopoverEl.querySelector('.agy-ring-40-wrap'), ratio, ringColor);

    const setIfChanged = (sel, val, color) => {
      const el = ctxPopoverEl.querySelector(sel);
      if (!el) return;
      if (el.textContent !== val) el.textContent = val;
      if (color && el.style.color !== color) el.style.color = color;
    };

    const isCompacted = Boolean(usage?.isCompacted);
    setIfChanged('.agy-ring-40-pct', `${ctxPercent}%`);
    setIfChanged('.agy-hero-model', displayModel || formatModelDisplayName(modelName));
    setIfChanged(
      '.agy-hero-sub',
      isCompacted
        ? `~${fmt(used)} / ${fmt(windowSize)} · compacted`
        : `${fmt(used)} / ${fmt(windowSize)} tokens`
    );

    const turnIn = usage ? fmt(usage.inputTokens) : '0';
    const turnOut = usage ? fmt(usage.outputTokens) : '0';
    const turnThink = usage && usage.thinkingTokens > 0 ? ` (${fmt(usage.thinkingTokens)} thk)` : '';
    setIfChanged(
      '.pop-turn-io',
      isCompacted ? `Compacted · ${turnOut} sum` : `${turnIn} · ${turnOut}${turnThink}`
    );
    setIfChanged('.pop-hit', isCompacted ? 'Reset' : `${cachePercent}%`);
    setIfChanged(
      '.pop-win',
      isCompacted
        ? `~${fmt(used)} / ${fmt(windowSize)} (${ctxPercent}%)`
        : `${fmt(used)} / ${fmt(windowSize)} (${ctxPercent}%)`,
      ringColor
    );

    const activeRate = resolveModelPricing(modelName, used);
    setIfChanged('.pop-rate', `${activeRate.label} /1M · 0.1x cache`);

    const cRead = usage ? fmt(usage.cacheReadTokens) : '0';
    const cWrite = usage ? fmt(usage.cacheWriteTokens) : '0';
    setIfChanged('.pop-cache-rw', `${cRead} / ${cWrite}`);

    if (groups && groups.length > 0) {
      const baseSummary = groups.slice(0, 3).map((g) => `${g.name.split(' ')[0]} ${fmt(g.tokens)}`).join(' · ');
      setIfChanged('.pop-base', baseSummary);
    } else {
      setIfChanged('.pop-base', 'None');
    }

    const convIn = convTotal ? num(convTotal.input) : 0;
    const convOut = convTotal ? num(convTotal.output) : 0;
    const convThink = convTotal ? num(convTotal.thinking) : 0;
    const convCacheR = convTotal ? num(convTotal.cacheRead ?? convTotal.cache) : 0;
    const convTurns = convTotal ? num(convTotal.turns) : 0;

    if (convTotal && (convIn || convOut)) {
      const totalEl = ctxPopoverEl.querySelector('.pop-total');
      setIfChanged('.pop-total', `${fmt(convIn)} in · ${fmt(convOut)} out · ${fmt(convCacheR)} cache`);
      if (totalEl) {
        const nextTip = convThink > 0 ? `Output includes ${fmt(convThink)} thinking tokens (${convTurns} turns)` : `${convTurns} turns`;
        if (totalEl.title !== nextTip) totalEl.title = nextTip;
      }
    } else {
      setIfChanged('.pop-total', '0 in · 0 out');
    }

    const activeRec = convTotal || {
      input: usage?.inputTokens || 0,
      output: usage?.outputTokens || 0,
      cacheRead: usage?.cacheReadTokens || 0,
      cacheWrite: usage?.cacheWriteTokens || 0,
      model: modelName,
    };
    const costInfo = computeSessionCost(activeRec, modelName);
    setIfChanged('.pop-cost', fmtCost(costInfo.actual));
    setIfChanged('.pop-saved', fmtSaved(costInfo.saved));

    const remainingTokens = Math.max(0, windowSize - used);
    const avgGrowth = num(convTotal?.avgGrowth);
    const avgCostPerTurn = convTurns > 0 ? costInfo.actual / convTurns : 0;
    if (convTurns >= 2 && avgGrowth > 0) {
      const estTurnsLeft = Math.min(999, Math.max(1, Math.floor(remainingTokens / avgGrowth)));
      setIfChanged('.pop-runway', `~${estTurnsLeft} turns left · ${fmtCost(avgCostPerTurn)}/turn`);
    } else if (convTurns > 0) {
      setIfChanged('.pop-runway', `${fmt(remainingTokens)} free · ${fmtCost(avgCostPerTurn)}/turn`);
    } else {
      setIfChanged('.pop-runway', `${fmt(remainingTokens)} tokens free`);
    }

    renderQuotaInPopover(parseAllQuotaPools(null, modelName));
  }

  function scheduleRecentSummaryHydration(summaries) {
    if (!summaries || typeof summaries !== 'object') return;
    const { svc } = ensureHostHooks();
    if (!svc || typeof svc.getCascadeTrajectory !== 'function') return;

    const existingIds = new Set(totalsList.map((r) => r.id));
    const recentMissing = Object.entries(summaries)
      .filter(([id]) => id && !existingIds.has(id) && !trajFetchInFlight.has(id))
      .sort((a, b) => num(b[1]?.lastModifiedTime?.seconds) - num(a[1]?.lastModifiedTime?.seconds))
      .slice(0, 8);

    if (!recentMissing.length) return;

    Promise.allSettled(
      recentMissing.map(async ([id]) => {
        trajFetchInFlight.add(id);
        try {
          const res = await svc.getCascadeTrajectory({ cascadeId: id });
          const traj = res?.response?.trajectory || res?.trajectory || res;
          const steps = Array.isArray(traj?.steps) ? traj.steps : [];
          if (!steps.length) return;
          const sums = summarizeFullSteps(steps, traj, '');
          if (!sums.input && !sums.output && !sums.cacheRead) return;
          const rec = {
            id,
            input: sums.input,
            output: sums.output,
            thinking: sums.thinking,
            cacheRead: sums.cacheRead,
            cacheWrite: sums.cacheWrite,
            turns: sums.turns,
            model: sums.model || '',
            byModel: sums.byModel,
            exactActual: sums.exactActual,
            exactSaved: sums.exactSaved,
            avgGrowth: sums.avgGrowth,
            from: 0,
            last: steps.length - 1,
            totalSteps: steps.length,
            modelV4Checked: true,
            fetchedAt: Date.now(),
            updatedAt: Date.now(),
          };
          if (!totalsList.some((x) => x.id === id)) {
            totalsList = [rec, ...totalsList].slice(0, 50);
          }
        } catch {
          // skip unreadable remote/deleted trajectories
        } finally {
          trajFetchInFlight.delete(id);
        }
      })
    ).then(() => {
      writeTotals(totalsList);
      if (isPopoverOpen && activePopoverTab === 'usage' && ctxPopoverEl) {
        renderViewUsageTab(false);
        if (miniPillEl) positionCtxPopover(ctxPopoverEl, miniPillEl);
      }
    });
  }

  function scheduleLegacyModelBackfill(records) {
    const missing = records.filter((r) => r.id && (!r.model || !r.byModel) && !r.modelV4Checked && !trajFetchInFlight.has(r.id)).slice(0, 10);
    if (!missing.length) return;
    const { svc } = ensureHostHooks();
    if (!svc || typeof svc.getCascadeTrajectory !== 'function') return;

    Promise.allSettled(
      missing.map(async (r) => {
        trajFetchInFlight.add(r.id);
        try {
          const res = await svc.getCascadeTrajectory({ cascadeId: r.id });
          const traj = res?.response?.trajectory || res?.trajectory || res;
          const steps = Array.isArray(traj?.steps) ? traj.steps : [];
          const sums = summarizeFullSteps(steps, traj, r.model || '');
          const idx = totalsList.findIndex((item) => item.id === r.id);
          if (idx !== -1) {
            totalsList[idx] = {
              ...totalsList[idx],
              input: sums.input || totalsList[idx].input,
              output: sums.output || totalsList[idx].output,
              thinking: sums.thinking || totalsList[idx].thinking || 0,
              cacheRead: sums.cacheRead || totalsList[idx].cacheRead,
              cacheWrite: sums.cacheWrite || totalsList[idx].cacheWrite,
              turns: sums.turns || totalsList[idx].turns || 0,
              model: sums.model || totalsList[idx].model || '',
              byModel: Object.keys(sums.byModel || {}).length > 0 ? sums.byModel : totalsList[idx].byModel,
              exactActual: sums.exactActual || totalsList[idx].exactActual,
              exactSaved: sums.exactSaved || totalsList[idx].exactSaved,
              avgGrowth: sums.avgGrowth || totalsList[idx].avgGrowth || 0,
              modelV4Checked: true,
              fetchedAt: Date.now(),
            };
          }
        } catch {
          const idx = totalsList.findIndex((item) => item.id === r.id);
          if (idx !== -1) totalsList[idx] = { ...totalsList[idx], modelV4Checked: true };
        } finally {
          trajFetchInFlight.delete(r.id);
        }
      })
    ).then(() => {
      writeTotals(totalsList);
      if (isPopoverOpen && activePopoverTab === 'usage' && ctxPopoverEl) {
        renderViewUsageTab(false);
        if (miniPillEl) positionCtxPopover(ctxPopoverEl, miniPillEl);
      }
    });
  }

  function renderViewUsageTab(allowBackfill = true) {
    if (!ctxPopoverEl) return;
    renderQuotaInPopover(parseAllQuotaPools(null, lastUsageState.modelName));
    const records = totalsList.length > 0 ? totalsList : readTotals();
    const summaries = harness.rootStore?.getState?.()?.trajectorySummaries?.summaries || {};
    if (allowBackfill) {
      scheduleLegacyModelBackfill(records);
      scheduleRecentSummaryHydration(summaries);
    }
    const hostCount = Object.keys(summaries).length;
    const currentId = lastUsageState.currentId;

    let totalCost = 0;
    let totalSaved = 0;
    const byFamily = new Map();
    const familyColors = {
      'Gemini 4 Neon': '#89b4fa',
      'Gemini 4 Hydrogen': '#b4befe',
      'Gemini 4 Carbon': '#89dceb',
      'Orchestrator (Neon)': '#94e2d5',
      'Orchestrator (Carbon)': '#74c7ec',
      'Orchestrator (Argon)': '#cba6f7',
      'Claude Opus 5.5': '#fab387',
      'Claude Sonnet 5.5': '#a6e3a1',
      'Claude Opus 4.6': '#fab387',
      'Claude Sonnet 4.6': '#a6e3a1',
      'GPT-OSS 120B': '#f9e2af',
    };

    const enriched = records.map((rec) => {
      const sumMeta = summaries[rec.id];
      const modelId = rec.model || (rec.id === currentId ? lastUsageState.modelName : '');
      const family = normalizeModelFamily(modelId);
      const costInfo = computeSessionCost(rec, modelId || lastUsageState.modelName);
      totalCost += costInfo.actual;
      totalSaved += costInfo.saved;

      const modelBuckets = rec.byModel && Object.keys(rec.byModel).length > 0 ? Object.entries(rec.byModel) : null;
      if (modelBuckets) {
        const seenFams = new Set();
        for (const [mKey, bucket] of modelBuckets) {
          const bFam = normalizeModelFamily(mKey === 'unknown' ? modelId : mKey);
          const bCost = typeof bucket.actual === 'number' ? bucket.actual : computeSingleUsageCost(bucket, mKey).actual;
          const bTokens = num(bucket.input) + num(bucket.output) + num(bucket.cacheRead) + num(bucket.cacheWrite);
          const famEntry = byFamily.get(bFam) || { family: bFam, tokens: 0, cost: 0, sessions: 0 };
          famEntry.tokens += bTokens;
          famEntry.cost += bCost;
          if (!seenFams.has(bFam)) {
            famEntry.sessions += 1;
            seenFams.add(bFam);
          }
          byFamily.set(bFam, famEntry);
        }
      } else {
        const famEntry = byFamily.get(family) || { family, tokens: 0, cost: 0, sessions: 0 };
        famEntry.tokens += costInfo.totalTokens;
        famEntry.cost += costInfo.actual;
        famEntry.sessions += 1;
        byFamily.set(family, famEntry);
      }

      const modSec = num(sumMeta?.lastModifiedTime?.seconds);
      const sortTs = modSec ? modSec * 1000 : num(rec.updatedAt || rec.fetchedAt);
      const title = sumMeta?.annotations?.title || sumMeta?.summary || `Session ${String(rec.id || '').slice(0, 8)}`;
      return { rec, family, costInfo, sortTs, title };
    }).sort((a, b) => b.sortTs - a.sortTs);

    const countEl = ctxPopoverEl.querySelector('.usage-sessions-count');
    const costEl = ctxPopoverEl.querySelector('.usage-total-cost');
    const savedEl = ctxPopoverEl.querySelector('.usage-total-saved');
    const barsEl = ctxPopoverEl.querySelector('.agy-model-bars');
    const listEl = ctxPopoverEl.querySelector('.agy-usage-list');

    if (countEl) countEl.textContent = hostCount > 0 ? `${enriched.length} / ${hostCount}` : String(enriched.length);
    if (costEl) costEl.textContent = fmtCost(totalCost);
    if (savedEl) savedEl.textContent = fmtSaved(totalSaved);

    if (barsEl) {
      const famList = Array.from(byFamily.values()).sort((a, b) => b.tokens - a.tokens).slice(0, 4);
      const maxTokens = Math.max(1, ...famList.map((f) => f.tokens));
      if (famList.length === 0) {
        barsEl.innerHTML = '<div class="agy-usage-empty">No model usage recorded yet.</div>';
      } else {
        barsEl.innerHTML = famList.map((f) => {
          const wPct = Math.max(4, Math.round((f.tokens / maxTokens) * 100));
          const col = familyColors[f.family] || '#94a3b8';
          return `<div class="agy-model-bar-item">
            <div class="agy-model-bar-head">
              <span class="agy-model-bar-name">${escapeHtml(f.family)} (${f.sessions})</span>
              <span class="agy-model-bar-meta">${fmt(f.tokens)} · ${fmtCost(f.cost)}</span>
            </div>
            <div class="agy-quota-track"><div class="agy-quota-fill" style="width:${wPct}%;background:${col};"></div></div>
          </div>`;
        }).join('');
      }
    }

    if (listEl) {
      if (enriched.length === 0) {
        listEl.innerHTML = '<div class="agy-usage-empty">Session history populates after the first model turn.</div>';
      } else {
        listEl.innerHTML = enriched.slice(0, 12).map(({ rec, family, costInfo, title }) => {
          const isCur = rec.id === currentId;
          return `<div class="agy-usage-item" data-current="${isCur ? 'true' : 'false'}">
            <div class="agy-usage-main">
              <div class="agy-usage-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
              <div class="agy-usage-sub">${escapeHtml(family)} · ${fmt(rec.input)} in · ${fmt(rec.output)} out</div>
            </div>
            <div class="agy-usage-cost">${fmtCost(costInfo.actual)}</div>
          </div>`;
        }).join('');
      }
    }
  }

  function positionCtxPopover(pop, anchor) {
    const rect = anchor.getBoundingClientRect();
    const popWidth = pop.offsetWidth || 340;
    const popHeight = pop.offsetHeight || 320;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - popWidth - 8));
    const top = Math.max(8, rect.top - popHeight - 8);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.style.bottom = 'auto';
  }

  function applyHUDDensity(popupVisibleOverride = null) {
    if (pillBarEl) {
      const compactAttr = isCompactHUD ? 'true' : 'false';
      if (pillBarEl.getAttribute('data-compact') !== compactAttr) {
        pillBarEl.setAttribute('data-compact', compactAttr);
      }

      if (miniPillEl) {
        const ringWrap = miniPillEl.querySelector('.agy-ring-wrap');
        updateRingVisual(ringWrap, lastUsageState.ratio, levelColor(lastUsageState.level));

        const pillText = miniPillEl.querySelector('.pill-text');
        if (pillText) {
          let nextHtml = '';
          if (!lastUsageState.hasData) {
            nextHtml = isCompactHUD
              ? '<span class="agy-pill-num">-- · --</span>'
              : 'Context <span class="agy-pill-num">--</span>';
          } else {
            const winFmt = fmt(lastUsageState.windowSize);
            const prefix = lastUsageState.usage?.isCompacted ? '~' : '';
            if (isCompactHUD) {
              nextHtml = `<span class="agy-pill-num">${prefix}${lastUsageState.ctxPercent}% · ${fmt(lastUsageState.used)}</span>`;
            } else if (lastUsageState.usage?.isCompacted) {
              nextHtml = `<span class="agy-pill-num">~${lastUsageState.ctxPercent}% · ${fmt(lastUsageState.used)} / ${winFmt} · Compacted</span>`;
            } else {
              nextHtml = `<span class="agy-pill-num">${lastUsageState.ctxPercent}% · ${fmt(lastUsageState.used)} / ${winFmt} · ${lastUsageState.cachePercent}%</span>`;
            }
          }
          if (pillText.innerHTML !== nextHtml) {
            pillText.innerHTML = nextHtml;
          }
        }
      }

      if (sealPillEl) {
        const isAlert = lastUsageState.hasData && (lastUsageState.ratio >= 0.80 || lastUsageState.level === 'warn' || lastUsageState.level === 'critical');
        sealPillEl.classList.toggle('alert', isAlert);

        if (!sealPillEl.hasAttribute('data-custom-status')) {
          const nextHtml = isCompactHUD
            ? `${SEAL_ICON_SVG}<span class="seal-label">${isAlert ? 'Seal!' : 'Seal'}</span>`
            : `${SEAL_ICON_SVG}<span class="seal-label">${isAlert ? 'Seal Now' : 'Seal'}</span>`;
          if (sealPillEl.innerHTML !== nextHtml) {
            sealPillEl.innerHTML = nextHtml;
          }
        }
      }
    }

    document.querySelectorAll('.agy-turn-tokens').forEach((el) => {
      if (isCompactHUD) {
        const compactHtml = el.getAttribute('data-compact-text');
        if (compactHtml && el.innerHTML !== compactHtml) el.innerHTML = compactHtml;
        if (el.getAttribute('data-compact') !== 'true') el.setAttribute('data-compact', 'true');
      } else {
        const fullHtml = el.getAttribute('data-full-text');
        if (fullHtml && el.innerHTML !== fullHtml) el.innerHTML = fullHtml;
        if (el.hasAttribute('data-compact')) el.removeAttribute('data-compact');
      }
    });

    syncAstroCatVisibility(popupVisibleOverride);
  }

  function checkComposerWidth() {
    let width = 0;
    if (pillBarEl) {
      const container = pillBarEl.parentElement;
      width = container ? container.getBoundingClientRect().width : pillBarEl.getBoundingClientRect().width;
    }
    if (width <= 0) {
      const viewport = document.querySelector('[data-testid="autoscroll-viewport"]') || document.querySelector('.surface-composer-card');
      if (viewport) width = viewport.getBoundingClientRect().width;
    }
    if (width > 0) {
      const compact = width < 480;
      if (compact !== isCompactHUD) {
        isCompactHUD = compact;
        applyHUDDensity();
      }
    }
  }

  function setCompactMode(compact) {
    isCompactHUD = Boolean(compact);
    applyHUDDensity();
  }

  function setupComposerResizeObserver(target) {
    if (!target || typeof ResizeObserver === 'undefined') return;
    if (observedComposerTarget === target && composerResizeObserver) return;

    if (composerResizeObserver && observedComposerTarget) {
      try { composerResizeObserver.unobserve(observedComposerTarget); } catch {}
    }

    if (!composerResizeObserver) {
      composerResizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const width = entry.contentRect.width;
          if (width > 0) {
            const compact = width < 480;
            if (compact !== isCompactHUD) {
              isCompactHUD = compact;
              applyHUDDensity();
            }
          }
        }
        if (typeof harness.resyncCaret === 'function') harness.resyncCaret();
      });
      harness.composerResizeObserver = composerResizeObserver;
      window.addEventListener('resize', checkComposerWidth, { passive: true });
    }
    composerResizeObserver.observe(target);
    observedComposerTarget = target;
    checkComposerWidth();
  }

  let sealFeedbackTimer = null;
  function setSealFeedback(html, type = 'warn', durationMs = 2000) {
    if (!sealPillEl) return;
    if (sealFeedbackTimer) clearTimeout(sealFeedbackTimer);
    sealPillEl.setAttribute('data-custom-status', 'true');
    sealPillEl.innerHTML = html;
    sealPillEl.classList.remove('status-active', 'status-warn');
    sealPillEl.classList.add(type === 'active' ? 'status-active' : 'status-warn');

    sealFeedbackTimer = setTimeout(() => {
      if (sealPillEl) {
        sealPillEl.removeAttribute('data-custom-status');
        sealPillEl.classList.remove('status-active', 'status-warn');
        applyHUDDensity();
      }
      sealFeedbackTimer = null;
    }, durationMs);
  }

  let lastSealClickAt = 0;
  function handleSealClick() {
    const now = Date.now();
    if (now - lastSealClickAt < 250) return;
    lastSealClickAt = now;

    const card = document.querySelector('.surface-composer-card');
    if (!card) return;
    const editor = card.querySelector('[contenteditable="true"]') || card.querySelector('textarea');
    if (!editor) return;

    const currentText = (editor.innerText || editor.textContent || editor.value || '').trim();
    if (currentText.length > 0) {
      setSealFeedback(`${WARN_ICON_SVG}<span>Input not empty</span>`, 'warn', 2000);
      return;
    }

    const sealPrompt = 'Jalankan skill handoff untuk menyegel (seal) sesi ini ke .handoff/STATE.md dan .handoff/DECISIONS.md, lalu berikan Bootstrap Prompt yang bersih untuk sesi baru.';
    setSealFeedback(`${CHECK_ICON_SVG}<span>Sealing...</span>`, 'active', 2500);

    editor.focus();
    if (editor.isContentEditable) {
      try {
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      } catch {}
      document.execCommand('insertText', false, sealPrompt);
      editor.dispatchEvent(new InputEvent('input', { bubbles: true }));
    } else {
      editor.value = sealPrompt;
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    }

    setTimeout(() => {
      const sendBtn = card.querySelector('[data-testid="send-button"]') ||
                      card.querySelector('button[aria-label*="Send"]') ||
                      card.querySelector('.agy-send-button');
      if (sendBtn && !sendBtn.disabled) {
        sendBtn.click();
      } else {
        editor.dispatchEvent(new KeyboardEvent('keydown', {
          key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true,
        }));
      }
    }, 120);
  }

  function mountPillBar() {
    const trigger = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!trigger) return false;

    if (!pillBarEl || !pillBarEl.isConnected) {
      document.querySelectorAll('#agy-dsh-pill-bar').forEach((b) => b.remove());
      document.querySelectorAll('#agy-mini-context-pill, #agy-seal-pill, #agy-events-pill, #agy-creator-pill').forEach((el) => el.remove());
      pillBarEl = null;
      miniPillEl = null;
      sealPillEl = null;
    } else {
      document.querySelectorAll('#agy-dsh-pill-bar').forEach((b) => {
        if (b !== pillBarEl) b.remove();
      });
      document.querySelectorAll('#agy-mini-context-pill, #agy-seal-pill, #agy-events-pill, #agy-creator-pill').forEach((el) => {
        if (!pillBarEl.contains(el)) el.remove();
      });
    }

    if (!pillBarEl) {
      pillBarEl = document.createElement('div');
      pillBarEl.id = 'agy-dsh-pill-bar';
      pillBarEl.setAttribute('data-dsh-injected', 'true');
      pillBarEl.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;width:100%;padding:5px 10px 3px 10px;box-sizing:border-box;margin:0;z-index:50;position:relative;pointer-events:auto;';

      miniPillEl = document.createElement('button');
      miniPillEl.type = 'button';
      miniPillEl.id = 'agy-mini-context-pill';
      miniPillEl.className = 'agy-pill-btn';
      miniPillEl.setAttribute('data-dsh-injected', 'true');
      miniPillEl.setAttribute('data-level', 'normal');
      miniPillEl.setAttribute('data-pinned', 'false');
      miniPillEl.setAttribute('aria-expanded', 'false');
      miniPillEl.setAttribute('title', 'Hover to preview session context · Click to pin & View Usage');
      miniPillEl.innerHTML = `<span class="agy-ring-wrap">${buildRingMarkup(16, 2, 6)}</span><span class="pill-text">Context <span class="agy-pill-num">--</span></span><span class="agy-pin-dot" aria-hidden="true"></span>`;

      miniPillEl.addEventListener('mouseenter', () => {
        if (!isPopoverPinned) {
          activePopoverTab = 'session';
          openCtxPopover(false);
        } else {
          cancelPopoverHide();
        }
      });
      miniPillEl.addEventListener('mouseleave', () => {
        schedulePopoverHide();
      });

      sealPillEl = document.createElement('button');
      sealPillEl.type = 'button';
      sealPillEl.id = 'agy-seal-pill';
      sealPillEl.className = 'agy-pill-btn';
      sealPillEl.setAttribute('data-dsh-injected', 'true');
      sealPillEl.setAttribute('title', '1-Click Seal Session & Generate Handoff Bootstrap Prompt');
      sealPillEl.innerHTML = `${SEAL_ICON_SVG}<span class="seal-label">Seal</span>`;

      pillBarEl.appendChild(miniPillEl);
      pillBarEl.appendChild(sealPillEl);
    } else if (pillBarEl.children.length === 0) {
      if (miniPillEl) pillBarEl.appendChild(miniPillEl);
      if (sealPillEl) pillBarEl.appendChild(sealPillEl);
    }

    const footer = document.querySelector('.agy-composer-footer') || (trigger ? trigger.closest('.agy-composer-footer') || trigger.closest('.flex.w-full.items-center') : null);
    const container = footer ? footer.parentElement : trigger.parentElement;
    const refNode = footer || trigger;

    if (container && refNode) {
      const needsMove = pillBarEl.parentElement !== container || pillBarEl.nextElementSibling !== refNode;
      if (needsMove) {
        container.insertBefore(pillBarEl, refNode);
        setupComposerResizeObserver(container);
        applyHUDDensity();
        if (typeof harness.resyncCaret === 'function') harness.resyncCaret();
      }
      if (typeof ensureMascotMounted === 'function') ensureMascotMounted();
      return true;
    }
    return false;
  }

  function updateMiniPill(usage, limits, modelName, convTotal, groups, currentId = '', popupVisibleOverride = null) {
    if (!mountPillBar() || !miniPillEl) return;
    mountCtxPopover();

    const { windowSize } = limits;
    const used = usage?.used ?? 0;
    const ratio = windowSize > 0 ? used / windowSize : 0;
    const ctxPercent = (ratio * 100).toFixed(ratio > 0 && ratio < 0.1 ? 1 : 0);
    const cachePercent = (usage?.cacheHitRate ?? 0).toFixed(0);

    let level = 'normal';
    if (ratio >= 0.85) level = 'critical';
    else if (ratio >= 0.70) level = 'warn';

    if (miniPillEl.getAttribute('data-level') !== level) {
      miniPillEl.setAttribute('data-level', level);
    }

    lastUsageState = {
      hasData: Boolean(usage),
      ctxPercent,
      ratio,
      used,
      windowSize,
      effectiveLimit: windowSize,
      modelName,
      displayModel: formatModelDisplayName(modelName),
      cachePercent,
      level,
      usage,
      convTotal,
      groups,
      currentId,
    };

    applyHUDDensity(popupVisibleOverride);

    if (ctxPopoverEl && isPopoverOpen) {
      if (activePopoverTab === 'usage') renderViewUsageTab();
      else renderSessionTab();
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 5. Visual Context Meter (Overview Panel Full Card)
  // ─────────────────────────────────────────────────────────────────────────────
  let cardHostEl = null;
  let shadow = null;
  let cardState = null;
  let isCardOpen = true;

  function mountContextCard() {
    const list = document.querySelector('[data-testid="overview-panel"] > .overflow-y-auto');
    if (!list) return false;
    if (cardHostEl?.parentElement === list) return true;

    if (!cardHostEl) {
      cardHostEl = document.createElement('div');
      cardHostEl.id = 'agy-context-card';
      cardHostEl.setAttribute('data-dsh-injected', 'true');
      shadow = cardHostEl.attachShadow({ mode: 'open' });
      shadow.innerHTML = `
        <style>
          :host { display: block; padding: 4px 6px; font-family: var(--font-sans, system-ui, sans-serif); color: var(--foreground, #dcdcde); }
          *, *::before, *::after { box-sizing: border-box; }
          button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; text-align: start; }
          .head { display: flex; align-items: center; gap: 6px; width: 100%; height: 26px; padding: 0 6px; border-radius: 6px; font-size: 12px; font-weight: 500; transition: background 150ms ease; }
          .head:hover { background: rgba(255, 255, 255, 0.05); }
          .title { color: var(--foreground, #dcdcde); opacity: 0.78; }
          .chip { padding: 1px 6px; border-radius: 5px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.08); font-size: 10px; font-family: var(--font-mono, monospace); font-variant-numeric: tabular-nums; line-height: 14px; margin-left: auto; }
          .chevron { margin-left: 4px; transition: transform 180ms ease; rotate: 90deg; }
          .head[aria-expanded="false"] .chevron { rotate: 0deg; }
          .summary { padding: 3px 6px 5px; font-size: 11px; color: var(--muted-foreground, #86868c); font-variant-numeric: tabular-nums; }
          .bar { display: flex; gap: 1px; height: 4px; margin: 0 6px 6px; border-radius: 3px; background: rgba(255, 255, 255, 0.08); overflow: hidden; }
          .seg { flex: var(--v, 1) 1 0; min-width: 2px; background: var(--c, #fab387); transition: flex-grow 260ms ease; }
          .seg.free { background: transparent; }
          .legend { list-style: none; margin: 0; padding: 0; font-size: 11px; }
          .row { display: grid; grid-template-columns: 8px 1fr auto 40px; align-items: center; gap: 6px; padding: 3px 6px; border-radius: 4px; font-variant-numeric: tabular-nums; color: var(--muted-foreground, #86868c); }
          .row:hover { background: rgba(255, 255, 255, 0.04); color: var(--foreground, #dcdcde); }
          .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--c); }
          .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
          .n, .p { text-align: end; font-family: var(--font-mono, monospace); }
          .total { padding: 4px 6px 2px; font-size: 11px; color: var(--muted-foreground, #86868c); border-top: 1px solid rgba(255, 255, 255, 0.06); margin-top: 4px; }
          .body[hidden] { display: none; }
        </style>
        <section aria-label="Context Window">
          <button class="head" aria-expanded="true">
            <span class="title">Context Window</span>
            <span class="chip">0%</span>
            <span class="chevron">${CHEVRON_SVG}</span>
          </button>
          <div class="summary">Calculating context usage...</div>
          <div class="bar" role="meter" aria-label="Context used"></div>
          <div class="body">
            <ul class="legend"></ul>
            <div class="total" hidden></div>
          </div>
        </section>`;
      cardState = {
        head: shadow.querySelector('.head'),
        chip: shadow.querySelector('.chip'),
        summary: shadow.querySelector('.summary'),
        bar: shadow.querySelector('.bar'),
        body: shadow.querySelector('.body'),
        legend: shadow.querySelector('.legend'),
        total: shadow.querySelector('.total'),
      };
      cardState.head.addEventListener('click', () => {
        isCardOpen = !isCardOpen;
        cardState.head.setAttribute('aria-expanded', String(isCardOpen));
        cardState.body.hidden = !isCardOpen;
      });
    }

    list.prepend(cardHostEl);
    return true;
  }

  let lastCardStateKey = '';
  function renderContextCard(usage, limits, convTotal, groups) {
    if (!mountContextCard() || !cardState) return;

    const { windowSize } = limits;
    const used = usage?.used ?? 0;
    const cardKey = `${used}:${windowSize}:${convTotal?.input || 0}:${convTotal?.output || 0}:${(groups || []).length}`;
    if (cardKey === lastCardStateKey) return;
    lastCardStateKey = cardKey;

    const share = windowSize > 0 ? used / windowSize : 0;
    const free = Math.max(0, windowSize - used);
    const custom = (groups ?? []).reduce((s, g) => s + g.tokens, 0);

    cardState.chip.textContent = pct(used, windowSize);
    cardState.summary.textContent = used > 0
      ? `${fmt(used)} of ${fmt(windowSize)} window (${(share * 100).toFixed(1)}%)`
      : 'No model response yet';

    const parts = [
      { id: 'conversation', name: 'Conversation & system', tokens: Math.max(0, used - custom), color: '#dcdcde' },
      ...(groups ?? []).map((g) => ({
        id: `g${g.type}`,
        name: g.name,
        tokens: g.tokens,
        color: g.type === 3 ? '#7aa2f7' : g.type === 4 ? '#73daca' : g.type === 5 ? '#fab387' : '#86868c',
      })),
      { id: 'free', name: 'Free space', tokens: free, color: 'transparent' },
    ];

    cardState.bar.innerHTML = parts
      .map((p) => `<span class="seg${p.id === 'free' ? ' free' : ''}" style="--v:${Math.max(p.tokens / Math.max(windowSize, 1), 0.003)};--c:${p.color}"></span>`)
      .join('');

    cardState.legend.innerHTML = parts
      .filter((p) => p.id !== 'free' && p.tokens > 0)
      .map((p) => `
        <li class="row">
          <span class="dot" style="--c:${p.color}"></span>
          <span class="name">${escapeHtml(p.name)}</span>
          <span class="n">${fmt(p.tokens)}</span>
          <span class="p">${pct(p.tokens, windowSize)}</span>
        </li>
      `).join('');

    if (convTotal && (convTotal.input || convTotal.output)) {
      cardState.total.hidden = false;
      cardState.total.textContent = `Session: ${fmt(convTotal.input)} in · ${fmt(convTotal.output)} out · ${fmt(convTotal.cacheRead ?? convTotal.cache ?? 0)} cache`;
    } else {
      cardState.total.hidden = true;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 6. Turn Token Counter (In Chat Toolbar)
  // ─────────────────────────────────────────────────────────────────────────────
  const TOOLBAR_SELECTOR = '[data-testid="cascade-system-message-toolbar"]';

  function labelToolbar(toolbar) {
    if (!toolbar) return;
    const group = toolbar.querySelector(':scope > div > div.ml-auto');
    if (!group) return;

    let f = fiberOf(toolbar);
    let steps = null;
    for (let i = 0; f && i < 8; i++, f = f.return) {
      if (Array.isArray(f.memoizedProps?.steps) && 'showThumbsUpDown' in f.memoizedProps) {
        steps = f.memoizedProps.steps;
        break;
      }
    }
    if (!steps) return;

    let inTok = 0, outTok = 0, thinkTok = 0, cacheTok = 0;
    for (const s of steps) {
      const u = s?.metadata?.modelUsage;
      if (!u) continue;
      inTok += num(u.inputTokens) + num(u.cacheWriteTokens);
      outTok += num(u.outputTokens);
      thinkTok += num(u.thinkingOutputTokens);
      cacheTok += num(u.cacheReadTokens);
    }
    if (!inTok && !outTok) return;

    const totalPrompt = inTok + cacheTok;
    const hitRate = totalPrompt > 0 ? ((cacheTok / totalPrompt) * 100).toFixed(0) : '0';
    const thinkPart = thinkTok > 0 ? ` (${fmt(thinkTok)} think)` : '';

    let el = group.querySelector(':scope > .agy-turn-tokens');
    if (!el) {
      el = document.createElement('span');
      el.className = 'agy-turn-tokens';
      el.setAttribute('data-dsh-injected', 'true');
      group.prepend(el);
    }

    const fullText = cacheTok > 0
      ? `${fmt(inTok)} in · ${fmt(outTok)} out${thinkPart} · ${fmt(cacheTok)} cache <span class="hit-rate">(${hitRate}% hit)</span>`
      : `${fmt(inTok)} in · ${fmt(outTok)} out${thinkPart}`;

    const compactText = cacheTok > 0
      ? `${fmt(inTok)}↓ ${fmt(outTok)}↑ <span class="hit-rate">${hitRate}%</span>`
      : `${fmt(inTok)}↓ ${fmt(outTok)}↑`;

    if (el.getAttribute('data-full-text') !== fullText) el.setAttribute('data-full-text', fullText);
    if (el.getAttribute('data-compact-text') !== compactText) el.setAttribute('data-compact-text', compactText);

    if (isCompactHUD) {
      if (el.getAttribute('data-compact') !== 'true') el.setAttribute('data-compact', 'true');
      if (el.innerHTML !== compactText) el.innerHTML = compactText;
    } else {
      if (el.hasAttribute('data-compact')) el.removeAttribute('data-compact');
      if (el.innerHTML !== fullText) el.innerHTML = fullText;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 7. Code Block Tools (Line Numbers & Wrap Lines)
  // ─────────────────────────────────────────────────────────────────────────────
  const COPY_SELECTOR = 'button[aria-label="Copy code"], button[aria-label="Copied"]';
  const COOKIE_CODE = 'agy-code';

  const readCodePref = () => {
    try {
      const flags = ((document.cookie.match(/(?:^|;\s*)agy-code=([^;]*)/) || [])[1] || '').split('.');
      return { nowrap: flags.includes('nowrap'), lines: flags.includes('lines') };
    } catch {
      return { nowrap: false, lines: false };
    }
  };

  let codePref = readCodePref();

  function applyCodePref() {
    const root = document.documentElement;
    root.toggleAttribute('data-agy-code-nowrap', codePref.nowrap);
    root.toggleAttribute('data-agy-code-lines', codePref.lines);
    document.querySelectorAll('.agy-code-tool[data-tool="wrap"]').forEach((b) => {
      b.setAttribute('aria-pressed', String(codePref.nowrap));
    });
    document.querySelectorAll('.agy-code-tool[data-tool="lines"]').forEach((b) => {
      b.setAttribute('aria-pressed', String(codePref.lines));
    });
  }

  function toggleCodePref(key) {
    if (key === 'wrap') codePref.nowrap = !codePref.nowrap;
    else codePref.lines = !codePref.lines;
    const val = [codePref.nowrap && 'nowrap', codePref.lines && 'lines'].filter(Boolean).join('.');
    try {
      document.cookie = `${COOKIE_CODE}=${val}; Max-Age=31536000; Path=/; SameSite=Strict`;
    } catch {}
    applyCodePref();
  }

  function decorateCodeBlock(copyBtn) {
    const group = copyBtn.parentElement;
    const header = group?.parentElement;
    const block = header?.parentElement;
    if (!block || !header?.nextElementSibling || group.querySelector('.agy-code-tool')) return;

    block.classList.add('agy-code');

    const wrapBtn = document.createElement('button');
    wrapBtn.type = 'button';
    wrapBtn.className = 'agy-code-tool';
    wrapBtn.dataset.tool = 'wrap';
    wrapBtn.title = 'Toggle Line Wrap';
    wrapBtn.setAttribute('data-dsh-injected', 'true');
    wrapBtn.setAttribute('aria-pressed', String(codePref.nowrap));
    wrapBtn.innerHTML = '<svg viewBox="0 -960 960 960" fill="currentColor" style="width:14px;height:14px;"><path d="M570 -192 432 -330 570 -468 621 -417 569 -366H672Q702 -366 723 -387Q744 -408 744 -438Q744 -468 723 -489Q702 -510 672 -510H192V-582H672Q732 -582 774 -540Q816 -498 816 -438Q816 -378 774 -336Q732 -294 672 -294H570L621 -243ZM192 -294V-366H384V-294ZM192 -726V-798H768V-726Z"/></svg>';
    wrapBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCodePref('wrap');
    });

    const linesBtn = document.createElement('button');
    linesBtn.type = 'button';
    linesBtn.className = 'agy-code-tool';
    linesBtn.dataset.tool = 'lines';
    linesBtn.title = 'Toggle Line Numbers';
    linesBtn.setAttribute('data-dsh-injected', 'true');
    linesBtn.setAttribute('aria-pressed', String(codePref.lines));
    linesBtn.innerHTML = '<svg viewBox="0 -960 960 960" fill="currentColor" style="width:14px;height:14px;"><path d="M144 -144V-192H240V-216H192V-264H240V-288H144V-336H264Q274 -336 281 -329Q288 -322 288 -312V-264Q288 -254 281 -247Q274 -240 264 -240Q274 -240 281 -233Q288 -226 288 -216V-168Q288 -158 281 -151Q274 -144 264 -144ZM144 -384V-480Q144 -490 151 -497Q158 -504 168 -504H240V-528H144V-576H264Q274 -576 281 -569Q288 -562 288 -552V-480Q288 -470 281 -463Q274 -456 264 -456H192V-432H288V-384ZM192 -624V-768H144V-816H240V-624ZM360 -240V-312H816V-240ZM360 -444V-516H816V-444ZM360 -648V-720H816V-648Z"/></svg>';
    linesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCodePref('lines');
    });

    group.insertBefore(wrapBtn, copyBtn);
    group.insertBefore(linesBtn, copyBtn);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 8. Unified Segmented Thinking Effort Control (#agy-effort-popover)
  // ─────────────────────────────────────────────────────────────────────────────
  const EFFORT_RANK = { minimal: 1, low: 2, medium: 3, med: 3, high: 4, xhigh: 5, extra: 5, max: 6, thinking: 4 };
  const EFFORT_DESC = {
    minimal: 'Fastest turns with minimal reasoning overhead.',
    low: 'Quick responses with light reasoning depth.',
    medium: 'Balanced speed and analytical reasoning.',
    med: 'Balanced speed and analytical reasoning.',
    high: 'Deep multi-step reasoning for complex tasks.',
    xhigh: 'Extended reasoning budget for tough architecture & debugging.',
    extra: 'Extended reasoning budget for tough architecture & debugging.',
    max: 'Maximum reasoning budget enabled.',
    thinking: 'Extended chain-of-thought reasoning enabled.',
  };
  let effortPopoverEl = null;
  let effortAnchorEl = null;

  function parseEffortTag(label) {
    const m = String(label || '').match(/\((Minimal|Low|Medium|Med|High|XHigh|Extra|Max|Thinking)\)\s*$/i)
      || String(label || '').match(/\b(Minimal|Low|Medium|Med|High|XHigh|Extra|Max)\s*$/i);
    if (!m) return { base: String(label || '').trim(), effort: '' };
    const effort = m[1];
    const base = String(label || '').slice(0, m.index).trim();
    return { base, effort };
  }

  function tagEffortBadge() {
    const btn = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!btn) return;
    const spans = btn.querySelectorAll('span');
    const sub = spans.length >= 2 ? spans[spans.length - 1] : null;
    if (!sub || sub.childElementCount > 0) return;
    const txt = (sub.textContent || '').trim();
    if (/^(Minimal|Low|Medium|Med|High|XHigh|Extra|Max|Thinking)$/i.test(txt)) {
      if (!sub.classList.contains('agy-effort-badge')) {
        sub.classList.add('agy-effort-badge');
        sub.setAttribute('title', 'Click to adjust Thinking Effort');
      }
    }
  }

  function resolveEffortPresets(modelBtn) {
    let fiberProps = null;
    const fk = modelBtn && Object.keys(modelBtn).find((k) => k.startsWith('__reactFiber$'));
    for (let cur = fk && modelBtn[fk], d = 0; cur && d < 30; cur = cur.return, d++) {
      const mp = cur.memoizedProps;
      if (mp && Array.isArray(mp.modelOptions) && typeof mp.setSelectedModel === 'function') {
        fiberProps = mp;
        break;
      }
      if (mp?.value && Array.isArray(mp.value.modelOptions) && typeof mp.value.setSelectedModel === 'function') {
        fiberProps = mp.value;
        break;
      }
    }
    if (!fiberProps) return null;

    const currentLabel = fiberProps.selectedModel?.label || modelBtn.textContent || '';
    const { base: curBase, effort: curEffort } = parseEffortTag(currentLabel);
    const matching = [];

    for (const opt of fiberProps.modelOptions) {
      if (!opt || opt.disabled) continue;
      const lbl = String(opt.label || '');
      const parsed = parseEffortTag(lbl);
      if (parsed.base.toLowerCase() === curBase.toLowerCase() && parsed.effort) {
        matching.push({
          option: opt,
          label: lbl,
          effort: parsed.effort,
          rank: EFFORT_RANK[parsed.effort.toLowerCase()] || 3,
        });
      }
    }

    matching.sort((a, b) => a.rank - b.rank);
    const steps = matching.length > 0
      ? matching
      : [{ option: fiberProps.selectedModel, label: currentLabel, effort: curEffort || 'Standard', rank: 4 }];
    const activeIdx = Math.max(
      0,
      steps.findIndex((s) => s.option?.modelId && s.option.modelId === fiberProps.selectedModel?.modelId)
    );

    return {
      baseName: curBase || currentLabel,
      steps,
      activeIdx,
      selectStep(step) {
        if (step?.option && typeof fiberProps.setSelectedModel === 'function') {
          try { fiberProps.setSelectedModel(step.option); } catch {}
        }
      },
    };
  }

  function closeEffortPopover() {
    if (effortPopoverEl) {
      effortPopoverEl.remove();
      effortPopoverEl = null;
    }
    effortAnchorEl = null;
  }

  function openEffortPopover(badgeEl, modelBtn) {
    if (effortPopoverEl && effortAnchorEl === badgeEl) {
      closeEffortPopover();
      return;
    }
    closeEffortPopover();

    const resolved = resolveEffortPresets(modelBtn);
    if (!resolved) return;

    const pop = document.createElement('div');
    pop.id = 'agy-effort-popover';
    pop.setAttribute('data-dsh-injected', 'true');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Thinking Effort Control');
    effortPopoverEl = pop;
    effortAnchorEl = badgeEl;

    let currentIdx = resolved.activeIdx;
    const count = resolved.steps.length;

    pop.innerHTML = `
      <div class="agy-effort-head">
        <span class="agy-effort-title">${escapeHtml(resolved.baseName)}</span>
        <span class="agy-effort-tag">Thinking Effort</span>
      </div>
      <div class="agy-effort-seg" role="group" aria-label="Effort levels">
        <div class="agy-effort-seg-indicator"></div>
      </div>
      <div class="agy-effort-desc"></div>
    `;

    document.body.appendChild(pop);

    const segEl = pop.querySelector('.agy-effort-seg');
    const indicatorEl = pop.querySelector('.agy-effort-seg-indicator');
    const descEl = pop.querySelector('.agy-effort-desc');

    const syncSegmentedVisual = (idx, commit) => {
      currentIdx = Math.max(0, Math.min(count - 1, idx));
      if (indicatorEl) {
        indicatorEl.style.width = `calc((100% - 6px) / ${Math.max(1, count)})`;
        indicatorEl.style.transform = `translateX(${currentIdx * 100}%)`;
      }
      segEl.querySelectorAll('.agy-effort-seg-btn').forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === currentIdx));
      });
      const step = resolved.steps[currentIdx];
      const key = String(step?.effort || '').toLowerCase();
      if (descEl) {
        descEl.textContent = EFFORT_DESC[key] || 'Select reasoning depth for this model.';
      }
      if (commit && step) {
        resolved.selectStep(step);
        lastStateFingerprint = '';
        tick(true);
        const t = setTimeout(() => {
          lastStateFingerprint = '';
          tick(true);
        }, 70);
        harness.timeouts.push(t);
      }
    };

    resolved.steps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'agy-effort-seg-btn';
      btn.textContent = step.effort;
      btn.setAttribute('aria-pressed', String(idx === currentIdx));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        syncSegmentedVisual(idx, true);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = Math.min(count - 1, idx + 1);
          syncSegmentedVisual(next, true);
          segEl.querySelectorAll('.agy-effort-seg-btn')[next]?.focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = Math.max(0, idx - 1);
          syncSegmentedVisual(prev, true);
          segEl.querySelectorAll('.agy-effort-seg-btn')[prev]?.focus();
        }
      });
      segEl.appendChild(btn);
    });

    syncSegmentedVisual(currentIdx, false);

    const rect = modelBtn.getBoundingClientRect();
    const popW = pop.offsetWidth || 300;
    const popH = pop.offsetHeight || 106;
    pop.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - popW - 8))}px`;
    pop.style.top = `${Math.max(8, rect.top - popH - 10)}px`;
  }

  harness.effortCleanup = closeEffortPopover;

  // ─────────────────────────────────────────────────────────────────────────────
  // 9. Smooth Typing Caret (Zero-Idle, IME-Safe)
  // ─────────────────────────────────────────────────────────────────────────────
  function setupSmoothCaret() {
    let caretEl = null;
    let caretRaf = 0;
    let measureRaf = 0;
    let curX = 0, curY = 0, targetX = 0, targetY = 0, targetH = 18;
    let hasPos = false;
    let isComposing = false;
    let hideTimer = null;

    const ensureCaretEl = () => {
      if (caretEl && caretEl.isConnected) return caretEl;
      caretEl = document.createElement('div');
      caretEl.className = 'agy-smooth-caret';
      caretEl.setAttribute('data-dsh-injected', 'true');
      document.body.appendChild(caretEl);
      return caretEl;
    };

    let cachedEditor = null;
    let lastTrackedEditor = null;
    const isComposerEditor = (node) => {
      if (!node || node.nodeType !== 1) return false;
      const ed = node.closest?.('.surface-composer-card [contenteditable="true"], [data-testid="agent-input-box"] [contenteditable="true"]');
      return Boolean(ed);
    };
    const getEditor = () => {
      if (cachedEditor && cachedEditor.isConnected) return cachedEditor;
      cachedEditor = document.querySelector('.surface-composer-card [contenteditable="true"], [data-testid="agent-input-box"] [contenteditable="true"]');
      return cachedEditor;
    };

    const isValidRect = (r) => Boolean(r && r.height > 0 && (r.left > 0 || r.top > 0));

    const findLastLeaf = (node) => {
      let cur = node;
      while (cur && cur.nodeType === 1 && cur.lastChild) cur = cur.lastChild;
      return cur;
    };

    const findFirstLeaf = (node) => {
      let cur = node;
      while (cur && cur.nodeType === 1 && cur.firstChild) cur = cur.firstChild;
      return cur;
    };

    const rectFromTextOffset = (textNode, offset, edge) => {
      const len = textNode.length;
      if (len === 0) return null;
      try {
        const sub = document.createRange();
        if (edge === 'end' && offset > 0) {
          if (textNode.textContent[offset - 1] === '\n') {
            if (offset < len) {
              sub.setStart(textNode, offset);
              sub.setEnd(textNode, offset + 1);
              const r = sub.getClientRects()[0] || sub.getBoundingClientRect();
              if (isValidRect(r)) return { left: r.left, top: r.top, height: r.height };
            }
            return null;
          }
          sub.setStart(textNode, offset - 1);
          sub.setEnd(textNode, offset);
          const rects = sub.getClientRects();
          const r = rects[rects.length - 1] || sub.getBoundingClientRect();
          if (isValidRect(r)) return { left: r.right, top: r.top, height: r.height };
        } else {
          const idx = Math.min(len - 1, Math.max(0, offset));
          sub.setStart(textNode, idx);
          sub.setEnd(textNode, idx + 1);
          const r = sub.getClientRects()[0] || sub.getBoundingClientRect();
          if (isValidRect(r)) return { left: offset > idx ? r.right : r.left, top: r.top, height: r.height };
        }
      } catch {}
      return null;
    };

    const measureCaretRect = (editor) => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return null;
      if (!sel.isCollapsed) return { hidden: true };
      const range = sel.getRangeAt(0);
      const sc = range.startContainer;
      const off = range.startOffset;
      if (!editor.contains(sc)) return null;

      // 1. Text node (Lexical text span)
      if (sc.nodeType === 3) {
        const rects = range.getClientRects();
        if (rects.length > 0) {
          const r = rects[rects.length - 1];
          if (isValidRect(r)) return { left: r.left, top: r.top, height: r.height };
        }
        const br = range.getBoundingClientRect();
        if (isValidRect(br)) return { left: br.left, top: br.top, height: br.height };

        const charRect = rectFromTextOffset(sc, off, off > 0 ? 'end' : 'start');
        if (charRect) return charRect;
        if (sc.parentElement) {
          const pr = sc.parentElement.getBoundingClientRect();
          if (isValidRect(pr)) return { left: pr.left, top: pr.top, height: pr.height };
        }
      }

      // 2. Element node (<p>, <div>, <span> - common on empty lines, <br>, and @chips)
      if (sc.nodeType === 1) {
        const child = sc.childNodes[off];
        const prev = off > 0 ? sc.childNodes[off - 1] : null;

        if (child) {
          if (child.nodeName === 'BR') {
            const cr = child.getBoundingClientRect();
            if (isValidRect(cr)) return { left: cr.left, top: cr.top, height: cr.height };
          }
          const leaf = findFirstLeaf(child);
          if (leaf?.nodeType === 3) {
            const r = rectFromTextOffset(leaf, 0, 'start');
            if (r) return r;
          } else if (leaf?.nodeName === 'BR') {
            const lr = leaf.getBoundingClientRect();
            if (isValidRect(lr)) return { left: lr.left, top: lr.top, height: lr.height };
          }
          if (child.getBoundingClientRect) {
            const cr = child.getBoundingClientRect();
            if (isValidRect(cr)) return { left: cr.left, top: cr.top, height: Math.min(cr.height, 24) };
          }
        }

        if (prev) {
          if (prev.nodeName === 'BR') {
            const pr = prev.getBoundingClientRect();
            const sr = sc.getBoundingClientRect();
            const cs = getComputedStyle(sc);
            const lh = parseFloat(cs.lineHeight) || pr.height || 24;
            const pl = parseFloat(cs.paddingLeft) || 0;
            // Empty Lexical paragraph (<p><br></p>) with offset 1: stay ON the <br> line, never jump +lh down onto Context pill!
            const isSolePlaceholderBr = sc.childNodes.length === 1 && (sc.textContent || '').trim() === '';
            if (isValidRect(pr)) {
              return {
                left: isSolePlaceholderBr ? (pr.left || sr.left + pl) : (sr.left + pl),
                top: isSolePlaceholderBr ? pr.top : (pr.top + lh),
                height: Math.min(pr.height || 18, 24),
              };
            }
          }
          const leaf = findLastLeaf(prev);
          if (leaf?.nodeType === 3) {
            const r = rectFromTextOffset(leaf, leaf.length, 'end');
            if (r) return r;
          } else if (leaf?.nodeName === 'BR') {
            const lr = leaf.getBoundingClientRect();
            if (isValidRect(lr)) return { left: lr.left, top: lr.top, height: lr.height };
          }
          if (prev.getBoundingClientRect) {
            const pr = prev.getBoundingClientRect();
            if (isValidRect(pr)) return { left: pr.right, top: pr.top, height: Math.min(pr.height, 24) };
          }
        }

        const sr = sc.getBoundingClientRect();
        if (isValidRect(sr)) {
          const cs = getComputedStyle(sc);
          const pl = parseFloat(cs.paddingLeft) || 0;
          const pt = parseFloat(cs.paddingTop) || 0;
          const fs = parseFloat(cs.fontSize) || 14;
          const lh = parseFloat(cs.lineHeight) || fs * 1.4;
          const caretH = Math.round(fs * 1.25);
          return {
            left: sr.left + pl,
            top: sr.top + pt + Math.max(0, (lh - caretH) / 2),
            height: caretH,
          };
        }
      }

      return null;
    };

    const hideCaret = (restoreNative = false) => {
      if (caretRaf) {
        cancelAnimationFrame(caretRaf);
        caretRaf = 0;
      }
      if (caretEl) {
        caretEl.setAttribute('data-visible', 'false');
        caretEl.style.opacity = '0';
      }
      if (restoreNative) getEditor()?.classList.remove('agy-smooth-caret-host');
    };

    const applyCaretDOM = () => {
      if (!caretEl) return;
      caretEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      caretEl.style.height = `${Math.max(12, Math.round(targetH))}px`;
    };

    const step = () => {
      if (!caretEl || !caretEl.isConnected) {
        caretRaf = 0;
        return;
      }
      const dx = targetX - curX;
      const dy = targetY - curY;
      if (Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35) {
        curX = targetX;
        curY = targetY;
        applyCaretDOM();
        caretRaf = 0;
        return;
      }
      curX += dx * 0.48;
      curY += dy * 0.48;
      applyCaretDOM();
      caretRaf = requestAnimationFrame(step);
    };

    const syncNow = () => {
      measureRaf = 0;
      if (isComposing) return;
      if (!document.hasFocus()) {
        hasPos = false;
        hideCaret(false);
        return;
      }
      const editor = getEditor();
      if (editor !== lastTrackedEditor) {
        lastTrackedEditor = editor;
        hasPos = false;
      }
      if (!editor || !editor.isConnected || !editor.contains(document.activeElement)) {
        hasPos = false;
        hideCaret(false);
        return;
      }
      const edRect = editor.getBoundingClientRect();
      if (edRect.width < 10 || edRect.height < 10) {
        hasPos = false;
        hideCaret(false);
        return;
      }
      const r = measureCaretRect(editor);
      if (!r) {
        hasPos = false;
        hideCaret(true);
        return;
      }
      if (r.hidden) {
        editor.classList.add('agy-smooth-caret-host');
        hideCaret(false);
        return;
      }
      // Strictly reject any coordinate outside the visible editor box or overlapping #agy-dsh-pill-bar
      const pillRect = pillBarEl && pillBarEl.isConnected ? pillBarEl.getBoundingClientRect() : null;
      const overlapsPillBar = Boolean(pillRect && pillRect.height > 0 && r.top + r.height > pillRect.top - 1);
      if (
        overlapsPillBar ||
        r.top < edRect.top - 1 ||
        r.top + r.height > edRect.bottom + 2 ||
        r.left < edRect.left - 2 ||
        r.left > edRect.right + 2
      ) {
        hasPos = false;
        hideCaret(false);
        return;
      }

      editor.classList.add('agy-smooth-caret-host');
      const el = ensureCaretEl();
      targetX = r.left;
      targetY = r.top;
      targetH = Math.min(r.height || 18, Math.max(14, edRect.height - 8));
      // Snap cleanly on first focus, editor swap, or vertical layout shift (>24px) instead of drifting across rows
      if (!hasPos || Math.abs(targetY - curY) > 24) {
        curX = targetX;
        curY = targetY;
        hasPos = true;
        applyCaretDOM();
      }
      el.setAttribute('data-visible', 'true');
      el.style.opacity = '1';
      if (!caretRaf) caretRaf = requestAnimationFrame(step);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        const curEd = getEditor();
        if (!document.hasFocus() || !curEd || !curEd.contains(document.activeElement)) {
          hasPos = false;
          hideCaret(false);
        }
      }, 2000);
    };

    // Coalesce into next animation frame so Lexical finishes DOM/selection commits first;
    // bail out immediately (0 RAFs, 0 DOM queries) when focus is not inside the composer editor
    const scheduleUpdate = () => {
      if (isComposing || measureRaf) return;
      const active = document.activeElement;
      if (!document.hasFocus() || !active || !isComposerEditor(active)) {
        if (hasPos || caretEl?.getAttribute('data-visible') === 'true') {
          hasPos = false;
          hideCaret(false);
        }
        return;
      }
      measureRaf = requestAnimationFrame(syncNow);
    };

    const onWindowBlur = () => {
      if (measureRaf) {
        cancelAnimationFrame(measureRaf);
        measureRaf = 0;
      }
      hasPos = false;
      hideCaret(false);
    };

    const onWindowResize = () => {
      hasPos = false;
      scheduleUpdate();
    };

    harness.resyncCaret = () => {
      cachedEditor = null;
      hasPos = false;
      scheduleUpdate();
    };
    harness.hideCaret = () => {
      hasPos = false;
      hideCaret(false);
    };

    const onCompStart = () => {
      isComposing = true;
      hideCaret(true);
    };
    const onCompEnd = () => {
      isComposing = false;
      scheduleUpdate();
    };
    const onBlur = (e) => {
      const editor = getEditor();
      if (editor && editor.contains(e.target) && (!e.relatedTarget || !editor.contains(e.relatedTarget))) {
        if (measureRaf) {
          cancelAnimationFrame(measureRaf);
          measureRaf = 0;
        }
        hasPos = false;
        hideCaret(false);
      }
    };

    document.addEventListener('selectionchange', scheduleUpdate, true);
    document.addEventListener('input', scheduleUpdate, true);
    document.addEventListener('keydown', scheduleUpdate, true);
    document.addEventListener('keyup', scheduleUpdate, true);
    document.addEventListener('click', scheduleUpdate, true);
    document.addEventListener('mouseup', scheduleUpdate, true);
    document.addEventListener('focus', scheduleUpdate, true);
    document.addEventListener('scroll', scheduleUpdate, true);
    document.addEventListener('compositionstart', onCompStart, true);
    document.addEventListener('compositionend', onCompEnd, true);
    document.addEventListener('blur', onBlur, true);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onWindowResize, { passive: true });

    harness.caretCleanup = () => {
      if (caretRaf) cancelAnimationFrame(caretRaf);
      if (measureRaf) cancelAnimationFrame(measureRaf);
      if (hideTimer) clearTimeout(hideTimer);
      document.removeEventListener('selectionchange', scheduleUpdate, true);
      document.removeEventListener('input', scheduleUpdate, true);
      document.removeEventListener('keydown', scheduleUpdate, true);
      document.removeEventListener('keyup', scheduleUpdate, true);
      document.removeEventListener('click', scheduleUpdate, true);
      document.removeEventListener('mouseup', scheduleUpdate, true);
      document.removeEventListener('focus', scheduleUpdate, true);
      document.removeEventListener('scroll', scheduleUpdate, true);
      document.removeEventListener('compositionstart', onCompStart, true);
      document.removeEventListener('compositionend', onCompEnd, true);
      document.removeEventListener('blur', onBlur, true);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onWindowResize);
      harness.resyncCaret = null;
      harness.hideCaret = null;
      if (caretEl) caretEl.remove();
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 10. Articulated Duo Cowork Mascots (#agy-mascot-duo: Nova Astro-Cat & Bit Mini-Bot)
  //     Persistent Single-DOM Vector Rig (Zero innerHTML Swaps -> Butter-Smooth CSS Transitions)
  // ─────────────────────────────────────────────────────────────────────────────
  const MASCOT_MIN_DWELL_MS = 1100;
  const MASCOT_BRIDGE_MS = {
    wake: 420,
    pokeWake: 300,
    switch: 520,
    windDown: 1100,
  };
  const astroCatState = {
    mode: 'idle',
    initialized: false,
    lastActivityAt: Date.now(),
    lastModeChangedAt: 0,
    dwellUntil: 0,
    bridgeTarget: null,
    bridgeUntil: 0,
    happyUntil: 0,
    pokeUntil: 0,
    sleepTimer: null,
    syncTimer: null,
    bridgeTimer: null,
    el: null,
    wasRunning: false,
  };

  function buildNovaCatRigSvg() {
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse class="cat-shadow" cx="32" cy="59.2" rx="17.5" ry="3.1" fill="rgba(148,163,184,0.22)"/>
      <g class="cat-rig">
        <g class="cat-tail">
          <path d="M21 51.5 C10.5 52.5 7 43.5 11.2 35.8 C13 32.4 16.5 33.4 15.2 36.8 C13.5 41.2 16 45.8 21.5 46.6" fill="none" stroke="#23252c" stroke-width="5.6" stroke-linecap="round"/>
          <path d="M21 51.5 C10.5 52.5 7 43.5 11.2 35.8 C13 32.4 16.5 33.4 15.2 36.8 C13.5 41.2 16 45.8 21.5 46.6" fill="none" stroke="#a8aebc" stroke-width="3.4" stroke-linecap="round"/>
          <!-- Gray tabby tail rings -->
          <path d="M21 51.5 C10.5 52.5 7 43.5 11.2 35.8 C13 32.4 16.5 33.4 15.2 36.8 C13.5 41.2 16 45.8 21.5 46.6" fill="none" stroke="#4e5463" stroke-width="3.4" stroke-dasharray="2.4 3.4" stroke-dashoffset="1.2" stroke-linecap="butt"/>
          <circle cx="13.2" cy="34.9" r="1.8" fill="#4e5463"/>
        </g>
        <g class="cat-body">
          <path d="M20.2 54.6 C19.5 43.5 23.2 36 32 36 C40.8 36 44.5 43.5 43.8 54.6 C43.6 57.4 40.4 58.6 32 58.6 C23.6 58.6 20.4 57.4 20.2 54.6 Z" fill="#a8aebc" stroke="#23252c" stroke-width="1.45" stroke-linejoin="round"/>
          <!-- Gray tabby mackerel body & flank stripes -->
          <path d="M21.2 44.2 Q24.2 44.8 26.2 43.5 M20.5 48.2 Q23.8 49.0 26.2 47.7 M20.6 52.0 Q23.6 52.6 25.6 51.6" fill="none" stroke="#4e5463" stroke-width="1.65" stroke-linecap="round"/>
          <path d="M42.8 44.2 Q39.8 44.8 37.8 43.5 M43.5 48.2 Q40.2 49.0 37.8 47.7 M43.4 52.0 Q40.4 52.6 38.4 51.6" fill="none" stroke="#4e5463" stroke-width="1.65" stroke-linecap="round"/>
          <!-- Soft silver-cream chest & belly -->
          <ellipse cx="32" cy="49.4" rx="6.6" ry="6.6" fill="#e4e7ef"/>
          <path d="M23.6 38.2 Q32 42.2 40.4 38.2" fill="none" stroke="#fab387" stroke-width="3" stroke-linecap="round"/>
          <circle class="cat-collar-gem" cx="32" cy="40.6" r="2.2" fill="#89dceb" stroke="#23252c" stroke-width="0.9"/>
          <!-- Silver-white tabby mitten paws -->
          <g class="cat-paw-l">
            <ellipse cx="24.5" cy="56.2" rx="4.2" ry="2.7" fill="#e4e7ef" stroke="#23252c" stroke-width="1.35"/>
            <circle cx="24.5" cy="56.4" r="1" fill="#f5c2e7"/>
          </g>
          <g class="cat-paw-r">
            <ellipse cx="39.5" cy="56.2" rx="4.2" ry="2.7" fill="#e4e7ef" stroke="#23252c" stroke-width="1.35"/>
            <circle cx="39.5" cy="56.4" r="1" fill="#f5c2e7"/>
          </g>
        </g>
        <g class="cat-head">
          <circle class="cat-helmet" cx="32" cy="24.5" r="19.2" fill="rgba(180,190,254,0.06)" stroke="rgba(180,190,254,0.36)" stroke-width="1.15"/>
          <path class="cat-helmet-glint" d="M17.5 14.8 A16.5 16.5 0 0 1 26.8 8.8" fill="none" stroke="rgba(255,255,255,0.46)" stroke-width="1.6" stroke-linecap="round"/>
          <g class="cat-ear-l">
            <path d="M18.2 20.5 L15.2 6.8 L27.2 14.4 Z" fill="#a8aebc" stroke="#23252c" stroke-width="1.45" stroke-linejoin="round"/>
            <path d="M16.1 10.6 L15.2 6.8 L19.2 9.4 Z" fill="#4e5463"/>
            <path d="M19.2 17.8 L17.6 10.6 L24.1 14.8 Z" fill="#f5c2e7"/>
          </g>
          <g class="cat-ear-r">
            <path d="M45.8 20.5 L48.8 6.8 L36.8 14.4 Z" fill="#a8aebc" stroke="#23252c" stroke-width="1.45" stroke-linejoin="round"/>
            <path d="M47.9 10.6 L48.8 6.8 L44.8 9.4 Z" fill="#4e5463"/>
            <path d="M44.8 17.8 L46.4 10.6 L39.9 14.8 Z" fill="#f5c2e7"/>
          </g>
          <ellipse cx="32" cy="24.8" rx="14.2" ry="12.2" fill="#a8aebc" stroke="#23252c" stroke-width="1.45"/>
          <!-- Lighter tabby muzzle & chin pad -->
          <ellipse cx="32" cy="29.3" rx="6.6" ry="4.5" fill="#e4e7ef"/>
          <!-- Classic gray tabby forehead "M" crown stripes -->
          <path d="M27.6 14.1 L28.9 18.0 L30.4 15.2 L32 18.3 L33.6 15.2 L35.1 18.0 L36.4 14.1" fill="none" stroke="#4e5463" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Gray tabby cheek & temple stripes -->
          <path d="M18.6 22.8 Q20.8 23.2 22.4 22.5 M18.3 25.8 Q20.6 26.2 22.2 25.6" fill="none" stroke="#4e5463" stroke-width="1.45" stroke-linecap="round"/>
          <path d="M45.4 22.8 Q43.2 23.2 41.6 22.5 M45.7 25.8 Q43.4 26.2 41.8 25.6" fill="none" stroke="#4e5463" stroke-width="1.45" stroke-linecap="round"/>
          <!-- Whiskers -->
          <path d="M15.2 24.6 L20.4 25.3 M14.5 27.5 L20.2 27.5 M15.6 30.2 L20.6 29.3" stroke="#525866" stroke-width="1.05" stroke-linecap="round"/>
          <path d="M48.8 24.6 L43.6 25.3 M49.5 27.5 L43.8 27.5 M48.4 30.2 L43.4 29.3" stroke="#525866" stroke-width="1.05" stroke-linecap="round"/>
          <ellipse class="cat-blush" cx="22.8" cy="28" rx="2.6" ry="1.3" fill="#f38ba8"/>
          <ellipse class="cat-blush" cx="41.2" cy="28" rx="2.6" ry="1.3" fill="#f38ba8"/>
          <polygon points="30.3,26.4 33.7,26.4 32,28.2" fill="#f38ba8"/>
          <path d="M28.6 29.6 Q30.3 31.3 32 29.3 Q33.7 31.3 35.4 29.6" fill="none" stroke="#2e313a" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
          <g class="cat-eyes-group cat-eyes-awake">
            <g class="cat-blink">
              <circle cx="26.2" cy="23.5" r="2.55" fill="#18181b"/>
              <circle cx="25.4" cy="22.6" r="0.95" fill="#ffffff"/>
              <circle cx="37.8" cy="23.5" r="2.55" fill="#18181b"/>
              <circle cx="37" cy="22.6" r="0.95" fill="#ffffff"/>
            </g>
          </g>
          <g class="cat-eyes-group cat-eyes-think">
            <circle cx="26.4" cy="23.2" r="2.65" fill="#18181b"/>
            <circle cx="27.2" cy="22.1" r="1.05" fill="#b4befe"/>
            <circle cx="38" cy="23.2" r="2.65" fill="#18181b"/>
            <circle cx="38.8" cy="22.1" r="1.05" fill="#b4befe"/>
          </g>
          <g class="cat-eyes-group cat-eyes-work">
            <g class="cat-blink">
              <circle cx="26.2" cy="23.4" r="2.65" fill="#18181b"/>
              <circle cx="25.3" cy="22.4" r="1.05" fill="#fab387"/>
              <circle cx="27.2" cy="24.2" r="0.55" fill="#ffffff"/>
              <circle cx="37.8" cy="23.4" r="2.65" fill="#18181b"/>
              <circle cx="36.9" cy="22.4" r="1.05" fill="#fab387"/>
              <circle cx="38.8" cy="24.2" r="0.55" fill="#ffffff"/>
            </g>
          </g>
          <g class="cat-eyes-group cat-eyes-happy">
            <path d="M23.5 24.4 Q26.2 20.8 28.9 24.4" fill="none" stroke="#18181b" stroke-width="2" stroke-linecap="round"/>
            <path d="M35.1 24.4 Q37.8 20.8 40.5 24.4" fill="none" stroke="#18181b" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g class="cat-eyes-group cat-eyes-sleep">
            <path d="M23.6 23.6 Q26.2 26.2 28.8 23.6" fill="none" stroke="#2e313a" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M35.2 23.6 Q37.8 26.2 40.4 23.6" fill="none" stroke="#2e313a" stroke-width="1.8" stroke-linecap="round"/>
          </g>
          <g class="cat-eyes-group cat-eyes-error">
            <path d="M24.2 21.6 L28.2 25.4 M28.2 21.6 L24.2 25.4" stroke="#f38ba8" stroke-width="1.9" stroke-linecap="round"/>
            <path d="M35.8 21.6 L39.8 25.4 M39.8 21.6 L35.8 25.4" stroke="#f38ba8" stroke-width="1.9" stroke-linecap="round"/>
          </g>
        </g>
      </g>
    </svg>`;
  }

  function buildBitBotRigSvg() {
    return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse class="bot-shadow" cx="20" cy="36.8" rx="9.5" ry="2.1" fill="rgba(137,220,235,0.22)"/>
      <g class="bot-rig">
        <g class="bot-antenna">
          <line x1="20" y1="11" x2="20" y2="5.8" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
          <circle class="bot-led" cx="20" cy="4.6" r="2.4" fill="#89dceb" stroke="#27272a" stroke-width="0.9"/>
        </g>
        <g class="bot-wing-l">
          <rect x="4.5" y="17" width="4" height="7.5" rx="2" fill="#cbd5e1" stroke="#27272a" stroke-width="1.2"/>
        </g>
        <g class="bot-wing-r">
          <rect x="31.5" y="17" width="4" height="7.5" rx="2" fill="#cbd5e1" stroke="#27272a" stroke-width="1.2"/>
        </g>
        <g class="bot-body">
          <rect x="8.2" y="10.8" width="23.6" height="18.6" rx="8.2" fill="#e4e4eb" stroke="#27272a" stroke-width="1.35"/>
          <path d="M13.5 12.8 L26.5 12.8" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
          <rect x="11.4" y="14.5" width="17.2" height="11.4" rx="4.8" fill="#141418"/>
          <g class="bot-face-group bot-face-awake">
            <circle cx="16.4" cy="19.8" r="1.75" fill="#89dceb"/>
            <circle cx="23.6" cy="19.8" r="1.75" fill="#89dceb"/>
            <path d="M18.2 22.8 Q20 24.1 21.8 22.8" fill="none" stroke="#89dceb" stroke-width="1.2" stroke-linecap="round"/>
          </g>
          <g class="bot-face-group bot-face-think">
            <circle cx="15.2" cy="20.2" r="1.4" fill="#b4befe"/>
            <circle cx="20" cy="20.2" r="1.4" fill="#b4befe"/>
            <circle cx="24.8" cy="20.2" r="1.4" fill="#b4befe"/>
          </g>
          <g class="bot-face-group bot-face-work">
            <path d="M14.4 20.6 Q16.4 17.8 18.4 20.6" fill="none" stroke="#fab387" stroke-width="1.75" stroke-linecap="round"/>
            <path d="M21.6 20.6 Q23.6 17.8 25.6 20.6" fill="none" stroke="#fab387" stroke-width="1.75" stroke-linecap="round"/>
            <path d="M18.2 23 Q20 24.4 21.8 23" fill="none" stroke="#a6e3a1" stroke-width="1.2" stroke-linecap="round"/>
          </g>
          <g class="bot-face-group bot-face-happy">
            <path d="M14.4 20.6 Q16.4 17.8 18.4 20.6" fill="none" stroke="#a6e3a1" stroke-width="1.85" stroke-linecap="round"/>
            <path d="M21.6 20.6 Q23.6 17.8 25.6 20.6" fill="none" stroke="#a6e3a1" stroke-width="1.85" stroke-linecap="round"/>
            <path d="M17.8 22.8 Q20 24.8 22.2 22.8" fill="none" stroke="#a6e3a1" stroke-width="1.3" stroke-linecap="round"/>
          </g>
          <g class="bot-face-group bot-face-sleep">
            <line x1="14.5" y1="20.3" x2="18.2" y2="20.3" stroke="#89dceb" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/>
            <line x1="21.8" y1="20.3" x2="25.5" y2="20.3" stroke="#89dceb" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/>
          </g>
          <g class="bot-face-group bot-face-error">
            <line x1="20" y1="16.8" x2="20" y2="21" stroke="#f38ba8" stroke-width="2" stroke-linecap="round"/>
            <circle cx="20" cy="23.4" r="1.2" fill="#f38ba8"/>
          </g>
          <path d="M15.4 29.5 L24.6 29.5 L23 32.4 L17 32.4 Z" fill="#94a3b8" stroke="#27272a" stroke-width="1.1" stroke-linejoin="round"/>
          <ellipse class="bot-thrust" cx="20" cy="33.4" rx="3.4" ry="1.1" fill="#89dceb" opacity="0.65"/>
        </g>
      </g>
    </svg>`;
  }

  function computePopupVisible() {
    const popups = document.querySelectorAll('[role="listbox"], .agy-overlay[role="menu"]');
    if (popups.length === 0) return false;
    for (const p of popups) {
      const r = p.getBoundingClientRect();
      if (r.width > 10 && r.height > 10) return true;
    }
    return false;
  }

  function syncAstroCatVisibility(popupVisibleOverride = null) {
    if (!astroCatState.el) return;
    const hasVisiblePopup = popupVisibleOverride === null ? computePopupVisible() : Boolean(popupVisibleOverride);
    const hidden = isCompactHUD || hasVisiblePopup;
    const val = hidden ? 'true' : 'false';
    if (astroCatState.el.getAttribute('data-compact-hidden') !== val) {
      astroCatState.el.setAttribute('data-compact-hidden', val);
    }
  }

  function ensureMascotMounted(popupVisibleOverride = null) {
    const card = document.querySelector('.surface-composer-card');
    if (!card) return false;
    if (!astroCatState.el || !astroCatState.el.isConnected || astroCatState.el.parentElement !== card) {
      document.querySelectorAll('#agy-mascot-duo, #agy-astro-cat, #agy-cowork-buddy').forEach((n) => n.remove());
      const duo = document.createElement('div');
      duo.id = 'agy-mascot-duo';
      duo.setAttribute('data-dsh-injected', 'true');
      duo.setAttribute('aria-label', 'Nova and Bit cowork mascots');
      duo.setAttribute('data-state', astroCatState.mode || 'idle');
      duo.innerHTML = `
        <div class="mascot-stage-fx" aria-hidden="true">
          <div class="mascot-buffer">
            <span class="mascot-buffer-dot"></span>
            <span class="mascot-buffer-dot"></span>
            <span class="mascot-buffer-dot"></span>
          </div>
          <svg class="mascot-play-orb" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 0.8 L7.4 4.6 L11.2 6 L7.4 7.4 L6 11.2 L4.6 7.4 L0.8 6 L4.6 4.6 Z" fill="#fab387"/>
            <circle cx="6" cy="6" r="1.8" fill="#f9e2af"/>
          </svg>
          <div class="mascot-zzz-wrap"><span>z</span><span>Z</span><span>z</span></div>
          <div class="mascot-happy-fx">
            <svg width="10" height="10" viewBox="0 0 12 12"><path d="M6 1 L7.3 4.7 L11 6 L7.3 7.3 L6 11 L4.7 7.3 L1 6 L4.7 4.7 Z" fill="#a6e3a1"/></svg>
            <svg width="8" height="8" viewBox="0 0 12 12"><path d="M6 1 L7.3 4.7 L11 6 L7.3 7.3 L6 11 L4.7 7.3 L1 6 L4.7 4.7 Z" fill="#fab387"/></svg>
          </div>
          <div class="mascot-error-fx">!</div>
        </div>
        <div id="agy-astro-cat"><span class="cat-art">${buildNovaCatRigSvg()}</span></div>
        <div id="agy-cowork-buddy"><span class="buddy-art">${buildBitBotRigSvg()}</span></div>
      `;
      duo.addEventListener('click', (e) => {
        e.stopPropagation();
        markAstroActivity(true);
      });
      card.appendChild(duo);
      astroCatState.el = duo;
    }
    syncAstroCatVisibility(popupVisibleOverride);
    return true;
  }

  function renderAstroCat(nextMode, popupVisibleOverride = null) {
    if (!ensureMascotMounted(popupVisibleOverride)) return;
    const prevState = astroCatState.el.getAttribute('data-state');
    if (prevState !== nextMode) {
      astroCatState.lastModeChangedAt = Date.now();
      astroCatState.el.setAttribute('data-state', nextMode);
    }
    if (astroCatState.el.hasAttribute('title')) {
      astroCatState.el.removeAttribute('title');
    }
    astroCatState.mode = nextMode;
    syncAstroCatVisibility(popupVisibleOverride);
  }

  function scheduleBridgeCheck(delayMs) {
    if (astroCatState.bridgeTimer) {
      clearTimeout(astroCatState.bridgeTimer);
      astroCatState.bridgeTimer = null;
    }
    astroCatState.bridgeTimer = setTimeout(() => {
      astroCatState.bridgeTimer = null;
      const sl = readSlice();
      updateAstroCatState(sl, readUsage(sl));
    }, Math.max(40, delayMs));
  }

  function requestMascotTransition(next, popupVisibleOverride = null) {
    const now = Date.now();
    const curMode = astroCatState.mode;

    // Always verify DOM attachment first so Home / session switches never lose the mascot when curMode === next
    ensureMascotMounted(popupVisibleOverride);

    if (!astroCatState.initialized) {
      astroCatState.initialized = true;
      astroCatState.bridgeTarget = null;
      astroCatState.bridgeUntil = 0;
      renderAstroCat(next, popupVisibleOverride);
      return;
    }

    if (curMode === next) {
      astroCatState.bridgeTarget = null;
      astroCatState.bridgeUntil = 0;
      if (astroCatState.bridgeTimer) {
        clearTimeout(astroCatState.bridgeTimer);
        astroCatState.bridgeTimer = null;
      }
      if (astroCatState.el && astroCatState.el.getAttribute('data-state') !== next) {
        astroCatState.el.setAttribute('data-state', next);
      }
      syncAstroCatVisibility(popupVisibleOverride);
      return;
    }

    // Preserve same-pose sleep cutoff (idle <-> sleeping) seamlessly without bridge
    if ((curMode === 'idle' && next === 'sleeping') || (curMode === 'sleeping' && next === 'idle')) {
      astroCatState.bridgeTarget = null;
      renderAstroCat(next, popupVisibleOverride);
      return;
    }

    // Already inside the neutral resting/breathing bridge: wait out pause, then enter latest target
    if (curMode === 'resting') {
      astroCatState.bridgeTarget = next;
      if (now >= astroCatState.bridgeUntil) {
        astroCatState.bridgeTarget = null;
        astroCatState.bridgeUntil = 0;
        if (astroCatState.bridgeTimer) {
          clearTimeout(astroCatState.bridgeTimer);
          astroCatState.bridgeTimer = null;
        }
        renderAstroCat(next, popupVisibleOverride);
        if (next === 'thinking' || next === 'working') {
          astroCatState.dwellUntil = now + MASCOT_MIN_DWELL_MS;
        }
      } else {
        scheduleBridgeCheck(astroCatState.bridgeUntil - now);
        syncAstroCatVisibility(popupVisibleOverride);
      }
      return;
    }

    // Hold minimum dwell in active thinking/working before unwinding into resting bridge
    if ((curMode === 'thinking' || curMode === 'working') &&
        (next === 'thinking' || next === 'working' || next === 'idle') &&
        now < astroCatState.dwellUntil) {
      scheduleBridgeCheck(astroCatState.dwellUntil - now);
      syncAstroCatVisibility(popupVisibleOverride);
      return;
    }

    // Every cross-state transition routes smoothly through the neutral 'resting' posture first
    let bridgeMs = MASCOT_BRIDGE_MS.switch;
    if (curMode === 'idle' || curMode === 'sleeping') {
      bridgeMs = next === 'happy' ? MASCOT_BRIDGE_MS.pokeWake : MASCOT_BRIDGE_MS.wake;
    } else if (next === 'idle' || next === 'sleeping') {
      bridgeMs = MASCOT_BRIDGE_MS.windDown;
    }

    astroCatState.bridgeTarget = next;
    astroCatState.bridgeUntil = now + bridgeMs;
    renderAstroCat('resting', popupVisibleOverride);
    scheduleBridgeCheck(bridgeMs);
  }

  function scheduleAstroSleepTimer() {
    if (astroCatState.sleepTimer) {
      clearTimeout(astroCatState.sleepTimer);
      astroCatState.sleepTimer = null;
    }
    const elapsed = Date.now() - astroCatState.lastActivityAt;
    const waitMs = Math.max(0, ASTRO_CAT_SLEEP_MS - elapsed);
    astroCatState.sleepTimer = setTimeout(() => {
      astroCatState.sleepTimer = null;
      if (astroCatState.mode === 'idle' || astroCatState.mode === 'happy') {
        renderAstroCat('sleeping');
      }
    }, waitMs);
  }

  function scheduleMascotSync() {
    if (astroCatState.syncTimer) return;
    astroCatState.syncTimer = setTimeout(() => {
      astroCatState.syncTimer = null;
      const sl = readSlice();
      updateAstroCatState(sl, readUsage(sl));
    }, 280);
  }

  function markAstroActivity(isPoke = false) {
    const now = Date.now();
    astroCatState.lastActivityAt = now;
    if (isPoke) {
      const fromSleep = astroCatState.mode === 'idle' || astroCatState.mode === 'sleeping';
      astroCatState.pokeUntil = now + (fromSleep ? MASCOT_BRIDGE_MS.pokeWake : MASCOT_BRIDGE_MS.switch) + 2000;
      const sl = readSlice();
      updateAstroCatState(sl, readUsage(sl));
    } else if (astroCatState.mode === 'sleeping') {
      renderAstroCat('idle');
    }
    scheduleAstroSleepTimer();
  }

  function updateAstroCatState(slice, usage, popupVisibleOverride = null) {
    if (document.hidden) {
      if (astroCatState.bridgeTimer) {
        clearTimeout(astroCatState.bridgeTimer);
        astroCatState.bridgeTimer = null;
      }
      astroCatState.bridgeTarget = null;
      astroCatState.bridgeUntil = 0;
      renderAstroCat('sleeping', popupVisibleOverride);
      return;
    }
    const now = Date.now();
    const lastStep = slice?.stepsInSlice?.at(-1);
    const hasError = Boolean(
      (slice?.lastStepError && !slice.lastStepError.isBenign && slice?.lastStepType === 'CORTEX_STEP_TYPE_ERROR_MESSAGE') ||
      lastStep?.error
    );
    const stepStatus = Number(lastStep?.status || 0);
    const convId = slice?.conversationId || slice?.cascadeId || slice?.trajectoryId;
    const sum = convId ? harness.rootStore?.getState?.()?.trajectorySummaries?.summaries?.[convId] : null;
    const isRunActive = sum?.status === 2;
    const isStepRunning = stepStatus === 1 || stepStatus === 2;
    const isRunning = isStepRunning || isRunActive;

    const stepCase = lastStep?.step?.case;
    const stepType = Number(lastStep?.type || 0);
    const isPlannerStep = stepCase === 'plannerResponse' || stepType === 15;
    const isUserInputStep = stepCase === 'userInput' || stepType === 14;
    const pv = lastStep?.step?.value;
    const isThinking = isRunning && (
      (isPlannerStep && !pv?.response && !(pv?.toolCalls?.length > 0)) ||
      (isRunActive && (stepStatus === 3 || isUserInputStep))
    );

    if (isRunning) {
      astroCatState.wasRunning = true;
      astroCatState.lastActivityAt = now;
    } else if (astroCatState.wasRunning) {
      astroCatState.wasRunning = false;
      astroCatState.happyUntil = now + MASCOT_BRIDGE_MS.switch + 2000;
      astroCatState.lastActivityAt = now;
      // Turn just completed: refresh live account quota immediately so HUD stays empirical
      fetchQuotaData(true, lastUsageState.modelName, renderQuotaInPopover);
    }

    let next = 'idle';
    if (now < astroCatState.pokeUntil || now < astroCatState.happyUntil) next = 'happy';
    else if (hasError) next = 'error';
    else if (isThinking) next = 'thinking';
    else if (isRunning) next = 'working';
    else if (now - astroCatState.lastActivityAt >= ASTRO_CAT_SLEEP_MS) next = 'sleeping';

    requestMascotTransition(next, popupVisibleOverride);
    const activeAfter = astroCatState.mode;
    if (activeAfter === 'happy' || activeAfter === 'idle') {
      scheduleAstroSleepTimer();
    } else if (activeAfter === 'sleeping' && astroCatState.sleepTimer) {
      clearTimeout(astroCatState.sleepTimer);
      astroCatState.sleepTimer = null;
    }
  }

  harness.astroCatCleanup = () => {
    if (astroCatState.sleepTimer) {
      clearTimeout(astroCatState.sleepTimer);
      astroCatState.sleepTimer = null;
    }
    if (astroCatState.syncTimer) {
      clearTimeout(astroCatState.syncTimer);
      astroCatState.syncTimer = null;
    }
    if (astroCatState.bridgeTimer) {
      clearTimeout(astroCatState.bridgeTimer);
      astroCatState.bridgeTimer = null;
    }
    if (astroCatState.el) {
      astroCatState.el.remove();
      astroCatState.el = null;
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 11. Document Event Delegation & SPA Route Re-attachment Engine
  // ─────────────────────────────────────────────────────────────────────────────
  function setupDocumentEventDelegation() {
    if (harness.docClickHandler) {
      document.removeEventListener('click', harness.docClickHandler, true);
    }
    if (harness.docPointerHandler) {
      document.removeEventListener('pointerdown', harness.docPointerHandler, true);
    }

    harness.docPointerHandler = (e) => {
      const badge = e.target?.closest?.('[data-testid="model-selector-trigger"] .agy-effort-badge');
      const mini = e.target?.closest?.('#agy-mini-context-pill');
      const seal = e.target?.closest?.('#agy-seal-pill');
      if (badge || mini || seal) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
      }
    };

    harness.docClickHandler = (e) => {
      const sealTarget = e.target?.closest?.('#agy-seal-pill');
      if (sealTarget) {
        e.preventDefault();
        e.stopPropagation();
        handleSealClick();
        return;
      }

      const miniTarget = e.target?.closest?.('#agy-mini-context-pill');
      if (miniTarget) {
        e.preventDefault();
        e.stopPropagation();
        toggleCtxPopoverPin();
        return;
      }

      const effortBadge = e.target?.closest?.('[data-testid="model-selector-trigger"] .agy-effort-badge');
      if (effortBadge) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        const modelBtn = effortBadge.closest('[data-testid="model-selector-trigger"]');
        openEffortPopover(effortBadge, modelBtn);
        return;
      }

      if (isPopoverOpen && ctxPopoverEl && !ctxPopoverEl.contains(e.target) && (!miniPillEl || !miniPillEl.contains(e.target))) {
        closeCtxPopover();
      }

      if (effortPopoverEl && !effortPopoverEl.contains(e.target) && (!effortAnchorEl || !effortAnchorEl.contains(e.target))) {
        closeEffortPopover();
      }

      if (e.target?.closest?.('.surface-composer-card')) {
        markAstroActivity(false);
      }
    };

    document.addEventListener('pointerdown', harness.docPointerHandler, true);
    document.addEventListener('click', harness.docClickHandler, true);

    harness.visibilityHandler = () => {
      if (document.hidden) {
        flushTotalsWrite();
        renderAstroCat('sleeping');
      } else {
        markAstroActivity(false);
      }
    };
    document.addEventListener('visibilitychange', harness.visibilityHandler);

    harness.beforeUnloadHandler = () => {
      flushTotalsWrite();
    };
    window.addEventListener('beforeunload', harness.beforeUnloadHandler);
  }

  function reattachViewportObserver() {
    const currentVp = document.querySelector('[data-testid="autoscroll-viewport"]');
    if (currentVp === harness.activeViewport && currentVp !== null) return;

    if (harness.vpObserver) {
      try { harness.vpObserver.disconnect(); } catch {}
      harness.vpObserver = null;
    }

    harness.activeViewport = currentVp;
    if (currentVp) {
      const vpObs = new MutationObserver((mutations) => {
        try {
          let hasExternal = false;
          for (const m of mutations) {
            if (m.target?.closest?.('[data-dsh-injected="true"]') || m.target?.id?.startsWith('agy-')) continue;
            hasExternal = true;
            for (const n of m.addedNodes) {
              if (n.nodeType !== 1) continue;
              if (n.matches?.(TOOLBAR_SELECTOR)) labelToolbar(n);
              else n.querySelectorAll?.(TOOLBAR_SELECTOR).forEach(labelToolbar);

              if (n.matches?.(COPY_SELECTOR)) decorateCodeBlock(n);
              else n.querySelectorAll?.(COPY_SELECTOR).forEach(decorateCodeBlock);
            }
          }
          if (hasExternal) scheduleMascotSync();
        } catch {}
      });

      vpObs.observe(currentVp, { childList: true, subtree: true });
      harness.vpObserver = vpObs;

      currentVp.querySelectorAll(TOOLBAR_SELECTOR).forEach(labelToolbar);
      currentVp.querySelectorAll(COPY_SELECTOR).forEach(decorateCodeBlock);
    }
  }

  function setupRootLayoutObserver() {
    const rootEl = document.getElementById('root') || document.body;
    if (!rootEl) return;

    let rootSyncTimer = null;
    let lastCardEl = null;
    const rootObs = new MutationObserver((mutations) => {
      let hasExternalChange = false;
      for (const m of mutations) {
        if (m.target?.closest?.('[data-dsh-injected="true"]') || m.target?.id?.startsWith('agy-')) continue;
        hasExternalChange = true;
        break;
      }
      if (!hasExternalChange || rootSyncTimer) return;
      // Fast 50ms debounce for crisp optimistic mounting on Home / session switch without per-frame reflows
      rootSyncTimer = setTimeout(() => {
        rootSyncTimer = null;
        const prevVp = harness.activeViewport;
        reattachViewportObserver();
        mountPillBar();
        ensureMascotMounted();
        tagEffortBadge();
        syncAstroCatVisibility();
        const curCard = document.querySelector('.surface-composer-card');
        const routeOrCardSwapped = curCard !== lastCardEl || harness.activeViewport !== prevVp;
        if (routeOrCardSwapped) {
          lastCardEl = curCard;
          if (typeof harness.resyncCaret === 'function') harness.resyncCaret();
          lastStateFingerprint = '';
          tick(true);
        }
      }, 50);
      harness.timeouts.push(rootSyncTimer);
    });

    rootObs.observe(rootEl, { childList: true, subtree: true });
    harness.rootObserver = rootObs;
  }

  function setupStoreSubscription() {
    const { store } = ensureHostHooks();
    if (!store || typeof store.subscribe !== 'function') return;
    if (typeof harness.storeUnsubscribe === 'function') {
      try { harness.storeUnsubscribe(); } catch {}
      harness.storeUnsubscribe = null;
    }

    let prevState = store.getState?.() || {};
    let prevQuotaApi = prevState.modelQuotaApi;
    let prevModelSel = prevState.modelSelection;
    let prevConvo = prevState.conversation;
    let prevSummaries = prevState.trajectorySummaries;
    let prevUserStatus = prevState.userStatus;
    let storeTickTimer = null;

    harness.storeUnsubscribe = store.subscribe(() => {
      try {
        const st = store.getState?.();
        if (!st) return;
        const quotaChanged = st.modelQuotaApi !== prevQuotaApi;
        const modelChanged = st.modelSelection !== prevModelSel;
        const convoChanged = st.conversation !== prevConvo;
        const sumChanged = st.trajectorySummaries !== prevSummaries;
        const userChanged = st.userStatus !== prevUserStatus;

        if (!quotaChanged && !modelChanged && !convoChanged && !sumChanged && !userChanged) return;

        prevQuotaApi = st.modelQuotaApi;
        prevModelSel = st.modelSelection;
        prevConvo = st.conversation;
        prevSummaries = st.trajectorySummaries;
        prevUserStatus = st.userStatus;

        if (quotaChanged && isPopoverOpen && ctxPopoverEl) {
          renderQuotaInPopover(parseAllQuotaPools(null, lastUsageState.modelName));
        }

        if (!storeTickTimer) {
          storeTickTimer = setTimeout(() => {
            storeTickTimer = null;
            lastStateFingerprint = '';
            tick(true);
          }, 60);
          harness.timeouts.push(storeTickTimer);
        }
      } catch {}
    });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 12. Main Loop Tick with Strict Equality, Throttling & Idle Fingerprinting
  // ─────────────────────────────────────────────────────────────────────────────
  let lastTickTimestamp = 0;
  let lastStateFingerprint = '';
  const TICK_COOLDOWN_MS = 250;

  function tick(force = false) {
    const t0 = performance.now();
    const now = Date.now();
    if (!force && (now - lastTickTimestamp) < TICK_COOLDOWN_MS) return;
    lastTickTimestamp = now;
    harness.tickCount += 1;

    try {
      // Read phase first to prevent post-write forced layout reflows
      const popupVisible = computePopupVisible();
      if (!observedComposerTarget || !observedComposerTarget.isConnected) {
        checkComposerWidth();
      }
      reattachViewportObserver();
      tagEffortBadge();

      const slice = readSlice();
      const usage = readUsage(slice);
      const modelName = readModelName(slice);
      const limits = resolveModelLimits(slice, modelName);
      const convTotal = countTotal(slice, modelName);
      const currentId = slice?.conversationId || slice?.cascadeId || slice?.trajectoryId || '';

      updateAstroCatState(slice, usage, popupVisible);

      const { updatedAt: qKey } = getFreshestQuotaGroups();
      const convCache = convTotal ? num(convTotal.cacheRead ?? convTotal.cache) : 0;
      const currentFingerprint = `${currentId}:${slice?.totalStepsLength || 0}:${usage?.used || 0}:${usage?.isCompacted ? 1 : 0}:${usage?.inputTokens || 0}:${usage?.outputTokens || 0}:${usage?.cacheHitRate || 0}:${modelName || ''}:${limits.windowSize}:${convTotal?.input || 0}:${convTotal?.output || 0}:${convCache}:${convTotal?.turns || 0}:${qKey}:${isCompactHUD ? 1 : 0}`;

      if (!force && currentFingerprint === lastStateFingerprint) {
        harness.lastTickDurationMs = Number((performance.now() - t0).toFixed(3));
        return;
      }
      lastStateFingerprint = currentFingerprint;

      updateMiniPill(usage, limits, modelName, convTotal, harness.cachedBase, currentId, popupVisible);

      refreshBase(slice, (groups) => {
        renderContextCard(usage, limits, convTotal, groups);
        updateMiniPill(usage, limits, modelName, convTotal, groups, currentId);
      });
      if (harness.cachedBase) {
        renderContextCard(usage, limits, convTotal, harness.cachedBase);
      }
    } catch {
      // safe degradation
    } finally {
      harness.lastTickDurationMs = Number((performance.now() - t0).toFixed(3));
    }
  }

  // 13. Non-Invasive Keyboard Handler (Escape Popover Close & Mascot Activity; Native Zoom Preserved)
  function setupKeyboardShortcuts() {
    const keyHandler = (e) => {
      if (e.key === 'Escape') {
        if (effortPopoverEl) closeEffortPopover();
        if (isPopoverOpen) closeCtxPopover();
      }
      if (e.target?.closest?.('.surface-composer-card')) {
        markAstroActivity(false);
      }
    };
    harness.zoomKeyHandler = keyHandler;
    window.addEventListener('keydown', keyHandler, { capture: true });
  }

  // Initialize
  try { localStorage.removeItem('agy_dsh_compaction_tracker'); } catch {}
  try { localStorage.removeItem('agy-dsh-prefs'); } catch {}
  ensureHostHooks();
  applyCodePref();
  initThemeVariables();
  mountPillBar();
  ensureMascotMounted();
  tagEffortBadge();
  setupDocumentEventDelegation();
  setupKeyboardShortcuts();
  setupSmoothCaret();
  reattachViewportObserver();
  setupRootLayoutObserver();
  setupStoreSubscription();

  tick(true);
  fetchQuotaData(false, lastUsageState.modelName, renderQuotaInPopover);
  const timer = setInterval(() => tick(false), 5000);
  harness.intervals.push(timer);

  console.log('[AGY-DSH] HUD Overlay v3.2.0 initialized: Optimistic Redux Sync, 1:1 Native Quota, Post-Compact Context, Caret/Mascot Lock & Gray Tabby Nova.');
})();
