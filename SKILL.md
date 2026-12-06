---
name: agy-dsh-harness
description: Development and maintenance protocol for AGY-DSH Harness (v3.1.0 / Phase 6.2), a function-first Matte #111113 theme, Operate UI HUD overlay with exact enum-mapped per-step pricing, Cached-Focus Lexical Smooth Caret, Articulated Duo Mascots (Nova Astro-Cat & Bit Mini-Bot), and update-safe native ASAR runtime harness for Google Antigravity 2.0.
---

# AGY-DSH Harness Skill

This skill governs all development, refactoring, documentation, and maintenance tasks within the `agy-dsh-harness` repository.

## Mandatory Pre-Flight Protocol

Before modifying, adding, or deleting any file in this repository, read the specifications inside `docs/` and `.handoff/`:

1. `docs/01-ARCHITECTURE-SPEC.md`: Function-First & Zero-Bloat rules, end-to-end system flow, dynamic `unpackDir` & integrity-gated ASAR patching, debounced MutationObservers, Light-Mode-safe CSS scoping, on-demand quota fetching, and 30s mascot sleep cutoff.
2. `docs/02-FEATURE-MAP-ROADMAP.md`: Complete feature matrix from Phase 1.0 through Phase 6.2 (`v3.1.0`, real model window basis, enum-mapped per-step pricing & `>200k` tiering, `Est. Runway`, `View Usage` analytics, Model Quota Pool, Unified Segmented Effort Control, Cached-Focus Lexical Smooth Caret, and Articulated Nova & Bit Duo Mascots).
3. `docs/03-RISK-AND-SELF-HEALING.md`: Recovery protocols for `DevToolsActivePort` issues, DOM/React Fiber drift, version-locked `app.asar.staged.meta.json`, dynamic unpacked preservation, and emergency `panic-remove` circuit breaker.
4. `docs/04-DOM-AND-PORT-REGISTRY.md`: Source of truth for `DevToolsActivePort` paths, Matte `#111113` Onyx tokens, React Fiber / Store traversal paths, and exact DOM selectors.
5. `.handoff/STATE.md` and `.handoff/DECISIONS.md`: Active state, ADRs (`ADR-001`..`ADR-026`), and Negative Knowledge guardrails (`FAIL-001`..`FAIL-011`).

## End-to-End Repository Map

- `dist/custom-theme.css`: Light-Mode-safe Matte `#111113` Onyx overrides (zero `body *` universal selectors, scoped chrome/prose rules), subtle `~6%` two-tone slate-lavender Home doodle, `6px`/`12px` Operate UI components, and fluid CSS-transitioned choreography for Nova Astro-Cat & Bit Mini-Bot (`0%` compute `sleeping` cutoff).
- `dist/hud-overlay.js`: Client HUD runtime (`v3.1.0`), React Fiber & `rootStore` hooks, live `clientModelConfigs` enum-to-model mapping, per-step multi-model pricing & `>200k` tiering, `Est. Runway`, `Session` / `View Usage` popover, Segmented Effort Control, Cached-Focus Lexical Smooth Caret, debounced `rootObserver` (`150ms`) & `localStorage` persistence (`2000ms`), and persistent single-DOM Articulated Duo Mascots (Nova `52px` + Bit `34px`).
- `scripts/cdp-injector.mjs`: Zero-daemon CLI and update-safe native `resources/app.asar` repacker (`self-heal`, `apply`, `status`, `benchmark`, `install-native`, `uninstall-native`, `panic-remove`) with dynamic `unpackDir` discovery, 100% post-pack integrity gate, and version/SHA-256-locked `app.asar.staged.meta.json`.
- `hooks.json` & `scripts/session-start-hook.mjs`: Antigravity `SessionStart` lifecycle hook running `self-heal --silent` in the background (with a `2500ms` hard-kill watchdog).
- `mcp/dsh-core-server.mjs` & `tools/system-health.mjs`: Zero-dependency hot-swap MCP gateway (optional on-demand stdio invocation, hardened filename validation) and host process/CDP health checker.
- `rules/AGENTS.md` & `skills/agy-dsh-heal/SKILL.md`: Workspace operating rules and canonical plugin 3-tier self-healing skill (never duplicated into `~/.gemini/config/skills/`).
- `tools/showcase-preview.html` & `docs/assets/`: Local offline preview sandbox and genuine 1:1 live screenshots captured directly from Antigravity 2.0 (`01`..`06`).

## Key Operational Invariants

- **Function-First Native Preservation:** Never hijack native Antigravity Application Menu items, built-in Zoom persistence, Light Mode, or upstream unpacked native addons; always verify 100% file & unpacked integrity before swapping `app.asar`.
- **Zero Unrequested Daemons:** Never introduce background daemons, persistent file watchers, or long-running polling timers outside active window state.
- **Fire-and-Forget CDP Injection:** CLI/hook scripts connect via CDP WebSocket, execute cleanly, and exit (`process.exit(0)`).
- **Targeted & Debounced Observation:** Bind MutationObservers only to `#root` (`150ms` debounce) and `[data-testid="autoscroll-viewport"]`, ignoring `[data-dsh-injected="true"]` and `id.startsWith('agy-')`.
- **Articulated Single-DOM Mascots & Zero-Idle Compute:** Mount Nova (Astro-Cat) and Bit (Mini-Bot) SVG rigs ONCE (zero `innerHTML` swaps), crossfade expressions via opacity and smoothly CSS-transition postures through the neutral `resting` interlude (`wake 420ms`, `pokeWake 300ms`, `switch 520ms`, `windDown 1100ms`, `MASCOT_MIN_DWELL_MS = 1100`), and force `animation: none !important; transition: none !important; will-change: auto !important;` after `30s` idle (`sleeping`).
- **Cached-Focus Lexical Caret & Circuit Breaker:** Bail out with 0 RAFs when focus is outside the composer editor, measure Smooth Caret inside coalesced post-commit `requestAnimationFrame`, snap before reveal, hide immediately (`data-visible="false"`) on range selection or blur, and register all cleanup hooks on `window.__AGY_DSH_HARNESS__`.
