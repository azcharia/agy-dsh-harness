---
name: agy-dsh-heal
description: Diagnose, restore, and verify AGY-DSH Harness (v3.3.0 Light-Mode Matte #111113, 560x560 Home doodle, optimistic HUD, Home-guarded Seal, Orchestrator/Extra High Effort, Caret, and Living Ink-Doodle Pure Cat Nova) after Antigravity updates or drift.
---

# AGY-DSH Self-Healing Protocol (Phase 7.0 / v3.3.0)

Run when Antigravity updates overwrite `resources/app.asar`, HUD elements fail to mount (`#agy-dsh-pill-bar`, `#agy-ctx-popover`, `#agy-effort-popover`, `.agy-smooth-caret`, `#agy-mascot-duo`), or DOM/store drift occurs.

## Cold Boot, Repacking & Auto-Heal
1. **Cold Boot (`app.asar`):** Patched `dist/main.js` + `dist/utils.js` + `app_storage.json` inject early `--remote-debugging-port=0`, paint `#111113` only in Dark Mode (non-webview), and inject `<style id="agy-dsh-theme-css">` BEFORE `dist/hud-overlay.js` via `contents.executeJavaScript(cssInjector)` on Hub pages (`127.0.0.1` `page`/`app`, rejecting `webview`), keeping native Menu and Zoom intact.
2. **Hardened Repacker (`scripts/cdp-injector.mjs`):** Uses pinned local `@electron/asar`, dynamic `unpackDir`, `vm.Script` gates, fail-closed `verifyRepackedIntegrity()`, atomic `.dsh-stage/` swap, version/SHA-256-locked `app.asar.staged.meta.json`, and multi-port `/json/version` probing (`250ms`/`500ms` retry).
3. **Auto-Heal Hook:** `hooks.json` (`SessionStart`, plugin root CWD) -> `scripts/session-start-hook.mjs` (`300ms` stdin cap, `2500ms` watchdog) -> detached `node scripts/cdp-injector.mjs self-heal --silent` (`90s` CLI watchdog, `logs/self-heal.log`).

## Single-Door Recovery (Plugin Root)
```powershell
node scripts/cdp-injector.mjs self-heal
```
- Probes `readAllDevToolsActivePorts()`, injects `dist/custom-theme.css` (or clears CSS in Light Mode) + `dist/hud-overlay.js` on Hub pages.
- Checks `resources/app.asar` (`v3.3.1-purecat`); uses O(1) `sourceMtimeMs` + `sourceSize` fast-path to skip redundant disk I/O when `app.asar.staged` is valid and locked, refreshes `app.asar.backup` only on size change, discards stale `app.asar.staged`, and repacks (or stages `app.asar.staged` + `apply-staged-asar.cmd` in `resources/` on `EBUSY`).

## 3-Tier Diagnostic & Recovery Playbook

### Tier 1: Post-Update Binary Overwrite
- **Symptom:** Stock navy UI or missing HUD after update.
- **Action:**
  1. Run `node scripts/cdp-injector.mjs self-heal`.
  2. Verify `Native app.asar Patch: VERIFIED` and `Live Theme Applied: YES` (if `STAGED`, close Antigravity and run `apply-staged-asar.cmd` in `resources/`).
  3. Confirm with `node scripts/cdp-injector.mjs status` and `benchmark`.

### Tier 2: DOM, Caret, Quota & Mascot Drift
- **Symptom:** Native patch `INSTALLED`, but a module misaligns, drops data, or stalls.
- **Action:**
  1. Run `node scripts/cdp-injector.mjs status` and check `window.__AGY_DSH_HARNESS__.getDiagnostics()`.
  2. Verify selectors in `docs/04-DOM-AND-PORT-REGISTRY.md`:
     - **Home Guard:** `.surface-composer-card`, `#agy-dsh-pill-bar`, `#agy-seal-pill` (hidden/disabled on Home when `!currentId && !hasData`; `Ready`/`--` in `#agy-mini-context-pill`).
     - **Living Ink-Doodle Pure Cat:** `#agy-mascot-duo` (`#agy-astro-cat`, `54x44` articulated SVG Nova) anchored on `.surface-composer` (`bottom: calc(100% - 1px)`), native Light/Dark tokens, `1100ms` dwell, `prefers-reduced-motion`, and `30s` `sleeping` zero-compute cutoff.
     - **Timings:** `50ms` `rootObserver`, `250ms` `tick()`, `8s` `QUOTA_TTL_MS`, `--dsh-doodle-opacity: 0.08`.
     - **Caret / Effort / Popover:** `.agy-smooth-caret`, `[data-testid="model-selector-trigger"]` (`data-agy-orch-badge`/`orchestratorPick`), `#agy-effort-popover`, `#agy-ctx-popover`.
  3. Update `dist/hud-overlay.js` / `dist/custom-theme.css`, then run `install-native` and `apply`.

### Tier 3: Emergency Rollback
- Clear live DOM: `node scripts/cdp-injector.mjs panic-remove`
- Restore stock `app.asar`: `node scripts/cdp-injector.mjs uninstall-native`
- Verify clean state: `node scripts/cdp-injector.mjs status`

## Critical Guardrails (`ADR-025..030` & `FAIL-001..015`)
- **FAIL-001..003:** No `fs`/`path` in `preload.js` or unpacked `resources/app`; inject via `dist/main.js` `contents.executeJavaScript(cssInjector)`.
- **FAIL-004..008:** Preserve `#agy-dsh-theme-css` in `disconnectAll()`, attach popovers to `document.body`, use capture clicks, keep `.agy-home` transparent, meter against real `windowSize`.
- **FAIL-009..010:** Ignore `[data-dsh-injected="true"]` & `id.startsWith('agy-')` in observers; strict-equality DOM writes; check `lastStep?.error` (not `status === 3`), `isBenign`, popup `rect > 10px`.
- **FAIL-011..012:** Inject `--remote-debugging-port=0` after `require("electron")`, validate `app.asar.staged.meta.json`, map `clientModelConfigs` enums, single-DOM mascots (no `innerHTML` swaps), `agy-dsh-heal` only in `skills/`.
- **FAIL-013..015:** Hoist HUD state above `harness` (no TDZ), preserve WCV `[data-has-browser-hole="true"]` transparency, reject `webview` targets, serialize `dist/main.js` strings via `JSON.stringify()` + `vm.Script`, treat `checkpoint` (`type: 23`) as summarizer cost, verify `el.isConnected`, clamp carets above `#agy-dsh-pill-bar`.
