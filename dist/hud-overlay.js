/**
 * AGY-DSH Harness HUD Overlay (v2.0.0)
 * Dynamic Per-Model Context Window, Est. Session Cost v2, Model Quota Pool,
 * 1-Click Seal, Interactive Thinking Effort Slider, Smooth Caret & Astro Cat Buddy (30s Sleep)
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
    version: '2.0.0',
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
        effectiveLimit: lastUsageState.effectiveLimit,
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
          document.removeEventListener('mousedown', this.docClickHandler, true);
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

      if (ctxPopoverEl) {
        try { ctxPopoverEl.remove(); } catch {}
        ctxPopoverEl = null;
      }
      document.querySelectorAll('#agy-dsh-pill-bar, #agy-astro-cat, #agy-effort-popover, .agy-smooth-caret').forEach((el) => {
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
  // 2. Constants, Preferences & Helpers
  // ─────────────────────────────────────────────────────────────────────────────
  const WINDOWS = [
    [/gpt-oss/i, 131072],
    [/claude/i, 200000],
    [/gpt-5|codex/i, 272000],
    [/gemini/i, 1048576],
  ];
  const EFFECTIVE_COMPACT_LIMIT = 250000;
  const GROUP_NAMES = {
    1: 'System prompt', 2: 'Tools', 3: 'Rules', 4: 'MCP tools',
    5: 'Skills', 6: 'Subagents', 7: 'Messages', 8: 'Workflows',
    9: 'Plugins', 10: 'Flows',
  };
  const BASE_TTL_MS = 60000;
  const QUOTA_TTL_MS = 60000;
  const ASTRO_CAT_SLEEP_MS = 30000;
  const USAGE_STORAGE_KEY = 'agy-dsh-usage-v2';
  const PREFS_STORAGE_KEY = 'agy-dsh-prefs';
  const CHEVRON_SVG = '<svg viewBox="0 -960 960 960" aria-hidden="true" style="width:14px;height:14px;fill:currentColor;flex:none;"><path d="M517.85-480l-184-184L376-706.15L602.15-480L376-253.85L333.85-296l184-184Z"/></svg>';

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

  function readPrefs() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PREFS_STORAGE_KEY) || '{}');
      return {
        effortStyle: parsed.effortStyle === 'chatgpt' ? 'chatgpt' : 'claude',
      };
    } catch {
      return { effortStyle: 'claude' };
    }
  }

  function writePrefs(next) {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  let prefs = readPrefs();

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
    const effectiveLimit = windowSize <= 250000 ? windowSize : EFFECTIVE_COMPACT_LIMIT;
    return { windowSize, effectiveLimit };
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
      if (callback) callback(harness.cachedBase);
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
      localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    } catch {}
  }

  let totalsList = readTotals();

  function summarizeFullSteps(steps) {
    let input = 0;
    let output = 0;
    let cacheRead = 0;
    let cacheWrite = 0;
    for (const s of steps) {
      const u = s?.metadata?.modelUsage;
      if (!u) continue;
      input += num(u.inputTokens);
      output += num(u.outputTokens);
      cacheRead += num(u.cacheReadTokens);
      cacheWrite += num(u.cacheWriteTokens);
    }
    return { input, output, cacheRead, cacheWrite };
  }

  function scheduleFullTrajectoryHydration(id, totalStepsLength) {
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
        const sums = summarizeFullSteps(steps);
        const rec = {
          id,
          input: sums.input,
          output: sums.output,
          cacheRead: sums.cacheRead,
          cacheWrite: sums.cacheWrite,
          from: 0,
          last: steps.length - 1,
          totalSteps: totalStepsLength || steps.length,
          fetchedAt: Date.now(),
        };
        if (trajSummaryCache.has(id)) trajSummaryCache.delete(id);
        trajSummaryCache.set(id, rec);
        if (trajSummaryCache.size > 15) {
          const oldestKey = trajSummaryCache.keys().next().value;
          trajSummaryCache.delete(oldestKey);
        }
        totalsList = [rec, ...totalsList.filter((r) => r.id !== id)].slice(0, 20);
        writeTotals(totalsList);
        lastStateFingerprint = '';
        tick(true);
      })
      .catch(() => {})
      .finally(() => {
        trajFetchInFlight.delete(id);
      });
  }

  function countTotal(slice) {
    const id = slice?.conversationId || slice?.cascadeId || slice?.trajectoryId;
    if (!id) return null;
    const start = num(slice.stepsSlice?.startIndex);
    const length = num(slice.totalStepsLength);
    const cachedFull = trajSummaryCache.get(id);
    if (cachedFull && cachedFull.totalSteps >= length) {
      return cachedFull;
    }

    let rec = totalsList.find((r) => r.id === id);
    let changed = false;

    if (!rec) {
      rec = { id, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, from: start, last: start - 1 };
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
      rec.last = start + i;
      changed = true;
    });

    if (changed) {
      totalsList = [rec, ...totalsList.filter((r) => r !== rec)].slice(0, 20);
      writeTotals(totalsList);
    }
    if (start > 0 || (length > 0 && (rec.from > 0 || !cachedFull))) {
      scheduleFullTrajectoryHydration(id, length);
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
  // 4. Single Locked Pill Bar (#agy-dsh-pill-bar) & Isolated Popover
  // ─────────────────────────────────────────────────────────────────────────────
  let pillBarEl = null;
  let miniPillEl = null;
  let sealPillEl = null;
  let ctxPopoverEl = null;
  let composerResizeObserver = null;
  let observedComposerTarget = null;
  let isCompactHUD = false;

  let lastUsageState = {
    hasData: false,
    ctxPercent: '0',
    used: 0,
    windowSize: 1048576,
    effectiveLimit: EFFECTIVE_COMPACT_LIMIT,
    modelName: 'Standard Model',
    cachePercent: '0',
    level: 'normal',
  };

  function initThemeVariables() {
    try {
      document.documentElement.style.setProperty('--dsh-accent', '#fab387');
      document.documentElement.style.setProperty('--dsh-doodle-opacity', '0.12');
    } catch {}
  }

  function mountCtxPopover() {
    if (ctxPopoverEl && ctxPopoverEl.isConnected) return ctxPopoverEl;
    if (!ctxPopoverEl) {
      ctxPopoverEl = document.createElement('div');
      ctxPopoverEl.id = 'agy-ctx-popover';
      ctxPopoverEl.setAttribute('data-dsh-injected', 'true');
      ctxPopoverEl.style.cssText = 'position:fixed;z-index:2147483646;display:none;pointer-events:none;background:#18181b;border:1px solid #2e2e36;border-radius:10px;padding:12px 14px;width:300px;box-shadow:0 12px 32px rgba(0,0,0,0.75);font-family:system-ui,sans-serif;font-size:11px;line-height:1.45;color:#dcdcde;';
      ctxPopoverEl.innerHTML = `
        <div class="pop-title" style="font-weight:600;color:#f2f2f3;margin-bottom:6px;padding-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.08);">Context & Token Breakdown</div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Model</span><span class="pop-val pop-model" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Compaction Budget</span><span class="pop-val pop-compact-budget" style="font-family:monospace;color:#a6e3a1;font-weight:600;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Model Raw Limit</span><span class="pop-val pop-win" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-divider" style="height:1px;background:rgba(255,255,255,0.06);margin:5px 0;"></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Turn Input</span><span class="pop-val pop-in" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Turn Output</span><span class="pop-val pop-out" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Cache Read</span><span class="pop-val pop-cache-r" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Cache Write</span><span class="pop-val pop-cache-w" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Cache Hit Rate</span><span class="pop-val highlight pop-hit" style="font-family:monospace;color:#a6e3a1;font-weight:600;">--</span></div>
        <div class="pop-divider" style="height:1px;background:rgba(255,255,255,0.06);margin:5px 0;"></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Base Context</span><span class="pop-val pop-base" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Session Total</span><span class="pop-val pop-total" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-divider" style="height:1px;background:rgba(255,255,255,0.06);margin:5px 0;"></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Est. Session Cost</span><span class="pop-val cost pop-cost" style="font-family:monospace;color:#89b4fa;">~$0.000</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Saved via Cache</span><span class="pop-val saved pop-saved" style="font-family:monospace;color:#a6e3a1;font-weight:600;">~$0.00</span></div>
        <div class="pop-divider" style="height:1px;background:rgba(255,255,255,0.06);margin:5px 0;"></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Quota (5h)</span><span class="pop-val pop-quota-5h" style="font-family:monospace;color:#dcdcde;">--</span></div>
        <div class="pop-row" style="display:flex;justify-content:space-between;padding:2px 0;color:#86868c;"><span>Quota (Weekly)</span><span class="pop-val pop-quota-wk" style="font-family:monospace;color:#dcdcde;">--</span></div>
      `;
    }
    if (!ctxPopoverEl.isConnected) {
      document.body.appendChild(ctxPopoverEl);
    }
    return ctxPopoverEl;
  }

  function renderQuotaInPopover(quotaSummary) {
    if (!ctxPopoverEl || !quotaSummary) return;
    const applyRow = (sel, pctVal, eta) => {
      const el = ctxPopoverEl.querySelector(sel);
      if (!el) return;
      if (pctVal === null || pctVal === undefined) {
        if (el.textContent !== '--') el.textContent = '--';
        return;
      }
      const txt = eta ? `${pctVal}% (${eta})` : `${pctVal}%`;
      if (el.textContent !== txt) el.textContent = txt;
      const cls = pctVal <= 10 ? 'quota-danger' : pctVal <= 30 ? 'quota-warn' : 'quota-ok';
      el.classList.remove('quota-ok', 'quota-warn', 'quota-danger');
      el.classList.add(cls);
      el.style.color = pctVal <= 10 ? '#f38ba8' : pctVal <= 30 ? '#fab387' : '#a6e3a1';
    };
    applyRow('.pop-quota-5h', quotaSummary.pct5h, quotaSummary.eta5h);
    applyRow('.pop-quota-wk', quotaSummary.pctWeek, quotaSummary.etaWeek);
  }

  function positionCtxPopover(pop, anchor) {
    const rect = anchor.getBoundingClientRect();
    const popHeight = pop.offsetHeight || 290;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - 312));
    const top = Math.max(8, rect.top - popHeight - 8);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.style.bottom = 'auto';
  }

  function applyHUDDensity() {
    if (pillBarEl) {
      const compactAttr = isCompactHUD ? 'true' : 'false';
      if (pillBarEl.getAttribute('data-compact') !== compactAttr) {
        pillBarEl.setAttribute('data-compact', compactAttr);
      }

      if (miniPillEl) {
        const pillText = miniPillEl.querySelector('.pill-text');
        if (pillText) {
          let nextText = '';
          if (!lastUsageState.hasData) {
            nextText = isCompactHUD ? '-- · --' : 'Ctx: -- · Cache: --';
          } else {
            const critWarn = lastUsageState.level === 'critical' ? ' ⚠️' : '';
            const limFmt = fmt(lastUsageState.effectiveLimit);
            if (isCompactHUD) {
              nextText = `${lastUsageState.ctxPercent}% (${fmt(lastUsageState.used)})${critWarn} · ${lastUsageState.cachePercent}%`;
            } else {
              nextText = `Ctx: ${lastUsageState.ctxPercent}% (${fmt(lastUsageState.used)}/${limFmt})${critWarn} · Cache: ${lastUsageState.cachePercent}%`;
            }
          }
          if (pillText.textContent !== nextText) {
            pillText.textContent = nextText;
          }
        }
      }

      if (sealPillEl) {
        const lim = lastUsageState.effectiveLimit || EFFECTIVE_COMPACT_LIMIT;
        const effRatio = lim > 0 ? lastUsageState.used / lim : 0;
        const isAlert = lastUsageState.hasData && (effRatio >= 0.80 || lastUsageState.level === 'warn' || lastUsageState.level === 'critical');
        sealPillEl.classList.toggle('alert', isAlert);

        if (!sealPillEl.hasAttribute('data-custom-status')) {
          const nextHtml = isCompactHUD
            ? (isAlert ? '<span>⚡!</span>' : '<span>⚡</span>')
            : (isAlert ? '<span>⚡ Seal Now</span>' : '<span>⚡ Seal</span>');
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

    syncAstroCatVisibility();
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
  function setSealFeedback(text, type = 'warn', durationMs = 2000) {
    if (!sealPillEl) return;
    if (sealFeedbackTimer) clearTimeout(sealFeedbackTimer);
    sealPillEl.setAttribute('data-custom-status', 'true');
    sealPillEl.innerHTML = `<span>${text}</span>`;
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

  function handleSealClick() {
    const card = document.querySelector('.surface-composer-card');
    if (!card) return;
    const editor = card.querySelector('[contenteditable="true"]') || card.querySelector('textarea');
    if (!editor) return;

    const currentText = (editor.innerText || editor.textContent || editor.value || '').trim();
    if (currentText.length > 0) {
      setSealFeedback('⚠️ Input not empty', 'warn', 2000);
      return;
    }

    const sealPrompt = 'Jalankan skill handoff untuk menyegel (seal) sesi ini ke .handoff/STATE.md dan .handoff/DECISIONS.md, lalu berikan Bootstrap Prompt yang bersih untuk sesi baru.';
    setSealFeedback('✓ Sealing...', 'active', 2500);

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
      pillBarEl.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;width:100%;padding:4px 10px 2px 10px;box-sizing:border-box;margin:0;z-index:50;position:relative;pointer-events:auto;';

      miniPillEl = document.createElement('div');
      miniPillEl.id = 'agy-mini-context-pill';
      miniPillEl.className = 'agy-pill-btn';
      miniPillEl.setAttribute('data-dsh-injected', 'true');
      miniPillEl.style.cssText = 'display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 8px;border-radius:9999px;font-size:11px;font-family:monospace;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);color:#86868c;cursor:pointer;user-select:none;white-space:nowrap;flex-shrink:0;transition:all 150ms ease;';
      miniPillEl.innerHTML = `<span class="pill-dot" style="width:6px;height:6px;border-radius:50%;background:#a6e3a1;flex-shrink:0;"></span><span class="pill-text">Ctx: -- · Cache: --</span>`;

      miniPillEl.addEventListener('mouseenter', () => {
        const pop = mountCtxPopover();
        if (!pop) return;
        pop.style.display = 'block';
        positionCtxPopover(pop, miniPillEl);
        fetchQuotaData(false, lastUsageState.modelName, (q) => {
          renderQuotaInPopover(q);
          if (pop.style.display === 'block') positionCtxPopover(pop, miniPillEl);
        });
      });
      miniPillEl.addEventListener('mouseleave', () => {
        if (ctxPopoverEl) ctxPopoverEl.style.display = 'none';
      });

      sealPillEl = document.createElement('div');
      sealPillEl.id = 'agy-seal-pill';
      sealPillEl.className = 'agy-pill-btn';
      sealPillEl.setAttribute('data-dsh-injected', 'true');
      sealPillEl.setAttribute('title', '1-Click Seal Session & Generate Handoff Bootstrap Prompt');
      sealPillEl.style.cssText = 'display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 8px;border-radius:9999px;font-size:11px;font-family:monospace;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);color:#dcdcde;cursor:pointer;user-select:none;white-space:nowrap;flex-shrink:0;transition:all 150ms ease;pointer-events:auto;position:relative;z-index:50;';
      sealPillEl.innerHTML = `<span>⚡ Seal</span>`;

      const triggerSealAction = (e) => {
        e.preventDefault();
        e.stopPropagation();
        handleSealClick();
      };
      sealPillEl.addEventListener('click', triggerSealAction);
      sealPillEl.addEventListener('mousedown', triggerSealAction);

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

  function updateMiniPill(usage, limits, modelName, convTotal, groups) {
    if (!mountPillBar() || !miniPillEl) return;
    mountCtxPopover();

    const { windowSize, effectiveLimit } = limits;
    const used = usage?.used ?? 0;
    const effRatio = effectiveLimit > 0 ? used / effectiveLimit : 0;
    const ctxPercent = (effRatio * 100).toFixed(effRatio < 0.1 ? 1 : 0);
    const rawRatio = windowSize > 0 ? used / windowSize : 0;
    const cachePercent = (usage?.cacheHitRate ?? 0).toFixed(0);

    let level = 'normal';
    if (effRatio >= 0.85) level = 'critical';
    else if (effRatio >= 0.70) level = 'warn';

    if (miniPillEl.getAttribute('data-level') !== level) {
      miniPillEl.setAttribute('data-level', level);
    }

    lastUsageState = {
      hasData: Boolean(usage),
      ctxPercent,
      used,
      windowSize,
      effectiveLimit,
      modelName,
      cachePercent,
      level,
    };

    applyHUDDensity();

    if (ctxPopoverEl) {
      const setIfChanged = (sel, val, color) => {
        const el = ctxPopoverEl.querySelector(sel);
        if (!el) return;
        if (el.textContent !== val) el.textContent = val;
        if (color && el.style.color !== color) el.style.color = color;
      };

      setIfChanged('.pop-model', modelName || 'Standard');
      setIfChanged(
        '.pop-compact-budget',
        `${fmt(used)} / ${fmt(effectiveLimit)} (${ctxPercent}%)`,
        level === 'critical' ? '#f38ba8' : level === 'warn' ? '#fab387' : '#a6e3a1'
      );
      setIfChanged('.pop-win', `${fmt(used)} / ${fmt(windowSize)} (${(rawRatio * 100).toFixed(1)}%)`);
      setIfChanged('.pop-in', usage ? fmt(usage.inputTokens) : '0');
      setIfChanged('.pop-out', usage ? fmt(usage.outputTokens) : '0');
      setIfChanged('.pop-cache-r', usage ? fmt(usage.cacheReadTokens) : '0');
      setIfChanged('.pop-cache-w', usage ? fmt(usage.cacheWriteTokens) : '0');
      setIfChanged('.pop-hit', `${cachePercent}%`);

      if (groups && groups.length > 0) {
        const baseSummary = groups.slice(0, 3).map((g) => `${g.name.split(' ')[0]}: ${fmt(g.tokens)}`).join(' · ');
        setIfChanged('.pop-base', baseSummary);
      } else {
        setIfChanged('.pop-base', 'None');
      }

      const convIn = convTotal ? num(convTotal.input) : 0;
      const convOut = convTotal ? num(convTotal.output) : 0;
      const convCacheR = convTotal ? num(convTotal.cacheRead ?? convTotal.cache) : 0;
      const convCacheW = convTotal ? num(convTotal.cacheWrite) : 0;

      if (convTotal && (convIn || convOut)) {
        setIfChanged('.pop-total', `${fmt(convIn)} in · ${fmt(convOut)} out · ${fmt(convCacheR)} cache`);
      } else {
        setIfChanged('.pop-total', '0 in · 0 out');
      }

      const rate = resolveModelPricing(modelName);
      const totalIn = convTotal ? convIn : (usage?.inputTokens || 0);
      const totalOut = convTotal ? convOut : (usage?.outputTokens || 0);
      const totalCacheR = convTotal ? convCacheR : (usage?.cacheReadTokens || 0);
      const totalCacheW = convTotal ? convCacheW : (usage?.cacheWriteTokens || 0);

      const actualCost =
        (totalIn / 1e6) * rate.in +
        (totalOut / 1e6) * rate.out +
        (totalCacheR / 1e6) * rate.cacheRead +
        (totalCacheW / 1e6) * rate.cacheWrite;
      const costWithoutCache =
        ((totalIn + totalCacheR + totalCacheW) / 1e6) * rate.in +
        (totalOut / 1e6) * rate.out;
      const savedViaCache = Math.max(0, costWithoutCache - actualCost);

      const fmtCost = (val) => {
        if (!val || isNaN(val) || val <= 0) return '~$0.000';
        return val < 0.01 ? `~$${val.toFixed(4)}` : `~$${val.toFixed(3)}`;
      };
      const fmtSaved = (val) => {
        if (!val || isNaN(val) || val <= 0) return '~$0.00';
        return val < 0.01 ? `~$${val.toFixed(3)}` : `~$${val.toFixed(2)}`;
      };

      setIfChanged('.pop-cost', fmtCost(actualCost));
      setIfChanged('.pop-saved', fmtSaved(savedViaCache));

      if (harness.cachedQuota) {
        renderQuotaInPopover(parseQuotaSummary(harness.cachedQuota, modelName));
      }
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
          .title { color: var(--foreground, #dcdcde); opacity: 0.75; }
          .chip { padding: 1px 6px; border-radius: 9999px; background: rgba(255, 255, 255, 0.08); font-size: 10px; font-family: var(--font-mono, monospace); line-height: 14px; margin-left: auto; }
          .chevron { margin-left: 4px; transition: transform 180ms ease; rotate: 90deg; }
          .head[aria-expanded="false"] .chevron { rotate: 0deg; }
          .summary { padding: 3px 6px 5px; font-size: 11px; color: var(--muted-foreground, #86868c); font-variant-numeric: tabular-nums; }
          .bar { display: flex; gap: 1px; height: 5px; margin: 0 6px 6px; border-radius: 3px; background: rgba(255, 255, 255, 0.08); overflow: hidden; }
          .seg { flex: var(--v, 1) 1 0; min-width: 2px; background: var(--c, #fab387); transition: flex-grow 300ms ease; }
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

    const { windowSize, effectiveLimit } = limits;
    const used = usage?.used ?? 0;
    const cardKey = `${used}:${windowSize}:${effectiveLimit}:${convTotal?.input || 0}:${convTotal?.output || 0}:${(groups || []).length}`;
    if (cardKey === lastCardStateKey) return;
    lastCardStateKey = cardKey;

    const share = effectiveLimit > 0 ? used / effectiveLimit : 0;
    const free = Math.max(0, effectiveLimit - used);
    const custom = (groups ?? []).reduce((s, g) => s + g.tokens, 0);

    cardState.chip.textContent = pct(used, effectiveLimit);
    cardState.summary.textContent = used > 0
      ? `${fmt(used)} of ${fmt(effectiveLimit)} budget (${(share * 100).toFixed(1)}%)`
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
      .map((p) => `<span class="seg${p.id === 'free' ? ' free' : ''}" style="--v:${Math.max(p.tokens / Math.max(effectiveLimit, 1), 0.003)};--c:${p.color}"></span>`)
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
      ? `${fmt(inTok)}↓ ${fmt(outTok)}↑ <span class="hit-rate">⚡${hitRate}%</span>`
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
  // 8. Interactive Thinking Effort Slider (Claude & ChatGPT Codex Styles)
  // ─────────────────────────────────────────────────────────────────────────────
  const EFFORT_RANK = { minimal: 1, low: 2, medium: 3, med: 3, high: 4, xhigh: 5, max: 6, thinking: 4 };
  let effortPopoverEl = null;
  let effortAnchorEl = null;
  let effortMatrixRaf = 0;

  function parseEffortTag(label) {
    const m = String(label || '').match(/\((Minimal|Low|Medium|Med|High|XHigh|Max|Thinking)\)\s*$/i)
      || String(label || '').match(/\b(Minimal|Low|Medium|High|XHigh|Max)\s*$/i);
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
    if (/^(Minimal|Low|Medium|High|XHigh|Max|Thinking)$/i.test(txt)) {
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
    if (effortMatrixRaf) {
      cancelAnimationFrame(effortMatrixRaf);
      effortMatrixRaf = 0;
    }
    if (effortPopoverEl) {
      effortPopoverEl.remove();
      effortPopoverEl = null;
    }
    effortAnchorEl = null;
  }

  function startEffortMatrixAnimation(canvas, getProgress, isCodex) {
    if (effortMatrixRaf) cancelAnimationFrame(effortMatrixRaf);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (now) => {
      if (!effortPopoverEl || !effortPopoverEl.isConnected || !canvas.isConnected) {
        effortMatrixRaf = 0;
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      const prog = getProgress();
      ctx.clearRect(0, 0, w, h);

      const cols = 29;
      const rows = 5;
      const cellW = w / cols;
      const cellH = h / rows;
      const t = now * 0.0022;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const activeRatio = c / (cols - 1);
          const lit = activeRatio <= prog + 0.04;
          const wave = 0.45 + 0.55 * Math.sin(t + c * 0.45 + r * 0.8);
          const alpha = lit ? (0.28 + 0.65 * wave) : 0.08;
          ctx.fillStyle = isCodex
            ? (lit ? `rgba(77, 147, 248, ${alpha.toFixed(2)})` : `rgba(255,255,255,${alpha.toFixed(2)})`)
            : (lit
              ? (activeRatio > 0.65 ? `rgba(250, 179, 135, ${alpha.toFixed(2)})` : `rgba(180, 190, 254, ${alpha.toFixed(2)})`)
              : `rgba(255,255,255,${alpha.toFixed(2)})`);
          ctx.fillRect(Math.round(c * cellW + 1), Math.round(r * cellH + 1), Math.max(2, Math.floor(cellW - 2)), Math.max(2, Math.floor(cellH - 2)));
        }
      }
      effortMatrixRaf = requestAnimationFrame(render);
    };
    effortMatrixRaf = requestAnimationFrame(render);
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
    pop.setAttribute('data-effort-style', prefs.effortStyle);
    effortPopoverEl = pop;
    effortAnchorEl = badgeEl;

    let currentIdx = resolved.activeIdx;
    const count = resolved.steps.length;

    pop.innerHTML = `
      <div class="agy-effort-head">
        <span class="agy-effort-title">${escapeHtml(resolved.baseName)}</span>
        <button type="button" class="agy-effort-style-btn">${prefs.effortStyle === 'chatgpt' ? 'Codex' : 'Claude'}</button>
      </div>
      <div class="agy-effort-sub">
        <span>Thinking Effort</span>
        <span class="agy-effort-val">${escapeHtml(resolved.steps[currentIdx].effort)}</span>
      </div>
      <canvas class="agy-effort-matrix" width="260" height="26"></canvas>
      <div class="agy-effort-track" role="slider" aria-valuemin="0" aria-valuemax="${Math.max(0, count - 1)}" aria-valuenow="${currentIdx}">
        <div class="agy-effort-fill"></div>
        <div class="agy-effort-thumb"></div>
      </div>
      <div class="agy-effort-ticks"></div>
    `;

    document.body.appendChild(pop);

    const rect = modelBtn.getBoundingClientRect();
    const popH = pop.offsetHeight || 156;
    pop.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 300))}px`;
    pop.style.top = `${Math.max(8, rect.top - popH - 10)}px`;

    const styleBtn = pop.querySelector('.agy-effort-style-btn');
    const valEl = pop.querySelector('.agy-effort-val');
    const canvas = pop.querySelector('.agy-effort-matrix');
    const track = pop.querySelector('.agy-effort-track');
    const fill = pop.querySelector('.agy-effort-fill');
    const thumb = pop.querySelector('.agy-effort-thumb');
    const ticksEl = pop.querySelector('.agy-effort-ticks');

    const syncSliderVisual = (idx, commit) => {
      currentIdx = Math.max(0, Math.min(count - 1, idx));
      const prog = count <= 1 ? 1 : currentIdx / (count - 1);
      const pctStr = `${(prog * 100).toFixed(1)}%`;
      fill.style.width = pctStr;
      thumb.style.left = count <= 1 ? 'calc(100% - 11px)' : `calc(11px + ${prog.toFixed(4)} * (100% - 22px))`;
      valEl.textContent = resolved.steps[currentIdx].effort;
      track.setAttribute('aria-valuenow', String(currentIdx));
      ticksEl.querySelectorAll('.agy-effort-tick').forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === currentIdx));
      });
      if (commit) {
        resolved.selectStep(resolved.steps[currentIdx]);
      }
    };

    resolved.steps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'agy-effort-tick';
      btn.textContent = step.effort;
      btn.setAttribute('aria-pressed', String(idx === currentIdx));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        syncSliderVisual(idx, true);
      });
      ticksEl.appendChild(btn);
    });

    const handleTrackPointer = (clientX, commit) => {
      if (count <= 1) return;
      const r = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
      const idx = Math.round(ratio * (count - 1));
      syncSliderVisual(idx, commit);
    };

    let dragging = false;
    track.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      track.setPointerCapture?.(e.pointerId);
      handleTrackPointer(e.clientX, false);
    });
    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      handleTrackPointer(e.clientX, false);
    });
    track.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      handleTrackPointer(e.clientX, true);
    });

    styleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      prefs.effortStyle = prefs.effortStyle === 'claude' ? 'chatgpt' : 'claude';
      writePrefs(prefs);
      pop.setAttribute('data-effort-style', prefs.effortStyle);
      styleBtn.textContent = prefs.effortStyle === 'chatgpt' ? 'Codex' : 'Claude';
      startEffortMatrixAnimation(canvas, () => (count <= 1 ? 1 : currentIdx / (count - 1)), prefs.effortStyle === 'chatgpt');
    });

    syncSliderVisual(currentIdx, false);
    startEffortMatrixAnimation(canvas, () => (count <= 1 ? 1 : currentIdx / (count - 1)), prefs.effortStyle === 'chatgpt');
  }

  harness.effortCleanup = closeEffortPopover;

  // ─────────────────────────────────────────────────────────────────────────────
  // 9. Smooth Typing Caret (Zero-Idle, IME-Safe)
  // ─────────────────────────────────────────────────────────────────────────────
  function setupSmoothCaret() {
    let caretEl = null;
    let caretRaf = 0;
    let curX = 0, curY = 0, targetX = 0, targetY = 0, targetH = 16;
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

    const measureCaretRect = (editor) => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
      const range = sel.getRangeAt(0);
      if (!editor.contains(range.startContainer)) return null;
      const rects = range.getClientRects();
      if (rects.length > 0) return rects[0];
      const r = range.getBoundingClientRect();
      if (r && (r.height > 0 || r.top > 0)) return r;
      const er = editor.getBoundingClientRect();
      return { left: er.left + 8, top: er.top + 6, height: 18 };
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
        caretEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
        caretEl.style.height = `${Math.max(12, Math.round(targetH))}px`;
        caretRaf = 0;
        return;
      }
      curX += dx * 0.42;
      curY += dy * 0.42;
      caretEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      caretEl.style.height = `${Math.max(12, Math.round(targetH))}px`;
      caretRaf = requestAnimationFrame(step);
    };

    const scheduleUpdate = () => {
      if (isComposing) return;
      const editor = getEditor();
      if (!editor || document.activeElement !== editor) {
        if (caretEl) caretEl.style.opacity = '0';
        return;
      }
      editor.classList.add('agy-smooth-caret-host');
      const r = measureCaretRect(editor);
      if (!r || (r.left === 0 && r.top === 0)) {
        if (caretEl) caretEl.style.opacity = '0';
        return;
      }
      const el = ensureCaretEl();
      targetX = r.left;
      targetY = r.top;
      targetH = r.height || 18;
      if (!hasPos) {
        curX = targetX;
        curY = targetY;
        hasPos = true;
      }
      el.style.opacity = '1';
      if (!caretRaf) caretRaf = requestAnimationFrame(step);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (document.activeElement !== getEditor() && caretEl) caretEl.style.opacity = '0';
      }, 2000);
    };

    const onCompStart = () => {
      isComposing = true;
      if (caretEl) caretEl.style.opacity = '0';
      getEditor()?.classList.remove('agy-smooth-caret-host');
    };
    const onCompEnd = () => {
      isComposing = false;
      scheduleUpdate();
    };
    const onBlur = () => {
      if (caretEl) caretEl.style.opacity = '0';
    };

    document.addEventListener('input', scheduleUpdate, true);
    document.addEventListener('keydown', scheduleUpdate, true);
    document.addEventListener('keyup', scheduleUpdate, true);
    document.addEventListener('click', scheduleUpdate, true);
    document.addEventListener('compositionstart', onCompStart, true);
    document.addEventListener('compositionend', onCompEnd, true);
    document.addEventListener('blur', onBlur, true);

    harness.caretCleanup = () => {
      if (caretRaf) cancelAnimationFrame(caretRaf);
      if (hideTimer) clearTimeout(hideTimer);
      document.removeEventListener('input', scheduleUpdate, true);
      document.removeEventListener('keydown', scheduleUpdate, true);
      document.removeEventListener('keyup', scheduleUpdate, true);
      document.removeEventListener('click', scheduleUpdate, true);
      document.removeEventListener('compositionstart', onCompStart, true);
      document.removeEventListener('compositionend', onCompEnd, true);
      document.removeEventListener('blur', onBlur, true);
      if (caretEl) caretEl.remove();
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 10. Astro Cat Buddy (AGY-Native Pixel Mascot, 30s Idle Sleep, Zero-Idle)
  // ─────────────────────────────────────────────────────────────────────────────
  const astroCatState = {
    mode: 'idle',
    lastActivityAt: Date.now(),
    happyUntil: 0,
    pokeUntil: 0,
    sleepTimer: null,
    el: null,
    wasRunning: false,
  };

  function buildAstroCatSvg(mode) {
    const visorColor = mode === 'error' ? '#f38ba8' : mode === 'thinking' ? '#b4befe' : mode === 'working' ? '#fab387' : mode === 'sleeping' ? '#89dceb' : '#a6e3a1';
    const eyes = mode === 'sleeping'
      ? '<rect x="11" y="15" width="3" height="1" fill="#89dceb"/><rect x="18" y="15" width="3" height="1" fill="#89dceb"/>'
      : mode === 'happy'
        ? '<rect x="11" y="14" width="3" height="1" fill="#a6e3a1"/><rect x="12" y="13" width="1" height="1" fill="#a6e3a1"/><rect x="18" y="14" width="3" height="1" fill="#a6e3a1"/><rect x="19" y="13" width="1" height="1" fill="#a6e3a1"/>'
        : mode === 'error'
          ? '<rect x="11" y="13" width="1" height="3" fill="#f38ba8"/><rect x="13" y="13" width="1" height="3" fill="#f38ba8"/><rect x="18" y="13" width="1" height="3" fill="#f38ba8"/><rect x="20" y="13" width="1" height="3" fill="#f38ba8"/>'
          : '<rect x="11" y="13" width="2" height="3" fill="#dcdcde"/><rect x="19" y="13" width="2" height="3" fill="#dcdcde"/><rect x="12" y="13" width="1" height="1" fill="#111113"/><rect x="20" y="13" width="1" height="1" fill="#111113"/>';

    return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="15" y="2" width="2" height="2" fill="${visorColor}"/>
      <rect x="15" y="4" width="2" height="2" fill="#86868c"/>
      <rect x="9" y="6" width="14" height="2" fill="#dcdcde"/>
      <rect x="7" y="8" width="2" height="12" fill="#dcdcde"/>
      <rect x="23" y="8" width="2" height="12" fill="#dcdcde"/>
      <rect x="9" y="8" width="14" height="12" fill="#1c1c1f"/>
      <rect x="10" y="9" width="2" height="2" fill="#b4befe"/>
      <rect x="20" y="9" width="2" height="2" fill="#b4befe"/>
      <rect x="10" y="11" width="12" height="8" fill="#141418"/>
      ${eyes}
      <rect x="15" y="16" width="2" height="1" fill="#fab387"/>
      <rect x="9" y="20" width="14" height="2" fill="#86868c"/>
      <rect x="10" y="22" width="12" height="6" fill="#dcdcde"/>
      <rect x="15" y="23" width="2" height="1" fill="${visorColor}"/>
      <rect x="14" y="24" width="1" height="2" fill="${visorColor}"/>
      <rect x="17" y="24" width="1" height="2" fill="${visorColor}"/>
      <rect x="10" y="28" width="4" height="2" fill="#fab387"/>
      <rect x="18" y="28" width="4" height="2" fill="#fab387"/>
    </svg>`;
  }

  function syncAstroCatVisibility() {
    if (!astroCatState.el) return;
    let hasVisiblePopup = false;
    const popups = document.querySelectorAll('[role="listbox"], .agy-overlay[role="menu"]');
    for (const p of popups) {
      const r = p.getBoundingClientRect();
      if (r.width > 10 && r.height > 10) {
        hasVisiblePopup = true;
        break;
      }
    }
    const hidden = isCompactHUD || hasVisiblePopup;
    const val = hidden ? 'true' : 'false';
    if (astroCatState.el.getAttribute('data-compact-hidden') !== val) {
      astroCatState.el.setAttribute('data-compact-hidden', val);
    }
  }

  function renderAstroCat(nextMode) {
    const card = document.querySelector('.surface-composer-card');
    if (!card) return;
    if (!astroCatState.el || !astroCatState.el.isConnected || astroCatState.el.parentElement !== card) {
      document.querySelectorAll('#agy-astro-cat').forEach((n) => n.remove());
      const el = document.createElement('div');
      el.id = 'agy-astro-cat';
      el.setAttribute('data-dsh-injected', 'true');
      el.innerHTML = `<span class="cat-badge"></span><span class="cat-zzz">Zzz</span><span class="cat-art"></span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        markAstroActivity(true);
      });
      card.appendChild(el);
      astroCatState.el = el;
    }

    if (astroCatState.el.getAttribute('data-state') !== nextMode || !astroCatState.el.querySelector('.cat-art').innerHTML) {
      astroCatState.el.setAttribute('data-state', nextMode);
      astroCatState.el.setAttribute('title', `Astro Cat Buddy (${nextMode}) - Click to wake/pat`);
      const badge = astroCatState.el.querySelector('.cat-badge');
      badge.textContent = nextMode === 'thinking' ? '...' : nextMode === 'error' ? '!' : nextMode === 'happy' ? '★' : '';
      astroCatState.el.querySelector('.cat-art').innerHTML = buildAstroCatSvg(nextMode);
    }
    astroCatState.mode = nextMode;
    syncAstroCatVisibility();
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

  function markAstroActivity(isPoke = false) {
    const now = Date.now();
    astroCatState.lastActivityAt = now;
    if (isPoke) {
      astroCatState.pokeUntil = now + 1800;
      renderAstroCat('happy');
      const t = setTimeout(() => updateAstroCatState(readSlice(), readUsage(readSlice())), 1850);
      harness.timeouts.push(t);
    } else if (astroCatState.mode === 'sleeping') {
      renderAstroCat('idle');
    }
    scheduleAstroSleepTimer();
  }

  function updateAstroCatState(slice, usage) {
    if (document.hidden) {
      renderAstroCat('sleeping');
      return;
    }
    const now = Date.now();
    const lastStep = slice?.stepsInSlice?.at(-1);
    const hasError = Boolean(
      (slice?.lastStepError && !slice.lastStepError.isBenign && slice?.lastStepType === 'CORTEX_STEP_TYPE_ERROR_MESSAGE') ||
      lastStep?.error
    );
    const stepStatus = Number(lastStep?.status || usage?.stepStatus || 0);
    const isRunning = stepStatus === 1 || stepStatus === 2;
    const isThinking = isRunning && num(usage?.thinkingTokens) > 0 && num(usage?.outputTokens) === num(usage?.thinkingTokens);

    if (isRunning) {
      astroCatState.wasRunning = true;
      astroCatState.lastActivityAt = now;
    } else if (astroCatState.wasRunning) {
      astroCatState.wasRunning = false;
      astroCatState.happyUntil = now + 2400;
      astroCatState.lastActivityAt = now;
    }

    let next = 'idle';
    if (now < astroCatState.pokeUntil || now < astroCatState.happyUntil) next = 'happy';
    else if (hasError) next = 'error';
    else if (isThinking) next = 'thinking';
    else if (isRunning) next = 'working';
    else if (now - astroCatState.lastActivityAt >= ASTRO_CAT_SLEEP_MS) next = 'sleeping';

    renderAstroCat(next);
    if (next !== 'sleeping' && !isRunning) {
      scheduleAstroSleepTimer();
    } else if (next === 'sleeping' && astroCatState.sleepTimer) {
      clearTimeout(astroCatState.sleepTimer);
      astroCatState.sleepTimer = null;
    }
  }

  harness.astroCatCleanup = () => {
    if (astroCatState.sleepTimer) {
      clearTimeout(astroCatState.sleepTimer);
      astroCatState.sleepTimer = null;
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
      document.removeEventListener('mousedown', harness.docClickHandler, true);
    }
    if (harness.docPointerHandler) {
      document.removeEventListener('pointerdown', harness.docPointerHandler, true);
    }

    harness.docPointerHandler = (e) => {
      const badge = e.target?.closest?.('[data-testid="model-selector-trigger"] .agy-effort-badge');
      if (badge) {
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

      const effortBadge = e.target?.closest?.('[data-testid="model-selector-trigger"] .agy-effort-badge');
      if (effortBadge && e.type === 'click') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        const modelBtn = effortBadge.closest('[data-testid="model-selector-trigger"]');
        openEffortPopover(effortBadge, modelBtn);
        return;
      }

      if (e.type === 'click' && effortPopoverEl && !effortPopoverEl.contains(e.target) && (!effortAnchorEl || !effortAnchorEl.contains(e.target))) {
        closeEffortPopover();
      }

      if (e.type === 'click' && e.target?.closest?.('.surface-composer-card')) {
        markAstroActivity(false);
      }
    };

    document.addEventListener('pointerdown', harness.docPointerHandler, true);
    document.addEventListener('click', harness.docClickHandler, true);
    document.addEventListener('mousedown', harness.docClickHandler, true);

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
          for (const m of mutations) {
            if (m.target?.closest?.('[data-dsh-injected="true"]') || m.target?.id?.startsWith('agy-')) continue;
            for (const n of m.addedNodes) {
              if (n.nodeType !== 1) continue;
              if (n.matches?.(TOOLBAR_SELECTOR)) labelToolbar(n);
              else n.querySelectorAll?.(TOOLBAR_SELECTOR).forEach(labelToolbar);

              if (n.matches?.(COPY_SELECTOR)) decorateCodeBlock(n);
              else n.querySelectorAll?.(COPY_SELECTOR).forEach(decorateCodeBlock);
            }
          }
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
      reattachViewportObserver();
      checkComposerWidth();
      tagEffortBadge();

      const slice = readSlice();
      const usage = readUsage(slice);
      const modelName = readModelName(slice);
      const limits = resolveModelLimits(slice, modelName);
      const convTotal = countTotal(slice);

      updateAstroCatState(slice, usage);

      const qKey = harness.cachedQuotaAt || 0;
      const convCache = convTotal ? num(convTotal.cacheRead ?? convTotal.cache) : 0;
      const currentFingerprint = `${slice?.totalStepsLength || 0}:${usage?.used || 0}:${usage?.inputTokens || 0}:${usage?.outputTokens || 0}:${usage?.cacheHitRate || 0}:${modelName || ''}:${limits.windowSize}:${limits.effectiveLimit}:${convTotal?.input || 0}:${convTotal?.output || 0}:${convCache}:${qKey}:${isCompactHUD ? 1 : 0}`;

      if (!force && currentFingerprint === lastStateFingerprint) {
        harness.lastTickDurationMs = Number((performance.now() - t0).toFixed(3));
        return;
      }
      lastStateFingerprint = currentFingerprint;

      updateMiniPill(usage, limits, modelName, convTotal, harness.cachedBase);

      refreshBase(slice, (groups) => {
        renderContextCard(usage, limits, convTotal, groups);
        updateMiniPill(usage, limits, modelName, convTotal, groups);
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
      if (e.key === 'Escape' && effortPopoverEl) {
        closeEffortPopover();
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

  console.log('[AGY-DSH] HUD Overlay v2.0.0 initialized: Dynamic Limits, Cost v2, Quota, Effort Slider, Smooth Caret & Astro Cat Buddy.');
})();
