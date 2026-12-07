# Decisions & Negative Knowledge Log

## Architectural & Strategic Decisions
### [ADR-001] Initial State Architecture
- **Context:** Initializing persistent cross-session state machine.
- **Decision:** Adopt standard 2-file .handoff state structure (STATE.md and DECISIONS.md).
- **Rationale:** Minimizes write tax and avoids context rot across long sessions.

### [ADR-002] Multi-Path Port Probing & Passive CDP Injection
- **Context:** Antigravity 2.0 dynamically assigns debugging ports and writes to DevToolsActivePort in variable Windows user paths.
- **Decision:** Implement multi-path DevToolsActivePort resolver scanning `%APPDATA%`, `%LOCALAPPDATA%`, and user profile directories, communicating over zero-dependency lightweight WebSocket.
- **Rationale:** Ensures reliable CDP connection without external dependencies or brittle hardcoded ports.

### [ADR-003] Zero-Bloat 100% Matte Theme Architecture
- **Context:** Antigravity's Onyx theme generator writes CSS custom properties directly as inline styles on `<html style="--background: #001B4C; ...">`, causing dark navy leaks on Sidebar, Titlebar, and Composer.
- **Decision:** Apply `!important` to surface overrides across `html`, `:root`, `body`, and direct component classes (`.bg-sidebar`, `aside`, `header`, `.surface-composer`).
- **Rationale:** Defeats inline styling cleanly at 0% GPU/layout thrashing cost with sub-millisecond paint time.

### [ADR-004] Dual Context Meter & AgentService Memoization
- **Context:** Extracting `customizationTokenBase` from React Fiber required up to 30,000 node DFS traversal from `#root`, causing frame drop risk if queried repeatedly.
- **Decision:** Perform DFS traversal exactly once on startup, cache the `agentService` reference on `window.__AGY_DSH_HARNESS__.agentService`, cache `getTokenBase` results for 60 seconds, and mount both an Overview Panel Card and an Always-Visible Mini Context Pill with interactive hover popover.
- **Rationale:** Eliminates repeated main-thread traversals while providing continuous context window visibility.

### [ADR-005] SPA Route & Container Re-attachment Engine
- **Context:** Navigating between Home screen and Chat conversations unmounts `autoscroll-viewport` and composer elements, detaching MutationObservers.
- **Decision:** Track active viewport reference in runtime state, attach a debounced layout MutationObserver to `#root` (<16ms response time), and automatically re-bind observers, re-mount the Mini Context Pill, and re-scan message toolbars on route changes.
- **Rationale:** Prevents HUD disappearance across React SPA route changes with near-zero compute overhead.

### [ADR-006] Cold-Boot Persistence via Electron Main Process WebContents Hook
- **Context:** Renderer preloads are sandboxed (`nodeIntegration: false`, `contextIsolation: true`) and block `require('fs')`, while `Antigravity.exe` passes `--app-path=".../app.asar"`, ignoring unpacked directories.
- **Decision:** Patch Electron Main Process in `dist/main.js` inside `app.asar` using `electron.app.on('web-contents-created')` and listen to `dom-ready` to execute `contents.insertCSS(cssText)` and `contents.executeJavaScript(hudJs)`.
- **Rationale:** Operates with full Node.js privileges in Main Process without sandbox restrictions, fires on every window launch with zero delay, and requires zero background daemons.

### [ADR-007] Zero-Flash Boot via Early Window Creation Hook & app_storage.json Injection
- **Context:** Cold start still exhibited a brief blue/navy flash (`#001B4C` / `#131313`) for several milliseconds prior to `dom-ready`.
- **Decision:** Patch `dist/utils.js` during native install (replacing `#131313` and `#001B4C` with `#111113`), patch `app_storage.json` with `"hubSurfaceBackgroundColor": "#111113"`, cache CSS/JS in memory at `main.js` startup, and hook `electron.app.on('browser-window-created', (_e, win) => win.setBackgroundColor('#111113'))`.
- **Rationale:** Establishes `#111113` immediately when `BrowserWindow` is initialized before any renderer frame commits, achieving true zero-flash cold boot.

### [ADR-008] Pure CSS Data URI Vector Doodle & Masked Glow Suppression
- **Context:** Stock Onyx orange radial gradient on `body[data-agy-home-glow] .agy-sheet:has(.agy-home)` collided harshly with the top header border.
- **Decision:** Neutralize `--home-glow: transparent !important`, override `background-image: none !important` on `.agy-sheet:has(.agy-home)`, and inject an inline vector doodle SVG pattern (satellites, code brackets, AI spark, constellation graph) with a smooth radial gradient mask (`opacity: 0.052`).
- **Rationale:** Delivers an aesthetic tech atmosphere with 0% network or GPU overhead, zero collision with the header border, and maximum text readability.

### [ADR-009] Event-Sourced Lifecycle Logger & In-App Audit Drawer Architecture
- **Context:** Need append-only session auditing and in-app event inspection without blocking conversation turns or adding background daemons.
- **Decision:** Implement `scripts/lifecycle-logger.mjs` bound to all lifecycle hooks in `hooks.json`, append JSON lines to `logs/session-events.jsonl` (auto-rotating at >2MB), and trigger non-blocking CDP push (`push-events`) to update `window.__AGY_DSH_HARNESS__.updateEventsLog()` and render the 440px slide-over audit drawer.
- **Rationale:** Completely decoupled, non-blocking, zero turn overhead, and provides instantaneous developer visibility.

### [ADR-010] Zero-Blur RAM Optimization & BaseWindow Direct Zoom Engine
- **Context:** `backdrop-filter: blur(2px)` on `#agy-events-backdrop` caused 40-50MB GPU/renderer frame buffer bloat violating Zero-Bloat guidelines. Concurrently, standard menu roles `zoomIn`/`zoomOut`/`resetZoom` failed because Antigravity uses `electron.BaseWindow` rather than `BrowserWindow`, causing `BrowserWindow.getFocusedWindow()` to return `null`.
- **Decision:**
  1. Replace blur backdrop with solid transparent dark tint `rgba(0, 0, 0, 0.65)` with zero blur filter, and ensure immediate WebSocket closure in lifecycle push.
  2. Implement direct Zoom Engine in `dist/main.js` via `electron.webContents.getAllWebContents()` iteration with `before-input-event` interception and `dist/hud-overlay.js` capture-phase keydown listeners (`Ctrl+=`, `Ctrl+-`, `Ctrl+0`), persisting zoom level in `localStorage`.
  3. Refine Home doodle mask with inverted hollow elliptical radial gradient (`opacity: 0.035`) leaving greeting text 100% clean.
- **Rationale:** Drops renderer memory footprint by ~45MB, restores crisp responsive zoom across entire Antigravity UI, and eliminates text legibility friction on Home.

### [ADR-011] Visual Polish (Doodle Visibility & Soft Pastel Dark) and Phase 3 Autonomy (F4, F5, F6)
- **Context:** Home doodle was invisible with broad hollow mask; harsh red inline code and diff deletes caused eye fatigue at night. Concurrently, Phase 3 required agent live self-modification (Creator Mode), dynamic zero-restart MCP tool hot-swapping (Cordis loader), and prefix-cache eviction guards.
- **Decision:**
  1. **Visual Polish:** Set doodle opacity to `var(--dsh-doodle-opacity, 0.12)`, vector stroke to `1.5px` lavender `#b4befe`, and narrow hollow elliptical mask to `ellipse 36% 20% at 50% 42%`. Migrate all harsh reds to Soft Pastel Rose (`#f38ba8`), inline code to lavender capsule (`#b4befe`), additions to mint (`#a6e3a1`), and warning/accent to peach (`#fab387`).
  2. **F4 Creator Mode:** Implement in-app `Creator / Theme` tab inside Audit Drawer featuring live doodle opacity slider (`0%` - `25%`) and pastel accent presets (`Lavender`, `Mint`, `Peach`, `Rose`, `Sky`) with `localStorage` persistence, plus `cdp-injector.mjs set-theme` CLI.
  3. **F5 Cordis MCP Server:** Build zero-dependency JSON-RPC stdio server `mcp/dsh-core-server.mjs` with dynamic cache-busting tool loader (`await import(url + '?t=' + Date.now())`), meta-tools (`dsh_list_tools`, `dsh_create_or_update_tool`, `dsh_apply_live_ui`), and initial dynamic tool `tools/system-health.mjs`.
  4. **F6 Prefix-Cache Guard:** Add dynamic context tier coloring on Mini Context Pill (`<70%` normal, `70%-85%` warn, `>85%` critical) and inspect tool payloads in `scripts/lifecycle-logger.mjs` (>12 KB payload tags `cacheWarning: true` and badges `[CACHE-WARN]`).
- **Rationale:** Completes Phase 3 roadmap without adding external dependencies or background daemons, achieving night-friendly visual ergonomics and autonomous tool evolution.

