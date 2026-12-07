# AGY-DSH Harness Operating Rules

## Overview
This environment is enhanced with **AGY-DSH Harness (Phase 6.3 / v3.2.0)** for Google Antigravity 2.0:
- **Function-First Matte Dark Theme & WCV Browser-Hole Preservation:** Light-Mode-safe `#111113` Matte Dark UI (zero `body *` universal selectors, scoped chrome/prose overrides, and explicit `transparent !important` preservation for Antigravity's 3-layer WCV Browser hole `body[data-has-browser-hole="true"]` / `.agy-sheet[data-sheet-inset]`) with subtle two-tone slate-lavender (`~6%` opacity) 26-icon cosmic doodle canvas on Home (`dist/custom-theme.css`).
- **Optimistic Context Micro-Strip & Dual-Tab Popover:** `#agy-dsh-pill-bar` (`16px` `#agy-mini-context-pill` circular SVG ring + 1-Click `#agy-seal-pill` auto-send) driven reactively by `rootStore.subscribe(...)`, live `modelSelection` priority, post-`/compact` checkpoint optimistic context drop (`isCompacted`), real per-model limits (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex), plus hover-preview / click-to-pin `#agy-ctx-popover` with `Session` (`40px` ring, enum-mapped per-step API-equiv cost with `>200k` context tiering, `Pricing Basis`, post-compact `Est. Runway`, live active 5h/Weekly Quota Pool) and `View Usage` displaying 1:1 native Live Account Quota pools (`Gemini Models` + `Claude and GPT models`) alongside local API-equivalent session analytics.
- **Effort Control & Layout-Locked Lexical Smooth Caret:** Unified CSS Segmented Thinking Effort Control (`#agy-effort-popover`, instant optimistic `tick(true)` on click, includes `Extra` -> `XHigh`) and Layout-Locked post-commit RAF Smooth Caret (`.agy-smooth-caret` guarded against empty `<p><br></p>` `+lh` jumps, `#agy-dsh-pill-bar` overlap, unfocused/blurred windows, and composer shifts with 0 RAFs outside composer).
- **Articulated Duo Cowork Mascots (`#agy-mascot-duo`):** Persistent single-DOM vector rigs for **Gray Tabby Nova (Astro-Cat, `52px`, forehead M + mackerel stripes + ringed tail)** + **Bit (Mini-Bot, `34px`)** with instant `ensureMascotMounted()` re-attachment on Home/session switches, grounded hover (zero lift, zero native `title` tooltip), dots-only thinking animation (3 floating lavender dots, zero spinner ring), smooth GPU-transitioned postures (`440ms-480ms`) & crossfading eye/visor layers, `1100ms` active dwell hysteresis, neutral `resting` interlude, and 30-second zero-compute cutoff (`sleeping`, `animation: none !important; will-change: auto !important;`).
- **Update-Safe Cold-Boot Persistence:** Native Main Process loader repacked into `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`) with dynamic `unpackDir` discovery, pre-pack `vm.Script` JS syntax gate (`dist/main.js`, `dist/utils.js`, `dist/agy-dsh-bundle.js`, `cssInjector`), 100% stock file/unpacked integrity gate, single idempotent `<style id="agy-dsh-theme-css">` injection, version/SHA-256-locked `app.asar.staged.meta.json`, zero native menu/zoom hijacks, and zero background daemons.

## End-to-End System Flow & File Map
1. **Cold Boot:** Antigravity `resources/app.asar` (`dist/main.js` + `dist/utils.js`, always patched surgically from installed stock binary) enables early `--remote-debugging-port=0` before `removeStaleActivePortFile`, paints `#111113` only when not in Light Mode, leaves Antigravity's native Menu & Zoom persistence 100% untouched, and injects idempotent `#agy-dsh-theme-css` + `dist/hud-overlay.js` on `dom-ready`.
2. **Live Runtime (`dist/hud-overlay.js`):** Hooks React Fiber & `rootStore`, builds live `clientModelConfigs` enum maps, renders `#agy-dsh-pill-bar`, `#agy-ctx-popover`, `#agy-effort-popover`, `.agy-smooth-caret`, and articulated `#agy-mascot-duo`, enforcing Read-Before-Write `tick()`, `150ms`-debounced `rootObserver`, `2000ms`-debounced `localStorage` writes, and zero-idle compute.
3. **Update Self-Healing:** `hooks.json` runs `scripts/session-start-hook.mjs` on `SessionStart` -> detached `node scripts/cdp-injector.mjs self-heal --silent` (2500ms hook watchdog, 90s heavy CLI watchdog) -> resolves local `@electron/asar` without `npx` network delay, refreshes `app.asar.backup` from stock, discards stale version-mismatched `app.asar.staged`, preserves all upstream unpacked directories dynamically, verifies 100% stock integrity, CDP-injects running windows, and writes telemetry to `logs/self-heal.log`.
4. **Docs & Tooling:** Specs in `docs/01`..`04`, visual studio in `tools/showcase-preview.html` + `docs/assets/`, diagnostics in `tools/system-health.mjs` + `mcp/dsh-core-server.mjs`, persistent memory in `.handoff/STATE.md` + `DECISIONS.md`.

## Manual Healing & Diagnostics
- Single-door recovery (live CDP apply + ASAR verification/repack):
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" self-heal
  ```
- Inspect active windows, model limits, Duo Mascot state, and injected elements:
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" status
  ```
- Measure real-time heap, payload size, DOM nodes, and tick duration:
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" benchmark
  ```
- Bundled skill: `/agy-dsh-heal`.
