---
name: agypulse-heal
description: Inspect installed Google Antigravity Desktop version first, then diagnose, self-heal, and verify agypulse v4.0.0 (native-preserving inline composer telemetry, zero-oscillation effort switch, smooth caret, and corner status sign).
---

# agypulse Version-First Self-Heal Protocol (v4.0.0)

Run whenever Google Antigravity Desktop updates overwrite `resources/app.asar`, inline HUD controls (`#agypulse-inline-bar`, `#agypulse-ctx-popover`, `#agypulse-effort-popover`, `#agypulse-status-sign`, `.agypulse-smooth-caret`) fail to mount, or DOM drift occurs.

## Golden Rule: Always Inspect Installed Version First
NEVER patch or assume legacy Antigravity structure blindly. Always run:
```powershell
node scripts/agypulse.mjs inspect
```
Verify:
1. Installed `version` (e.g., `2.41.1`) and `mainCompat.hasElectronRequire === true`.
2. Both `unpackDir` (directories) AND `unpack` (root files such as `icon.ico` in `v2.41.1+`) are discovered dynamically.
3. Native UI preservation: `agypulse` NEVER patches `dist/utils.js`, `app_storage.json`, or native theme/Home surfaces.

## Single-Door Recovery
```powershell
node scripts/agypulse.mjs self-heal
```
- Runs `inspectInstalledAsar()` pre-flight first.
- Applies `dist/agypulse.css` + `dist/agypulse.js` to active Hub pages if CDP is available.
- Uses O(1) `sourceMtimeMs` + `sourceSize` fast-path (0 SSD writes when `app.asar.staged` is valid and locked on Windows).
- If Antigravity updated, refreshes pristine `app.asar.backup`, repacks `dist/main.js` only (preserving ALL stock files + ALL `unpackDir` & `unpack` entries via fail-closed `verifyRepackedIntegrity()`), and stages `app.asar.staged` + `apply-staged-asar.cmd` in `resources/` when `app.asar` is locked (`EBUSY`/`EPERM`).

## Finalizing Cold-Boot After an Antigravity Update
When `self-heal` reports `STAGED`:
1. **Autonomous (Default):** `self-heal` automatically arms a single zero-CPU Windows kernel `Wait-Process` exit-swapper (`app.asar.swapper.pid`). Simply close and reopen Antigravity normally — `app.asar.staged` swaps automatically on exit with zero manual files.
2. **Instant Restart (Optional):** Run `%LOCALAPPDATA%\Programs\antigravity\resources\apply-staged-asar.cmd` to immediately close, swap, and relaunch Antigravity.
3. Verify with `node scripts/agypulse.mjs status` and `node scripts/agypulse.mjs benchmark`.

## Emergency Rollback
- Clear live DOM only: `node scripts/agypulse.mjs panic-remove`
- Restore stock `app.asar`: `node scripts/agypulse.mjs uninstall-native`