### [ADR-012] Single Locked Pill Bar, Isolated Fixed Popover, and Rich 26-Icon Varied Home Doodle
- **Context:** Following an app restart, a stray closing brace in `dist/custom-theme.css` caused Chromium's CSS parser to drop all subsequent styles, and embedding the `.pill-popover` DOM inside `#agy-mini-context-pill` without CSS resulted in an unstyled inline block that overflowed and collided with the chat input. Concurrently, users required a dedicated 3-button pill bar, reliable drawer opening, and a dense, dynamic cosmic/tech doodle on Home.
- **Decision:**
  1. **Strict CSS Syntax & Valid Encoding:** Escaped and balanced all curly braces in `dist/custom-theme.css` (`openBraces === 0`), URL-encoding all SVG data URI strings to ensure Chromium parser stability.
  2. **Single Locked Pill Bar (`#agy-dsh-pill-bar`):** Established a single, non-wrapping horizontal flex container positioned next to `[data-testid="model-selector-trigger"]` holding 3 sequential buttons: `#agy-mini-context-pill`, `#agy-events-pill` (opens Audit Log), and `#agy-creator-pill` (opens Creator / Theme Tuner).
  3. **Decoupled Fixed Popover (`#agy-ctx-popover`):** Isolated the popover directly on `document.body` with hard inline fallback `display: none; position: fixed; z-index: 2147483646;`. Dynamically positioned above the pill via `getBoundingClientRect()` strictly on `mouseenter`, and hidden on `mouseleave`.
  4. **Inline Fallback Styles on Drawer & Backdrop:** Embedded inline default styles on `#agy-events-drawer` and `#agy-events-backdrop` to ensure 100% click-to-open reliability even during network or CSS delay.
  5. **Rich Varied 26-Icon Doodle Pattern:** Rebuilt Home canvas SVG pattern (380x380) with 26 distinct tech and cosmic icons featuring varied scales and rotation angles (`-35deg` to `42deg`), centered around an elliptical mask (`ellipse 34% 18% at 50% 42%`) to keep greeting text pristine.
- **Rationale:** Completely eliminates DOM overflow risks, isolates popovers from flex container constraints, guarantees drawer operability, and delivers a hand-drawn, dynamic cosmic theme.

### [ADR-013] Dedicated Composer Status Strip, ResizeObserver Auto-Compact Mode & Viewport Clamping
- **Context:** When users drag the Right Side Panel (Review / Diff / File explorer) to the left, the chat column narrows to ~320px - 420px. Placing `#agy-dsh-pill-bar` directly adjacent to `[data-testid="model-selector-trigger"]` on the bottom composer toolbar row exhausted horizontal room, causing the pills to collide with `Turbo` / `Mic` buttons and overflow/clip out of view.
- **Decision:**
  1. **Dedicated Full-Width Status Strip:** Detach `#agy-dsh-pill-bar` from the bottom flex button row and mount it as a direct child of `.surface-composer-card`, immediately preceding `.agy-composer-footer`. Styled with `display: flex !important; flex-wrap: wrap !important; width: 100% !important; padding: 4px 10px 2px 10px !important; box-sizing: border-box !important; margin: 0 !important; z-index: 10 !important;`.
  2. **Reactive ResizeObserver Auto-Compact Engine:** Attach a passive `ResizeObserver` to `.surface-composer-card` (cached in `window.__AGY_DSH_HARNESS__` and cleaned up by `disconnectAll()`) with a 440px breakpoint:
     - Full Mode (width >= 440px): `● Ctx: X% (Y/Z) · Cache: W%`, `≡ Events (N)`, `🎨 Creator`
     - Compact Mode (width < 440px): `● X% (Y) · W%`, `≡ N`, `🎨`
  3. **Viewport Boundary Clamping for Fixed Popover:** Apply `Math.max(8, Math.min(rect.left, window.innerWidth - 302))` and `Math.max(8, rect.top - popoverEl.offsetHeight - 8)` to ensure `#agy-ctx-popover` never clips outside the viewport regardless of column width.
- **Rationale:** Completely decouples HUD status pills from host composer action buttons, eliminates horizontal toolbar collisions 100%, and guarantees full accessibility and interactivity in ultra-narrow split views.

### [ADR-014] Document-Level Capture-Phase Click Delegation & Responsive Turn Token Counter
- **Context:** Following an official Antigravity app update, `resources/app.asar` was overwritten with fresh binaries, and user interactions with `#agy-events-pill` and `#agy-creator-pill` failed to open `#agy-events-drawer` because React synthetic event boundaries inside `.surface-composer-card` intercepted bubbling click events. Concurrently, when users dragged the right side panel all the way to the left, `.agy-turn-tokens` (`673.9k in · 90.5k out · 20.9M cache (97% hit)`) clipped off the left edge due to rigid `white-space: nowrap`.
- **Decision:**
  1. **Document-Level Capture-Phase Event Delegation:** Register a capture-phase listener on `document` (`document.addEventListener('click', handler, true)`), stored on `window.__AGY_DSH_HARNESS__.docClickHandler` and dismantled in `disconnectAll()`. Intercept clicks on `#agy-events-pill` and `#agy-creator-pill`, verify/mount drawer and backdrop on `document.body` on demand, and switch to `'events'` or `'creator'` tabs with `preventDefault()` and `stopPropagation()`.
  2. **Elevated Stacking & Hit Testing:** Apply `pointer-events: auto !important; cursor: pointer !important; position: relative; z-index: 50;` to `#agy-dsh-pill-bar`, `#agy-events-pill`, and `#agy-creator-pill`.
  3. **Auto-Compact Responsive Turn Token Counter:** Store `data-full-text` and `data-compact-text` (`674k↓ 91k↑ ⚡97%`) on `.agy-turn-tokens`. Hook counters directly into `applyHUDDensity(isCompact)` evaluated against a 480px width threshold. In compact mode, enforce `white-space: normal !important; overflow-wrap: anywhere !important; max-width: 100% !important; font-size: 10px !important;` to eliminate clipping completely.
  4. **Post-Update Native Repack:** Re-apply live patch via CDP and repack native Main Process hooks directly into the updated `resources/app.asar` with `app.asar.backup` preservation.
- **Rationale:** Ensures 100% click-to-open reliability regardless of host React event handling, eliminates token counter clipping in ultra-narrow split views, and restores cold-boot persistence seamlessly.

### [ADR-015] JavaScript Direct Inline Style Override for Slide-Over Drawer & Transparent Home Stacking
- **Context:** While DOM class updates (`.open`) and document-level click delegation succeeded in event tests, real screen recordings revealed two visual defects: (1) `#agy-events-drawer` failed to appear physically inside the viewport because inline style `transform: translateX(100%)` set at creation overrode stylesheet rules due to CSS specificity; (2) The 26-Icon Cosmic Doodle on Home ("Good to see you, Azcha.") peeked only ~15px at the top edge because inner child wrapper `<div>` containers inside `.agy-sheet:has(.agy-home)` had solid `#111113` backgrounds and sat above the pseudo-element.
- **Decision:**
  1. **Direct Inline Style Override in JavaScript:** In `dist/hud-overlay.js`, rewrite `setDrawerVisibility(open)` to directly write inline `style.cssText` on `#agy-events-drawer` (`display: flex !important; transform: translateX(0) !important; visibility: visible !important; opacity: 1 !important; z-index: 2147483646 !important;`) and `#agy-events-backdrop` (`display: block !important; opacity: 1 !important; z-index: 2147483645 !important;`). On close, set `display: none !important; transform: translateX(105%) !important; visibility: hidden !important;`.
  2. **Dual-Phase Event Listeners:** Attach both `mousedown` AND `click` event listeners directly on pill buttons, on close buttons, on the backdrop, and via document capture-phase delegation.
  3. **Empirical Physical Bounding Box Verification:** Enforce physical bounding box assertions via CDP (`rect.width >= 350`, `rect.right <= window.innerWidth + 1.5`, `rect.left < window.innerWidth`, `display === 'flex'`, `visibility === 'visible'`) before declaring drawer functionality working.
  4. **Transparent Wrapper Stacking Context:** In `dist/custom-theme.css`, force all intermediate wrapper children inside `.agy-sheet:has(.agy-home)` and `.agy-home` to `background-color: transparent !important; background-image: none !important;`, place the doodle pseudo-element at `z-index: 1 !important; pointer-events: none !important;`, and elevate interactive text/composer elements to `z-index: 2 !important;`.
- **Rationale:** Guarantees slide-over drawer visibility regardless of CSS cascade quirks and makes the cosmic doodle pattern permanently visible above any container background.

