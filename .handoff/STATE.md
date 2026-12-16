# Session State & Plan
- **Session ID:** 20261216_100500
- **Last Updated:** 2026-12-16T10:25:00+07:00
- **Active Task:** `agypulse` v4.0.0 — Total Native-Preserving Overhaul for Antigravity `v2.41.1+`
- **Status:** VERIFIED_READY
- **Last Synced Marks:** ADR-034, FAIL-015

## High-Level Goal
Deliver **`agypulse` v4.0.0**, a lightweight, 100% native-preserving inline telemetry & workflow plugin for Google Antigravity Desktop (`v2.41.1+`): inline context/usage/quota/Seal bar right beside `[data-testid="model-selector-trigger"]`, zero-oscillation multi-word & Orchestrator effort control, layout-locked smooth caret, minimalist animated corner status sign (`Reasoning`/`Working`/`Done`/`Attention` — zero mascots), version-first `v2.41.1+` ASAR self-heal supporting both `unpackDir` + root `unpack` (`icon.ico`), zero-I/O startup fast-path, and global registration at `~/.gemini/config/plugins/agypulse`.

## Working Context
1. **Forensic Root Cause on Antigravity `v2.41.1`:** `SessionStart` self-heal ran automatically after update, backed up stock `v2.41.1`, and aborted safely at `verifyRepackedIntegrity()` because `v2.41.1` added root-level unpacked `icon.ico` (`parts.length === 1`), which legacy `discoverUnpackedPatterns()` omitted (`unpackDir` only).
2. **Version-First Engine (`scripts/agypulse.mjs`):** Added `inspect` command (`inspectInstalledAsar()`), fixed `discoverUnpackedPatterns()` + `asarPackDir()` to pass both `unpackDir` and `unpack`, removed all `dist/utils.js` / `app_storage.json` / background-color patches, stripped legacy `AGY-DSH` markers on upgrade, and kept O(1) `sourceMtimeMs` zero-I/O fast-path.
3. **Native-Preserving Inline HUD & Corner Status Sign (`dist/agypulse.css`, `dist/agypulse.js`):** Removed all matte theme overrides, Home doodle mural, and mascots (`tools/pixelcore-mascots/` deleted). Mounted `#agypulse-inline-bar` directly right of `[data-testid="model-selector-trigger"]` using native Antigravity CSS variables, and added `#agypulse-status-sign` at `.surface-composer` outer top-right (`0%` idle/sleep/hidden compute).
4. **Global Plugin Link & Governance Sync:** Registered junction `~/.gemini/config/plugins/agypulse`, replaced skill with `skills/agypulse-heal/SKILL.md`, updated `mcp/agypulse-server.mjs`, `rules/AGENTS.md`, `.agents/feature-map.md`, `README.md`, `docs/01..04`, `tools/showcase-preview.html`, and acceptance/unit test suites.

## Verification Target
- `npm run verify && node --test tests/unit/agypulse.test.mjs && node scripts/agypulse.mjs inspect && node scripts/agypulse.mjs self-heal`

## Blockers & Critical Unknowns
None. After staging `v2.41.1` `app.asar.staged`, closing Antigravity once and running `%LOCALAPPDATA%\Programs\antigravity\resources\apply-staged-asar.cmd` activates cold-boot CDP & `agypulse` persistence on `v2.41.1`.
