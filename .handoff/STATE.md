# Session State & Plan
- **Session ID:** 20261216_103000
- **Last Updated:** 2026-12-16T10:35:00+07:00
- **Active Task:** `agypulse` v4.0.0 — Clean Seal-Free Inline HUD, Legacy Cleanup & 1-Click Auto-Relaunch Activator (`v2.41.1+`)
- **Status:** VERIFIED_READY
- **Last Synced Marks:** ADR-001, ADR-002

## High-Level Goal
Maintain **`agypulse` v4.0.0** as a clean, zero-clutter, 100% native-preserving inline telemetry & workflow plugin for Google Antigravity Desktop (`v2.41.1+`): inline context/usage/quota pill beside `[data-testid="model-selector-trigger"]` (no `Seal` button), zero-oscillation multi-word & Orchestrator effort control, layout-locked smooth caret, minimalist corner status sign (`Reasoning`/`Working`/`Done`/`Attention` — zero mascots), version-first `v2.41.1+` ASAR self-heal supporting both `unpackDir` + root `unpack` (`icon.ico`), and a 1-click auto-relaunch `apply-staged-asar.cmd` activator.

## Working Context
1. **Why Restart Alone Didn't Activate `v2.41.1`:** Windows holds an OS lock (`EPERM`) on `resources/app.asar` while `Antigravity.exe` is running, so `self-heal` stages `app.asar.staged`. Restarting Antigravity manually without executing `apply-staged-asar.cmd` kept stock `app.asar` (`patched: false`).
2. **1-Click Auto-Relaunch Activator:** `apply-staged-asar.cmd` now closes `Antigravity.exe`, swaps `app.asar.staged` -> `app.asar`, cleans staged metadata, and automatically relaunches `Antigravity.exe`. Needed only once per Antigravity binary update; all subsequent restarts and `dist/agypulse.*` updates load automatically.
3. **Clear Interface & Repo Cleanup:** Removed `#agypulse-seal-pill` + `handleSealClick()` completely, deleted `.handoff/DECISIONS-ARCHIVE.md` (46 KB legacy archive), cleared legacy `logs/self-heal.log`, pruned obsolete `agy-dsh`/`pixelcore` lines from `.gitignore`, `scripts/verify-cli.mjs`, and docs, and refreshed `docs/assets/01-agypulse-inline-hud.png`.

## Verification Target
- `npm run verify && node --test tests/unit/agypulse.test.mjs && node scripts/agypulse.mjs self-heal`

## Blockers & Critical Unknowns
None. Run `%LOCALAPPDATA%\Programs\antigravity\resources\apply-staged-asar.cmd` once to swap `v2.41.1` `app.asar` and auto-relaunch Antigravity with `agypulse` active.