### [ADR-016] Single-Layer Multi-Color Pastel Doodle, Glass-Border Removal, 250k Compaction Ceiling, & Compaction Tracker
- **Context:** User testing in Phase 3.8 revealed visual and ergonomic opportunities: (1) The Home screen canvas featured an enclosing glass-like border/box-shadow around `.agy-sheet` and ghosted/double-rendered doodle vectors from overlapping pseudo-elements; (2) The 26-icon cosmic doodle used uniform strokes rather than thematic distinction; (3) In real Antigravity operation, conversations auto-compact at ~250,000 tokens rather than the model's theoretical 1M ceiling, misleading users on available conversation runway; (4) There was no in-app detection or auditing of context auto-compaction events.
- **Decision:**
  1. **Glass-Border Removal & Single-Layer Doodle Lock:** Set `border: none !important; border-radius: 0 !important; box-shadow: none !important;` on `.agy-sheet:has(.agy-home)` and all intermediate wrappers, while leaving the native "A" logo untouched. Permanently disable all sheet-level pseudo-elements (`content: none !important; display: none !important;`) and attach the doodle solely to `.agy-home::before` with a tightened elliptical mask (`ellipse 240px 95px at 50% 42%`).
  2. **Multi-Color Soft Pastel Doodle:** Encode 6 distinct Catppuccin Mocha pastel colors across the 26 vector objects in the SVG Data URI: Lavender (`%23b4befe`), Peach (`%23fab387`), Mint (`%23a6e3a1`), Sky (`%2389dceb`), Mauve/Pink (`%23cba6f7` & `%23f5c2e7`), and Soft Yellow (`%23f9e2af`).
  3. **250k Effective Compaction Ceiling:** Calibrate Mini Context Pill and Overview Context Card to `EFFECTIVE_COMPACT_LIMIT = 250000` (250k tokens) with three-tier color coding (`<70%` Soft Mint `#a6e3a1`, `70%-85%` Soft Peach `#fab387`, `>=85%` Soft Rose `#f38ba8` with `⚠️`), preserving the 1M raw limit in the hover popover (`Model Raw Limit`).
  4. **Dual-Signal Session Compaction Tracker:** Monitor both DOM text (`"Compacting"`) and sudden token drops (>25% from >=140k tokens with 30s cooldown) per conversation key stored in `localStorage` (`agy_dsh_compaction_tracker`). Render a live `🔄 Nx` badge on the pill, surface detailed counts in the hover popover, and push an audit event `SessionCompacted` to the Events Drawer.
- **Rationale:** Aligns context metering with real Antigravity runtime behavior, removes visual boundary distractions on Home, provides immediate compaction awareness, and enriches aesthetic tech atmosphere.

### [ADR-017] Decoupling Context Budgeting from Unreliable Heuristic Compaction Detection
- **Context:** While the 250k effective context limit proved highly accurate, the heuristic session compaction counter (`🔄 Nx`) generated severe false positives (e.g. logging 6-7 compaction events reading "dropped from 178.3k to 178.3k tokens") due to DOM text matching against historical conversation transcripts and volatile slice index re-renders.
- **Decision:**
  1. **Purge Heuristic Compaction Counter:** Remove all compaction tracking code (`agy_dsh_compaction_tracker`, DOM text matching for `"Compacting"`, and `SessionCompacted` event emissions) from `dist/hud-overlay.js`.
  2. **Preserve 250k Compaction Ceiling:** Retain `EFFECTIVE_COMPACT_LIMIT = 250000` as the mathematical denominator for context percentage with three-tier dot indicator colors (`<70%` Soft Mint, `70%-85%` Soft Peach, `>=85%` Soft Rose with `⚠️`).
  3. **Restore Clean Pill & Popover Formatting:**
     - Full Mode: `● Ctx: 74% (185.3k/250k) · Cache: 99%`
     - Compact Mode: `● 74% (185.3k) · 99%`
     - Hover popover: Clean display of Model, Compaction Budget, Model Raw Limit, Turn In/Out, Cache, and Base Context without noisy compaction warnings.
  4. **Workspace Hygiene:** Remove temporary test harness scripts from workspace root.
- **Rationale:** Protects HUD integrity from unreliable heuristic false positives while preserving 100% of the proven 250k ceiling and visual design wins.

### [ADR-018] Zero-Idle Compute, Strict Equality Guards, Mutation Filtering, and Zombie Process Elimination
- **Context:** During idle states (no active user prompt), Antigravity consumed ~11.8% CPU and ~9.9% GPU due to an infinite self-triggering MutationObserver/ResizeObserver cycle in hud-overlay.js. Additionally, 8 orphan node.exe processes accumulated from mcpServers auto-start in plugin.json and excessive lifecycle hook calls without watchdog timers.
- **Decision:**
  1. **Strict Equality Guards:** Enforce strict equality checks before touching DOM properties (textContent, innerHTML, setAttribute, style.cssText) across #agy-mini-context-pill, #agy-events-pill, #agy-creator-pill, #agy-ctx-popover, .agy-turn-tokens, and shadow root cards.
  2. **MutationObserver Filtering:** Filter out internal harness mutations matching [data-dsh-injected="true"] or id.startsWith('agy-') in #root and autoscroll-viewport observers.
  3. **Throttled & Fingerprinted Tick:** Throttle tick() with a 500ms cooldown, compute a state fingerprint across messages, tokens, and model details to abort early on unchanged states, and relax the fallback polling interval from 2000ms to 5000ms.
  4. **Zombie Process Elimination:** Remove mcpServers daemon from plugin.json, trim hooks.json to only SessionStart and Stop, and attach unreferenced watchdog timers (setTimeout(() => process.exit(0), 2500).unref()) to Node.js CLI/hook scripts.
- **Rationale:** Reduces idle CPU/GPU consumption to ~0%, eliminates main-thread layout thrashing, and guarantees zero orphan processes in the Windows task list.

### [ADR-019] Post-Update Self-Healing, Hardened ASAR Backup Synchronization, and Global agy-dsh-heal Skill
- **Context:** When Google Antigravity updates in the background, `resources/app.asar` is overwritten by stock binaries, wiping the native Main Process loader hook and returning the UI to default blue. Furthermore, existing `app.asar.backup` from an older version risked causing a version downgrade/mismatch if uninstalled on an updated version.
- **Decision:**
  1. **Hardened Backup Synchronization:** In `cmdInstallNative()`, verify whether active `app.asar` contains the `AGY-DSH` marker. If unpatched (pristine official update from Google), refresh `app.asar.backup` with this new version (`fs.copyFileSync(asarPath, backupPath)`) before repacking.
  2. **Unified Single-Door Command (`self-heal`):** Implement `node scripts/cdp-injector.mjs self-heal` combining live CDP injection, DOM verification, and native Main Process patch detection/re-installation.
  3. **Non-Blocking Background Auto-Heal:** Upgrade `scripts/session-start-hook.mjs` to spawn `self-heal --silent` in an unreferenced detached process, repairing native patches seamlessly on session start.
  4. **Global Reusable Skill (`agy-dsh-heal`):** Author comprehensive diagnostic and recovery skill in `~/.gemini/config/skills/agy-dsh-heal/SKILL.md` and repository mirror `skills/agy-dsh-heal/SKILL.md` with 3-tier recovery protocols and failure trap summaries.
- **Rationale:** Guarantees zero version downgrade risks during rollback, eliminates repetitive manual recovery steps after official updates, and equips agents across workspaces with an authoritative repair protocol.

### [ADR-020] Radical Zero-Bloat Pruning, 1-Click Seal Auto-Send, and Live Cost Estimator (Phase 4.0)
- **Context:** Dogfooding revealed two key usability bottlenecks: (1) The `🎨 Creator` button constantly reset on application restarts because webview random ports isolate `localStorage`, while `≡ Events` continuously accumulated global `STOP`/`SESSIONSTART` events across independent workspaces and triggered unnecessary Node.js child processes on every turn end. (2) Users frequently need an instant, friction-free way to seal their session into `.handoff/STATE.md` without manually typing handoff commands, as well as clear visibility into real-time API cost and dollar savings from prompt caching.
- **Decision:**
  1. **Radical Bloat Pruning:** Completely purged `#agy-events-pill`, `#agy-creator-pill`, `#agy-events-drawer`, `#agy-events-backdrop`, `openDrawer`, `closeDrawer`, `updateEventsLog`, audit log and creator tabs, `logs/session-events.jsonl`, and `scripts/lifecycle-logger.mjs`.
  2. **Minimalist Lifecycle Hook:** Pruned the turn-end `Stop` hook from `hooks.json`, retaining strictly the single `SessionStart` hook (`scripts/session-start-hook.mjs`) for automated post-update recovery.
  3. **Locked 2-Pill Bar:** Refactored `#agy-dsh-pill-bar` to hold strictly two clean pills:
     - Left: `#agy-mini-context-pill` (`● Ctx: XX% (Xk/250k) · Cache: XX%`).
     - Right: `#agy-seal-pill` (`⚡ Seal` or `⚡ Seal Now` if Ctx >= 80%).
  4. **True 1-Click Auto-Send with Draft Safety Guard:** Built capture-phase click delegation that inspects the composer input editor (`div[contenteditable="true"]`). If non-empty, flashes `⚠️ Input not empty` for 2 seconds to protect user drafts. If empty, auto-inserts the standard handoff seal prompt and clicks the Send button automatically.
  5. **Live Session Cost & Cache Savings Breakdown:** Integrated real-time API cost calculations into `#agy-ctx-popover` based on token rates per 1M tokens across model families (`flash`, `pro`, `sonnet`, `opus`, fallback), displaying `Est. Session Cost` and `Saved via Cache` with zero computational overhead.
- **Rationale:** Restores pure zero-bloat performance, eliminates inter-session log pollution, prevents unnecessary background Node.js spawns, and gives the user instantaneous 1-click session continuity.

