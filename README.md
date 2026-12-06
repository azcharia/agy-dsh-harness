# AGY-DSH Harness for Google Antigravity 2.0

> Function-first Matte `#111113` theme engine, minimalist Operate UI (`v3.1.0`), real per-model Context/Token circular gauges, enum-mapped per-step API-equiv cost & `Est. Runway`, in-composer `View Usage` analytics, 1-Click `Seal`, Unified Segmented Effort Control, Cached-Focus Lexical Smooth Caret, **Articulated Duo Mascots (Nova Astro-Cat & Bit Mini-Bot)** with zero-DOM-swap fluid transitions + 30s idle sleep, and update-safe native cold-boot persistence for Google Antigravity 2.0.

![Hero Home Screen Banner](docs/assets/01-home-cosmic-doodle.png)

---

## Overview

**AGY-DSH Harness (Phase 6.2 / v3.1.0)** is a function-first agentic engineering framework and Antigravity plugin built specifically for Google Antigravity 2.0. It replaces the default Onyx dark surface with a Light-Mode-safe matte `#111113` canvas and subtle two-tone slate-lavender (`~6%` opacity) 26-icon cosmic doodle on Home without hijacking native Antigravity menus, Zoom persistence, or upstream unpacked native modules. It embeds a minimalist Context Window micro-strip (`16px` circular SVG gauge) and 1-Click `Seal` button, provides a hover-preview / click-to-pin popover with `Session` (`40px` ring, enum-mapped per-step API-equiv Cost with `>200k` tiering, `Pricing Basis`, `Est. Runway`, matched 5h/Weekly Quota Pool) and on-demand `View Usage` analytics (`Gemini 4 Neon`, `Carbon`, `Hydrogen`, `Orchestrator`, `Claude 5.5`), offers a unified segmented Thinking Effort control and Cached-Focus Lexical Smooth Caret, features unmistakable **Articulated Duo Mascots** (**Nova** `52px` Astro-Cat + **Bit** `34px` Mini-Bot), and persists natively on cold boot inside `resources/app.asar` with dynamic unpacked preservation, 100% post-pack integrity verification, and zero background daemons.

---

## End-to-End Architecture & Lifecycle

Every file in the repository plays one focused role across boot, live runtime, and post-update self-healing:

```mermaid
flowchart LR
    Boot["Antigravity Cold Boot (resources/app.asar)"] -->|"dist/main.js + dist/utils.js (#111113 Dark Only)"| Renderer["Chromium Renderer (dom-ready)"]
    Renderer -->|"Single Idempotent Style + HUD"| ThemeHUD["dist/custom-theme.css + dist/hud-overlay.js (v3.1.0)"]
    ThemeHUD -->|"Fiber & Store Hooks"| Modules["Gauges / Per-Step Cost / View Usage / Effort / Caret / Nova & Bit"]
    Hook["Antigravity SessionStart (hooks.json)"] -->|"session-start-hook.mjs (2500ms watchdog)"| SelfHeal["scripts/cdp-injector.mjs self-heal"]
    SelfHeal -->|"Dynamic unpackDir + 100% Integrity Gate"| Boot
    SelfHeal -->|"Live WebSocket Inject"| ThemeHUD
    MCP["mcp/dsh-core-server.mjs (On-Demand)"] -->|"Dynamic ESM Import"| Tools["tools/system-health.mjs + showcase-preview.html"]
```

