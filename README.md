# AGY-DSH Harness for Google Antigravity 2.0

> Zero-bloat matte `#111113` theme engine, dynamic per-model Context/Token HUD, Est. Session Cost v2, on-demand Model Quota Pool, 1-Click `⚡ Seal`, Interactive Thinking Effort Slider, Smooth Caret, **Astro Cat Buddy** (30s idle sleep), and native cold-boot persistence for Google Antigravity 2.0.

![Hero Home Screen Banner](docs/assets/01-home-cosmic-doodle.png)

---

## Overview

**AGY-DSH Harness (Phase 5.0)** is an agentic engineering framework and Antigravity plugin built specifically for Google Antigravity 2.0. It transforms the default Onyx dark navy interface (`#001B4C`) into a `#111113` matte dark surface with a single-layer 26-icon pastel cosmic doodle canvas, embeds an always-visible Context Window & 1-Click `⚡ Seal` HUD dock, computes live session cost and cache savings across full trajectory histories, inspects 5h/weekly model quota pools on demand, adds an interactive Thinking Effort Slider and IME-safe Smooth Caret, features the AGY-native **Astro Cat Buddy** pixel mascot, and persists natively on cold boot inside `resources/app.asar` with zero background daemons.

---

## Feature Showcase

### 1. Single-Layer Multi-Color Pastel Cosmic Doodle
![Hero Home Screen Canvas](docs/assets/01-home-cosmic-doodle.png)
- **Home Screen Canvas Art**: Inline SVG pattern featuring 26 astronomical and engineering icons (planets, rockets, AI chips, code brackets, constellation graphs, and star fields).
- **Catppuccin Mocha Soft Pastels**: Lavender (`#b4befe`), Peach (`#fab387`), Mint (`#a6e3a1`), Sky (`#89dceb`), Mauve (`#cba6f7`), and Soft Yellow (`#f9e2af`).
- **Hollow Elliptical Mask**: Radial cutout around the Antigravity "A" logo and greeting text (`ellipse 240px 95px at 50% 42%`).

### 2. Real-Time Dynamic Context & 1-Click `⚡ Seal` HUD Dock
![Chat HUD Dock](docs/assets/02-chat-hud-dock.png)
- **Dedicated Composer Status Strip**: `#agy-dsh-pill-bar` anchored directly above `.agy-composer-footer`, locked to 2 buttons:
  1. **Mini Context Pill (`#agy-mini-context-pill`)**: Displays dynamic compaction budget usage (`Ctx: XX% (Xk/Y) · Cache: XX%`) calibrated per model (`effectiveLimit = min(250k, windowSize)`).
  2. **1-Click `⚡ Seal` Pill (`#agy-seal-pill`)**: Instant session handoff with Draft Safety Guard (`⚠️ Input not empty` when editor is non-empty; auto-inject + auto-send when empty) and automatic alert highlight at `>= 80%`.
- **Responsive Auto-Compact Mode**: `ResizeObserver` switches to compact labels and politely hides Astro Cat Buddy when composer width drops below `480px`.

### 3. Interactive Context Breakdown, Cost v2 & Model Quota Pool
![Context Breakdown Popover](docs/assets/03-context-popover-breakdown.png)
- Hovering `#agy-mini-context-pill` opens `#agy-ctx-popover` displaying:
  - Model Identity, Compaction Budget (`effectiveLimit`), and Model Raw Limit (`windowSize`)
  - Turn Input/Output, Cache Read, Cache Write, and Cache Hit Rate
  - Base Context summary and Session Total (hydrated from full `getCascadeTrajectory` LRU cache + `localStorage['agy-dsh-usage-v2']`)
  - **Est. Session Cost** & **Saved via Cache** (per-model pricing with separate `cacheWriteTokens` handling)
  - **Quota (5h) & Quota (Weekly)** with reset countdown ETA via on-demand `retrieveUserQuotaSummary` (60s TTL, zero idle polling)

