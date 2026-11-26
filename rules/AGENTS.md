# AGY-DSH Harness Operating Rules

## Overview
This environment is enhanced with the **AGY-DSH Harness (Phase 5.0)** plugin for Google Antigravity 2.0:
- Custom `#111113` Matte Dark UI theme with single-layer multi-color Catppuccin Mocha pastel cosmic doodle canvas
- Real-time Context Window & Token HUD dock (`#agy-dsh-pill-bar`, `#agy-mini-context-pill`, `#agy-seal-pill`) with dynamic per-model window limits and `localStorage` session cost/cache estimator
- On-demand Model Quota Pool breakdown (`5h` and `Weekly` remaining % + reset ETA inside `#agy-ctx-popover`)
- Interactive Thinking Effort Slider (`#agy-effort-popover`, Claude / Codex styles) and IME-safe Smooth Caret (`.agy-smooth-caret`)
- AGY-native pixel mascot **Astro Cat Buddy** (`#agy-astro-cat`) with 30-second idle-to-sleep zero-compute shutdown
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
