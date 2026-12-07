---
name: agy-dsh-heal
description: Diagnose, restore, and verify AGY-DSH Harness (Function-First Matte Slate theme, subtle Home doodles, HUD micro-strip, exact per-step pricing & Est. Runway, View Usage, Quota, Segmented Effort Control, Cached-Focus Lexical Smooth Caret, and Articulated Nova Astro-Cat & Bit Mini-Bot Mascots) when Antigravity updates or reverts to default styling.
---

# AGY-DSH Self-Healing Protocol

This skill provides an automated, multi-tier diagnostic and self-healing procedure for **AGY-DSH Harness (Phase 6.3 / v3.2.0)** in Google Antigravity 2.0.

Use this skill whenever:
1. Google Antigravity completes an official application update and reverts to stock styling (`#001B4C` / `#131313`) or exhibits a cold-boot flash.
2. Any HUD component fails to mount or animate properly: `#agy-dsh-pill-bar`, `#agy-mini-context-pill`, `#agy-seal-pill`, `#agy-ctx-popover`, `#agy-effort-popover`, `.agy-smooth-caret`, or Articulated Duo Mascots (`#agy-mascot-duo`: `52px` Nova Astro-Cat `#agy-astro-cat` + `34px` Bit Mini-Bot `#agy-cowork-buddy`, `.mascot-stage-fx`).
3. Live DOM behavior drifts after an Antigravity UI/Lexical/Protobuf schema update (e.g., inaccurate Smooth Caret offsets, new model enum IDs, embedded WCV browser-hole occlusion, stuck mascot states, or missing `View Usage` model data).

---

## Automated End-to-End Lifecycle Self-Healing (Function-First & Browser-Safe)

1. **Cold Boot (Function-First & WCV Browser-Safe):** Patched `resources/app.asar` (`dist/main.js` + `dist/utils.js` + `app_storage.json`) injects early `app.commandLine.appendSwitch('remote-debugging-port', '0')` before `removeStaleActivePortFile` (preserving `DevToolsActivePort` in Antigravity `v2.36.0+`), sets `#111113` background only when not in Light Mode and not a webview popup, and loads a single idempotent `<style id="agy-dsh-theme-css">` + `dist/hud-overlay.js` **strictly on Antigravity Hub pages** (never on embedded browser `webview` targets or user `127.0.0.1` dev servers). CSS explicitly preserves `background-color: transparent !important` on `html`/`body`/`.agy-sheet[data-sheet-inset]` when `body[data-has-browser-hole="true"]` is active so Antigravity's 3-layer WCV Browser pane is never occluded. It **never** hijacks native Application Menu items or Antigravity's built-in Zoom persistence (`storageManager`).
2. **Update-Safe Dynamic Unpacking, Syntax Gate & Integrity Gate:** `cmdInstallNative()` dynamically reads `asar.getRawHeader(sourceAsar)` to preserve **every** upstream unpacked directory/native addon, validates patched JS (`dist/main.js`, `dist/utils.js`, `dist/agy-dsh-bundle.js`, and runtime `cssInjector`) with `node:vm` before repacking, verifies 100% stock file & unpacked parity before swapping `app.asar`, and tags any `EBUSY`-staged archive with `app.asar.staged.meta.json` (version + SHA-256) so `self-heal` discards stale staged files and **never** downgrades an updated Antigravity binary.
3. **Post-Update Hook:** When an official Antigravity update overwrites `app.asar`, `hooks.json` executes `scripts/session-start-hook.mjs` on `SessionStart`, spawning `node scripts/cdp-injector.mjs self-heal --silent` in the background (detached, unreferenced, `2500ms` hook watchdog, `90s` heavy CLI watchdog) and appending diagnostics to `logs/self-heal.log`. Because `SessionStart` runs on conversation turns rather than app startup, run manual `self-heal` if no new conversation started right after an update.

---

## The Single-Door Recovery Command

```powershell
node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" self-heal
```

