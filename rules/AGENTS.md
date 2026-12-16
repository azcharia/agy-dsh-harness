# agypulse Operating Rules (v4.0.0)

## Core Doctrine
- **100% Native-Preserving:** Never override Antigravity Desktop's native theme, `background-color`, Home screen, `dist/utils.js`, `app_storage.json`, Menu, Zoom, or WCV browser holes. All `agypulse` UI elements inherit native Antigravity CSS variables (`var(--card)`, `var(--popover)`, `var(--secondary)`, `var(--foreground)`, `var(--muted-foreground)`, `var(--border)`, `var(--primary)`).
- **Version-First Always:** Always run `node scripts/agypulse.mjs inspect` (reading installed `package.json`, `dist/main.js` compatibility, and both `unpackDir` + `unpack` entries such as `icon.ico` in `v2.41.1+`) before self-heal or native patching.
- **Inline Telemetry Beside Model Selector:** `#agypulse-inline-bar` mounts directly inline after `[data-testid="model-selector-trigger"]` (`14px` context ring `#agypulse-ctx-pill` + hover/pin `#agypulse-ctx-popover`). No Seal/handoff button — keep the composer footer clean.
- **Zero-Oscillation Effort & Pure-Animation Corner Sign:** Multi-word `Extra High`/`XHigh` & Orchestrator effort control with `0` steady-state DOM writes; zero mascots & zero visible text — `#agypulse-status-sign` displays pure animated glyphs (`thinking`, `working`, `responding`, `waiting`, `done`, `error`) with `140ms` smooth phase morph at top-right of `.surface-composer` and hides with `0%` compute at rest.

## Runtime & Performance Invariants
1. **Zero Background Daemons:** No `fs.watch`, no `mcpServers` in `plugin.json`, no `backdrop-filter: blur()`, no `body *`.
2. **Low-Compute Loop:** `250ms` `tick()` cooldown, `0` work when `document.hidden`, lazy `rootStore.subscribe` (`60ms`), `50ms` `rootObserver`, `8s` `QUOTA_TTL_MS`, `Set`-tracked timeouts, `2000ms` debounced `localStorage`.
3. **Zero-I/O Self-Heal Fast-Path:** `hooks.json` -> `scripts/session-start-hook.mjs` (`80ms` stdin cap, `3s` dedup) -> `scripts/agypulse.mjs self-heal --silent` (O(1) `sourceMtimeMs` skip while locked). `mcp/agypulse-server.mjs` gates dynamic tools with `AGYPULSE_ALLOW_DYNAMIC_TOOLS=1`.

## CLI (Plugin Root)
- `node scripts/agypulse.mjs inspect` | `self-heal` | `status` | `benchmark` | `apply` | `panic-remove`
- Skill: `/agypulse-heal` (`skills/agypulse-heal/SKILL.md`)
