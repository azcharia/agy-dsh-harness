# Decisions & Negative Knowledge Log

> **Archive Pointer:** `ADR-001` through `ADR-024` and resolved/historical failure entries (`FAIL-002`..`FAIL-008`, `FAIL-015`) live in `.handoff/DECISIONS-ARCHIVE.md`.

## Architectural & Strategic Decisions

### [ADR-025] Post-Update Self-Healing Hardening (`v2.36.0`), Early CDP Switch, & Canonical Plugin Skill (2026-12-01)
- **Status:** Accepted
- **Decision:** Inject `app.commandLine.appendSwitch('remote-debugging-port', '0')` immediately after `require("electron")` in `dist/main.js` (above `removeStaleActivePortFile()`), and check both `CDP_SWITCH_MARKER_START` and `NATIVE_PATCH_MARKER` in `isAsarPatched()` while guarding `app.asar.backup` updates with `hasAnyDshPatch()`. Resolve `@electron/asar` locally via `resolveAsarModule()`, pack via `.dsh-stage/` with `app.asar.staged` fallback on `EBUSY`/`EPERM`, log to rotating `logs/self-heal.log` (64 KB), and keep `skills/agy-dsh-heal/SKILL.md` solely inside the plugin (no duplicate global copy).
- **Rationale:** Guarantees deterministic post-update recovery on `SessionStart` or `self-heal` without `npx` network stalls or duplicate skill entries.

### [ADR-026] Phase 6.2 Audit: Function-First Patching, Enum Pricing, Perf & Articulated Mascots (`v3.1.0`) (2026-12-06)
- **Status:** Accepted
- **Decision:** (1) Dynamically preserve upstream unpacked dirs via `asar.getRawHeader(sourceAsar)`, enforce a 100% file/unpacked integrity gate, lock `app.asar.staged` with `app.asar.staged.meta.json` (version + SHA-256), drop Menu/Zoom hijacks, and inject a single idempotent `<style id="agy-dsh-theme-css">`. (2) Map numeric `modelUsage.model` enums via `clientModelConfigs` (`>200k` tiering, `byModel`, `Pricing Basis`, `Est. Runway`). (3) Purge `body *`, debounce `rootObs`, short-circuit `computePopupVisible()`, gate Smooth Caret RAFs on composer focus, and debounce `localStorage` persistence (`2000ms` + unload flush). (4) Replace destructive SVG `innerHTML` swaps with persistent single-DOM articulated mascots and 30s zero-compute `sleeping` cutoff.
- **Rationale:** Prevents upstream regressions across updates, cuts idle tick to sub-millisecond levels, and makes cost/runway telemetry auditable.

### [ADR-027] Phase 6.2 Hotfix: TDZ-Safe Teardown, WCV Browser-Hole Preservation & Hub-Only Isolation (`v3.1.1`) (2026-12-06)
- **Status:** Accepted
- **Decision:** Hoist mutable HUD refs above `harness`, wrap prior `disconnectAll()` in `try/catch` with `delete` fallback, exclude `[data-has-browser-hole="true"]`, `[data-has-drawer-browser-hole="true"]`, `[data-sheet-inset]`, and `.browser-hole-ancestor` from opaque `#111113` rules (`background-color: transparent !important`), filter out `webview`/`plugin://`/`about:`/`chrome://`/`file://` targets, enforce Hub DOM checks, and surface `exceptionDetails` / `status === 'error'` loudly in `cdp-injector.mjs`.
- **Rationale:** Eliminates fresh-port TDZ boot crashes and prevents theme CSS/JS from occluding Antigravity's three-layer `WebContentsView` browser pane.

### [ADR-028] Phase 6.2 Hotfix: JSON-Serialized Main-Process Injector & Pre-Pack `vm.Script` Gate (`v3.1.2`) (2026-12-07)
- **Status:** Accepted
- **Decision:** Serialize `cssInjectorPrefix` and `cssInjectorSuffix` via `JSON.stringify()` in `scripts/cdp-injector.mjs` instead of template-literal quote escaping, and compile all emitted outputs (`dist/main.js`, `dist/utils.js`, `dist/agy-dsh-bundle.js`, `cssInjector`) via `new vm.Script(...)` inside `assertValidJsSyntax()` before `asarPackDir()`.
- **Rationale:** Makes Main-Process syntax crashes structurally impossible to ship into `resources/app.asar`.

