# AGY-DSH Harness for Google Antigravity 2.0

> Function-first, Light-Mode-safe Matte `#111113` theme engine, Expressive `560x560` Soft-Fade Home Doodle, minimalist Operate UI (`v3.3.0`), real per-model Context/Token circular gauges, post-`/compact` optimistic context drop, enum-mapped per-step API-equiv cost & `Est. Runway`, 1:1 native Usage quota pools, Home-guarded 1-Click `Seal`, Unified Segmented Effort Control (with multi-word `Extra High`/`XHigh` & Orchestrator support), Layout-Locked Lexical Smooth Caret, **Living Ink-Doodle Pure Cat (`54x44` Nova)** via GPU-composited articulated SVG + `30s` idle sleep, and hardened native ASAR cold-boot persistence for Google Antigravity 2.0.

![Hero Home Screen Banner](docs/assets/01-home-cosmic-doodle.png)

---

## Overview

**AGY-DSH Harness (Phase 7.0 / v3.3.0)** is a function-first agentic engineering framework and Antigravity plugin built for Google Antigravity 2.0. It replaces the dark Onyx surface with a **Light-Mode-safe Matte `#111113` canvas** (all dark/status rules strictly scoped to `body[data-agy-theme="dsh-matte"]` while preserving Antigravity's 3-layer WCV Browser hole) and an **Expressive `560x560` Hand-Drawn Home Doodle** (`--dsh-doodle-opacity: 0.08`, dual-layer soft fade mask) without hijacking native Antigravity menus, Zoom persistence, or upstream unpacked native modules.

It embeds a minimalist Context Window micro-strip (`16px` circular SVG gauge) and Home-guarded 1-Click `Seal` button, provides a hover-preview / click-to-pin popover (`Session` & `View Usage`) with enum-mapped per-step API-equiv Cost, `>200k` tiering, `Est. Runway`, and 1:1 live native Quota pools (`8s` TTL), offers a Light/Dark-native unified segmented Thinking Effort control (supporting multi-word `Extra High`/`XHigh` & Orchestrator with zero DOM oscillation) and Layout-Locked Lexical Smooth Caret, features the **Living Ink-Doodle Pure Cat (Nova `54x44`)** perched flush on `.surface-composer`, and persists natively on cold boot inside `resources/app.asar` with pinned `@electron/asar`, dynamic unpacked preservation, `vm.Script` pre-pack syntax gates, fail-closed integrity verification, O(1) `sourceMtimeMs` zero-I/O self-heal fast-path, and zero background daemons.

---

## End-to-End Architecture & Lifecycle

```mermaid
flowchart LR
    Boot["Antigravity Cold Boot (resources/app.asar)"] -->|"dist/main.js + dist/utils.js (#111113 Dark Only)"| Renderer["Chromium Renderer (dom-ready)"]
    Renderer -->|"Single Idempotent Style + HUD (Hub Only)"| ThemeHUD["dist/custom-theme.css + dist/hud-overlay.js (v3.3.0)"]
    ThemeHUD -->|"Fiber & Redux Store Hooks"| Modules["Gauges / Per-Step Cost / View Usage / Effort / Caret / Pure Cat Nova"]
    Hook["Antigravity SessionStart (hooks.json)"] -->|"session-start-hook.mjs (80ms stdin, 3s dedup, 2500ms watchdog)"| SelfHeal["scripts/cdp-injector.mjs self-heal"]
    SelfHeal -->|"Dynamic unpackDir + Fail-Closed Integrity Gate"| Boot
    SelfHeal -->|"Multi-Port Live WebSocket Inject"| ThemeHUD
    MCP["mcp/dsh-core-server.mjs (On-Demand)"] -->|"Dynamic ESM Import (mtimeMs Cache)"| Tools["tools/system-health.mjs + showcase-preview.html"]
```

- **Cold Boot Layer (Function-First):** [scripts/cdp-injector.mjs](scripts/cdp-injector.mjs) surgically patches installed `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`) using pinned `@electron/asar` (`package.json`), dynamic `unpackDir` discovery, `vm.Script` syntax verification, fail-closed `verifyRepackedIntegrity()`, version/SHA-256-locked `app.asar.staged.meta.json`, early `--remote-debugging-port=0`, Light-Mode-safe `#111113` boot surface, and single idempotent `#agy-dsh-theme-css` injection via `contents.executeJavaScript(cssInjector)` on Hub pages only (`127.0.0.1` `page`/`app`, rejecting `webview`) — leaving Antigravity's native Menu and built-in Zoom persistence 100% untouched.
- **Live Runtime Layer:** [dist/custom-theme.css](dist/custom-theme.css) scopes all dark/status rules to `body[data-agy-theme="dsh-matte"]` (zero `body *` universal selectors, WCV browser-hole safe), renders the `560x560` Home doodle and GPU-composited Living Ink-Doodle Pure Cat (Nova) animations, while [dist/hud-overlay.js](dist/hud-overlay.js) (`v3.3.0`) binds React Fiber & lazy `rootStore.subscribe` (`60ms` coalesced), live `clientModelConfigs` enum maps, `50ms`-debounced `rootObserver` (paused when `document.hidden`), `250ms` `tick()` cooldown (zero hidden-tab interval work), `8s` `QUOTA_TTL_MS`, `Set`-tracked timeouts, `2000ms`-debounced `localStorage`, and Layout-Locked Lexical Smooth Caret (`0` RAFs outside composer).
- **Self-Healing & Diagnostics Layer:** [hooks.json](hooks.json) invokes [scripts/session-start-hook.mjs](scripts/session-start-hook.mjs) on `SessionStart` (`80ms` bounded stdin drain, `3s` dedup cooldown, `2500ms` watchdog) to recover automatically with zero redundant disk writes when `app.asar.staged` is current, backed by [rules/AGENTS.md](rules/AGENTS.md), [skills/agy-dsh-heal/SKILL.md](skills/agy-dsh-heal/SKILL.md), [mcp/dsh-core-server.mjs](mcp/dsh-core-server.mjs), and [tools/system-health.mjs](tools/system-health.mjs).

