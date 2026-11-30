# AGY-DSH Harness Operating Rules

## Overview
This environment is enhanced with the **AGY-DSH Harness (Phase 6.0 / v3.0.0)** plugin for Google Antigravity 2.0:
- Custom `#111113` Matte Dark UI theme with subtle two-tone slate-lavender (`~6%` opacity) 26-icon cosmic doodle canvas on Home
- Minimalist Context Window micro-strip (`#agy-dsh-pill-bar`, `#agy-mini-context-pill` `16px` circular SVG gauge, `#agy-seal-pill` 1-Click `Seal`) calibrated strictly to real per-model context limits (`1M` Gemini, `200k` Claude, `131k` GPT-OSS)
- Hover-preview and click-to-pin `#agy-ctx-popover` with `Session` (`40px` ring, Cost v2, 5h/Weekly Quota Pool) and on-demand multi-session `View Usage` analytics
- Unified Segmented Thinking Effort Control (`#agy-effort-popover`, zero canvas/RAF) and Lexical-accurate, IME-safe Smooth Caret (`.agy-smooth-caret`)
- Expressive **Duo Cowork Pixel Mascots** (`#agy-mascot-duo`: `48px` `#agy-astro-cat` + `28px` `#agy-cowork-buddy`) with above-mascot `thinking` buffering, cheerful `working` play orb, curled `idle` deep sleep (`Zzz`), and 30-second zero-compute shutdown (`sleeping`, `animation: none`)
- Native cold-boot zero-flash persistence in `resources/app.asar`

## Automatic Update Self-Healing
- Google Antigravity application updates overwrite `resources/app.asar` with fresh stock binaries.
- The plugin includes an automated `SessionStart` lifecycle hook (`scripts/session-start-hook.mjs`) that triggers `node scripts/cdp-injector.mjs self-heal --silent` in the background (with a 2500ms hard-kill watchdog):
  1. Synchronizes `resources/app.asar.backup` with the newly installed stock version (preventing downgrade traps).
  2. Extracts and repacks `app.asar` with the native Main Process loader (`dist/main.js`) and zero-flash startup parameters (`dist/utils.js`, `app_storage.json`).
  3. Re-injects active windows via Chrome DevTools Protocol (CDP).

## Manual Healing & Diagnostics
If the user requests manual diagnosis, status checks, benchmarks, or repairs:
- Run the single-door recovery command:
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" self-heal
  ```
- Check active window injection status:
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" status
  ```
- Measure real-time renderer compute & heap metrics:
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" benchmark
  ```
- Use the bundled skill: `/agy-dsh-heal`.