### What `self-heal` Executes Under the Hood:
1. **Live CDP Injection:** Reads active debugging port from `DevToolsActivePort`, connects via WebSocket (skipping `devtools://` and `data:` targets), injects `dist/custom-theme.css`, and executes `dist/hud-overlay.js`.
2. **DOM Integrity Check:** Evaluates `themeApplied`, `miniPillActive`, `ctxRingActive`, `viewUsageReady`, `sealPillActive`, `mascotDuoActive`, `effortBadgeReady`, and `lastTickDurationMs`.
3. **Native ASAR Patch Verification:** Scans `resources/app.asar` for the `AGY-DSH` native loader marker. If missing:
   - Refreshes `app.asar.backup` with the newly installed stock binary (preventing downgrade mismatch).
   - Extracts `app.asar`, patches `dist/main.js` and `dist/utils.js`, updates `app_storage.json`, and repacks directly using `@electron/asar`.

---

## 3-Tier Diagnostic & Recovery Protocol

### Tier 1: Post-Update Binary Overwrite Recovery (Most Common)
- **Symptom:** Antigravity updated in background; UI shows stock blue styling or lacks HUD controls after restart.
- **Cause:** Official Antigravity updater replaced `resources/app.asar` with fresh unpatched binaries.
- **Action:**
  1. Run `node scripts/cdp-injector.mjs self-heal`.
  2. Verify output confirms `Native app.asar Patch: VERIFIED` and `Live Theme Applied: YES`.
  3. Run `node scripts/cdp-injector.mjs status` and `node scripts/cdp-injector.mjs benchmark` to confirm healthy injection, heap, and `< 5 ms` idle tick duration.

### Tier 2: DOM, Lexical Caret, & Mascot Selector Drift Diagnostics
- **Symptom:** Native patch is `INSTALLED`, but a component misaligns, stops animating, or misses click handlers.
- **Cause:** Upstream Antigravity update altered React component hierarchy, Lexical editor structure, store fields, or CSS classes.
- **Action:**
  1. Check active status and diagnostics (`window.__AGY_DSH_HARNESS__.getDiagnostics()`):
     ```powershell
     node scripts/cdp-injector.mjs status
     ```
  2. Cross-check failing surfaces against `docs/04-DOM-AND-PORT-REGISTRY.md`:
     - Composer micro-strip & Duo Mascots host: `.surface-composer-card`
     - Duo Mascots & Stage FX: `#agy-mascot-duo` (`52px` Gray Tabby `#agy-astro-cat` + `34px` `#agy-cowork-buddy`, dots-only `.mascot-buffer` with 3 `.mascot-buffer-dot` elements and zero spinner ring, grounded hover with no `title` tooltip, `.mascot-play-orb`, `.mascot-zzz-wrap`, `ensureMascotMounted()` re-attachment on Home/session switches, plus neutral `resting` transition bridge); verify `trajectorySummaries.summaries[convId].status === 2` (`RUNNING`) and `lastStep.step.case === 'plannerResponse'`.
     - Lexical Smooth Caret: `.surface-composer-card [contenteditable="true"]` (`data-lexical-editor="true"`), `.agy-smooth-caret` (`data-visible="true|false"`), `.agy-smooth-caret-host`.
     - Viewport & Transcript Store: `[data-testid="autoscroll-viewport"]`, `memoizedProps.trajectorySlice`.
     - Home Doodle Canvas: `.agy-home` and `.agy-sheet:has(.agy-home)`.
     - Model Selector & Effort Control: `[data-testid="model-selector-trigger"]`, `.agy-effort-badge`, `#agy-effort-popover`.
     - Context & Usage Popover: `#agy-ctx-popover` (`[data-pop-tab="session"]`, `[data-pop-tab="usage"]`).
  3. Update `dist/hud-overlay.js` / `dist/custom-theme.css`, repack (`node scripts/cdp-injector.mjs install-native`), run `node scripts/cdp-injector.mjs apply`, and document changes in `docs/04-DOM-AND-PORT-REGISTRY.md`.