### [ADR-021] Phase 5.0 Hybrid Integration, Per-Model Dynamic Limits, Cost v2, & Astro Cat Buddy (30s Zero-Idle)
- **Context:** Analysis of `0DNANCY/agy-claude-style` identified valuable telemetry and UX capabilities (Model Quota Pool, Thinking Effort Slider, Smooth Caret, Pixel Mascot), while an end-to-end audit of `agy-dsh-harness` uncovered: (1) `EFFECTIVE_COMPACT_LIMIT = 250000` overriding smaller raw windows like Claude `200k` and GPT-OSS `131k`, plus `^`-anchored regexes failing on new/enum model IDs; (2) `Est. Session Cost` missing `gemini-4-hydrogen` pricing, relying on `slice.conversationId` + virtualized `stepsInSlice` + `; Secure` 4KB cookie `agy-usage`, and merging `cacheWriteTokens` into `inputTokens`; (3) `vpObserver` array accumulation and uncleaned `zoomKeyHandler` in `disconnectAll()`; (4) `tools/system-health.mjs` reading `activePortInfo.path` instead of `filePath`; and (5) stale Phase 3 docs.
- **Decision:**
  1. **Dynamic Per-Model Context Limits:** Resolve `windowSize` from `contextWindowUsage.maxContextTokens`, `contextWindowMetadata.maxContextTokens`, `modelInfo.maxTokens`, `userStatus.cascadeModelConfigData.clientModelConfigs`, and unanchored regexes (`gpt-oss`, `claude`, `gpt-5|codex`, `gemini`), clamping `effectiveLimit = windowSize <= 250000 ? windowSize : 250000`.
  2. **Est. Session Cost v2:** Hydrate full history via `svc.getCascadeTrajectory` with a bounded 15-entry in-memory LRU summary cache, migrate persistence to `localStorage['agy-dsh-usage-v2']` (20 entries, one-time cookie migration), separate `cacheWriteTokens` pricing, and update rates for `gemini-4-hydrogen`, `flash`, `pro`, `sonnet`, `opus`, and `gpt-oss`.
  3. **Selective Hybrid Porting (Zero-Idle):** Port Model Quota Pool (`svc.retrieveUserQuotaSummary`, 60s TTL on-demand), Interactive Thinking Effort Slider (`#agy-effort-popover` in `Claude`/`Codex` styles without 602KB `perf-assets.js`), Smooth Typing Caret (`.agy-smooth-caret`, IME-safe, auto-canceling RAF), and custom AGY-native **Astro Cat Buddy** (`#agy-astro-cat`, `< 8 KB` crisp-pixel SVG, `30s` idle-to-sleep shutdown, polite auto-hide `< 480px` or visible popups, ignoring `lastStepError.isBenign`).
  4. **Infrastructure & Maintenance:** Filter `data:` targets in `scripts/cdp-injector.mjs`, add cross-platform `app_storage.json` resolution and `benchmark` CLI command, fix `tools/system-health.mjs` (`filePath`), and synchronize `README.md`, `docs/*`, `rules/AGENTS.md`, `SKILL.md`, and `agy-dsh-heal`.