---

## Feature Showcase

### 1. Expressive 560x560 Hand-Drawn Home Doodle (`--dsh-doodle-opacity: 0.08`)
![Hero Home Screen Canvas](docs/assets/01-home-cosmic-doodle.png)
- **Home Screen Canvas Art:** Seamless `560x560` hand-drawn expressive character mural (smiling blobs, cupcake, boxy robot, friendly ghost, cat/bear doodle faces, crown, swirls, sparkles, `Zzz`, `HI`, `</>`, `{}`).
- **Subtle Two-Tone Palette:** Chalk Slate (`#cbd5e1`) and Soft Lavender (`#b4befe`) round strokes at `--dsh-doodle-opacity: 0.08` on `#111113`.
- **Dual-Layer Soft Fade Mask:** Combines a wide radial safe-zone cutout (`ellipse 52% 44% at 50% 48%`) with a top/bottom vertical vignette (`mask-composite: intersect`) so logo, greeting text, and composer card stay crisp and uncluttered.

### 2. Minimalist Composer Micro-Strip & Home-Guarded 1-Click `Seal`
![Chat HUD Dock](docs/assets/02-chat-hud-dock.png)
- **Dedicated Composer Micro-Strip:** `#agy-dsh-pill-bar` anchored above `.agy-composer-footer` with 2 controls (`6px` radius):
  1. **Context Circular Gauge (`#agy-mini-context-pill`):** `16px` inline SVG ring + compact readout (`XX% · Xk / Y · ZZ%`, or `Ready` / `--` on Home) scaled strictly against real per-model capacity (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex), with instant post-`/compact` optimistic drop (`~XX% · Xk / Y · Compacted`).
  2. **Home-Guarded 1-Click `Seal` (`#agy-seal-pill`):** Hidden and disabled on Home (`!currentId && !hasData`); active in chats with Draft Safety Guard (`Input not empty` if editor has text) and auto-send handoff prompt.
- **Responsive Auto-Compact Mode:** `ResizeObserver` switches to compact labels and hides `#agy-mascot-duo` below `480px`.

### 3. Interactive Context Popover (`Session` & `View Usage`)
| Tab `Session` | Tab `View Usage` |
|---|---|
| ![Context Breakdown Popover](docs/assets/03-context-popover-breakdown.png) | ![View Usage Analytics Tab](docs/assets/04-view-usage-analytics.png) |

