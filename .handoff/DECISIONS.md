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
- **Context:** End-to-end audit across packaging, CDP transport, MCP server, Light-Mode CSS isolation, HUD lifecycle hygiene, mascot rendering, Home backdrop comfort, and governance docs identified 7 remediation domains.
- **Decision:**
  1. **Core CLI & ASAR Packaging (`package.json`, `scripts/cdp-injector.mjs`, `scripts/session-start-hook.mjs`):** Pin `@electron/asar` `4.3.4` in Classic-mode `package.json` (no `"type": "module"`) + `package-lock.json`; fail-close `verifyRepackedIntegrity()` when `asarMod` is null; support native `globalThis.WebSocket` and harden fallback `MiniWebSocket` (FIN/`0x0` frame assembly, non-101 rejection, connect timeout, pending reject on close/error); add `readAllDevToolsActivePorts()` multi-port `/json/version` probing with retries; remove ineffective `Page.addScriptToEvaluateOnNewDocument`; inject CSS before JS and clear styles in Light Mode; cache `mtimeMs` in `dist/main.js` (`v3.3.0-pixelcore`); atomically rename `app.asar.new`, write `apply-staged-asar.cmd` to `resDir`, exit watchdog with `124`, normalize CLI entrypoint via `fs.realpathSync`, and bound hook stdin to `300ms` with guaranteed `{}\n` output + `64 KB` log rotation.
  2. **MCP & Health Hardening (`mcp/dsh-core-server.mjs`, `tools/system-health.mjs`):** Gate `dsh_create_or_update_tool` behind `DSH_ALLOW_DYNAMIC_TOOLS === '1'`, protect `system-health`, validate syntax and rename atomically, track `mtimeMs` to stop ESM cache leaks, chain pre-load onto `messageQueue`, replace blocking `execSync` with async `execFile`, emit JSON-RPC `-32700` on parse errors, and parse `tasklist` RAM locale-agnostically with explicit non-Windows/error reporting.
  3. **Light-Mode Isolation & HUD Hygiene (`dist/custom-theme.css`, `dist/hud-overlay.js` v3.3.0):** Scope all 33 dark/status CSS rules in Sections 2.3/2.4/2.6/6.1/7.4 under `body[data-agy-theme="dsh-matte"]` (light-safe `.agy-effort-badge`, dead `.agy-pop-val.*` purged); hide/disable/guard `#agy-seal-pill` on Home (`Ready` label); replace `harness.timeouts` array with `Set` + `trackTimeout()` + full `disconnectAll()` cleanup; compute dynamic `cacheMult` (e.g., `0.25x` on `gpt-oss`).
  4. **Build-Time Pixelcore Duo Mascots & Expressive Home Doodle (`tools/pixelcore-mascots/`, `dist/custom-theme.css`, `dist/hud-overlay.js`):** Generate cut-out `56x56` Nova & `36x36` Bit PNG sprite strips (`6.73 KB` combined base64) driven by pure CSS `steps(N)` across 7 states (`resting`, `thinking`, `working`, `happy`, `idle`, `error`, `sleeping` with `0%` idle compute at 30s); replace Home SVG with a seamless `560x560` hand-drawn Chalk Slate (`#cbd5e1`) + Soft Lavender (`#b4befe`) doodle (`--dsh-doodle-opacity: 0.08`) under a dual-layer soft fade mask (`mask-composite: intersect`).
  5. **Handoff & Governance Consolidation:** Archive `ADR-001..024` & resolved FAILs to `.handoff/DECISIONS-ARCHIVE.md`, compact `DECISIONS.md` `< 12 KB`, delete stale root `SKILL.md`, tighten `rules/AGENTS.md` (`< 2.2 KB`) & `skills/agy-dsh-heal/SKILL.md` (`< 5 KB`), sync `plugin.json`/`README.md`/`docs/01..04`, and rebuild `tools/showcase-preview.html` (zero duplicate IDs, Light/Dark toggle, 7-state preview).
- **Rationale:** Closes audit reliability/security gaps while preserving zero-daemon, zero-idle-compute native persistence and elevating visual polish.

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