### [ADR-029] Phase 6.3: Optimistic Redux Sync, Post-`/compact` Context, 1:1 Quota & Caret/Mascot Lock (`v3.2.0`) (2026-12-07)
- **Status:** Accepted
- **Decision:** Subscribe to `harness.rootStore.subscribe(...)` (60ms coalesced) prioritizing live `rootStore.modelSelection`; treat completed `checkpoint` (`case === 'checkpoint' || type === 23`, `status === 3`) `inputTokens` as pre-compact summarizer cost and display `baseTokens + summaryOut` (`isCompacted: true`); reconcile `modelQuotaApi` + `retrieveUserQuotaSummary({})` (`8s` TTL + post-turn/open refresh) across all pools (`Gemini Models`, `Claude and GPT models`); guard empty `<p><br></p>` caret `+lh` jumps and `#agy-dsh-pill-bar` bounds; extract `ensureMascotMounted()` for instant route re-attach; remove mascot `title` tooltip, hover lift, and `.mascot-buffer-spinner` (3 lavender dots only).
- **Rationale:** Delivers ~60ms optimistic HUD reactivity, accurate post-`/compact` context drops, 1:1 native quota parity, and persistent Home/chat mascots.

### [ADR-030] Phase 7.0 (`v3.3.0`): Audit Remediation, Pixelcore Mascots & Expressive Home Doodle (2026-12-13)
- **Status:** Accepted
- **Decision:**
  1. **Core CLI & ASAR:** Pin `@electron/asar` `4.3.4` in Classic `package.json`, fail-close `verifyRepackedIntegrity()`, harden `MiniWebSocket` + native WS, add multi-port `/json/version` probing, inject CSS before JS (`mtimeMs`-cached `v3.3.0-pixelcore`), atomically swap `app.asar.new`, bound hook stdin (`300ms`), and rotate `64 KB` logs.
  2. **MCP & Health:** Gate `dsh_create_or_update_tool` with `DSH_ALLOW_DYNAMIC_TOOLS === '1'`, validate syntax + atomic rename, track `mtimeMs` cache, use async `execFile`, emit `-32700` on invalid JSON, and parse RAM locale-agnostically.
  3. **Light-Mode & HUD Hygiene:** Scope all 33 dark/status CSS rules under `body[data-agy-theme="dsh-matte"]`, hide/guard `#agy-seal-pill` on Home (`Ready`), track timeouts in `Set`, and add dynamic `cacheMult` + `560x560` soft-fade Home doodle (`--dsh-doodle-opacity: 0.08`).
  4. **Governance Consolidation:** Archive `ADR-001..024` & resolved FAILs to `.handoff/DECISIONS-ARCHIVE.md`, keep `DECISIONS.md < 12 KB`, `AGENTS.md < 2.2 KB`, and `SKILL.md < 5 KB`.
- **Rationale:** Closes audit reliability/security gaps while preserving zero-daemon persistence and Light-Mode safety.

### [ADR-031] Monochrome Dot-Matrix Pixelcore Duo, Proportional FX & Orchestrator Effort (2026-12-15)
- **Status:** Accepted
- **Context:** Colored procedural mascots and oversized HTML/SVG `.mascot-stage-fx` (`zZz`) broke crispness at HUD scale; Antigravity 2.0 `Orchestrator` renders model+effort as `" Gemini 4 Neon High"` inside a single `<span class="opacity-70">` and stores planners in `orchestratorPlanners` / `orchestratorPick.select(value)`.
- **Decision:**
  1. Rebuild mascots as crisp monochrome Braille dot-matrix Pixelcore PNG strips (`56x56` Nova cat, `40x40` Bit bot, `52x12` `.fx-sprite`; `4.47 KB` combined base64) guided by `/impeccable` (`craft-floor.md`, Light-Mode `invert(0.92) hue-rotate(180deg) contrast(1.15)`, `@media (prefers-reduced-motion: reduce)`).
  2. Extend `tagEffortBadge()` + `resolveEffortPresets()` in `dist/hud-overlay.js` (and `disconnectAll()` / `panic-remove` restore) to target the last non-empty Text node (`data-agy-orch-orig`), split `[data-agy-orch-badge="true"]` with `flex-shrink: 0`, and dispatch `orchestratorPick.select(opt.value)`.
  3. Gitignore & untrack `tools/pixelcore-mascots/.t0` and `clips/`.
- **Rationale:** Matches terminal dot-matrix aesthetic cleanly at 1:1 HUD size without legacy DOM/SVG overlays and brings Thinking Effort parity to all Orchestrator planners.

