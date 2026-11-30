# AGY-DSH Harness Operating Rules

## Overview
This environment is enhanced with **AGY-DSH Harness (Phase 6.1 / v3.0.0)** for Google Antigravity 2.0:
- **Matte Dark Theme & Doodle:** Custom `#111113` Matte Dark UI with subtle two-tone slate-lavender (`~6%` opacity) 26-icon cosmic doodle canvas on Home (`dist/custom-theme.css`).
- **Context Micro-Strip & Dual-Tab Popover:** `#agy-dsh-pill-bar` (`16px` `#agy-mini-context-pill` circular SVG ring + 1-Click `#agy-seal-pill` auto-send) calibrated strictly to real per-model limits (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex), plus hover-preview / click-to-pin `#agy-ctx-popover` with `Session` (`40px` ring, Cost v2, 5h/Weekly Quota Pool) and on-demand `View Usage` analytics.
- **Effort Control & Lexical Smooth Caret:** Unified CSS Segmented Thinking Effort Control (`#agy-effort-popover`, zero `<canvas>`/RAF, includes `Extra` -> `XHigh`) and post-commit RAF Smooth Caret (`.agy-smooth-caret` resolving Lexical Text, `<br>`, `Shift+Enter`, chips, with pre-paint snap and instant selection/blur hide).
- **Duo Cowork Pixel Mascots (`#agy-mascot-duo`):** `48px` `#agy-astro-cat` + `28px` `#agy-cowork-buddy` with calm organic cadence (`1.15s` to `4.8s` cycles), `1200ms` active dwell hysteresis, neutral `resting` breathing/staying interlude bridge (`wake 750ms` / `switch 850ms` / `windDown 1750ms`) between state changes (`thinking` buffering, `working` hops + star orb, `idle` curled sleep + `Zzz`), `520ms` pose morph, and 30-second zero-compute cutoff (`sleeping`, `animation: none !important`).
- **Cold-Boot Persistence:** Native Main Process loader repacked into `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`), zero background daemons.

## End-to-End System Flow & File Map
1. **Cold Boot:** Antigravity `resources/app.asar` (`dist/main.js` + `dist/utils.js`, reference copies in root `main.js`/`preload.js`/`utils.js`) paints `#111113` immediately and injects `dist/custom-theme.css` + `dist/hud-overlay.js` on `dom-ready`.
2. **Live Runtime (`dist/hud-overlay.js`):** Hooks React Fiber & `rootStore`, renders `#agy-dsh-pill-bar`, `#agy-ctx-popover`, `#agy-effort-popover`, `.agy-smooth-caret`, and `#agy-mascot-duo`, enforcing strict Read-Before-Write `tick()` guards and zero-idle compute.
3. **Update Self-Healing:** `hooks.json` runs `scripts/session-start-hook.mjs` on `SessionStart` -> background `node scripts/cdp-injector.mjs self-heal --silent` (2500ms watchdog) -> refreshes `app.asar.backup`, repacks `app.asar`, and CDP-injects running windows.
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
