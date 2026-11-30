# AGY-DSH Harness for Google Antigravity 2.0

> Zero-bloat matte `#111113` theme engine, minimalist Operate UI (`v3.0.0`), real per-model Context/Token circular gauges, in-composer `View Usage` analytics, 1-Click `Seal`, Unified Segmented Effort Control, Smooth Caret, **Duo Cowork Pixel Mascots** (30s idle sleep), and native cold-boot persistence for Google Antigravity 2.0.

![Hero Home Screen Banner](docs/assets/01-home-cosmic-doodle.png)

---

## Overview

**AGY-DSH Harness (Phase 6.1)** is an agentic engineering framework and Antigravity plugin built specifically for Google Antigravity 2.0. It transforms the default Onyx dark navy interface (`#001B4C`) into a `#111113` matte dark surface with a subtle two-tone slate-lavender (`~6%` opacity) 26-icon cosmic doodle canvas, embeds a minimalist Context Window micro-strip (`16px` circular SVG gauge) and 1-Click `Seal` button, provides a hover-preview / click-to-pin popover with `Session` (`40px` ring, Cost v2, 5h/Weekly Quota) and on-demand multi-session `View Usage` analytics, offers a unified segmented Thinking Effort control and Lexical-accurate Smooth Caret, features expressive **Duo Cowork Pixel Mascots** (`48px` Astro Cat + `28px` Mini Cowork Buddy), and persists natively on cold boot inside `resources/app.asar` with zero background daemons.

---

## Feature Showcase

### 1. Subtle Two-Tone Slate-Lavender Cosmic Doodle (~6% Opacity)
![Hero Home Screen Canvas](docs/assets/01-home-cosmic-doodle.png)
- **Home Screen Canvas Art**: Single-layer inline SVG pattern featuring 26 astronomical and engineering icons (planets, rockets, AI chips, code brackets, constellation graphs, and star fields).
- **Subtle Two-Tone Palette**: Muted Slate (`#94a3b8`) and Soft Lavender (`#b4befe`) at `--dsh-doodle-opacity: 0.06` for distraction-free focus on `#111113`.
- **Hollow Elliptical Mask**: Radial cutout around the Antigravity "A" logo and greeting text (`ellipse 240px 95px at 50% 42%`).

### 2. Minimalist Composer Micro-Strip & 1-Click `Seal`
![Chat HUD Dock](docs/assets/02-chat-hud-dock.png)
- **Dedicated Composer Micro-Strip**: `#agy-dsh-pill-bar` anchored directly above `.agy-composer-footer`, locked to 2 zero-emoji controls (`6px` radius):
  1. **Context Circular Gauge (`#agy-mini-context-pill`)**: `16px` inline SVG ring + compact readout (`XX% · Xk / Y · ZZ%`) scaled strictly against real per-model capacity (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex).
  2. **1-Click `Seal` Button (`#agy-seal-pill`)**: Clean checkpoint SVG + `Seal` (`Seal Now` at `>= 80%`) with Draft Safety Guard (`Input not empty` when editor has unsent text; auto-inject + auto-send when empty).
- **Responsive Auto-Compact Mode**: `ResizeObserver` switches to compact labels and politely hides `#agy-mascot-duo` when composer width drops below `480px`.

### 3. Interactive Context Popover (`Session` & `View Usage`)
![Context Breakdown Popover](docs/assets/03-context-popover-breakdown.png)
- Hovering `#agy-mini-context-pill` opens a quick preview of `#agy-ctx-popover` (`340px`); clicking pins it (`data-pinned="true"`) to switch tabs or scroll; clicking outside or pressing `Esc` closes it:
  - **Tab `Session`**: `40px` circular gauge + model identity + `used / windowSize` header, 2-column metric grid (`Turn In / Out`, `Cache Hit Rate`, `Est. Session Cost`, `Saved via Cache`), crisp single-line `Base Context` / `Session Total` rows, and `Quota (5h)` / `Quota (Weekly)` progress bars (`retrieveUserQuotaSummary`, 60s TTL on-demand).
  - **Tab `View Usage`**: Computed on-demand from `localStorage['agy-dsh-usage-v2']` (up to 50 sessions) + `rootStore.getState().trajectorySummaries.summaries`, showing total tracked/host sessions, cumulative spend & cache savings, proportional model-family bars, and recent session rows.

### 4. Unified Segmented Effort Control, Smooth Caret & Duo Cowork Mascots
- **Thinking Effort Control (`#agy-effort-popover`)**: Click the host-integrated effort badge (`Low`, `Medium`, `High`, `Extra`/`XHigh`, etc.) inside `[data-testid="model-selector-trigger"]` to switch presets via a single clean CSS segmented control (`150ms` sliding indicator + 1-line descriptor, zero `<canvas>` or RAF).
- **Smooth Typing Caret (`.agy-smooth-caret`)**: Lexical-aware, IME-safe smooth cursor interpolation across text nodes, `<br>` newlines, inline chips, arrows, and scroll bounds (`selectionchange` + coalesced post-commit `requestAnimationFrame`), with instant pre-paint snap and instant hide on non-collapsed selection or blur.
- **Duo Cowork Pixel Mascots (`#agy-mascot-duo`)**: `48px` `#agy-astro-cat` + `28px` `#agy-cowork-buddy` crisp-pixel SVGs perched on `.surface-composer-card` with distinct state choreography: above-mascot buffering spinner+dots when `thinking`, playful squash-and-stretch hops + arcing star orb when `working`, curled deep sleep with slow breathing and drifting `Zzz` bubbles when `idle`, click/completion celebration (`happy`), alert shake (`error`), and total zero-compute shutdown (`animation: none`) after **30 seconds** idle (`sleeping`).

### 5. Responsive Turn Token Metrics & Code Block Tools
![Turn Token Counter](docs/assets/06-turn-token-counter.png)
- Injects clean tabular token consumption stats (`in · out (think) · cache` in full mode; `Xk↓ Yk↑ Z%` in compact mode) into `[data-testid="cascade-system-message-toolbar"]`.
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
│   ├── STATE.md                  # Persistent session state and progress tracking
│   └── DECISIONS.md              # Architecture decisions (ADR-001 to ADR-024) & failure logs
├── dist/
│   ├── custom-theme.css          # Matte theme, subtle two-tone doodle, gauges, effort & duo mascot CSS
│   └── hud-overlay.js            # Client runtime v3.0.0 (Real limits, View Usage, Segmented Effort, Duo Mascots)
├── docs/
│   ├── assets/                   # Reference screenshots
│   ├── 01-ARCHITECTURE-SPEC.md   # Technical specification & zero-idle compute budget
│   ├── 02-FEATURE-MAP-ROADMAP.md # Feature matrix and milestones (Phase 1.0 - 6.0)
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