### [ADR-032] Zero-Oscillation Multi-Word Effort Switch, Light-Mode Effort Popover & Living Ink-Doodle Pure Cat (2026-12-16)
- **Status:** Accepted
- **Context:** Antigravity renders `XHigh` standalone models as two-word `" Extra High"` inside `[data-testid="model-selector-trigger"]`, causing `tagEffortBadge()` to split `"Extra"` + `[High]` and oscillate infinitely with `rootObserver` at ~20 Hz. Three Pixelcore PNG-strip iterations also produced stiff 1px-bobbing dot-matrix cutouts colliding with `.surface-composer` borders, and `/impeccable` Light-Mode audit flagged a hardcoded dark `#agy-effort-popover` and `10px` `.agy-effort-tag`.
- **Decision:**
  1. Unify multi-word effort parsing (`Extra High`, `Very High`, `XHigh`) via `EFFORT_TOKEN_SRC` + `normalizeEffortKey()`, isolate badge splitting strictly to `isOrch === true`, clear `.agy-effort-badge` on mode transitions, and enforce zero steady-state DOM writes (verified by `tests/unit/effort-and-mascot.test.mjs`).
  2. Replace Pixelcore PNG strips with a single **Living Ink-Doodle Pure Cat (Nova, `54x44` articulated SVG)** anchored flush on `.surface-composer` (`bottom: calc(100% - 1px)`), native Light/Dark CSS tokens (no `filter: invert()`), keyboard-accessible poke (`role="button"`, `tabindex="0"`), distinct curled-nap silhouette (`idle`/`sleeping`), `prefers-reduced-motion`, and `30s` `sleeping` zero-compute freeze.
  3. Make `#agy-effort-popover` Light-Mode-native (scoped dark rules under `body[data-agy-theme="dsh-matte"]`) and bump `.agy-effort-tag` to `11px` / `.agy-effort-desc` to `12px` (`#a1a1aa`).
- **Rationale:** Eliminates effort flicker across all models, aligns mascot craft natively with the Home ink-doodle world without build-time PNG pipelines, and passes Light/Dark `/impeccable` checks cleanly.

### [ADR-033] Zero-I/O Startup Self-Heal Fast-Path & Hidden-Tab Compute Cutoff (2026-12-16)
- **Status:** Accepted
- **Context:** Every `SessionStart` hook invocation while Antigravity was running (`STAGED_LOCKED`) performed 3x `6.6 MB` synchronous `app.asar` reads, full SHA-256 hashing, unconditional `app.asar.backup` copy, and a futile `6.6 MB` `app.asar.new` write before hitting `EBUSY` — adding unnecessary disk/CPU contention during app restarts. Additionally, the `5000ms` HUD poll and `rootObserver` ran even when `document.hidden`, and `rootStore.subscribe` failed to attach lazily if `rootStore` mounted after cold-boot init.
- **Decision:**
  1. Bump `NATIVE_PATCH_REVISION` to `v3.3.1-purecat`, store `sourceMtimeMs` in `app.asar.staged.meta.json`, and short-circuit `isStagedArchiveValidForCurrentAsar()` via O(1) `statSync` (`size` + `mtimeMs`) before SHA-256.
  2. In `cmdSelfHeal()`, skip redundant `backupPath` copies and futile `tryApplyStagedAsar()` disk writes when `hasLiveWindow && win32` and the staged archive is already valid (`0` bytes written to SSD).
  3. Reduce `session-start-hook.mjs` stdin drain cap to `80ms` with a `3s` dedup cooldown, skip `rootObserver` & `5000ms` interval work when `document.hidden`, and lazily attach `setupStoreSubscription()` in `tick()`.
- **Rationale:** Eliminates startup I/O amplification during Antigravity restarts and keeps background/minimized renderer compute at zero.

### [ADR-034] Rebrand to `agypulse` v4.0.0: Native-Preserving Inline HUD, Corner Status Sign & `v2.41.1+` Root-Unpack Self-Heal (2026-12-16)
- **Status:** Accepted
- **Context:** Updating Antigravity Desktop to `v2.41.1` introduced a root-level unpacked file (`icon.ico`) alongside `node_modules/chrome-devtools-mcp`, tripping `verifyRepackedIntegrity()` (`missing unpacked files: 1`) because `discoverUnpackedPatterns()` only emitted `unpackDir`. Antigravity `v2.41.1` also ships a clean native obsidian UI and top composer bar (`This Computer | repo | branch`), making custom theme overrides and mascots intrusive.
- **Decision:**
  1. Rebrand project, package, plugin (`~/.gemini/config/plugins/agypulse`), CLI (`scripts/agypulse.mjs`), MCP (`mcp/agypulse-server.mjs`), runtime (`dist/agypulse.css` + `dist/agypulse.js`), and skill (`skills/agypulse-heal/SKILL.md`) to **`agypulse` v4.0.0**.
  2. Enforce **100% Native Preservation**: remove all theme overrides, `dist/utils.js` patches, `app_storage.json` edits, Home doodle murals, and mascots (`tools/pixelcore-mascots/` deleted); inherit Antigravity's native CSS tokens (`--card`, `--popover`, `--secondary`, `--foreground`, `--muted-foreground`, `--border`, `--primary`).
  3. Mount `#agypulse-inline-bar` (`14px` context ring + popover + Home-guarded `Seal`) directly inline beside `[data-testid="model-selector-trigger"]`, and replace mascots with minimalist `#agypulse-status-sign` (`Reasoning`/`Working`/`Done`/`Attention`, hidden & `0%` compute at rest).
  4. Make self-heal **version-first** (`inspectInstalledAsar()` pre-flight) and pass BOTH `unpackDir` AND `unpack` (root files like `icon.ico`) to `@electron/asar` `createPackageWithOptions()`.
