# agypulse

> Native-preserving inline composer telemetry, zero-oscillation effort control, smooth caret, minimalist corner status sign, and version-first ASAR self-healing plugin (`v4.0.0`) for Google Antigravity Desktop (`v2.41.1+`).

![agypulse Native Inline HUD & Corner Status Sign](docs/assets/01-agypulse-inline-hud.png)

---

## Core Philosophy

**agypulse (`v4.0.0`)** is a lightweight, performance-first extension for Google Antigravity Desktop that **never overrides Antigravity's native look & feel**:

- **100% Native-Preserving:** Zero theme color hijacking, zero `dist/utils.js` or `app_storage.json` patches, zero Home screen overrides, zero WCV browser-hole interference. Every injected control inherits Antigravity's native Dark/Light CSS tokens (`--card`, `--popover`, `--secondary`, `--foreground`, `--muted-foreground`, `--border`, `--primary`).
- **Inline Telemetry Beside the Model Selector:** Context window ring (`14px`), real per-model capacity (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex), post-`/compact` drop, and hover/pin `Session` + `View Usage` + 1:1 native Account Quota pools sit directly inline to the right of `[data-testid="model-selector-trigger"]` — keeping the composer footer clear and clutter-free.
- **Zero-Oscillation Effort Switch:** Native-token `150ms` segmented effort popover supporting multi-word efforts (`Extra High` / `XHigh`) and Orchestrator planners with `0` steady-state DOM writes.
- **Minimalist Corner Status Sign (Zero Text, Zero Mascots):** Compact pure-animation glyph pill at the top-right outer rim of `.surface-composer` with smooth `140ms` phase morph across all 6 live agent phases (`thinking` 3-bar wave, `working` orbital spin, `responding` 3-dot wave, `waiting` beacon pulse, `done` stroke-draw check, `error` alert beat) — fading to `0%` compute at rest.
- **Version-First Self-Heal (`v2.41.1+` Safe):** Always inspects installed `resources/app.asar` (`package.json`, `dist/main.js` anchors, and **both** `unpackDir` directories + root `unpack` files such as `icon.ico` in `v2.41.1+`) before patching, backed by `vm.Script` syntax gates, fail-closed integrity verification, and an O(1) `sourceMtimeMs` zero-I/O fast-path.

---

## Architecture

```mermaid
flowchart LR
    Inspect["agypulse inspect (Version-First Pre-Flight)"] -->|"package.json + unpackDir + unpack (icon.ico)"| SelfHeal["scripts/agypulse.mjs self-heal"]
    Hook["SessionStart (hooks.json)"] -->|"session-start-hook.mjs (80ms stdin, 3s dedup)"| SelfHeal
    SelfHeal -->|"dist/main.js only (Zero Theme Hijack)"| ASAR["resources/app.asar"]
    ASAR -->|"mtimeMs-cached Hub-Only Loader"| Runtime["dist/agypulse.css + dist/agypulse.js (v4.0.0)"]
    Runtime -->|"Fiber + Lazy Redux Store"| UI["Inline Bar / Quota Popover / Effort / Caret / Corner Sign"]
    MCP["mcp/agypulse-server.mjs (On-Demand)"] -->|"mtimeMs cache"| Health["tools/system-health.mjs"]
```

---

## Feature Showcase

### 1. Inline Telemetry Bar & Corner Status Sign
![agypulse Inline Composer Bar & Status Signs](docs/assets/02-agypulse-status-and-effort.png)
- **Inline Context Pill (`#agypulse-inline-bar`):** Mounted right beside `[data-testid="model-selector-trigger"]` with hairline divider, `14px` circular SVG gauge, and auto-compact mode below `560px`.
- **Context & View Usage Popover (`#agypulse-ctx-popover`):** Hover preview / click pin showing Turn In/Out, Cache Hit %, Est. API Cost, Saved via Cache, Est. Runway, `View Usage` 50-session analytics, and live `8s`-TTL native Account Quota pools.
- **Zero-Oscillation Effort Control (`#agypulse-effort-popover`):** Pure-CSS `150ms` segmented bar for standalone & Orchestrator models including multi-word `Extra High` / `XHigh`.
- **Corner Status Sign (`#agypulse-status-sign`):** Pure-animation GPU (`transform` + `opacity`) cues with `140ms` phase morph pause for `thinking`, `working`, `responding`, `waiting`, `done`, and `error`; zero text labels, hidden with `0%` compute at rest.
- **Smooth Caret, Turn Token Counter & Code Block Tools:** Coalesced post-commit Lexical smooth caret (`0` RAF outside editor), tabular turn tokens, and code wrap/line-number toggles.