- **Cold Boot Layer (Function-First):** [scripts/cdp-injector.mjs](file:///d:/WORK/agy%20dsh%20harness/scripts/cdp-injector.mjs) surgically patches installed `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`) with dynamic `unpackDir` discovery, 100% stock file/unpacked integrity verification, version/SHA-256-locked `app.asar.staged.meta.json`, early `--remote-debugging-port=0`, Light-Mode-safe `#111113` boot surface, and single idempotent `#agy-dsh-theme-css` injection — leaving Antigravity's native Menu and built-in Zoom persistence 100% untouched.
- **Live Runtime Layer:** [dist/custom-theme.css](file:///d:/WORK/agy%20dsh%20harness/dist/custom-theme.css) uses scoped Dark-Matte selectors (zero `body *` universal selectors), Home doodle, and continuous GPU-transitioned choreography for Nova & Bit, while [dist/hud-overlay.js](file:///d:/WORK/agy%20dsh%20harness/dist/hud-overlay.js) (`v3.1.0`) binds React Fiber (`trajectorySlice`, `agentService`, `rootStore`), live `clientModelConfigs` enum maps, `150ms`-debounced `rootObserver`, `2000ms`-debounced `localStorage` persistence, and Cached-Focus Lexical Smooth Caret (`0` RAFs outside composer).
- **Self-Healing & Diagnostics Layer:** [hooks.json](file:///d:/WORK/agy%20dsh%20harness/hooks.json) invokes [scripts/session-start-hook.mjs](file:///d:/WORK/agy%20dsh%20harness/scripts/session-start-hook.mjs) on `SessionStart` to recover automatically after upstream Antigravity updates, backed by [rules/AGENTS.md](file:///d:/WORK/agy%20dsh%20harness/rules/AGENTS.md), [skills/agy-dsh-heal/SKILL.md](file:///d:/WORK/agy%20dsh%20harness/skills/agy-dsh-heal/SKILL.md), and [tools/system-health.mjs](file:///d:/WORK/agy%20dsh%20harness/tools/system-health.mjs).

---

## Feature Showcase

### 1. Subtle Two-Tone Slate-Lavender Cosmic Doodle (~6% Opacity)
![Hero Home Screen Canvas](docs/assets/01-home-cosmic-doodle.png)
- **Home Screen Canvas Art:** Single-layer inline SVG pattern featuring 26 astronomical and engineering icons (planets, rockets, AI chips, code brackets, constellation graphs, and star fields).
- **Subtle Two-Tone Palette:** Muted Slate (`#94a3b8`) and Soft Lavender (`#b4befe`) at `--dsh-doodle-opacity: 0.06` for distraction-free focus on `#111113`.
- **Hollow Elliptical Mask:** Radial cutout around the Antigravity "A" logo and greeting text (`ellipse 240px 95px at 50% 42%`).

### 2. Minimalist Composer Micro-Strip, 1-Click `Seal`, & Active Mascots
![Chat HUD Dock](docs/assets/02-chat-hud-dock.png)
- **Dedicated Composer Micro-Strip:** `#agy-dsh-pill-bar` anchored directly above `.agy-composer-footer`, locked to 2 zero-emoji controls (`6px` radius):
  1. **Context Circular Gauge (`#agy-mini-context-pill`):** `16px` inline SVG ring + compact readout (`XX% · Xk / Y · ZZ%`) scaled strictly against real per-model capacity (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex).
  2. **1-Click `Seal` Button (`#agy-seal-pill`):** Checkpoint SVG + `Seal` (`Seal Now` at `>= 80%`) with Draft Safety Guard (`Input not empty` when editor has unsent text; auto-inject + auto-send when empty).
- **Responsive Auto-Compact Mode:** `ResizeObserver` switches to compact labels and politely hides `#agy-mascot-duo` when composer width drops below `480px`.

### 3. Interactive Context Popover (`Session` & `View Usage`)
| Tab `Session` | Tab `View Usage` |
|---|---|
| ![Context Breakdown Popover](docs/assets/03-context-popover-breakdown.png) | ![View Usage Analytics Tab](docs/assets/04-view-usage-analytics.png) |

- Hovering `#agy-mini-context-pill` opens a preview of `#agy-ctx-popover` (`340px`); clicking pins it (`data-pinned="true"`) to inspect metrics, switch tabs, or scroll; clicking outside or pressing `Esc` closes it:
  - **Tab `Session`:** `40px` circular gauge + model identity + `used / windowSize` header, 2-column metric grid (`Turn In / Out`, `Cache Hit Rate`, `Est. Session Cost`, `Saved via Cache`), `Base Context` / `Session Total` rows, and `Quota (5h)` / `Quota (Weekly)` progress bars (`retrieveUserQuotaSummary`, 60s TTL on-demand).
  - **Tab `View Usage`:** Computed on-demand from `localStorage['agy-dsh-usage-v2']` (up to 50 sessions) + `rootStore.getState().trajectorySummaries.summaries`, showing total tracked/host sessions, cumulative spend & cache savings, proportional model-family bars, and recent session rows.

### 4. Unified Segmented Effort Control, Lexical Smooth Caret, & Articulated Duo Mascots (Nova & Bit)
![Segmented Effort and Duo Cowork Mascots](docs/assets/05-effort-and-duo-mascots.png)
- **Thinking Effort Control (`#agy-effort-popover`):** Click the effort badge (`Low`, `Medium`, `High`, `Extra`/`XHigh`, etc.) inside `[data-testid="model-selector-trigger"]` to switch presets via one pure-CSS segmented control (`150ms` sliding indicator + 1-line descriptor, zero `<canvas>` or RAF).
- **Cached-Focus Smooth Typing Caret (`.agy-smooth-caret`):** Lexical-aware, IME-safe smooth cursor interpolation across Text nodes, `<br>` newlines, `Shift+Enter`, inline chips, arrows, and scroll bounds (`selectionchange` + coalesced post-commit `requestAnimationFrame`), bailing out with **0 RAFs** when focus is outside the composer editor, pre-paint snap on focus, and immediate hide (`data-visible="false"`, `visibility: hidden`) on non-collapsed selection or blur.
- **Articulated Duo Cowork Mascots (`#agy-mascot-duo` — Nova Astro-Cat `52px` & Bit Mini-Bot `34px`):** Persistent single-DOM articulated vector rigs perched on `.surface-composer-card` (zero `innerHTML` swaps on state changes!). Every posture and expression crossfades smoothly via GPU-accelerated CSS transitions (`420ms–480ms`) through the neutral `resting` interlude (`wake 420ms`, `pokeWake 300ms`, `switch 520ms`, `windDown 1100ms`, `MASCOT_MIN_DWELL_MS = 1100`):
  - **Nova (Astro-Cat):** Crisp pearl-white cat with pointed ears, pastel peach inner ears, tabby tufts, whiskers, translucent space-helmet halo, star collar gem, articulated paws, sweeping tail, and natural periodic eye-blink.
  - **Bit (Mini-Bot):** Rounded silver-white floating companion with mood-synced glowing spring antenna, articulated side thruster wings, and obsidian visor screen with crossfading LED eyes.
  - **States:** `resting` (calm breathing + blink), `thinking` (curious head tilt + lavender scanning dots + buffering pill), `working` (alternating hops + paw tap + wagging tail + arcing star spark), `happy` (joyful bounce + `◠ ◠` eyes + blush), `idle` (curled cozy nap + `Zzz`), `error` (head shake + `!` alert), and `sleeping` (`animation: none !important; transition: none !important; will-change: auto !important;` after **30s** idle or hidden tab).

### 5. Responsive Turn Token Metrics & Code Block Tools
![Turn Token Counter](docs/assets/06-turn-token-counter.png)
- Injects clean tabular token consumption stats (`733.2k in · 113.8k out (43k think) · 12.7M cache (95% hit)`) into `[data-testid="cascade-system-message-toolbar"]`.
- Adds Line Wrap and Line Numbers toggles (`.agy-code-tool`) to code blocks, persisted in cookie `agy-code`.

---

## Quickstart & Installation Modes

### Prerequisites
- **Operating System:** Windows 10/11 (primary), macOS / Linux compatible
- **Runtime:** Node.js (v18 or newer)
- **Host Application:** Google Antigravity 2.0

### Mode 1: Instant Live Apply (Zero File Modifications)
```bash
node scripts/cdp-injector.mjs apply
```

### Mode 2: Permanent Cold-Boot Persistence (Recommended)
```bash
node scripts/cdp-injector.mjs install-native
```
- Backs up stock `app.asar` to `app.asar.backup`.
- Patches Electron Main Process (`dist/main.js`) and `dist/utils.js` for zero-flash `#111113` startup and `BaseWindow` Zoom shortcuts (`Ctrl+=`, `Ctrl+-`, `Ctrl+0`).
- Updates `app_storage.json` (`hubSurfaceBackgroundColor: "#111113"`).
- Runs with **0 background Node.js daemons**.

### Mode 3: Uninstall & Stock Recovery
```bash
node scripts/cdp-injector.mjs uninstall-native
```

---

## Self-Healing & App Update Protocol

When Google Antigravity updates and overwrites `resources/app.asar`, `SessionStart` (`hooks.json` -> `scripts/session-start-hook.mjs`) automatically triggers silent background recovery, or you can run:
```bash
node scripts/cdp-injector.mjs self-heal
```

---

## CLI Command Reference

| Command | Purpose |
|---|---|
| `node scripts/cdp-injector.mjs self-heal` | Single-door recovery: live injection, backup sync, and native ASAR repack |
| `node scripts/cdp-injector.mjs apply` | Inject theme and HUD into all running non-data Antigravity windows |
| `node scripts/cdp-injector.mjs status` | Inspect injection status, real model window, Duo Mascot state, and active windows |
| `node scripts/cdp-injector.mjs benchmark` | Measure payload size, renderer JS heap, DOM node count, and tick timing |
| `node scripts/cdp-injector.mjs install-native` | Install permanent zero-daemon cold-boot loader in `app.asar` |
| `node scripts/cdp-injector.mjs uninstall-native` | Restore stock `app.asar` from automatic backup |
| `node scripts/cdp-injector.mjs panic-remove` | Circuit breaker: remove all injected elements, listeners, and styles |

---

## Project Structure

```text
agy-dsh-harness/
├── .handoff/
│   ├── STATE.md                         # Persistent session state and progress tracking
│   └── DECISIONS.md                     # Architecture decisions (ADR-001 to ADR-024) & FAIL-001..010
├── dist/
│   ├── custom-theme.css                 # Matte theme, ~6% doodle, gauges, effort & duo mascot CSS
│   └── hud-overlay.js                   # Client runtime v3.0.0 (fiber hooks, View Usage, caret, mascots)
├── docs/
│   ├── assets/                          # Live 1:1 Antigravity 2.0 screenshots (01..06)
│   ├── 01-ARCHITECTURE-SPEC.md          # End-to-end architecture, compute budget & data flow
│   ├── 02-FEATURE-MAP-ROADMAP.md        # Feature matrix (F1..F10) and milestone timeline
│   ├── 03-RISK-AND-SELF-HEALING.md      # Recovery protocols & scenario catalog (SKENARIO A..N)
│   └── 04-DOM-AND-PORT-REGISTRY.md      # DOM selectors, ports, and performance invariants
├── logs/
│   └── .gitkeep                         # Directory anchor
├── mcp/
│   └── dsh-core-server.mjs              # Zero-dependency hot-swap MCP gateway
├── rules/
│   └── AGENTS.md                        # Plugin agent operating rules & system overview
├── scripts/
│   ├── cdp-injector.mjs                 # Multi-platform CDP injector, benchmark & ASAR repacker
│   └── session-start-hook.mjs           # SessionStart hook runner with 2500ms watchdog
├── skills/agy-dsh-heal/
│   └── SKILL.md                         # 3-tier self-healing skill (mirrored to global config)
├── tools/
│   ├── showcase-preview.html            # Interactive Phase 6.1 Showcase Studio
│   └── system-health.mjs                # Antigravity.exe RAM & CDP diagnostic tool
├── hooks.json                           # SessionStart lifecycle hook config
├── main.js / preload.js / utils.js      # Reference copies of patched Electron Main/Preload/Utils
├── plugin.json                          # Antigravity plugin manifest (v3.0.0)
├── README.md                            # Repository end-to-end documentation
└── SKILL.md                             # Repository development protocol skill
```

## License
MIT License. Designed and maintained for Google Antigravity 2.0.