- Hovering `#agy-mini-context-pill` opens `#agy-ctx-popover` (`340px`); clicking pins it (`data-pinned="true"`); clicking outside or pressing `Esc` closes it:
  - **Tab `Session`:** `40px` circular gauge, model identity, 2-column metrics (`Turn In / Out`, `Cache Hit Rate`, `Est. Session Cost`, `Saved via Cache`), `Pricing Basis` (dynamic cache multiplier e.g. `0.25x` for `gpt-oss`), `Est. Runway`, `Base Context` / `Session Total`, and 1:1 active Quota Pool bars (`8s` TTL).
  - **Tab `View Usage`:** On-demand multi-session analytics from `localStorage['agy-dsh-usage-v2']` (up to 50 sessions) + `trajectorySummaries.summaries`, model-family bars, and 1:1 native Account Quota pools (`Gemini Models` + `Claude and GPT models`).

### 4. Unified Segmented Effort Control, Lexical Smooth Caret, & Living Ink-Doodle Pure Cat
![Segmented Effort and Living Ink-Doodle Pure Cat](docs/assets/05-effort-and-duo-mascots.png)
- **Thinking Effort Control (`#agy-effort-popover`):** Light/Dark-native pure-CSS segmented control (`150ms` sliding indicator + multi-word `Extra High`/`XHigh` support with zero DOM oscillation, zero `<canvas>` or RAF) supporting both standalone models (`setSelectedModel`) and Orchestrator planners (`Gemini 4 Neon`, `Gemini 4 Carbon`, `Claude Opus 5.5` via `orchestratorPlanners` / `orchestratorPick.select()`) with instant optimistic `tick(true)` on click.
- **Layout-Locked Lexical Smooth Caret (`.agy-smooth-caret`):** Coalesced post-commit RAF interpolation across Text nodes, `<br>`/`<p><br></p>`, inline chips, and scroll bounds (`0` RAFs outside composer, `document.hasFocus()` + `#agy-dsh-pill-bar` non-overlap clamping, instant hide on blur/selection).
- **Living Ink-Doodle Pure Cat (`#agy-mascot-duo` / `#agy-astro-cat` — `54x44` Nova):** Single articulated inline SVG cat matching the Home doodle ink style, perched flush on `.surface-composer` (`bottom: calc(100% - 1px)`), with 7 distinct animated states (including alternating paw-tap `working`, squash-and-stretch `happy`, and a separate curled-nap `idle`/`sleeping` silhouette with tight `zZ`), native Light/Dark CSS tokens, keyboard-accessible poke, `MASCOT_MIN_DWELL_MS = 1100`, `prefers-reduced-motion`, and `30s` `sleeping` zero-compute cutoff.

### 5. Responsive Turn Token Metrics & Code Block Tools
![Turn Token Counter](docs/assets/06-turn-token-counter.png)
- Injects clean tabular token stats into `[data-testid="cascade-system-message-toolbar"]` and Line Wrap / Line Numbers toggles (`.agy-code-tool`) into code blocks (persisted in cookie `agy-code`).

---

## Quickstart & Installation Modes

### Prerequisites
- **Operating System:** Windows 10/11 (primary), macOS / Linux compatible
- **Runtime:** Node.js `>= 20` (`npm install` installs pinned `@electron/asar` `4.3.4`)
- **Host Application:** Google Antigravity 2.0

### Mode 1: Instant Live Apply (Zero File Modifications)
```bash
node scripts/cdp-injector.mjs apply
```

### Mode 2: Permanent Cold-Boot Persistence (Recommended)
```bash
node scripts/cdp-injector.mjs install-native
```
- Backs up pristine stock `app.asar` to `app.asar.backup`.
- Patches Electron Main Process (`dist/main.js`) and `dist/utils.js` for zero-flash `#111113` startup (Dark Mode only), early `--remote-debugging-port=0`, and `mtimeMs`-cached Hub-only injection (`contents.executeJavaScript(cssInjector)`), leaving native Menu & Zoom persistence untouched.
- Updates `app_storage.json` (`hubSurfaceBackgroundColor: "#111113"` when not Light Mode) with **0 background Node.js daemons**.

### Mode 3: Uninstall & Stock Recovery
```bash
node scripts/cdp-injector.mjs uninstall-native
```

---

## Self-Healing, MCP Gateway & CLI Reference

When Google Antigravity updates overwrite `resources/app.asar`, `SessionStart` (`hooks.json` -> `scripts/session-start-hook.mjs`) triggers silent background recovery, or run:
```bash
node scripts/cdp-injector.mjs self-heal
```