- **Rationale:** Guarantees compatibility with Antigravity `v2.41.1+` and future updates, cuts payload by ~26% (`~163 KB`), preserves native Antigravity aesthetics, and enables global self-healing across all workspaces.

<!-- [ADR_INSERTION_ANCHOR]: Insert all new [ADR-XXX] entries strictly ABOVE this line! -->
---

## Negative Knowledge (Failed Attempts & False Paths)
<!-- Never delete previous failure entries; resolved entries are archived in .handoff/DECISIONS-ARCHIVE.md. -->

### [FAIL-001][ACTIVE_WARNING] Renderer Preload Node.js `require` Blocked in Sandboxed `BrowserWindow`
- **Root Cause & Takeaway:** `contextIsolation: true` and `nodeIntegration: false` block `require('fs')`/`require('path')` in `dist/preload.js`. Always inject from Electron Main Process (`dist/main.js`) via `web-contents-created` and `contents.executeJavaScript()`.

### [FAIL-009][ACTIVE_WARNING] Unfiltered `MutationObserver` Loops & `mcpServers` Daemon Accumulation
- **Root Cause & Takeaway:** Writing DOM unconditionally inside `#root` observers causes infinite ~12% idle CPU/GPU loops, and `plugin.json` `mcpServers` spawns zombie `node.exe` daemons. Always skip `[data-dsh-injected="true"]`/`id.startsWith('agy-')` mutations, enforce strict-equality DOM guards, use Read-Before-Write in `tick()`, and avoid unmanaged `mcpServers` entries.

### [FAIL-010][ACTIVE_WARNING] Protobuf `CortexStepStatus = 3` (DONE), Benign Errors, & `0x0` Hidden Listbox
- **Root Cause & Takeaway:** `status === 3` means `DONE`, `lastStepError.isBenign === true` can persist after recovery, and Antigravity mounts a `0x0` hidden `[role="listbox"]`. Check `lastStep?.error` (unless error step active) and filter popups by `rect.width > 10 && rect.height > 10`.

### [FAIL-011][ACTIVE_WARNING] `v2.36.0` `removeStaleActivePortFile`, `npx` Watchdog Stall, & Duplicate Skill Discovery
- **Root Cause & Takeaway:** `removeStaleActivePortFile` clears `DevToolsActivePort` before bottom-of-file patches run; `npx -y` stalls watchdogs; global `~/.gemini/config/skills/agy-dsh-heal` duplicates the plugin skill. Inject `remote-debugging-port=0` right after `require("electron")`, resolve `@electron/asar` locally, stage `app.asar.staged`, and keep `agy-dsh-heal` only in plugin `skills/`.

### [FAIL-012][ACTIVE_WARNING] Unversioned `app.asar.staged` Downgrades, Missing `responseModel`, & Mascot `innerHTML` Swaps
- **Root Cause & Takeaway:** Unversioned staged ASARs risk downgrading fresh updates; `v2.36.0` uses numeric `modelUsage.model` enums rather than `responseModel`; DOM `innerHTML` swaps reset CSS animations. Always validate `app.asar.staged.meta.json`, map models via `clientModelConfigs`, and mutate only `data-state` on persistent mascot DOM.

### [FAIL-013][ACTIVE_WARNING] Port-Change Cookie TDZ Crash & WCV Three-Layer Browser-Hole Occlusion
- **Root Cause & Takeaway:** Calling `writeTotals()` inside `readTotals()` before `let totalsList` initializes throws TDZ `ReferenceError` on fresh ports, and opaque `#111113` on `html`/`body`/`.agy-sheet` blacks out `WCV_THREE_LAYER_STACK` (`[data-has-browser-hole="true"]` / `[data-sheet-inset]`). Hoist mutable refs above `harness`, wrap teardown in `try/catch`, preserve transparent browser-hole backgrounds, never target `webview` in CDP/Main injectors, and surface `exceptionDetails`.

### [FAIL-014][ACTIVE_WARNING] Template-Literal Unescaped Quotes in Emitted `dist/main.js`
- **Root Cause & Takeaway:** Single-escaped `\"` inside JS template literals in `scripts/cdp-injector.mjs` emits raw `"` into `dist/main.js`, crashing Electron cold start with `SyntaxError`. Always serialize emitted string literals with `JSON.stringify()` and gate `cmdInstallNative()` with `assertValidJsSyntax()` (`node:vm` `Script`).
