# AGY-DSH Harness Operating Rules

## Overview
This environment is enhanced with the **AGY-DSH Harness** plugin for Google Antigravity 2.0:
- Custom `#111113` Matte Dark UI theme
- Real-time Context Window & Token HUD dock (`#agy-dsh-pill-bar`, `#agy-mini-context-pill`)
- Live Lifecycle Event Audit Drawer (`≡ Events`)
- Single-layer multi-color pastel cosmic doodle canvas
- Native cold-boot zero-flash persistence in `resources/app.asar`

## Automatic Update Self-Healing
- Google Antigravity application updates overwrite `resources/app.asar` with fresh stock binaries.
- The plugin includes an automated `SessionStart` lifecycle hook (`scripts/lifecycle-logger.mjs`) that checks `isAsarPatched()`.
- If an update overwrite is detected, the hook automatically and silently runs `node scripts/cdp-injector.mjs self-heal` in the background:
  1. Synchronizes `resources/app.asar.backup` with the newly installed stock version (preventing downgrade traps).
  2. Extracts and repacks `app.asar` with the native loader and zero-flash startup parameters.
  3. Re-injects active windows via Chrome DevTools Protocol (CDP).
  4. Injects an informational system message notifying the agent and user of recovery.

## Manual Healing & Diagnostics
If the user requests manual diagnosis, status checks, or repairs:
- Run the single-door recovery command:
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" self-heal
  ```
- Check active window injection status:
  ```powershell
  node "D:/WORK/agy dsh harness/scripts/cdp-injector.mjs" status
  ```
- Use the bundled skill: `/agy-dsh-heal`.