### CLI Commands
| Command | Purpose |
|---|---|
| `node scripts/cdp-injector.mjs self-heal` | Single-door recovery: multi-port live CDP apply, backup sync, and native ASAR repack |
| `node scripts/cdp-injector.mjs apply` | Inject theme (or clear CSS in Light Mode) and HUD into Hub pages (`127.0.0.1`) |
| `node scripts/cdp-injector.mjs status` | Inspect injection status, real model window, Nova Pure Cat state, and active windows |
| `node scripts/cdp-injector.mjs benchmark` | Measure payload size, renderer JS heap, DOM node count, and tick timing |
| `node scripts/cdp-injector.mjs install-native` | Install permanent zero-daemon cold-boot loader in `app.asar` |
| `node scripts/cdp-injector.mjs uninstall-native` | Restore stock `app.asar` from automatic backup |
| `node scripts/cdp-injector.mjs panic-remove` | Circuit breaker: remove all injected elements, listeners, and styles |

### MCP Gateway (`mcp/dsh-core-server.mjs`)
Zero-dependency stdio JSON-RPC gateway (`v3.3.0`, invoked on demand) exposing:
- `dsh_list_tools`: Lists dynamic hot-swappable `.mjs` tools in `tools/` (cached by `mtimeMs`).
- `dsh_create_or_update_tool`: Creates/updates a dynamic tool atomically (`node --check` + temp rename); gated behind `DSH_ALLOW_DYNAMIC_TOOLS=1` and protects built-in tool names.
- `dsh_apply_live_ui`: Triggers `cdp-injector.mjs apply` asynchronously.
- `system_health` ([tools/system-health.mjs](tools/system-health.mjs)): Inspects `Antigravity.exe` process count, locale-agnostic RAM working set, and CDP `/json/version` health.

---

## Project Structure

```text
agy-dsh-harness/
├── .handoff/
│   ├── STATE.md                         # Persistent session state and progress tracking
│   ├── DECISIONS.md                     # Active ADRs (ADR-025..030) & [ACTIVE_WARNING] FAILs
│   └── DECISIONS-ARCHIVE.md             # Archived ADR-001..024 & resolved FAIL entries
├── dist/
│   ├── custom-theme.css                 # Light-Mode-safe Matte theme, 560x560 doodle & Pure Cat CSS
│   └── hud-overlay.js                   # Client runtime v3.3.0 (Redux sync, Effort fix, Pure Cat Nova)
├── docs/
│   ├── assets/                          # Live 1:1 Antigravity 2.0 screenshots (01..06)
│   ├── 01-ARCHITECTURE-SPEC.md          # End-to-end architecture, compute budget & data flow
│   ├── 02-FEATURE-MAP-ROADMAP.md        # Feature matrix (F1..F10) and Phase 1..7.0 roadmap
│   ├── 03-RISK-AND-SELF-HEALING.md      # Recovery protocols & scenario catalog
│   └── 04-DOM-AND-PORT-REGISTRY.md      # DOM selectors, ports, and performance invariants
├── logs/
│   └── .gitkeep                         # Directory anchor (self-heal.log rotated at 64 KB)
├── mcp/
│   └── dsh-core-server.mjs              # Hardened zero-dependency hot-swap MCP gateway
├── rules/
│   └── AGENTS.md                        # Plugin agent operating rules & invariants (< 2.2 KB)
├── scripts/
│   ├── cdp-injector.mjs                 # Multi-port CDP injector, benchmark & fail-closed ASAR repacker
│   └── session-start-hook.mjs           # SessionStart hook runner (300ms stdin cap, 2500ms watchdog)
├── skills/agy-dsh-heal/
│   └── SKILL.md                         # Canonical 3-tier self-healing skill (< 5 KB)
├── tests/
│   ├── acceptance/                      # Poteto acceptance invariant suite (8 checks)
│   └── unit/                            # Effort oscillation & Pure Cat regression tests
├── tools/
│   ├── showcase-preview.html            # Interactive Showcase Studio (Doodle + Pure Cat 7-state + Light Mode)
│   └── system-health.mjs                # Antigravity.exe RAM & CDP diagnostic tool
├── hooks.json                           # SessionStart lifecycle hook config
├── package.json / package-lock.json     # Pinned @electron/asar@4.3.4 (Classic script safe)
├── plugin.json                          # Antigravity plugin manifest (v3.3.0)
└── README.md                            # Repository end-to-end documentation
```

## License
MIT License. Designed and maintained for Google Antigravity 2.0.
