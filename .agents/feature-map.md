# Feature Map

| Feature | How User Reaches It (Route/ARIA/Endpoint) | Proof Oracle |
|---|---|---|
| Real-Window Context Gauge, `/compact` Drop & Home State | Composer toolbar -> `#agy-dsh-pill-bar` -> `#agy-mini-context-pill` & `#agy-ctx-popover` | Displays per-model capacity (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex), detects `/compact` (`isCompacted`), shows `Ready`/`--` on Home |
| Home-Guarded 1-Click `Seal` Button | Composer toolbar -> `#agy-dsh-pill-bar` -> `#agy-seal-pill` | Hidden/disabled on Home (`!currentId && !hasData`), blocks non-empty draft (`Input not empty`), triggers `/seal` checkpoint |
| Enum-Mapped Cost, Runway, `View Usage` & Account Quota Pools | Hover/click `#agy-mini-context-pill` -> `#agy-ctx-popover` -> `View Usage` tab | Syncs `rootStore.modelQuotaApi` + `retrieveUserQuotaSummary` (`QUOTA_TTL_MS = 8s`), LRU cache (15 sessions), `localStorage['agy-dsh-usage-v2']` (50 sessions) |
| Light-Mode-Safe Matte `#111113` & `560x560` Home Doodle | Antigravity Hub renderer DOM -> `body[data-agy-theme="dsh-matte"]` & `.agy-home` | All dark/status CSS scoped to `body[data-agy-theme="dsh-matte"]`, WCV `[data-has-browser-hole="true"]` transparent, 0 `backdrop-filter: blur(`, 0 `body *` |
| Unified Segmented Effort Control | Composer model effort trigger -> `#agy-effort-popover` | Pure `150ms` CSS segmented bar (0 `<canvas>`/RAF), binds `setSelectedModel` via Fiber, optimistic `tick(true)` |
| Layout-Locked Lexical Smooth Caret | Active Lexical composer -> `.agy-smooth-caret` | Coalesced post-commit `translate3d` RAF, 0 RAF outside editor, clamped above `#agy-dsh-pill-bar`, hidden on selection/blur |
| Pixelcore Duo Mascots | Hub DOM -> `#agy-mascot-duo` (`.nova-sprite` `56px` & `.bit-sprite` `36px`) | CSS `steps(N)` PNG strips (`MASCOT_MIN_DWELL_MS = 1100`), `resting` bridge, dots-only `.mascot-stage-fx`, `30s` `sleeping` zero-compute cutoff |
| Cold-Boot Native ASAR Persistence & CLI | CLI: `node scripts/cdp-injector.mjs status\|apply\|benchmark\|self-heal\|install-native\|uninstall-native\|panic-remove` | `install-native` patches `resources/app.asar` with `vm.Script` gate + fail-closed integrity check; `status`/`benchmark` probe active CDP targets |
| `SessionStart` Self-Heal Hook | `hooks.json` (`SessionStart`) -> `node scripts/session-start-hook.mjs` | Drains stdin within `300ms`, spawns detached `cdp-injector.mjs self-heal --silent`, prints `{}` within `2500ms` |
| Hardened MCP Gateway & `system_health` | Stdio MCP: `node mcp/dsh-core-server.mjs` -> `dsh_list_tools`, `dsh_create_or_update_tool`, `dsh_apply_live_ui`, `system_health` | `dsh_create_or_update_tool` gated by `DSH_ALLOW_DYNAMIC_TOOLS=1`; `system_health` returns process count, MB working set, and CDP `/json/version` status |
