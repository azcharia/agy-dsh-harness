# AGY-DSH Harness for Google Antigravity 2.0

> Zero-bloat Matte `#111113` theme engine, minimalist Operate UI (`v3.0.0`), real per-model Context/Token circular gauges, in-composer `View Usage` analytics, 1-Click `Seal`, Unified Segmented Effort Control, Lexical Smooth Caret, **Duo Cowork Pixel Mascots** (calm organic cadence + 30s idle sleep), and native cold-boot persistence for Google Antigravity 2.0.

![Hero Home Screen Banner](docs/assets/01-home-cosmic-doodle.png)

---

## Overview

**AGY-DSH Harness (Phase 6.1 / v3.0.0)** is an agentic engineering framework and Antigravity plugin built specifically for Google Antigravity 2.0. It replaces the default Onyx navy surface (`#001B4C`) with a matte `#111113` canvas and a subtle two-tone slate-lavender (`~6%` opacity) 26-icon cosmic doodle on Home, embeds a minimalist Context Window micro-strip (`16px` circular SVG gauge) and 1-Click `Seal` button, provides a hover-preview / click-to-pin popover with `Session` (`40px` ring, Cost v2, 5h/Weekly Quota) and on-demand `View Usage` analytics, offers a unified segmented Thinking Effort control and Lexical-accurate Smooth Caret, features expressive **Duo Cowork Pixel Mascots** (`48px` Astro Cat + `28px` Mini Cowork Buddy), and persists natively on cold boot inside `resources/app.asar` with zero background daemons.

---

## End-to-End Architecture & Lifecycle

Every file in the repository plays one focused role across boot, live runtime, and post-update self-healing:

```mermaid
flowchart LR
    Boot["Antigravity Cold Boot (resources/app.asar)"] -->|"dist/main.js + dist/utils.js (#111113)"| Renderer["Chromium Renderer (dom-ready)"]
    Renderer -->|"insertCSS + executeJavaScript"| ThemeHUD["dist/custom-theme.css + dist/hud-overlay.js"]
    ThemeHUD -->|"Fiber & Store Hooks"| Modules["Gauges / View Usage / Effort / Caret / Duo Mascots"]
    Hook["Antigravity SessionStart (hooks.json)"] -->|"session-start-hook.mjs (2500ms watchdog)"| SelfHeal["scripts/cdp-injector.mjs self-heal"]
    SelfHeal -->|"Refreshes app.asar + Live CDP"| Boot
    SelfHeal -->|"Injects Running Windows"| ThemeHUD
    MCP["mcp/dsh-core-server.mjs (On-Demand)"] -->|"Dynamic ESM Import"| Tools["tools/system-health.mjs + showcase-preview.html"]
```

- **Cold Boot Layer:** [scripts/cdp-injector.mjs](file:///d:/WORK/agy%20dsh%20harness/scripts/cdp-injector.mjs) patches `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`) so windows open in `#111113` immediately with persistent Zoom shortcuts (`Ctrl+=`, `Ctrl+-`, `Ctrl+0`). Reference snapshots of the patched Electron files are stored at root ([main.js](file:///d:/WORK/agy%20dsh%20harness/main.js), [preload.js](file:///d:/WORK/agy%20dsh%20harness/preload.js), [utils.js](file:///d:/WORK/agy%20dsh%20harness/utils.js)).
- **Live Runtime Layer:** [dist/custom-theme.css](file:///d:/WORK/agy%20dsh%20harness/dist/custom-theme.css) overrides Onyx palette tokens, Home doodle, and motion keyframes, while [dist/hud-overlay.js](file:///d:/WORK/agy%20dsh%20harness/dist/hud-overlay.js) (`v3.0.0`) binds React Fiber (`trajectorySlice`, `agentService`, `rootStore`) and Lexical selection observers without polling daemons or idle reflows.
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

### 4. Unified Segmented Effort Control, Lexical Smooth Caret, & Duo Cowork Mascots
![Segmented Effort and Duo Cowork Mascots](docs/assets/05-effort-and-duo-mascots.png)
- **Thinking Effort Control (`#agy-effort-popover`):** Click the effort badge (`Low`, `Medium`, `High`, `Extra`/`XHigh`, etc.) inside `[data-testid="model-selector-trigger"]` to switch presets via one pure-CSS segmented control (`150ms` sliding indicator + 1-line descriptor, zero `<canvas>` or RAF).
- **Smooth Typing Caret (`.agy-smooth-caret`):** Lexical-aware, IME-safe smooth cursor interpolation across Text nodes, `<br>` newlines, `Shift+Enter`, inline chips, arrows, and scroll bounds (`selectionchange` + coalesced post-commit `requestAnimationFrame`), with pre-paint snap on focus and immediate hide (`data-visible="false"`, `visibility: hidden`) on non-collapsed selection or blur.
- **Duo Cowork Pixel Mascots (`#agy-mascot-duo`):** `48px` `#agy-astro-cat` + `28px` `#agy-cowork-buddy` crisp-pixel SVGs perched on `.surface-composer-card` with calm organic motion cycles (`1.15s` to `4.8s`), smooth stage-effect crossfades (`360ms-480ms`), `520ms` SVG pose morphing, `1200ms` active dwell hysteresis, and a **Neutral Resting/Breathing Transition Bridge (`resting`)**:
  - `resting` (Transition Interlude): calm upright stance with soft chest breathing (`2.8s`) inserted automatically between distinct animation changes (`wake 750ms`, `switch 850ms`, `windDown 1750ms`) so transitions from `thinking` <-> `working` <-> `happy` <-> `idle` sleep never cut abruptly.
  - `thinking`: above-mascot buffering spinner + bouncing 3-dot pill (`.mascot-buffer`), gentle float (`3.4s`), and contemplative head tilt.
  - `working`: cheerful squash-and-stretch hops (`1.9s`), happy curved eyes, and gracefully arcing pixel star orb (`.mascot-play-orb`, `2.6s`).
  - `idle`: curled deep-sleep poses side-by-side (`data-pose="sleep"`) with tranquil breathing (`4.8s`) and drifting `Zzz` bubbles (`3.6s`).
  - `sleeping`: halts every CSS animation and transition (`animation: none !important; transition: none !important;`) after **30 seconds** idle (`sleeping`) or when `document.hidden`.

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