- **Rationale:** Delivers rich telemetry and interactive UX inside the existing zero-daemon native `app.asar` plugin ecosystem at `125.3 KB` total payload (~8.6% of `agy-claude-style`'s ~1.49 MB) while preserving ~0% idle CPU/GPU.

### [ADR-022] Phase 6.0 Minimalist Redesign Blueprint, Real Model Window Basis, & Duo Cowork Mascots
- **Context:** Live user testing of Phase 5.0 uncovered visual slop across injected UI surfaces (emoji chrome `⚠️`/`⚡`, glowing borders, awkward line wraps in `#agy-ctx-popover`, redundant `Claude`/`Codex` toggle + 3 stacked widgets in `#agy-effort-popover`, static stiff `32x32` Astro Cat, and `250k` ceiling still showing `165%`/`173%` on `gemini-4-hydrogen-high` 1M model) plus a missing `View Usage` panel inside the input box.
- **Decision:**
  1. **Real Model Window 100% Basis:** Remove the static `250k` compaction divider (`EFFECTIVE_COMPACT_LIMIT`) so all percentages and circular SVG gauges strictly use actual `windowSize` (`1M` Gemini, `200k` Claude, `131k` GPT-OSS).
  2. **Minimalist Operate UI Redesign:** Keep `#111113` Matte Dark base; soften Home Cosmic Doodle to subtle two-tone slate-lavender (`~6%` opacity); replace emoji pills with `16px`/`40px` circular SVG gauges and clean `Seal` button; convert `#agy-ctx-popover` (`340px`) to hover-preview + click-to-pin with `Session` and on-demand `View Usage` tabs; replace `#agy-effort-popover` with one unified Segmented Control (`Low | Medium | High | XHigh`, zero `<canvas>`/RAF).
  3. **Duo Cowork Pixel Mascots:** Enlarge Astro Cat Buddy to `42px` and add a `24px` Mini Cowork Buddy beside it on `.surface-composer-card` top-right, showing active CSS `steps(2)` / `transform` coworking animations while `working`/`thinking` and halting all animations (`animation: none`) after `30s` idle (`sleeping`).
- **Rationale:** Aligns injected UI with `impeccable` Operate mode and `frontend-design` standards while removing misleading `>100%` context warnings and maintaining ~0% idle compute.

### [ADR-023] Phase 6.0 Minimalist Operate UI Execution, Extra Effort Detection, View Usage Backfill & Reflow Elimination
- **Context:** Executing `redesign_plan.md` across CSS, HUD runtime, ASAR packaging, and docs revealed three runtime subtleties: (1) Antigravity 2.0 renders `" Extra"` in `[data-testid="model-selector-trigger"]` for `XHigh`, bypassing `tagEffortBadge()`; (2) historical trajectories from `getCascadeTrajectory` omit `steps[].metadata.modelUsage.responseModel` while storing `plannerConfig.modelName` in `traj.generatorMetadata`; and (3) calling `syncAstroCatVisibility()` (`getBoundingClientRect()`) after DOM writes in `tick()` caused forced synchronous layout reflows (`~211-244 ms`).
- **Decision:**
  1. **Minimalist Theme & Subtle Doodle (`dist/custom-theme.css`):** Set `--dsh-doodle-opacity: 0.06` with two-tone `#94a3b8` / `#b4befe` 26-icon doodle, removed neon glows and emoji chrome, applied host sans + `tabular-nums` typography, `6px`/`12px` radii, and `#agy-mascot-duo[data-state="sleeping"] * { animation: none !important; }`.
  2. **Real Window Basis, Circular Gauges & View Usage (`dist/hud-overlay.js` v3.0.0):** Purged `EFFECTIVE_COMPACT_LIMIT = 250000`, calibrated `16px`/`40px` circular SVG gauges and `#agy-context-card` to `windowSize`, added hover-preview + click-to-pin `#agy-ctx-popover` (`340px`, `Session` and on-demand `View Usage` tabs), and extended `summarizeFullSteps(steps, traj)` to inspect `traj.generatorMetadata[].plannerConfig.modelName` with bounded `modelV3Checked` backfill.
  3. **Unified Segmented Effort & Duo Mascots:** Replaced dual-style `<canvas>` slider with a pure-CSS segmented control (`.agy-effort-seg`) plus `Extra`/`Med` badge matching, and deployed `#agy-mascot-duo` (`42px` `#agy-astro-cat` + `24px` `#agy-cowork-buddy`, 30s sleep cutoff).
  4. **Read-Before-Write Tick Optimization:** Pre-read `computePopupVisible()` before DOM writes in `tick()`, skipped redundant `checkComposerWidth()` when `ResizeObserver` is attached, and eliminated duplicate synchronous `updateMiniPill()` calls when `cachedBase` is valid (dropping `lastTickDurationMs` from `~220 ms` to `1.5-1.8 ms`).
  5. **Packaging & Docs Sync:** Updated `scripts/cdp-injector.mjs`, repacked `resources/app.asar` via `install-native`, and synchronized all 9 documentation/skill files (`skills/agy-dsh-heal/SKILL.md` SHA-matched with global mirror).
- **Rationale:** Delivers a classy minimalist Operate UI with accurate `1M`/`200k`/`131k` context percentages, rich multi-session `View Usage` analytics, and verified sub-2ms tick performance.

### [ADR-024] Phase 6.1 Lexical Smooth Caret Precision & Expressive Duo Mascots Choreography
- **Context:** Post-Phase 6.0 live user testing uncovered two UX defects: (1) `.agy-smooth-caret` jumped to erratic/stale coordinates inside Antigravity's Lexical editor (`data-lexical-editor="true"`) on initial empty focus (`<p><br></p>`), after `Shift+Enter` (`<br>` elements where `range.getClientRects()` returns `[]`), on non-collapsed selections/blur fades, and on initial `(0,0)` frame paint before `step()` RAF ran; (2) `#agy-mascot-duo` (`42px`/`24px`) used subtle 2px shifts that were hard to perceive, rarely entered `thinking` because `isThinking` depended on finished-step `thinkingTokens`, and did not enter a distinct curled deep-sleep pose (`idle`) or show distinct above-mascot buffering (`thinking`) and cheerful coworking play (`working`).
- **Decision:**
  1. **Lexical Post-Commit Caret Resolver (`dist/hud-overlay.js`, `dist/custom-theme.css`):** Coalesce measurements into a single post-commit `requestAnimationFrame` on `selectionchange`, `input`, `keydown`, `keyup`, `click`, `mouseup`, `focus`, and `scroll`. Resolve collapsed ranges across Text spans (`range.getClientRects()` + character sub-ranges), Element nodes (`<p>`, `<br>`, `<br data-lexical-managed-linebreak="true">`, `prev === 'BR'`, first/last leaf), and inline chips. Snap position via `applyCaretDOM()` before revealing (`data-visible="true"`), clamp within `editor.getBoundingClientRect()`, and hide instantaneously (`data-visible="false"`, `visibility: hidden`, `transition: none`) when selection is non-collapsed or editor blurs.
  2. **Expressive Multi-Part Duo Mascots (`48px` + `28px`), Neutral `resting` Bridge & Zero-Reflow Morph:** Upgrade `#agy-astro-cat` to `48px` and `#agy-cowork-buddy` to `28px` (`top: -46px; right: 14px; gap: 6px;`) with separate SVG groups and `.mascot-stage-fx`: introduce a neutral upright breathing/staying state (`resting`: `agyStayBreath` `2.8s`) via `requestMascotTransition()` between EVERY cross-state shift (`MASCOT_BRIDGE_MS`: `wake 750ms`, `pokeWake 450ms`, `switch 850ms`, `windDown 1750ms`), keeping `MASCOT_MIN_DWELL_MS = 1200` hysteresis, `360ms-480ms` FX crossfades, `520ms` async `requestAnimationFrame` `.agy-pose-morph`, calm keyframe cadences (`1.15s-4.8s`), `plannerResponse` + `status === 2` detection, and `animation: none !important; transition: none !important;` at `30000 ms` (`sleeping`) or `document.hidden`.
  3. **100% 1:1 Live Visual Assets, Docs, Rules, Skills & Packaging:** Replace all 6 `docs/assets/` screenshots (`01`..`06`) with genuine 1:1 live Antigravity 2.0 captures (including Home `.agy-home` and live `#agy-effort-popover`), update offline `tools/showcase-preview.html` sandbox, `plugin.json` (`3.0.0`), root `SKILL.md`, `rules/AGENTS.md`, `skills/agy-dsh-heal/SKILL.md` (SHA-synced `326217313654` with global mirror), `README.md`, and `docs/01`..`04`; repack `resources/app.asar` via `install-native`.
- **Rationale:** Eliminates jarring mascot cuts with natural breathing interludes, maintains sub-pixel (`<= 0.04px`) Lexical caret accuracy, delivers authentic 1:1 visuals and end-to-end documentation, and achieves `0.9 ms` tick time with `0%` sleeping compute.

### [ADR-025] Post-Update Self-Healing Hardening (`v2.36.0`), Early CDP Switch, & Canonical Plugin Skill (2026-12-01)
- **Status:** Accepted
- **Context:** After Antigravity auto-updated to `v2.36.0`, `resources/app.asar` reverted to stock and three weaknesses prevented automatic silent healing: (1) `dist/main.js` executes `removeStaleActivePortFile()` on startup unless `--remote-debugging-port` is present before that line; (2) `cmdInstallNative()` relied on slow `npx -y @electron/asar` twice inside a 30s watchdog without `EBUSY` staging; (3) `session-start-hook.mjs` discarded all output via `stdio: 'ignore'` with zero telemetry, and a stale copy of `agy-dsh-heal` existed in global `~/.gemini/config/skills/`.
- **Decision:**
  1. **Early CDP Port Switch (`injectEarlyCdpSwitch`):** Inject `app.commandLine.appendSwitch('remote-debugging-port', '0')` immediately after `require("electron")` in `dist/main.js` (above `removeStaleActivePortFile()`), and validate both `CDP_SWITCH_MARKER_START` and `NATIVE_PATCH_MARKER` in `isAsarPatched()` while guarding `app.asar.backup` updates with `hasAnyDshPatch()`.
  2. **Local `@electron/asar` Resolution & Atomic Staging:** Resolve `@electron/asar` directly via `resolveAsarModule()` (no `npx -y` network stall), extend heavy CLI watchdog to `90000 ms`, pack into `.dsh-stage/`, and copy atomically to `app.asar` with `app.asar.staged` + `scripts/apply-staged-asar.cmd` fallback on Windows `EBUSY`/`EPERM` (always cleaning `app-extract-tmp` in `finally`).
  3. **Rotating Diagnostics Log & Single Plugin Skill:** Write timestamped recovery events to `logs/self-heal.log` (capped/rotated at 64 KB) from both `session-start-hook.mjs` and `cdp-injector.mjs`, and remove the duplicate global `~/.gemini/config/skills/agy-dsh-heal/` folder so the plugin-bundled `skills/agy-dsh-heal/SKILL.md` is the sole active copy.
- **Rationale:** Ensures Antigravity `v2.36.0` updates recover deterministically on next `SessionStart` or single-door `self-heal`, eliminates silent failures and duplicate skill entries, and keeps cold-boot CDP availability intact after restart.

### [ADR-026] Phase 6.2 End-to-End Audit: Function-First Patching, Enum-Mapped Per-Step Pricing, Perf Optimization, & Articulated Nova/Bit Mascots (v3.1.0) (2026-12-06)
- **Status:** Accepted
- **Context:** A 100% end-to-end live audit on Antigravity `v2.36.0` exposed critical hazards across update safety, pricing math, runtime performance, and mascot clarity: (1) `cmdSelfHeal` could overwrite a newly updated `app.asar` with an older `app.asar.staged`; (2) `asarPackDir` hardcoded `unpackDir: 'node_modules/chrome-devtools-mcp'` instead of preserving upstream unpacked modules dynamically; (3) `dist/main.js` hijacked native `Menu.setApplicationMenu` & `Ctrl+=/-/0` shortcuts (fighting Antigravity v2.36.0's built-in `storageManager` zoom persistence) and injected duplicate CSS via `contents.insertCSS()`; (4) `modelUsage.responseModel` is absent in `v2.36.0` (uses numeric enum `modelUsage.model`), `Gemini 4 Neon`/`Carbon` were lumped into `Gemini 4 Hydrogen`, Claude 5.5 was hardcoded as `4.6`, and multi-model/`>200k` tiered session costs were inaccurate; (5) CSS `body *` universal selector, per-frame `rootObs` `getBoundingClientRect` reflows, unfocused caret RAFs, and per-tick `localStorage.setItem` degraded efficiency; (6) the `24×24`/`16×16` dark-pixel mascots had unclear silhouettes and snapped abruptly due to destructive `innerHTML` swaps on every pose change.
- **Decision:**
  1. **Function-First Update-Safe Patching (`scripts/cdp-injector.mjs`, `v3.1.0-function-first`):** Dynamically discover unpacked directories from `asar.getRawHeader(sourceAsar)`, enforce a 100% stock file & unpacked post-pack integrity gate before swapping, lock `app.asar.staged` with `app.asar.staged.meta.json` (version + SHA-256) so stale staged archives are discarded on update, remove Menu/Zoom hijacks completely, inject a single idempotent `<style id="agy-dsh-theme-css">` respecting Light Mode, remove stale root snapshots (`main.js`, `preload.js`, `utils.js`), and harden `mcp/dsh-core-server.mjs` tool name validation.
  2. **Exact Enum-Mapped Per-Step Pricing & Session Runway (`dist/hud-overlay.js` v3.1.0):** Build live `clientModelConfigs` enum/ID maps (`u.model -> modelId`), resolve all 20 live models accurately (`Gemini 4 Neon/Carbon/Hydrogen`, `Orchestrator`, `Claude 5.5`), accumulate per-step multi-model costs with `>200k` prompt tiering (`byModel`, `exactActual`, `exactSaved`), expose auditable `Pricing Basis`, `Est. Runway` (`~N turns left · ~$X/turn`), and matched Quota Pool name in `#agy-ctx-popover`.
  3. **Runtime Performance Hygiene (`dist/custom-theme.css`, `dist/hud-overlay.js`):** Remove `body *`, scope chrome/prose CSS safely, debounce `rootObs` (`150ms`) with zero-candidate short-circuit in `computePopupVisible()`, cache composer editor focus in Smooth Caret (`0` RAFs outside composer), and debounce `localStorage` persistence (`2000ms` + unload/visibility flush).
  4. **Articulated Single-DOM Vector Mascots (Nova Astro-Cat `52px` & Bit Mini-Bot `34px`):** Mount one crisp, unmistakable high-contrast vector rig per character ONCE (zero `innerHTML` swaps) with continuous CSS-transitioned postures (`440ms-480ms`), crossfading expression layers, natural eye-blink, refined `resting` bridge (`wake 420ms`, `pokeWake 300ms`, `switch 520ms`, `windDown 1100ms`), and strict 30s zero-compute `sleeping` cutoff (`will-change: auto !important; animation: none !important;`).
- **Rationale:** Guarantees upstream Antigravity features are never broken or downgraded across updates, cuts idle tick to `0.8 ms`, makes every cost/runway metric mathematically verifiable, and delivers iconic, fluid cowork companions.

### [ADR-027] Phase 6.2 Hotfix: TDZ-Safe Cold-Boot Teardown, WCV Three-Layer Browser-Hole Preservation, & Strict Hub-Only Isolation (v3.1.1) (2026-12-06)
- **Status:** Accepted
- **Context:** After restarting Antigravity on a fresh LS loopback port (`https://127.0.0.1:30354`), two severe production failures occurred: (1) `dist/hud-overlay.js` vanished completely because `let totalsList = readTotals()` triggered `writeTotals()` during cookie-to-localStorage migration before `totalsList` exited Temporal Dead Zone (`ReferenceError`), leaving a broken `window.__AGY_DSH_HARNESS__` whose `disconnectAll()` then crashed every subsequent `SessionStart` `self-heal` (`ReferenceError: Cannot access 'composerResizeObserver' before initialization`) while `cdp-injector.mjs` failed to surface `status === 'error'`/`exceptionDetails`; (2) embedded browser testing rendered solid blank black (`#111113`) because `dist/custom-theme.css` forced `html, body, .agy-sheet { background-color: #111113 !important }` over Antigravity `v2.36.0`'s 3-layer `WebContentsView` (`WCV_THREE_LAYER_STACK`) transparent hole (`body[data-has-browser-hole="true"]` & `.agy-sheet[data-sheet-inset]`), and both `dist/main.js` and `cdp-injector.mjs` lacked strict Hub-DOM/non-webview isolation.
- **Decision:**
  1. **TDZ-Safe Hoisting & Fault-Tolerant Teardown (`dist/hud-overlay.js` v3.1.1):** Hoist mutable references (`totalsList`, `composerResizeObserver`, `pillBarEl`, `ctxPopoverEl`, etc.) prior to `harness` declaration, wrap previous `window.__AGY_DSH_HARNESS__.disconnectAll()` in `try/catch` with `delete` fallback, guard `getDiagnostics()`, and enforce a strict Antigravity Hub DOM check before executing.
  2. **WCV Three-Layer Browser-Hole Preservation (`dist/custom-theme.css`):** Scope opaque `html`/`body`/`.agy-sheet` backgrounds strictly away from `[data-has-browser-hole="true"]`, `[data-has-drawer-browser-hole="true"]`, `[data-sheet-inset]`, and `.browser-hole-ancestor`, explicitly preserving `background-color: transparent !important` so the native Chromium `browserWcv` layer underneath renders unobstructed.
  3. **Strict Hub-Only Isolation & Loud Error Surfacing (`scripts/cdp-injector.mjs`, `v3.1.1-browser-safe`):** Exclude `webview`, `plugin://`, `about:`, `chrome://`, `file://` targets, enforce Hub DOM verification inside `dist/main.js` (`dom-ready` + `did-finish-load` fallback) and `buildApplyExpression`, and surface `Runtime.evaluate` `exceptionDetails` / `status === 'error'` explicitly instead of falsely logging success.
- **Rationale:** Guarantees cold-boot resilience on fresh loopback ports, prevents AGY-DSH CSS/JS from ever occluding or contaminating Antigravity's embedded browser testing pane or user localhost apps, and ensures `self-heal` never silently masks runtime exceptions.

### [ADR-028] Phase 6.2 Hotfix: JSON-Serialized Main-Process Injector & Pre-Pack `vm.Script` Syntax Gate (v3.1.2) (2026-12-07)
- **Status:** Accepted
- **Context:** Commit `2ecabde` (`v3.1.1`) introduced a Hub-only DOM guard inside `patchSnippet` in `scripts/cdp-injector.mjs` using `\"sidebar-content\"` and `\"autoscroll-viewport\"` inside a JavaScript template literal. Template-literal parsing unescaped `\"` into literal unescaped `"` inside `const cssInjector = "..."` in the emitted `dist/main.js` inside `resources/app.asar`. Because Antigravity Desktop was already running with the previous `main.js` in memory during repack, the bug went unnoticed until the next cold start, when Electron's CommonJS loader immediately threw `SyntaxError: Unexpected identifier 'sidebar'` at `app.asar/dist/main.js:947` and prevented the desktop app from launching.
- **Decision:**
  1. **Zero-Manual-Escaping Serialization (`scripts/cdp-injector.mjs`):** Construct `cssInjectorPrefix` and `cssInjectorSuffix` as standalone JS strings (aligned with `.surface-composer-card`) and embed them into `patchSnippet` via `${JSON.stringify(cssInjectorPrefix)}` and `${JSON.stringify(cssInjectorSuffix)}`, eliminating nested template-literal quote escaping permanently.
  2. **Mechanical Pre-Pack Syntax Gate (`assertValidJsSyntax` via `node:vm`):** Before calling `asarPackDir()`, compile every patched output (`dist/main.js` and `dist/utils.js` inside a CJS wrapper matching Node `Module._compile`, plus `dist/agy-dsh-bundle.js` and the runtime `cssInjector` expression) with `new vm.Script(...)`. Abort repacking immediately on any syntax error so a broken `app.asar` can never be written or staged.
  3. **Patch Revision Bump (`v3.1.2-browser-safe`):** Increment `NATIVE_PATCH_REVISION` and `plugin.json` to `3.1.2` so `isAsarPatched()` and `self-heal` automatically detect and repair any `v3.1.1-browser-safe` `app.asar`.
- **Rationale:** Promotes code-generation safety from manual inspection to an automated Layer 1/2 mechanical build gate, making Main Process syntax crashes structurally impossible to ship into `app.asar`.

<!-- [ADR_INSERTION_ANCHOR]: Insert all new [ADR-XXX] entries strictly ABOVE this line! -->
---

## Negative Knowledge (Failed Attempts & False Paths)
<!-- Mandatory: Never delete previous failure entries. Append new [FAIL-XXX] entries at the bottom of this section. -->
<!-- Add [ACTIVE_WARNING] to heading if this trap is critical for ongoing work -->

### [FAIL-001][ACTIVE_WARNING] Renderer Preload Script Node.js Native Require in Sandboxed BrowserWindow
- **Hypothesis:** Expected `require('fs')` and `require('path')` inside `dist/preload.js` in `app.asar` to read live theme and HUD scripts on startup.
- **Observed Result:** Preload script threw `MODULE_NOT_FOUND: Cannot find module 'fs'` and failed silently on cold boot.
- **Root Cause:** Antigravity configures windows with `contextIsolation: true` and `nodeIntegration: false`, sandboxing renderer preloads so only `require('electron')` is exposed.
- **Takeaway for Next Agent:** NEVER attempt `require('fs')` or `require('path')` inside renderer `preload.js`; inject from Electron Main Process (`dist/main.js`) using `electron.app.on('web-contents-created')` and `contents.insertCSS()` / `contents.executeJavaScript()`.

### [FAIL-002][RESOLVED: ADR-026] Unpacked resources/app Folder Ignored by Antigravity.exe on Windows
- **Hypothesis:** Expected unpacked `resources/app` directory to override `resources/app.asar` on application cold start.
- **Observed Result:** `Antigravity.exe` cold restart completely ignored `resources/app` and loaded stock theme from `app.asar`.
- **Root Cause:** `Antigravity.exe` is explicitly launched with `--app-path=".../resources/app.asar"`, which instructs Chromium to strictly bypass any unpacked `resources/app` directory.
- **Takeaway for Next Agent:** DO NOT rely on unpacking to `resources/app` for native persistence on Windows; pack patched Main Process files directly into `app.asar` using `@electron/asar pack` with `--unpack-dir "node_modules/chrome-devtools-mcp"`.
- **Resolution (2026-12-06):** Direct ASAR repacking with dynamic unpackDir and 100% integrity gate permanently enforced (Ref: ADR-026)

### [FAIL-003] Relying on hooks.json (SessionStart) for Window Startup Cold Boot
- **Hypothesis:** Expected `SessionStart` hook to fire when Antigravity application opens.
- **Observed Result:** Window opened with default styling; hook was never called upon window startup.
- **Root Cause:** Antigravity plugin hooks are managed by the Language Server (LS) during agent conversation turns, not during Electron window startup.
- **Takeaway for Next Agent:** Use `hooks.json` only for turn/session lifecycle fallbacks, never for window cold-boot styling.

### [FAIL-004] Indiscriminate disconnectAll() Purging Injected Theme Stylesheet
- **Hypothesis:** Expected `disconnectAll()` in HUD overlay to only tear down DOM HUD elements upon hot reload.
- **Observed Result:** `themeApplied` unexpectedly returned `false` after HUD injection.
- **Root Cause:** `document.querySelectorAll('[data-dsh-injected="true"]').forEach(el => el.remove())` swept away `#agy-dsh-theme-css` because it also bore the `data-dsh-injected="true"` marker.
- **Takeaway for Next Agent:** Explicitly guard `if (el.id !== 'agy-dsh-theme-css') el.remove()` inside `disconnectAll()`, and apply theme CSS after HUD initialization.

### [FAIL-005][RESOLVED: ADR-026] Inline Embedding of Complex Popovers Inside Flex Pills & Stray CSS Braces
- **Hypothesis:** Expected `.pill-popover` embedded directly inside `#agy-mini-context-pill` to show/hide solely via CSS `:hover`.
- **Observed Result:** A stray closing brace `}` at line 350 in `dist/custom-theme.css` broke the Chromium CSS parser, causing all subsequent styles (including `.pill-popover` rules) to be dropped. The popover rendered as an unstyled inline block that forced open the pill and overflowed into the chat input area.
- **Root Cause:** Embedding floating popover markup directly inside inline flex pill elements creates tight DOM coupling; any stylesheet loading failure exposes unstyled content directly into the host layout. Furthermore, unescaped raw characters or unbalanced braces in CSS break Chromium parsing silently.
- **Takeaway for Next Agent:** Always decouple floating tooltips and popovers into standalone elements attached to `document.body` with hard inline fallback `position: fixed; display: none;`. Manage visibility explicitly via `mouseenter`/`mouseleave` event listeners, and rigorously test CSS curly brace parity (`openBraces === 0`).
- **Resolution (2026-12-06):** Decoupled body popovers and CSS brace parity permanently enforced (Ref: ADR-026)

### [FAIL-006][RESOLVED: ADR-026] Direct Element Click Listeners Inside React Composer Swallowed by Host Tree
- **Hypothesis:** Expected direct `eventsPillEl.addEventListener('click', handler)` and `creatorPillEl.addEventListener('click', handler)` to fire reliably when clicked by users.
- **Observed Result:** Clicking `≡ Events` or `🎨 Creator` inside `#agy-dsh-pill-bar` produced no response; the audit log and theme tuner drawer failed to open.
- **Root Cause:** Antigravity's React composer component hierarchy intercepts bubbling click events through synthetic event wrappers and pointer-events layering inside `.surface-composer-card`. Furthermore, dynamic re-rendering of pill content (`innerHTML = ...`) replaces child span nodes, breaking event propagation if listeners rely on standard bubble phase.
- **Takeaway for Next Agent:** NEVER rely solely on direct element-level bubble event listeners for buttons mounted inside host React cards; always bind a capture-phase listener at the `document` level (`document.addEventListener('click', handler, true)`), check `e.target.closest(selector)`, and guarantee container mounting before state changes.
- **Resolution (2026-12-06):** Capture-phase document delegation permanently enforced (Ref: ADR-026)

### [FAIL-007][RESOLVED: ADR-026] Inline Transform Sticking Over CSS Classes & Solid Child Wrapper Occlusion
- **Hypothesis:** Expected adding `.classList.add('open')` to `#agy-events-drawer` to slide the drawer into view based on stylesheet `#agy-events-drawer.open { transform: translateX(0); }`.
- **Observed Result:** CDP evaluation confirmed `classList.contains('open') === true`, but the drawer remained physically off-screen (`x >= window.innerWidth`). On the Home screen, the cosmic doodle pseudo-element was rendered in DOM but obscured behind child wrapper `<div>` backgrounds.
- **Root Cause:**
  1. Inline style `transform: translateX(100%)` assigned during element creation had higher specificity than class selector `#agy-events-drawer.open`, blocking the drawer from sliding into view.
  2. Chromium subpixel geometry on fractional display scaling causes `rect.right` to report up to `window.innerWidth + 1px`.
  3. Solid child wrapper `<div>` backgrounds (`#111113`) inside `.agy-sheet` sat above the pseudo-element in stacking order.
- **Takeaway for Next Agent:**
  1. Always set inline `style.cssText` directly in JavaScript upon opening/closing animated drawers.
  2. Never assert drawer visibility solely by checking CSS classes; always measure physical viewport coordinates via `getBoundingClientRect()`.
  3. Force intermediate child wrappers in themed canvas sheets to `background-color: transparent !important` and set pseudo-element doodles to `z-index: 1 !important; pointer-events: none !important;`.
- **Resolution (2026-12-06):** Transparent Home wrappers and inline popover positioning permanently enforced (Ref: ADR-026)

### [FAIL-008][RESOLVED: ADR-026] Heuristic DOM Text & Token Delta Scanning for Context Compaction
- **Hypothesis:** Expected checking `innerText` for `"Compacting"` and detecting sudden token drops (>25% from >=140k tokens) to reliably detect when Antigravity automatically compacts a conversation.
- **Observed Result:** Spurious compaction alerts triggered repeatedly (counting 6x-7x compactions with identical token counts like "dropped from 178.3k to 178.3k tokens").
- **Root Cause:** Historical chat bubbles containing the word "compacting" or "compaction" matched the regex `\bcompacting\b`, and React Fiber slice re-renders during active generation momentarily report varying slice token snapshots, falsely triggering compaction heuristics.
- **Takeaway for Next Agent:** NEVER use DOM text scanning or volatile slice delta heuristics for lifecycle state machines without direct, formal event hooks from the language server or agent runtime. Rely on deterministic state (such as direct token numbers against a static ceiling).
- **Resolution (2026-12-06):** Real per-model windowSize basis permanently replaced heuristic compaction scanning (Ref: ADR-026)
### [FAIL-009][ACTIVE_WARNING] Unfiltered MutationObserver Self-Triggering Loops & Plugin Daemon Accumulation
- **Hypothesis:** Expected MutationObserver on #root to only monitor host React SPA route transitions, and expected background MCP server definitions in plugin.json to idle quietly.
- **Observed Result:** Antigravity.exe consumed ~11.8% CPU and ~9.9% GPU continuously while sitting idle, and 8 zombie node.exe processes accumulated in the background.
- **Root Cause:**
  1. Calling DOM modification methods (setAttribute, textContent, innerHTML) unconditionally in tick() and mountPillBar() triggered MutationObserver on #root. The observer scheduled another tick via requestAnimationFrame, producing an infinite layout and paint feedback loop.
  2. Antigravity Language Server automatically spawns persistent daemons for any server declared under mcpServers in plugin.json, keeping orphan node processes running even when not utilized.
- **Takeaway for Next Agent:**
  1. ALWAYS filter out own-element mutations inside MutationObserver callbacks using if (m.target?.closest?.('[data-dsh-injected="true"]') || m.target?.id?.startsWith('agy-')) continue;.
  2. ALWAYS guard DOM writes with strict equality (if (el.textContent === nextVal) return;).
  3. NEVER configure unmanaged daemon servers in plugin.json mcpServers unless mandatory; rely on zero-daemon native app.asar hooks and lightweight CLI invocations with hard watchdog exits.

### [FAIL-010][ACTIVE_WARNING] Antigravity Protobuf Step Status 3 (DONE), Benign Errors, & Hidden 0x0 Listbox
- **Hypothesis:** Expected `slice.lastStepError` truthiness or `lastStep.status === 3` to indicate active errors, and `[role="listbox"]` presence to indicate an open popup menu.
- **Observed Result:** Astro Cat Buddy locked permanently into `error` state on every completed turn and hid itself on every render (`width: 0, height: 0`).
- **Root Cause:** In Antigravity's `CortexStepStatus` enum, `1`/`2` are active/running and `3` is `DONE` (completed), `slice.lastStepError` can retain a recovered `{ isBenign: true }` object, and Antigravity mounts a permanent hidden `0x0` `<div role="listbox">` in the DOM.
- **Takeaway for Next Agent:** Check `lastStep?.error` (not `status === 3`), ignore `lastStepError.isBenign === true` unless `lastStepType === 'CORTEX_STEP_TYPE_ERROR_MESSAGE'`, and filter popups by physical bounding box (`rect.width > 10 && rect.height > 10`).

### [FAIL-011][ACTIVE_WARNING] Antigravity v2.36.0 `removeStaleActivePortFile` CDP Removal, `npx` Watchdog Stall, & Duplicate Global Skill
- **Hypothesis:** Expected appending `NATIVE_PATCH_MARKER` at the bottom of `dist/main.js`, calling `npx -y @electron/asar` inside a 30s watchdog, and mirroring `agy-dsh-heal` into `~/.gemini/config/skills/` to keep self-healing seamless across updates.
- **Observed Result:** After Antigravity updated to `v2.36.0`, stock `dist/main.js` deleted `DevToolsActivePort` via `removeStaleActivePortFile`, `npx -y @electron/asar` took >10s per spawn risking 30s timeout, `stdio: 'ignore'` hid background outcomes, and two identical `agy-dsh-heal` skills showed up simultaneously in skill discovery.
- **Root Cause:** (1) `removeStaleActivePortFile` runs at module top initialization before bottom-of-file patches; (2) `npx -y` resolution latency + Windows `EBUSY` locks were unhandled; (3) Antigravity deduplicates skills only by identical resolved filesystem paths, so global `~/.gemini/config/skills/agy-dsh-heal` and plugin `skills/agy-dsh-heal` appeared twice.
- **Takeaway for Next Agent:** Always inject `--remote-debugging-port=0` right after `require("electron")`, resolve `@electron/asar` locally via `resolveAsarModule()` with `.dsh-stage/` / `app.asar.staged` atomic swap, log to `logs/self-heal.log`, and keep `agy-dsh-heal` solely inside plugin `skills/`.

### [FAIL-012][ACTIVE_WARNING] Unversioned `app.asar.staged` Downgrade Hazard, `modelUsage.responseModel` Absence, & Destructive Mascot `innerHTML` Swaps
- **Hypothesis:** Expected `app.asar.staged` to be safely reusable across `self-heal` runs, `modelUsage.responseModel` to identify per-step models, and SVG `innerHTML` replacement + `.agy-pose-morph` to look smooth across mascot states.
- **Observed Result:** (1) An unversioned `app.asar.staged` left from an older Antigravity build could overwrite a freshly updated `app.asar`; (2) `modelUsage.responseModel` is `undefined` in `v2.36.0` (only numeric `modelUsage.model` enum is populated), causing `Gemini 4 Neon`/`Carbon` to misclassify; (3) destroying `<svg>` via `innerHTML` reset CSS animations to frame 0 on every state switch, producing visibly stiff/jerky transitions.
- **Root Cause:** Missing source version/SHA-256 metadata on staged archives, protobuf schema evolution to numeric `ModelOrAlias` enum IDs, and DOM destruction breaking CSS transition interpolation.
- **Takeaway for Next Agent:** Always validate `app.asar.staged.meta.json` (`appVersion` + `sourceSha256`) before applying staged archives, resolve step models via `clientModelConfigs` `modelOrAlias.choice.value` enum map, and never replace mascot `<svg>` `innerHTML` during state transitions—mutate only `data-state` on a persistent articulated rig.

### [FAIL-013][ACTIVE_WARNING] Port-Change Cookie Migration TDZ Crash & WCV Three-Layer Browser-Hole Black-Screen Occlusion
- **Hypothesis:** Expected `let totalsList = readTotals()` to safely migrate legacy `agy-usage` cookies on fresh origins, and `html, body, .agy-sheet { background-color: #111113 !important }` to only theme the Hub UI.
- **Observed Result:** (1) On Antigravity restart (new LS port -> empty `localStorage`, shared `127.0.0.1` cookie), `readTotals()` called `writeTotals()` before `let totalsList` finished initializing, throwing a TDZ `ReferenceError` that left a poisoned `window.__AGY_DSH_HARNESS__` crashing every subsequent `self-heal`; (2) Antigravity `v2.36.0`'s embedded browser testing pane (`WCV_THREE_LAYER_STACK`) went solid blank black because `!important` `#111113` covered the transparent `body[data-has-browser-hole="true"]` / `.agy-sheet[data-sheet-inset]` punch-through hole.
- **Root Cause:** Unhoisted `let` bindings referenced inside functions called during initialization/teardown, missing error checks in `cmdApply()`, and opaque `!important` CSS overriding Antigravity's transparent `browser-hole` rules.
- **Takeaway for Next Agent:** Always hoist mutable HUD state refs above `harness`, wrap teardown in `try/catch`, NEVER apply opaque `!important` backgrounds to `html`, `body`, or `.agy-sheet` when `[data-has-browser-hole="true"]` or `[data-sheet-inset]` is present, NEVER target `type === 'webview'` in CDP/Main-Process injectors, and always inspect `evalRes.exceptionDetails` + `value.status === 'error'`.

### [FAIL-014][ACTIVE_WARNING] Template-Literal Unescaped Quotes in Emitted `dist/main.js` Causing Cold-Start Electron Crash
- **Hypothesis:** Expected writing `\"sidebar-content\"` inside a JS template literal (`patchSnippet`) in `scripts/cdp-injector.mjs` to emit escaped `\"` into `const cssInjector = "..."` inside `app.asar/dist/main.js`, and expected `node --check scripts/cdp-injector.mjs` + file-parity verification to catch broken repacks.
- **Observed Result:** Antigravity Desktop crashed immediately on the next cold start with `Uncaught Exception: SyntaxError: Unexpected identifier 'sidebar'` at `app.asar/dist/main.js:947`, leaving zombie `Antigravity.exe` processes in Task Manager.
- **Root Cause:** (1) JavaScript template literals consume single backslashes (`\"` -> `"`), emitting raw unescaped quotes into the generated double-quoted string literal in `dist/main.js`; (2) `node --check scripts/cdp-injector.mjs` only checks the patcher script itself, not the dynamically emitted JS written into `app.asar`; (3) testing only against an already-running Antigravity process hid the cold-start `main.js` parse failure.
- **Takeaway for Next Agent:** NEVER hand-escape nested JS strings inside template literals when generating `dist/main.js`—always serialize emitted string literals with `JSON.stringify()`. Always preserve and extend `assertValidJsSyntax()` (`node:vm` `Script` compilation of `dist/main.js`, `dist/utils.js`, `dist/agy-dsh-bundle.js`, and `cssInjector`) as a mandatory pre-pack gate in `cmdInstallNative()`.

### [ADR-029] Phase 6.3: Optimistic Redux Sync, Post-`/compact` Context, 1:1 Native Quota Parity, Caret/Mascot Lock & Gray Tabby Nova (v3.2.0)
- **Date:** 2026-12-07
- **Context:** Live user audit on Antigravity `v2.36.0` identified 6 UX/data defects: (1) orange `.agy-smooth-caret` dropping onto the `Context --` button on Home/session switches, (2) `#agy-mascot-duo` disappearing on Home/session switches and returning minutes later, (3) unwanted native hover tooltip and hover lift on mascots, (4) spinner circle clutter during thinking animation, (5) Context Window staying at `46%` (`477.1k`) right after `/compact`, and (6) custom Usage/Quota drifting behind Antigravity's native Usage and lagging behind model/turn changes.
- **Decision:**
  1. **Optimistic Redux Reactivity:** Subscribe directly to `harness.rootStore.subscribe(...)` (60ms coalesced) for `modelQuotaApi`, `modelSelection`, `trajectorySummaries`, `conversation`, and `userStatus`; prioritize live `rootStore.modelSelection` in `readModelName()` and trigger immediate `tick(true)` on `#agy-effort-popover` selection.
  2. **Post-`/compact` Optimistic Context:** Recognize completed `checkpoint` steps (`case === 'checkpoint' || type === 23`, `status === 3`) in `readUsage()` as compaction events, displaying `baseTokens + summaryOut` (`isCompacted: true`) immediately instead of the summarizer's pre-compact input (`477.1k`), and reset `avgGrowth` baseline at checkpoints in `summarizeFullSteps()`.
  3. **1:1 Native Account Quota Sync:** Compare `rootStore.modelQuotaApi.queries.all` vs fresh `retrieveUserQuotaSummary({})` (8s TTL + post-turn refresh + popover-open refresh) and render **all** account pools (`Gemini Models` + `Claude and GPT models`) in `View Usage` alongside active pool in `Session`, cleanly separating empirical native quota from local API-equivalent cost estimates.
  4. **Layout-Locked Caret & Instant Mascot Re-Attach:** Guard empty Lexical `<p><br></p>` offset-1 `+lh` jumps, enforce `document.hasFocus()` and `#agy-dsh-pill-bar` non-overlap bounds, resync caret on `mountPillBar()`/`composerResizeObserver`/`rootObserver`; extract `ensureMascotMounted()` and run it on `mountPillBar()`, `50ms` `rootObserver`, and `requestMascotTransition()` even when `curMode === next`.
  5. **Visual Polish:** Remove mascot `title` tooltip & `:hover` `translateY(-2px)` lift, remove `.mascot-buffer-spinner` (3 floating lavender dots only), and redesign `buildNovaCatRigSvg()` into a Gray Tabby Astro-Cat (`#a8aebc` coat, `#4e5463` forehead M, cheek/flank stripes, ringed tail).
- **Consequences:** All custom HUD panels update optimistically within ~60ms of state/route/model/compaction changes; zero caret drift onto `Context --`; zero mascot vanish on Home/session switch; `app.asar` repacked with `v3.2.0-optimistic` and `0.9 ms` tick duration.

### [FAIL-015] Checkpoint Summarizer Input Misread as Active Context & Detached Mascot Skipped on `curMode === next` (RESOLVED in v3.2.0)
- **Date:** 2026-12-07
- **Symptom:** (a) Immediately after `/compact`, Context HUD showed `46%` (`477.1k / 1M`) even though Antigravity had compacted the session to `39.6k` on the next turn; (b) Mascot vanished on Home / chat switches until minutes later; (c) Orange caret sat on the `Context --` button after opening Home or switching chats.
- **Root Cause:** (a) Antigravity records `/compact` as a `checkpoint` step (`type: 23`) whose `metadata.modelUsage.inputTokens` (`477,140`) is the *pre-compact* transcript fed to the summarizer; `readUsage()` blindly took the last step's `inputTokens`. (b) React unmounted/remounted `.surface-composer-card` on route switch; `requestMascotTransition()` returned early when `curMode === next` (`idle === idle`) without checking `astroCatState.el.isConnected`. (c) Empty Lexical `<p><br></p>` at offset `1` triggered `+lh` downward jump, and `#agy-dsh-pill-bar` (`32px`) insertion shifted the editor up without resyncing the `position: fixed` caret.
- **Takeaway for Next Agent:** Always treat `checkpoint` (`type: 23`) `modelUsage` as compaction-summarizer cost (counted in session totals, NOT active post-compact window), always verify `el.isConnected && el.parentElement === card` before any early return in mascot transitions, and always resync fixed-position carets on composer layout mutations while clamping strictly above `#agy-dsh-pill-bar`.
