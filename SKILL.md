---
name: agy-dsh-harness
description: Development and maintenance protocol for AGY-DSH Harness (v3.0.0 / Phase 6.1), a zero-bloat Matte #111113 theme, Operate UI HUD overlay, Lexical Smooth Caret, Duo Cowork Pixel Mascots, and native ASAR runtime harness for Google Antigravity 2.0.
---

# AGY-DSH Harness Skill

This skill governs all development, refactoring, documentation, and maintenance tasks within the `agy-dsh-harness` repository.

## Mandatory Pre-Flight Protocol

Before modifying, adding, or deleting any file in this repository, read the specifications inside `docs/` and `.handoff/`:

1. `docs/01-ARCHITECTURE-SPEC.md`: Zero-Bloat & Zero-Idle Compute rules, end-to-end system flow, fire-and-forget CDP injection, passive MutationObserver filtering, GPU-friendly CSS styling, on-demand quota fetching, and 30s mascot sleep cutoff.
2. `docs/02-FEATURE-MAP-ROADMAP.md`: Complete feature matrix from Phase 1.0 through Phase 6.1 (Minimalist Operate UI `v3.0.0`, real model window basis, `16px`/`40px` circular gauges, `View Usage` analytics, Model Quota Pool, Unified Segmented Effort Control, Lexical-accurate Smooth Caret, and Duo Cowork Mascots).
3. `docs/03-RISK-AND-SELF-HEALING.md`: Recovery protocols for `DevToolsActivePort` issues, DOM/React Fiber drift, ASAR repacking, Lexical `<br>` caret drift, mascot dwell hysteresis, and emergency `panic-remove` circuit breaker.
4. `docs/04-DOM-AND-PORT-REGISTRY.md`: Source of truth for `DevToolsActivePort` paths, Matte `#111113` Onyx tokens, React Fiber / Store traversal paths, and exact DOM selectors.
5. `.handoff/STATE.md` and `.handoff/DECISIONS.md`: Active state, ADRs (`ADR-001`..`ADR-024`), and Negative Knowledge guardrails (`FAIL-001`..`FAIL-010`).

## End-to-End Repository Map

- `dist/custom-theme.css`: Matte `#111113` Onyx overrides, subtle `~6%` two-tone slate-lavender Home doodle, `6px`/`12px` Operate UI components, and organic Duo Mascot animations (`1.15s` to `4.8s` calm cycles, `0%` compute `sleeping` cutoff).
- `dist/hud-overlay.js`: Client HUD runtime (`v3.0.0`), React Fiber & `rootStore` hooks, real per-model window sizing, `Session` / `View Usage` popover, Segmented Effort Control, coalesced RAF Lexical Smooth Caret (`selectionchange` + `<br>` resolving), and Duo Cowork Mascots with `1200ms` active dwell hysteresis.
- `scripts/cdp-injector.mjs`: Zero-daemon CLI and native `resources/app.asar` repacker (`self-heal`, `apply`, `status`, `benchmark`, `install-native`, `uninstall-native`, `panic-remove`).
- `hooks.json` & `scripts/session-start-hook.mjs`: Antigravity `SessionStart` lifecycle hook running `self-heal --silent` in the background (with a `2500ms` hard-kill watchdog).
- `main.js`, `preload.js`, `utils.js`: Reference snapshots of patched Electron Antigravity `resources/app/dist/` startup files (note: production installs live in `resources/app.asar`).
- `mcp/dsh-core-server.mjs` & `tools/system-health.mjs`: Zero-dependency hot-swap MCP gateway (optional on-demand stdio invocation) and host process/CDP health checker.
- `rules/AGENTS.md` & `skills/agy-dsh-heal/SKILL.md`: Workspace operating rules and 3-tier self-healing skill (mirrored identically to `~/.gemini/config/skills/agy-dsh-heal/SKILL.md`).
- `tools/showcase-preview.html` & `docs/assets/`: Local offline preview sandbox and genuine 1:1 live screenshots captured directly from Antigravity 2.0 (`01`..`06`).

## Key Operational Invariants

- **Zero Unrequested Daemons:** Never introduce background daemons, persistent file watchers, or long-running polling timers outside active window state.
- **Fire-and-Forget CDP Injection:** CLI/hook scripts connect via CDP WebSocket, execute cleanly, and exit (`process.exit(0)`).
- **Targeted MutationObserver:** Bind only to specific containers (`#root`, `[data-testid="autoscroll-viewport"]`), ignoring `[data-dsh-injected="true"]` and `id.startsWith('agy-')`.
- **Natural Motion, Resting Bridge, & Zero-Idle Compute:** Route every Duo Mascot transition cleanly through the neutral `resting` breathing interlude (`wake 750ms`, `switch 850ms`, `windDown 1750ms`, `MASCOT_MIN_DWELL_MS = 1200`, `520ms` async RAF pose morph) without synchronous layout reflows, and force `animation: none !important; transition: none !important;` after `30s` idle (`sleeping`).
- **Lexical Post-Commit Caret & Circuit Breaker:** Always measure Smooth Caret inside coalesced post-commit `requestAnimationFrame` (`selectionchange`, `input`, `focus`, `scroll`), snap before reveal, hide immediately (`data-visible="false"`) on range selection or blur, and register all cleanup hooks on `window.__AGY_DSH_HARNESS__`.
