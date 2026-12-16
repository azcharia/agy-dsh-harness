# AGY-DSH Harness Operating Rules

## Overview (Phase 7.0 / v3.3.0)
- **Light-Mode-Safe Matte `#111113` & WCV Hole:** Dark/status CSS in `dist/custom-theme.css` is scoped to `body[data-agy-theme="dsh-matte"]`, preserving Light Mode and 3-layer WCV holes (`[data-has-browser-hole="true"]`, `.agy-sheet[data-sheet-inset]`). Home renders a `560x560` hand-drawn mural (`--dsh-doodle-opacity: 0.08`) with dual-layer fade mask.
- **Optimistic Context & Home-Guarded `Seal`:** `#agy-dsh-pill-bar` (`16px` `#agy-mini-context-pill` + `#agy-seal-pill`) syncs via `rootStore.subscribe` (`60ms`), tracks post-`/compact` checkpoints (`isCompacted`), and shows `Ready` (`--` compact) while hiding/disabling `Seal` on Home. `#agy-ctx-popover` renders enum-mapped per-step costs and live `8s`-TTL Quota pools (`Gemini Models`, `Claude and GPT models`).
- **Effort & Lexical Caret:** Light/Dark-native pure-CSS `#agy-effort-popover` (`150ms`) handles standalone (`setSelectedModel`) & Orchestrator (`orchestratorPlanners` / `orchestratorPick.select`) efforts including multi-word `Extra High`/`XHigh` without DOM oscillation; layout-locked `.agy-smooth-caret` (`0` RAFs outside composer).
- **Living Ink-Doodle Pure Cat (`#agy-mascot-duo` / `#agy-astro-cat`):** Single articulated `54x44` SVG cat (Nova) mounted flush on `.surface-composer` (`bottom: calc(100% - 1px)`), native Light/Dark CSS tokens, keyboard-accessible poke, `1100ms` dwell, `prefers-reduced-motion`, and `30s` `sleeping` zero-compute cutoff.

## Runtime & Invariants
1. **Cold Boot:** `scripts/cdp-injector.mjs install-native` patches `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`) with `--remote-debugging-port=0`, `mtimeMs`-cached `contents.executeJavaScript(cssInjector)` on Hub pages only (`127.0.0.1` `page`/`app`, rejecting `webview`), `vm.Script` gate, dynamic `unpackDir`, and fail-closed integrity check.
2. **Live Loop:** `250ms` `tick()` cooldown (zero work when `document.hidden`), lazy `rootStore.subscribe`, `50ms` `rootObserver` debounce, `8s` `QUOTA_TTL_MS`, `Set`-tracked timeouts, `2000ms` debounced `localStorage`.
3. **Self-Heal & MCP:** `hooks.json` -> `scripts/session-start-hook.mjs` (`80ms` stdin cap, `3s` dedup) -> `self-heal --silent` (O(1) `sourceMtimeMs` zero-I/O fast-path while locked). `mcp/dsh-core-server.mjs` gates `dsh_create_or_update_tool` with `DSH_ALLOW_DYNAMIC_TOOLS=1`.

## CLI (Plugin Root)
- `node scripts/cdp-injector.mjs self-heal` | `status` | `benchmark`
- Skill: `/agy-dsh-heal` (`skills/agy-dsh-heal/SKILL.md`)
