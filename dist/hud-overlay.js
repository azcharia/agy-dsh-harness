/**
 * AGY-DSH Harness HUD Overlay (v3.0.0 - Phase 6.1 Minimalist Operate UI)
 * Real Per-Model Window Basis, 16px/40px Circular Gauges, In-Composer View Usage,
 * Unified Segmented Effort Control, Lexical Smooth Caret & Expressive Duo Mascots (1200ms Dwell + 30s Sleep)
 * Strict Zero-Idle Compute & Clean Circuit Breaker Teardown
 */

(() => {
  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Global Namespace & Emergency Circuit Breaker
  // ─────────────────────────────────────────────────────────────────────────────
  if (window.__AGY_DSH_HARNESS__ && typeof window.__AGY_DSH_HARNESS__.disconnectAll === 'function') {
    window.__AGY_DSH_HARNESS__.disconnectAll();
  }

  const harness = {
    version: '3.0.0',
    observers: [],
    intervals: [],
    timeouts: [],
    vpObserver: null,
    rootObserver: null,
    composerResizeObserver: null,
    docClickHandler: null,
    docPointerHandler: null,
    zoomKeyHandler: null,
    visibilityHandler: null,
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
      return {
        version: this.version,
        tickCount: this.tickCount,
        lastTickDurationMs: this.lastTickDurationMs,
        astroCatState: astroCatState.mode,
        mascotDuoActive: Boolean(astroCatState.el?.isConnected && document.getElementById('agy-cowork-buddy')),
        effectiveLimit: lastUsageState.windowSize,
        windowSize: lastUsageState.windowSize,
        modelName: lastUsageState.modelName,
        quotaLoaded: Boolean(this.cachedQuota),
        trajCacheSize: trajSummaryCache.size,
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

  // 1.1 Native Windows Titlebar Control Synchronization
  try {
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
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
  const QUOTA_TTL_MS = 60000;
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

  function formatModelDisplayName(modelName) {
    const raw = String(modelName || '').trim();
    if (!raw) return 'Standard Model';
    const cfgs = harness.rootStore?.getState?.()?.userStatus?.cascadeModelConfigData?.clientModelConfigs;
    if (Array.isArray(cfgs)) {
      const low = raw.toLowerCase();
      const found = cfgs.find((c) => String(c.modelId || '').toLowerCase() === low);
      if (found?.label) return found.label;
    }
    return raw
      .replace(/[-_]+/g, ' ')
      .replace(/\b(xhigh)\b/gi, 'XHigh')
      .replace(/\b(gpt)\b/gi, 'GPT')
      .replace(/\b(oss)\b/gi, 'OSS')
      .replace(/\b([a-z])/g, (m) => m.toUpperCase());
  }

  function normalizeModelFamily(modelName) {
    const m = String(modelName || '').toLowerCase();
    if (!m) return 'Prior / Mixed';
    if (m.includes('hydrogen') || m.includes('gemini-4')) return 'Gemini 4 Hydrogen';
    if (m.includes('flash') || m.includes('3.8')) return 'Gemini 3.8 Flash';
    if (m.includes('opus')) return 'Claude Opus 4.6';
    if (m.includes('sonnet')) return 'Claude Sonnet 4.6';
    if (m.includes('claude')) return 'Claude';
    if (m.includes('gpt-oss')) return 'GPT-OSS 120B';
    if (m.includes('3.1') || m.includes('2.5-pro') || m.includes('pro')) return 'Gemini Pro';
    return formatModelDisplayName(modelName);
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

  function readUsage(slice) {
    const steps = slice?.stepsInSlice ?? [];
    for (let i = steps.length - 1; i >= 0; i--) {
      const u = steps[i]?.metadata?.modelUsage;
      if (u) {
        const inputTokens = num(u.inputTokens);
        const cacheReadTokens = num(u.cacheReadTokens);
        const cacheWriteTokens = num(u.cacheWriteTokens);
        const outputTokens = num(u.outputTokens);
        const thinkingTokens = num(u.thinkingOutputTokens);
        const used = inputTokens + cacheReadTokens + cacheWriteTokens;
        const cacheHitRate = used > 0 ? (cacheReadTokens / used) * 100 : 0;
        const stepStatus = Number(steps[i]?.status || 0);
        return { used, inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens, thinkingTokens, cacheHitRate, stepStatus };
      }
    }
    return null;
  }

  function readModelName(slice) {
    const gen = slice?.generatorMetadatasInSlice?.at(-1);
    const fromPlanner = gen?.plannerConfig?.modelName;
    const fromStep = slice?.stepsInSlice?.at(-1)?.metadata?.modelUsage?.responseModel;
    const fromBtn = document.querySelector('[data-testid="model-selector-trigger"]')?.textContent?.trim();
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

  function resolveModelPricing(modelName) {
    const mLow = String(modelName || '').toLowerCase();
    if (mLow.includes('opus')) return { in: 5.00, out: 25.00, cacheRead: 0.50, cacheWrite: 6.25 };
    if (mLow.includes('sonnet')) return { in: 3.00, out: 15.00, cacheRead: 0.30, cacheWrite: 3.75 };
    if (mLow.includes('gpt-oss')) return { in: 0.20, out: 0.80, cacheRead: 0.05, cacheWrite: 0.20 };
    if (mLow.includes('flash') || mLow.includes('3.8')) return { in: 0.50, out: 3.00, cacheRead: 0.05, cacheWrite: 0.50 };
    if (mLow.includes('hydrogen') || mLow.includes('gemini-4') || mLow.includes('gemini 4')) {
      return { in: 1.25, out: 10.00, cacheRead: 0.125, cacheWrite: 1.25 };
    }
    if (mLow.includes('3.1') || mLow.includes('2.5-pro') || mLow.includes('pro')) {
      return { in: 2.00, out: 12.00, cacheRead: 0.20, cacheWrite: 2.00 };
    }
    return { in: 0.50, out: 2.00, cacheRead: 0.05, cacheWrite: 0.50 };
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
  // 3.1 Session Usage Accumulation (localStorage + Full Trajectory LRU Cache)
  // ─────────────────────────────────────────────────────────────────────────────
  const trajSummaryCache = new Map(); // cascadeId -> { input, output, cacheRead, cacheWrite, totalSteps, fetchedAt }
  const trajFetchInFlight = new Set();

  function readLegacyCookieTotals() {
    try {
      const raw = (document.cookie.match(/(?:^|;\s*)agy-usage=([^;]*)/) || [])[1];
      if (!raw) return [];
      return decodeURIComponent(raw).split('|').map((entry) => {
        const [id, nums = ''] = entry.split(':');
        const [input, output, cacheRead, from, last] = nums.split('.').map((n) => parseInt(n, 36));
        return { id, input, output, cacheRead, cacheWrite: 0, from, last };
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
    if (migrated.length > 0) writeTotals(migrated);
    return migrated;
  }

  function writeTotals(list) {
    try {
      localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
    } catch {}
  }

  let totalsList = readTotals();

  function summarizeFullSteps(steps, traj = null) {
    let input = 0;
    let output = 0;
    let cacheRead = 0;
    let cacheWrite = 0;
    let model = '';
    for (const s of steps) {
      const u = s?.metadata?.modelUsage;
      if (!u) continue;
      input += num(u.inputTokens);
      output += num(u.outputTokens);
      cacheRead += num(u.cacheReadTokens);
      cacheWrite += num(u.cacheWriteTokens);
      if (u.responseModel) model = String(u.responseModel);
    }
    const genMetas = traj?.generatorMetadata || traj?.generatorMetadatas || [];
    for (let i = genMetas.length - 1; i >= 0; i--) {
      const mn = genMetas[i]?.plannerConfig?.modelName;
      if (mn && !/^MODEL_PLACEHOLDER/i.test(mn)) {
        model = String(mn);
        break;
      }
    }
    return { input, output, cacheRead, cacheWrite, model };
  }

  function scheduleFullTrajectoryHydration(id, totalStepsLength, fallbackModel = '') {
    if (!id || trajFetchInFlight.has(id)) return;
    const cached = trajSummaryCache.get(id);
    if (cached && cached.totalSteps === totalStepsLength && Date.now() - cached.fetchedAt < 15000) return;

    const { svc } = ensureHostHooks();
    if (!svc || typeof svc.getCascadeTrajectory !== 'function') return;

    trajFetchInFlight.add(id);
    svc.getCascadeTrajectory({ cascadeId: id })
      .then((res) => {
        const traj = res?.response?.trajectory || res?.trajectory || res;
        const steps = Array.isArray(traj?.steps) ? traj.steps : [];
        if (!steps.length) return;
        const sums = summarizeFullSteps(steps, traj);
        const existing = totalsList.find((r) => r.id === id);
        const rec = {
          id,
          input: sums.input,
          output: sums.output,
          cacheRead: sums.cacheRead,
          cacheWrite: sums.cacheWrite,
          model: sums.model || existing?.model || fallbackModel || '',
          from: 0,
          last: steps.length - 1,
          totalSteps: totalStepsLength || steps.length,
          fetchedAt: Date.now(),
          updatedAt: Date.now(),
        };
        if (trajSummaryCache.has(id)) trajSummaryCache.delete(id);
        trajSummaryCache.set(id, rec);
        if (trajSummaryCache.size > 15) {
          const oldestKey = trajSummaryCache.keys().next().value;
          trajSummaryCache.delete(oldestKey);
        }
        totalsList = [rec, ...totalsList.filter((r) => r.id !== id)].slice(0, 50);
        writeTotals(totalsList);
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
    const cachedFull = trajSummaryCache.get(id);
    if (cachedFull && cachedFull.totalSteps >= length) {
      if (modelName && !cachedFull.model) cachedFull.model = modelName;
      return cachedFull;
    }

    let rec = totalsList.find((r) => r.id === id);
    let changed = false;

    if (!rec) {
      rec = { id, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, model: modelName || '', from: start, last: start - 1, updatedAt: Date.now() };
      changed = true;
    } else if (modelName && rec.model !== modelName && !/^Standard Model$/i.test(modelName)) {
      rec.model = modelName;
      changed = true;
    }
    if (length && rec.last >= length) {
      rec.last = length - 1;
      changed = true;
    }

    (slice.stepsInSlice ?? []).forEach((s, i) => {
      const u = s?.metadata?.modelUsage;
      if (!u || start + i <= rec.last) return;
      rec.input += num(u.inputTokens);
      rec.output += num(u.outputTokens);
      rec.cacheRead = num(rec.cacheRead ?? rec.cache) + num(u.cacheReadTokens);
      rec.cacheWrite = num(rec.cacheWrite) + num(u.cacheWriteTokens);
      if (u.responseModel) rec.model = String(u.responseModel);
      rec.last = start + i;
      rec.updatedAt = Date.now();
      changed = true;
    });

    if (changed) {
      totalsList = [rec, ...totalsList.filter((r) => r !== rec)].slice(0, 50);
      writeTotals(totalsList);
    }
    if (start > 0 || (length > 0 && (rec.from > 0 || !cachedFull))) {
      scheduleFullTrajectoryHydration(id, length, modelName);
    }
    return rec;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 3.2 On-Demand Model Quota Pool Telemetry (60s TTL, Zero Idle Polling)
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
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  }

  function parseQuotaSummary(resp, modelName) {
    const groups = resp?.response?.groups || resp?.groups || [];
    const mLow = String(modelName || '').toLowerCase();
    const isThirdParty = mLow.includes('claude') || mLow.includes('gpt');

    let matchedGroup = groups.find((g) => {
      const desc = String(g.description || '').toLowerCase();
      const name = String(g.displayName || '').toLowerCase();
      const base = mLow.replace(/\s*\([^)]*\)\s*/g, '').replace(/-/g, ' ').trim();
      if (base && desc.includes(base)) return true;
      return isThirdParty ? name.includes('claude') || name.includes('gpt') : name.includes('gemini');
    }) || groups[0];

    if (matchedGroup && Array.isArray(matchedGroup.buckets)) {
      const b5h = matchedGroup.buckets.find((b) => b.window === '5h' || String(b.bucketId).includes('5h'));
      const bWeek = matchedGroup.buckets.find((b) => b.window === 'weekly' || String(b.bucketId).includes('weekly'));
      const pct5h = b5h?.remaining?.value != null ? Math.round(num(b5h.remaining.value) * 100) : null;
      const pctWeek = bWeek?.remaining?.value != null ? Math.round(num(bWeek.remaining.value) * 100) : null;
      return {
        groupName: matchedGroup.displayName || 'Quota Pool',
        pct5h,
        eta5h: formatResetEta(b5h?.resetTime?.seconds),
        pctWeek,
        etaWeek: formatResetEta(bWeek?.resetTime?.seconds),
      };
    }

    const cfgs = harness.rootStore?.getState?.()?.userStatus?.cascadeModelConfigData?.clientModelConfigs || [];
    const cfgMatch = cfgs.find((m) => String(m.modelId || '').toLowerCase() === mLow);
    if (cfgMatch?.quotaInfo?.remainingFraction != null) {
      return {
        groupName: cfgMatch.label || 'Model Quota',
        pct5h: Math.round(num(cfgMatch.quotaInfo.remainingFraction) * 100),
        eta5h: formatResetEta(cfgMatch.quotaInfo.resetTime?.seconds),
        pctWeek: null,
        etaWeek: '',
      };
    }
    return null;
  }

  function fetchQuotaData(force, modelName, onDone) {
    if (quotaLoading) return;
    if (!force && harness.cachedQuota && Date.now() - harness.cachedQuotaAt < QUOTA_TTL_MS) {
      if (onDone) onDone(parseQuotaSummary(harness.cachedQuota, modelName));
      return;
    }
    const { svc } = ensureHostHooks();
    if (!svc || typeof svc.retrieveUserQuotaSummary !== 'function') {
      if (onDone) onDone(parseQuotaSummary(null, modelName));
      return;
    }
    quotaLoading = true;
    svc.retrieveUserQuotaSummary({})
      .then((res) => {
        harness.cachedQuota = res;
        harness.cachedQuotaAt = Date.now();
        if (onDone) onDone(parseQuotaSummary(res, modelName));
      })
      .catch(() => {
        if (onDone) onDone(parseQuotaSummary(harness.cachedQuota, modelName));
      })
      .finally(() => {
        quotaLoading = false;
      });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 4. Minimalist Micro-Strip (#agy-dsh-pill-bar), Circular Gauges & Popover
  // ─────────────────────────────────────────────────────────────────────────────
  let pillBarEl = null;
  let miniPillEl = null;
  let sealPillEl = null;
  let ctxPopoverEl = null;
  let composerResizeObserver = null;
  let observedComposerTarget = null;
  let isCompactHUD = false;
  let isPopoverOpen = false;
  let isPopoverPinned = false;
  let activePopoverTab = 'session';
  let popoverHideTimer = null;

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
    const rate = resolveModelPricing(rec?.model || fallbackModel);
    const tIn = num(rec?.input);
    const tOut = num(rec?.output);
    const tCacheR = num(rec?.cacheRead ?? rec?.cache);
    const tCacheW = num(rec?.cacheWrite);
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
      totalTokens: tIn + tOut + tCacheR + tCacheW,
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
    fetchQuotaData(false, lastUsageState.modelName, (q) => {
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
                <div class="agy-metric-lbl">Turn In / Out</div>
                <div class="agy-metric-val pop-turn-io">--</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Cache Hit Rate</div>
                <div class="agy-metric-val pop-hit" style="color:#a6e3a1;">--</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Est. Session Cost</div>
                <div class="agy-metric-val pop-cost" style="color:#89b4fa;">~$0.000</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Saved via Cache</div>
                <div class="agy-metric-val pop-saved" style="color:#a6e3a1;">~$0.00</div>
              </div>
            </div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Model Window</span><span class="agy-pop-val pop-win">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Cache R / W</span><span class="agy-pop-val pop-cache-rw">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Base Context</span><span class="agy-pop-val pop-base">--</span></div>
            <div class="agy-pop-row"><span class="agy-pop-lbl">Session Total</span><span class="agy-pop-val pop-total">--</span></div>
            <div class="agy-pop-divider"></div>
            <div class="agy-quota-row">
              <div class="agy-quota-top"><span>Quota (5h)</span><span class="pop-val pop-quota-5h">--</span></div>
              <div class="agy-quota-track"><div class="agy-quota-fill pop-quota-bar-5h" style="width:0%"></div></div>
            </div>
            <div class="agy-quota-row">
              <div class="agy-quota-top"><span>Quota (Weekly)</span><span class="pop-val pop-quota-wk">--</span></div>
              <div class="agy-quota-track"><div class="agy-quota-fill pop-quota-bar-wk" style="width:0%"></div></div>
            </div>
          </div>
          <div class="agy-pop-pane" data-pop-pane="usage" hidden>
            <div class="agy-usage-summary">
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Sessions</div>
                <div class="agy-metric-val usage-sessions-count">0</div>
              </div>
              <div class="agy-metric-cell">
                <div class="agy-metric-lbl">Total Cost</div>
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

  function renderQuotaInPopover(quotaSummary) {
    if (!ctxPopoverEl || !quotaSummary) return;
    const applyRow = (valSel, barSel, pctVal, eta) => {
      const el = ctxPopoverEl.querySelector(valSel);
      const bar = ctxPopoverEl.querySelector(barSel);
      if (!el) return;
      if (pctVal === null || pctVal === undefined) {
        if (el.textContent !== '--') el.textContent = '--';
        if (bar) bar.style.width = '0%';
        return;
      }
      const txt = eta ? `${pctVal}% · ${eta}` : `${pctVal}%`;
      if (el.textContent !== txt) el.textContent = txt;
      const cls = pctVal <= 10 ? 'quota-danger' : pctVal <= 30 ? 'quota-warn' : 'quota-ok';
      const color = pctVal <= 10 ? '#f38ba8' : pctVal <= 30 ? '#fab387' : '#a6e3a1';
      el.classList.remove('quota-ok', 'quota-warn', 'quota-danger');
      el.classList.add(cls);
      el.style.color = color;
      if (bar) {
        bar.style.width = `${Math.max(0, Math.min(100, pctVal))}%`;
        bar.style.backgroundColor = color;
      }
    };
    applyRow('.pop-quota-5h', '.pop-quota-bar-5h', quotaSummary.pct5h, quotaSummary.eta5h);
    applyRow('.pop-quota-wk', '.pop-quota-bar-wk', quotaSummary.pctWeek, quotaSummary.etaWeek);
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

    setIfChanged('.agy-ring-40-pct', `${ctxPercent}%`);
    setIfChanged('.agy-hero-model', displayModel || formatModelDisplayName(modelName));
    setIfChanged('.agy-hero-sub', `${fmt(used)} / ${fmt(windowSize)} tokens`);

    const turnIn = usage ? fmt(usage.inputTokens) : '0';
    const turnOut = usage ? fmt(usage.outputTokens) : '0';
    setIfChanged('.pop-turn-io', `${turnIn} · ${turnOut}`);
    setIfChanged('.pop-hit', `${cachePercent}%`);
    setIfChanged('.pop-win', `${fmt(used)} / ${fmt(windowSize)} (${(ratio * 100).toFixed(1)}%)`, ringColor);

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
    const convCacheR = convTotal ? num(convTotal.cacheRead ?? convTotal.cache) : 0;

    if (convTotal && (convIn || convOut)) {
      setIfChanged('.pop-total', `${fmt(convIn)} in · ${fmt(convOut)} out · ${fmt(convCacheR)} cache`);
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

    if (harness.cachedQuota) {
      renderQuotaInPopover(parseQuotaSummary(harness.cachedQuota, modelName));
    }
  }

  function scheduleLegacyModelBackfill(records) {
    const missing = records.filter((r) => r.id && !r.model && !r.modelV3Checked && !trajFetchInFlight.has(r.id)).slice(0, 10);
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
          const sums = summarizeFullSteps(steps, traj);
          const idx = totalsList.findIndex((item) => item.id === r.id);
          if (idx !== -1) {
            totalsList[idx] = {
              ...totalsList[idx],
              input: sums.input || totalsList[idx].input,
              output: sums.output || totalsList[idx].output,
              cacheRead: sums.cacheRead || totalsList[idx].cacheRead,
              cacheWrite: sums.cacheWrite || totalsList[idx].cacheWrite,
              model: sums.model || '',
              modelV3Checked: true,
              fetchedAt: Date.now(),
            };
          }
        } catch {
          const idx = totalsList.findIndex((item) => item.id === r.id);
          if (idx !== -1) totalsList[idx] = { ...totalsList[idx], modelV3Checked: true };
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
    const records = readTotals();
    if (allowBackfill) scheduleLegacyModelBackfill(records);
    const summaries = harness.rootStore?.getState?.()?.trajectorySummaries?.summaries || {};
    const hostCount = Object.keys(summaries).length;
    const currentId = lastUsageState.currentId;

    let totalCost = 0;
    let totalSaved = 0;
    const byFamily = new Map();
    const familyColors = {
      'Gemini 4 Hydrogen': '#b4befe',
      'Gemini 3.8 Flash': '#89dceb',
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

      const famEntry = byFamily.get(family) || { family, tokens: 0, cost: 0, sessions: 0 };
      famEntry.tokens += costInfo.totalTokens;
      famEntry.cost += costInfo.actual;
      famEntry.sessions += 1;
      byFamily.set(family, famEntry);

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
            if (isCompactHUD) {
              nextHtml = `<span class="agy-pill-num">${lastUsageState.ctxPercent}% · ${fmt(lastUsageState.used)}</span>`;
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
      }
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

    const getEditor = () => document.querySelector('.surface-composer-card [contenteditable="true"], [data-testid="agent-input-box"] [contenteditable="true"]');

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
            if (isValidRect(pr)) return { left: sr.left + pl, top: pr.top + lh, height: pr.height };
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
      const editor = getEditor();
      if (!editor || !editor.contains(document.activeElement)) {
        hasPos = false;
        hideCaret(false);
        return;
      }
      const r = measureCaretRect(editor);
      if (!r) {
        hideCaret(true);
        return;
      }
      if (r.hidden) {
        editor.classList.add('agy-smooth-caret-host');
        hideCaret(false);
        return;
      }
      const edRect = editor.getBoundingClientRect();
      if (r.top + r.height < edRect.top - 2 || r.top > edRect.bottom + 2 || r.left < edRect.left - 4 || r.left > edRect.right + 4) {
        hideCaret(false);
        return;
      }

      editor.classList.add('agy-smooth-caret-host');
      const el = ensureCaretEl();
      targetX = r.left;
      targetY = r.top;
      targetH = r.height || 18;
      if (!hasPos || Math.abs(targetY - curY) > 160) {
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
        if (!curEd || !curEd.contains(document.activeElement)) {
          hasPos = false;
          hideCaret(false);
        }
      }, 2000);
    };

    // Coalesce into next animation frame so Lexical finishes DOM/selection commits first
    const scheduleUpdate = () => {
      if (isComposing || measureRaf) return;
      measureRaf = requestAnimationFrame(syncNow);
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
      if (caretEl) caretEl.remove();
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 10. Duo Cowork Pixel Mascots (#agy-mascot-duo, 48px Cat + 28px Buddy)
  // ─────────────────────────────────────────────────────────────────────────────
  const MASCOT_MIN_DWELL_MS = 1200;
  const MASCOT_BRIDGE_MS = {
    wake: 750,
    pokeWake: 450,
    switch: 850,
    windDown: 1750,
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
    morphTimer: null,
    el: null,
    wasRunning: false,
  };

  function modeAccentColor(mode) {
    if (mode === 'error') return '#f38ba8';
    if (mode === 'thinking') return '#b4befe';
    if (mode === 'working') return '#fab387';
    if (mode === 'happy') return '#a6e3a1';
    return '#89dceb';
  }

  function mascotPoseKey(mode) {
    if (mode === 'idle' || mode === 'sleeping') return 'sleep';
    return mode;
  }

  function buildAstroCatSvg(mode) {
    const visorColor = modeAccentColor(mode);
    if (mode === 'idle' || mode === 'sleeping') {
      // Cozy curled-up deep sleep pose
      return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="21" width="18" height="2" fill="rgba(148,163,184,0.16)"/>
        <g class="cat-body">
          <rect x="2" y="16" width="3" height="1" fill="#d4d4d8"/>
          <rect x="2" y="17" width="2" height="2" fill="#d4d4d8"/>
          <rect x="3" y="19" width="4" height="1" fill="#d4d4d8"/>
          <rect x="6" y="14" width="12" height="6" fill="#e4e4e7"/>
          <rect x="14" y="15" width="4" height="4" fill="#d4d4d8"/>
          <rect x="13" y="16" width="2" height="1" fill="#89dceb"/>
          <rect x="12" y="17" width="1" height="2" fill="#89dceb"/>
          <rect x="15" y="17" width="1" height="2" fill="#89dceb"/>
          <rect x="16" y="19" width="3" height="2" fill="#fab387"/>
          <rect x="4" y="10" width="9" height="1" fill="#e4e4e7"/>
          <rect x="3" y="11" width="11" height="8" fill="#18181b"/>
          <rect x="3" y="11" width="1" height="7" fill="#e4e4e7"/>
          <rect x="13" y="11" width="1" height="7" fill="#e4e4e7"/>
          <rect x="4" y="12" width="2" height="2" fill="#d4d4d8"/>
          <rect x="5" y="12" width="1" height="1" fill="#b4befe"/>
          <rect x="11" y="12" width="2" height="2" fill="#d4d4d8"/>
          <rect x="11" y="12" width="1" height="1" fill="#b4befe"/>
          <rect x="4" y="13" width="9" height="5" fill="#111113"/>
          <rect x="5" y="15" width="2" height="1" fill="#89dceb"/>
          <rect x="10" y="15" width="2" height="1" fill="#89dceb"/>
          <rect x="8" y="16" width="1" height="1" fill="#fab387"/>
          <rect x="5" y="18" width="8" height="1" fill="#94a3b8"/>
          <rect x="6" y="19" width="4" height="2" fill="#d4d4d8"/>
          <rect x="11" y="19" width="3" height="2" fill="#d4d4d8"/>
        </g>
      </svg>`;
    }

    const eyes = mode === 'happy' || mode === 'working'
      ? '<rect x="8" y="10" width="1" height="1" fill="#a6e3a1"/><rect x="9" y="9" width="1" height="1" fill="#a6e3a1"/><rect x="10" y="10" width="1" height="1" fill="#a6e3a1"/><rect x="13" y="10" width="1" height="1" fill="#a6e3a1"/><rect x="14" y="9" width="1" height="1" fill="#a6e3a1"/><rect x="15" y="10" width="1" height="1" fill="#a6e3a1"/><rect x="7" y="11" width="1" height="1" fill="#f38ba8"/><rect x="16" y="11" width="1" height="1" fill="#f38ba8"/>'
      : mode === 'error'
        ? '<rect x="8" y="9" width="1" height="1" fill="#f38ba8"/><rect x="10" y="9" width="1" height="1" fill="#f38ba8"/><rect x="9" y="10" width="1" height="1" fill="#f38ba8"/><rect x="8" y="11" width="1" height="1" fill="#f38ba8"/><rect x="10" y="11" width="1" height="1" fill="#f38ba8"/><rect x="13" y="9" width="1" height="1" fill="#f38ba8"/><rect x="15" y="9" width="1" height="1" fill="#f38ba8"/><rect x="14" y="10" width="1" height="1" fill="#f38ba8"/><rect x="13" y="11" width="1" height="1" fill="#f38ba8"/><rect x="15" y="11" width="1" height="1" fill="#f38ba8"/>'
        : mode === 'resting'
          ? '<rect x="8" y="9" width="2" height="1" fill="#89dceb"/><rect x="14" y="9" width="2" height="1" fill="#89dceb"/>'
          : '<rect x="8" y="8" width="2" height="2" fill="#b4befe"/><rect x="14" y="8" width="2" height="2" fill="#b4befe"/>';

    const arms = mode === 'working' || mode === 'happy'
      ? '<rect x="4" y="13" width="2" height="3" fill="#d4d4d8"/><rect x="18" y="13" width="2" height="3" fill="#d4d4d8"/><rect x="4" y="12" width="2" height="1" fill="#fab387"/><rect x="18" y="12" width="2" height="1" fill="#fab387"/>'
      : '<rect x="5" y="15" width="2" height="4" fill="#d4d4d8"/><rect x="17" y="15" width="2" height="4" fill="#d4d4d8"/>';

    return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="5" y="22" width="14" height="1" fill="rgba(148,163,184,0.16)"/>
      <g class="cat-tail">
        <rect x="2" y="14" width="1" height="3" fill="#d4d4d8"/>
        <rect x="3" y="16" width="2" height="1" fill="#d4d4d8"/>
        <rect x="4" y="17" width="3" height="1" fill="#d4d4d8"/>
      </g>
      <g class="cat-body">
        ${arms}
        <rect x="7" y="15" width="10" height="5" fill="#e4e4e7"/>
        <rect x="11" y="16" width="2" height="1" fill="${visorColor}"/>
        <rect x="10" y="17" width="1" height="2" fill="${visorColor}"/>
        <rect x="13" y="17" width="1" height="2" fill="${visorColor}"/>
        <rect x="7" y="20" width="3" height="2" fill="#fab387"/>
        <rect x="14" y="20" width="3" height="2" fill="#fab387"/>
      </g>
      <g class="cat-head">
        <rect x="11" y="1" width="2" height="1" fill="${visorColor}"/>
        <rect x="11" y="2" width="2" height="1" fill="#94a3b8"/>
        <rect x="7" y="3" width="10" height="1" fill="#e4e4e7"/>
        <rect x="5" y="4" width="14" height="10" fill="#18181b"/>
        <rect x="5" y="4" width="2" height="1" fill="#e4e4e7"/>
        <rect x="17" y="4" width="2" height="1" fill="#e4e4e7"/>
        <rect x="4" y="5" width="1" height="8" fill="#e4e4e7"/>
        <rect x="19" y="5" width="1" height="8" fill="#e4e4e7"/>
        <rect x="6" y="5" width="3" height="2" fill="#d4d4d8"/>
        <rect x="7" y="6" width="1" height="1" fill="#b4befe"/>
        <rect x="15" y="5" width="3" height="2" fill="#d4d4d8"/>
        <rect x="16" y="6" width="1" height="1" fill="#b4befe"/>
        <rect x="6" y="7" width="12" height="6" fill="#111113"/>
        <rect x="7" y="8" width="1" height="1" fill="#52525b"/>
        ${eyes}
        <rect x="11" y="11" width="2" height="1" fill="#fab387"/>
        <rect x="6" y="14" width="12" height="1" fill="#94a3b8"/>
      </g>
    </svg>`;
  }

  function buildCoworkBuddySvg(mode) {
    const led = modeAccentColor(mode);
    if (mode === 'idle' || mode === 'sleeping') {
      // Nestled cozy deep-sleep pod
      return `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2" y="14" width="12" height="1" fill="rgba(148,163,184,0.16)"/>
        <g class="buddy-body">
          <rect x="7" y="4" width="2" height="1" fill="#89dceb"/>
          <rect x="7" y="5" width="2" height="1" fill="#64748b"/>
          <rect x="3" y="6" width="10" height="7" fill="#94a3b8"/>
          <rect x="4" y="6" width="8" height="1" fill="#cbd5e1"/>
          <rect x="4" y="7" width="8" height="5" fill="#141418"/>
          <rect x="5" y="9" width="2" height="1" fill="#89dceb"/>
          <rect x="9" y="9" width="2" height="1" fill="#89dceb"/>
          <rect x="4" y="13" width="3" height="1" fill="#52525b"/>
          <rect x="9" y="13" width="3" height="1" fill="#52525b"/>
        </g>
      </svg>`;
    }

    const screen = mode === 'working' || mode === 'happy'
      ? '<rect x="5" y="7" width="1" height="1" fill="#a6e3a1"/><rect x="6" y="6" width="1" height="1" fill="#a6e3a1"/><rect x="9" y="6" width="1" height="1" fill="#a6e3a1"/><rect x="10" y="7" width="1" height="1" fill="#a6e3a1"/><rect x="5" y="8" width="1" height="1" fill="#fab387"/><rect x="10" y="8" width="1" height="1" fill="#fab387"/>'
      : mode === 'error'
        ? '<rect x="7" y="6" width="2" height="2" fill="#f38ba8"/><rect x="7" y="9" width="2" height="1" fill="#f38ba8"/>'
        : mode === 'resting'
          ? '<rect x="5" y="7" width="2" height="1" fill="#89dceb"/><rect x="9" y="7" width="2" height="1" fill="#89dceb"/>'
          : '<rect x="5" y="7" width="1" height="1" fill="#b4befe"/><rect x="7" y="7" width="1" height="1" fill="#b4befe"/><rect x="9" y="7" width="1" height="1" fill="#b4befe"/>';

    return `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="14" width="10" height="1" fill="rgba(148,163,184,0.16)"/>
      <g class="buddy-antenna">
        <rect x="7" y="1" width="2" height="1" fill="${led}"/>
        <rect x="7" y="2" width="2" height="2" fill="#94a3b8"/>
      </g>
      <g class="buddy-body">
        <rect x="3" y="4" width="10" height="8" fill="#94a3b8"/>
        <rect x="4" y="4" width="8" height="1" fill="#d4d4d8"/>
        <rect x="4" y="5" width="8" height="5" fill="#141418"/>
        ${screen}
        <rect x="4" y="12" width="3" height="2" fill="#52525b"/>
        <rect x="9" y="12" width="3" height="2" fill="#52525b"/>
      </g>
    </svg>`;
  }

  function computePopupVisible() {
    const popups = document.querySelectorAll('[role="listbox"], .agy-overlay[role="menu"]');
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

  function renderAstroCat(nextMode, popupVisibleOverride = null) {
    const card = document.querySelector('.surface-composer-card');
    if (!card) return;
    if (!astroCatState.el || !astroCatState.el.isConnected || astroCatState.el.parentElement !== card) {
      document.querySelectorAll('#agy-mascot-duo, #agy-astro-cat, #agy-cowork-buddy').forEach((n) => n.remove());
      const duo = document.createElement('div');
      duo.id = 'agy-mascot-duo';
      duo.setAttribute('data-dsh-injected', 'true');
      duo.innerHTML = `
        <div class="mascot-stage-fx" aria-hidden="true">
          <div class="mascot-buffer">
            <span class="mascot-buffer-spinner"></span>
            <span class="mascot-buffer-dot"></span>
            <span class="mascot-buffer-dot"></span>
            <span class="mascot-buffer-dot"></span>
          </div>
          <svg class="mascot-play-orb" viewBox="0 0 8 8" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="0" width="2" height="8" fill="#fab387"/>
            <rect x="0" y="3" width="8" height="2" fill="#fab387"/>
            <rect x="2" y="2" width="4" height="4" fill="#f9e2af"/>
            <rect x="3" y="3" width="2" height="2" fill="#a6e3a1"/>
          </svg>
          <div class="mascot-zzz-wrap"><span>z</span><span>Z</span><span>z</span></div>
          <div class="mascot-happy-fx">
            <svg width="9" height="9" viewBox="0 0 8 8"><rect x="3" y="1" width="2" height="6" fill="#a6e3a1"/><rect x="1" y="3" width="6" height="2" fill="#a6e3a1"/></svg>
            <svg width="7" height="7" viewBox="0 0 8 8"><rect x="3" y="1" width="2" height="6" fill="#fab387"/><rect x="1" y="3" width="6" height="2" fill="#fab387"/></svg>
          </div>
          <div class="mascot-error-fx">!</div>
        </div>
        <div id="agy-astro-cat"><span class="cat-art"></span></div>
        <div id="agy-cowork-buddy"><span class="buddy-art"></span></div>
      `;
      duo.addEventListener('click', (e) => {
        e.stopPropagation();
        markAstroActivity(true);
      });
      card.appendChild(duo);
      astroCatState.el = duo;
    }

    const catArt = astroCatState.el.querySelector('.cat-art');
    const buddyArt = astroCatState.el.querySelector('.buddy-art');
    const nextPose = mascotPoseKey(nextMode);
    const prevPose = astroCatState.el.getAttribute('data-pose');

    const prevState = astroCatState.el.getAttribute('data-state');
    if (prevState !== nextMode) {
      astroCatState.lastModeChangedAt = Date.now();
      astroCatState.el.setAttribute('data-state', nextMode);
      const label = nextMode === 'thinking'
        ? 'thinking (buffering)'
        : nextMode === 'working'
          ? 'playing cheerfully'
          : nextMode === 'resting'
            ? 'breathing calmly (settling)'
            : (nextMode === 'idle' || nextMode === 'sleeping')
              ? 'sleeping peacefully'
              : nextMode;
      astroCatState.el.setAttribute('title', `Astro Cat & Cowork Buddy (${label}) - Click to pat`);
    }
    if (prevPose !== nextPose || !catArt?.innerHTML || !buddyArt?.innerHTML) {
      const shouldMorph = Boolean(prevPose && prevPose !== nextPose);
      astroCatState.el.setAttribute('data-pose', nextPose);
      if (catArt) catArt.innerHTML = buildAstroCatSvg(nextMode);
      if (buddyArt) buddyArt.innerHTML = buildCoworkBuddySvg(nextMode);
      if (shouldMorph) {
        astroCatState.el.classList.remove('agy-pose-morph');
        requestAnimationFrame(() => astroCatState.el?.classList.add('agy-pose-morph'));
        if (astroCatState.morphTimer) clearTimeout(astroCatState.morphTimer);
        astroCatState.morphTimer = setTimeout(() => {
          astroCatState.morphTimer = null;
          astroCatState.el?.classList.remove('agy-pose-morph');
        }, 540);
      }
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

    // Every cross-state transition routes smoothly through the neutral 'resting' breathing pose first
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
    if (astroCatState.morphTimer) {
      clearTimeout(astroCatState.morphTimer);
      astroCatState.morphTimer = null;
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
      if (document.hidden) renderAstroCat('sleeping');
      else markAstroActivity(false);
    };
    document.addEventListener('visibilitychange', harness.visibilityHandler);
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

    let scheduled = false;
    const rootObs = new MutationObserver((mutations) => {
      let hasExternalChange = false;
      for (const m of mutations) {
        if (m.target?.closest?.('[data-dsh-injected="true"]') || m.target?.id?.startsWith('agy-')) continue;
        hasExternalChange = true;
        break;
      }
      if (!hasExternalChange || scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        reattachViewportObserver();
        mountPillBar();
        tagEffortBadge();
        syncAstroCatVisibility();
      });
    });

    rootObs.observe(rootEl, { childList: true, subtree: true });
    harness.rootObserver = rootObs;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 12. Main Loop Tick with Strict Equality, Throttling & Idle Fingerprinting
  // ─────────────────────────────────────────────────────────────────────────────
  let lastTickTimestamp = 0;
  let lastStateFingerprint = '';
  const TICK_COOLDOWN_MS = 500;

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

      const qKey = harness.cachedQuotaAt || 0;
      const convCache = convTotal ? num(convTotal.cacheRead ?? convTotal.cache) : 0;
      const currentFingerprint = `${slice?.totalStepsLength || 0}:${usage?.used || 0}:${usage?.inputTokens || 0}:${usage?.outputTokens || 0}:${usage?.cacheHitRate || 0}:${modelName || ''}:${limits.windowSize}:${convTotal?.input || 0}:${convTotal?.output || 0}:${convCache}:${qKey}:${isCompactHUD ? 1 : 0}`;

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

  // 13. Zoom Shortcut Engine (Ctrl+=, Ctrl+-, Ctrl+0)
  function setupZoomShortcuts() {
    const keyHandler = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+' || e.code === 'Equal' || e.code === 'NumpadAdd') {
          e.preventDefault();
          window.electronNative?.zoomIn?.();
        } else if (e.key === '-' || e.code === 'Minus' || e.code === 'NumpadSubtract') {
          e.preventDefault();
          window.electronNative?.zoomOut?.();
        } else if (e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0') {
          e.preventDefault();
          window.electronNative?.resetZoom?.();
        }
      }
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
  tagEffortBadge();
  setupDocumentEventDelegation();
  setupZoomShortcuts();
  setupSmoothCaret();
  reattachViewportObserver();
  setupRootLayoutObserver();

  tick(true);
  fetchQuotaData(false, lastUsageState.modelName, renderQuotaInPopover);
  const timer = setInterval(() => tick(false), 5000);
  harness.intervals.push(timer);

  console.log('[AGY-DSH] HUD Overlay v3.0.0 initialized: Real Window Basis, Circular Gauges, View Usage, Segmented Effort, Smooth Caret & Duo Mascots.');
})();