### 4. Interactive Thinking Effort Slider, Smooth Caret & Astro Cat Buddy
- **Thinking Effort Slider (`#agy-effort-popover`)**: Click the effort badge (`Low`, `Medium`, `High`, `XHigh`, etc.) inside `[data-testid="model-selector-trigger"]` to switch effort presets via a lightweight **Claude** (dot-matrix) or **Codex** (gradient track) slider.
- **Smooth Typing Caret (`.agy-smooth-caret`)**: IME-safe smooth cursor interpolation inside the composer editor that cancels its `requestAnimationFrame` loop immediately after settling.
- **Astro Cat Buddy (`#agy-astro-cat`)**: Crisp-pixel `32x32` astronaut cat with Antigravity "A" visor badge perched on the composer card. Reacts to `idle`, `thinking`, `working`, `happy`, `error`, and enters `sleeping` after **30 seconds** of inactivity (halting all timers for 0% idle compute).

### 5. Responsive Turn Token Metrics & Code Block Tools
![Turn Token Counter](docs/assets/06-turn-token-counter.png)
- Injects live token consumption stats (`in · out (think) · cache`) into `[data-testid="cascade-system-message-toolbar"]`.
- Adds Line Wrap and Line Numbers toggles (`.agy-code-tool`) to code blocks, persisted in cookie `agy-code`.

---

## Quickstart & Installation Modes

### Prerequisites
- **Operating System**: Windows 10/11 (primary), macOS / Linux compatible
- **Runtime**: Node.js (v18 or newer)
- **Host Application**: Google Antigravity 2.0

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
| `node scripts/cdp-injector.mjs status` | Inspect injection status, model limits, Astro Cat state, and active windows |
| `node scripts/cdp-injector.mjs benchmark` | Measure payload size, renderer JS heap, DOM node count, and tick timing |
| `node scripts/cdp-injector.mjs install-native` | Install permanent zero-daemon cold-boot loader in `app.asar` |
| `node scripts/cdp-injector.mjs uninstall-native` | Restore stock `app.asar` from automatic backup |
| `node scripts/cdp-injector.mjs panic-remove` | Circuit breaker: remove all injected elements, listeners, and styles |

---

## Project Structure

```text
agy-dsh-harness/
├── .handoff/
│   ├── STATE.md                  # Persistent session state and progress tracking
│   └── DECISIONS.md              # Architecture decisions (ADR-001 to ADR-021) & failure logs
├── dist/
│   ├── custom-theme.css          # Matte theme, pastel cosmic doodle, effort slider & Astro Cat CSS
│   └── hud-overlay.js            # Client runtime v2.0.0 (HUD, Cost v2, Quota, Effort, Caret, Astro Cat)
├── docs/
│   ├── assets/                   # Showcase screenshots
│   ├── 01-ARCHITECTURE-SPEC.md   # Technical specification & zero-idle compute budget
│   ├── 02-FEATURE-MAP-ROADMAP.md # Feature matrix and milestones (Phase 1.0 - 5.0)
│   ├── 03-RISK-AND-SELF-HEALING.md # Recovery protocols and diagnostic SOPs
│   └── 04-DOM-AND-PORT-REGISTRY.md # DOM selectors, ports, and performance invariants
├── logs/
│   └── .gitkeep                  # Directory anchor
├── mcp/
│   └── dsh-core-server.mjs       # Zero-dependency hot-swap MCP gateway
├── rules/
│   └── AGENTS.md                 # Plugin agent operating rules
├── scripts/
│   ├── cdp-injector.mjs          # Multi-platform CDP injector, benchmark & native ASAR repacker
│   └── session-start-hook.mjs    # SessionStart hook runner with 2500ms watchdog
├── skills/agy-dsh-heal/
│   └── SKILL.md                  # Self-healing skill definition
├── tools/
│   ├── showcase-preview.html     # Static preview asset
│   └── system-health.mjs         # Antigravity.exe RAM & CDP diagnostic tool
├── hooks.json                    # SessionStart lifecycle hook config
├── main.js / preload.js / utils.js # Reference copies of patched Electron files
├── plugin.json                   # Antigravity plugin manifest
├── README.md                     # Documentation
└── SKILL.md                      # Repository development protocol skill
```

## License
MIT License. Designed and maintained for Google Antigravity 2.0.