---

## CLI & Global Plugin Usage

### Prerequisites
- Node.js `>= 22` (`npm install` pins `@electron/asar@4.3.4`)
- Google Antigravity Desktop (`v2.41.1+`)

### Commands
| Command | Purpose |
|---|---|
| `node scripts/agypulse.mjs inspect` | Version-first pre-flight: inspect installed Antigravity version, `unpackDir` + `unpack` layout, and CDP ports |
| `node scripts/agypulse.mjs self-heal` | Inspect version, apply live via CDP if available, and verify/stage `resources/app.asar` patch |
| `node scripts/agypulse.mjs status` | Check installed native patch status, unpacked layout, and live Hub telemetry |
| `node scripts/agypulse.mjs benchmark` | Measure payload size (`~163 KB`), JS heap, DOM nodes, and tick compute |
| `node scripts/agypulse.mjs apply` | Inject `dist/agypulse.css` and `dist/agypulse.js` into running Hub windows |
| `node scripts/agypulse.mjs panic-remove` | Circuit breaker: remove all injected DOM nodes, observers, and styles |
| `node scripts/agypulse.mjs uninstall-native` | Restore stock `resources/app.asar` from automatic backup |

> **Zero-Manual Updates:** Changes to `dist/agypulse.css` or `dist/agypulse.js` apply immediately via `node scripts/agypulse.mjs apply` or automatically on next launch. When a new Antigravity Desktop version updates `app.asar` while running, `SessionStart` self-heal stages `app.asar.staged` and arms a zero-CPU kernel `Wait-Process` exit-swapper — simply close & reopen Antigravity normally and `app.asar` swaps automatically (`apply-staged-asar.cmd` remains optional for instant 1-click restart).

### Global Plugin Registration
Link this repository into `~/.gemini/config/plugins/agypulse` so `hooks.json` and `/agypulse-heal` stay active across every workspace, while `AGENTS.md` applies only inside this repository.

---

## Project Structure

```text
agypulse/
├── dist/
│   ├── agypulse.css              # Native-preserving inline HUD, effort, caret & corner sign CSS (~14 KB)
│   └── agypulse.js               # v4.0.0 runtime telemetry, zero-oscillation effort & corner sign (~149 KB)
├── scripts/
│   ├── agypulse.mjs              # Version-first CLI, CDP injector & v2.41.1+ ASAR self-heal engine
│   ├── session-start-hook.mjs    # 80ms stdin + 3s dedup SessionStart hook runner
│   └── verify-cli.mjs            # Poteto verification gate (boundary, invariants, lint, runtime)
├── mcp/
│   └── agypulse-server.mjs       # On-demand zero-dependency stdio MCP gateway
├── AGENTS.md                     # Workspace-scoped operating rules & performance invariants
├── skills/agypulse-heal/SKILL.md # Version-first /agypulse-heal recovery skill
├── tests/
│   ├── acceptance/               # Poteto acceptance invariants
│   └── unit/agypulse.test.mjs    # Effort, native-preservation, status sign & v2.41.1 ASAR unit tests
├── tools/
│   ├── showcase-preview.html     # Native Dark & Light interactive preview
│   └── system-health.mjs         # Installed version, Antigravity.exe RAM & CDP probe
├── docs/                         # Architecture, feature map, self-healing & DOM registry + assets
├── hooks.json                    # SessionStart lifecycle hook
├── package.json                  # Pinned @electron/asar@4.3.4
└── plugin.json                   # Antigravity plugin manifest (agypulse v4.0.0)
```

## License
MIT License.