### Tier 3: Emergency Safe Rollback (Panic & Uninstall)
- **Symptom:** Unrecoverable UI conflict or clean-baseline debugging needed.
- **Action:**
  1. Clear live DOM immediately (removes injected styles, listeners, caret, popovers, and mascots without closing windows):
     ```powershell
     node scripts/cdp-injector.mjs panic-remove
     ```
  2. Restore original stock `resources/app.asar` from backup:
     ```powershell
     node scripts/cdp-injector.mjs uninstall-native
     ```
  3. Confirm clean stock status:
     ```powershell
     node scripts/cdp-injector.mjs status
     ```

---

## Critical Guardrails & Negative Knowledge

Strictly adhere to `.handoff/DECISIONS.md` (`FAIL-001`..`FAIL-014`) and architectural ADRs (`ADR-001`..`ADR-028`):

1. **FAIL-001 (Renderer Preload Sandbox):** Never use `require('fs')` or `require('path')` inside `dist/preload.js`. Inject from Main Process (`dist/main.js`) via `web-contents-created` and `contents.insertCSS()` / `contents.executeJavaScript()`.
2. **FAIL-002 (Unpacked Directory Bypass):** Never unpack to `resources/app`; `Antigravity.exe` launches with `--app-path=".../resources/app.asar"`. Always repack `app.asar`.
3. **FAIL-003 (SessionStart Timing):** Hooks fire during LS conversation turns, not window creation. Native cold-boot relies on Main Process `app.asar`.
4. **FAIL-004 (Stylesheet Preservation):** Guard `disconnectAll()` so hot reloads cleanly reset runtime state while preserving injected theme consistency.
5. **FAIL-005 (Decoupled Popovers):** Mount floating popovers (`#agy-ctx-popover`, `#agy-effort-popover`) on `document.body` (`position: fixed`), never inside clipped flex pills.
6. **FAIL-006 (Capture-Phase Click Delegation):** Bind HUD clicks in capture phase (`document.addEventListener('click', handler, true)`) above React handlers.
7. **FAIL-007 (Transparent Home Wrappers):** Keep `.agy-sheet:has(.agy-home)` wrappers transparent so `.agy-home::before` (`~6%` two-tone doodle) stays visible.
8. **FAIL-008 (Real-Window Context Metering):** Never scan DOM for `"Compacting"`; compute gauges strictly against true model `windowSize` (`1M`, `200k`, `131k`, `272k`).
9. **FAIL-009 (Zero-Idle Compute & Dwell Stability):** Filter internal mutations (`data-dsh-injected="true"`), enforce Read-Before-Write in `tick()`, avoid forced synchronous layout reflows (`offsetWidth`), route mascot transitions through `resting` (`MASCOT_BRIDGE_MS`, `MASCOT_MIN_DWELL_MS = 1200`), stop smooth-caret RAF on settle/blur, and force `animation: none !important; transition: none !important;` on `#agy-mascot-duo` after 30s idle (`sleeping`).
10. **FAIL-010 (Step Status 3, Benign Errors, & Hidden Popups):** Distinguish `CortexStepStatus = 3` (`DONE`) from `lastStep.error`, ignore `lastStepError.isBenign === true` unless error step active, and ignore zero-dimension `role="listbox"` elements (`rect.width > 10 && rect.height > 10`).
11. **FAIL-011 (v2.36.0 `removeStaleActivePortFile`, `npx` Stall, & Duplicate Skill):** Inject `remote-debugging-port=0` immediately after `require("electron")` before `removeStaleActivePortFile`, resolve `@electron/asar` locally, stage `app.asar.staged` on Windows `EBUSY`, log to `logs/self-heal.log`, and keep `agy-dsh-heal` strictly inside plugin `skills/` (no duplicate copy under `~/.gemini/config/skills/`).
