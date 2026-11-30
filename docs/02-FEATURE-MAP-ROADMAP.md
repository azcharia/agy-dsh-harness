# 02 - Feature Map & Implementation Roadmap

## Core Architecture & Feature Matrix (Phase 6.0 / v3.0.0)
| ID | Component | Technical Mechanism | Overhead Target | Status |
| :--- | :--- | :--- | :--- | :--- |
| **F1** | **Real-Window Context Gauge & Turn Counter** | `hud-overlay.js`: `16px`/`40px` circular SVG rings dengan kapasitas asli model (`1M` Gemini, `200k` Claude, `131k` GPT-OSS, `272k` GPT-5/Codex) tanpa pembagi statis `250k` + thinking tokens. | `< 1 ms` idle tick | **Production Active** |
| **F2** | **1-Click `Seal` Auto-Send Button** | Capture-phase click delegation dengan ikon checkpoint SVG minimalis dan Draft Safety Guard (`Input not empty`). | 0 MB overhead | **Production Active** |
| **F3** | **Est. Session Cost v2 & In-Composer `View Usage`** | Full-history `getCascadeTrajectory` LRU cache (15 sesi) + `localStorage['agy-dsh-usage-v2']` (50 sesi) + `trajectorySummaries`, tersedia di tab `Session` & `View Usage` (`#agy-ctx-popover`). | On-demand only | **Production Active** |
| **F4** | **Matte Dark Theme + Subtle Two-Tone Doodle** | Pure CSS overrides `#111113` (`custom-theme.css`), `6px`/`12px` radii, font sans host untuk label + `tabular-nums` untuk metrik, serta 26-ikon doodle two-tone `#94a3b8`/`#b4befe` (`~6%` opacity). | Lighter than stock | **Production Active** |
| **F5** | **Zero-Flash Cold Boot Persistence** | Direct extraction & repacking ke `resources/app.asar` (`dist/main.js`, `dist/utils.js`) + `app_storage.json` cross-platform. | 0 background daemons | **Production Active** |
| **F6** | **Automatic Self-Healing Engine** | `SessionStart` hook (`session-start-hook.mjs`) mendeteksi overwrite update dan memulihkan patch secara diam-diam. | On-demand (<300ms) | **Production Active** |
| **F7** | **On-Demand Model Quota Pool Telemetry** | `svc.retrieveUserQuotaSummary` (TTL 60s) menampilkan bar kuota `5h` & `Weekly` + reset ETA di tab `Session` (`#agy-ctx-popover`). | 0% idle CPU | **Production Active** |
| **F8** | **Unified Segmented Effort Control** | Popover `#agy-effort-popover` dengan 1 segmented bar CSS (`150ms` indicator, nol `<canvas>`/RAF) terikat ke `setSelectedModel` via Fiber (termasuk deteksi `Extra` -> `XHigh`). | 0 DOM saat tertutup | **Production Active** |
| **F9** | **Smooth Typing Caret (IME-Safe)** | Interpolasi `translate3d` lewat RAF terkoalesi (`selectionchange`, `input`, `focus`, `scroll`) dengan resolusi Lexical Text/`<br>`/leaf, pre-paint snap, serta auto-hide instan saat seleksi/blur. | 0% idle CPU | **Production Active** |
| **F10** | **Duo Cowork Pixel Mascots (`#agy-mascot-duo`)** | `48px` `#agy-astro-cat` + `28px` `#agy-cowork-buddy` di `.surface-composer-card` (`top: -46px`): ritme santai `1.15s-4.8s`, crossfade `360ms-480ms`, `1200ms` dwell hysteresis, jembatan transisi netral `resting` (`agyStayBreath` `2.8s`: `wake 750ms`, `switch 850ms`, `windDown 1750ms`), `thinking` buffering, `working` hops + star orb, `idle` curled sleep + `Zzz`, `animation: none` setelah **30s** idle. | 0% CPU saat sleep | **Production Active** |

## Evolution & Milestones
- **Phase 1.0 (Foundation & Styling):** Windows CDP injector, Onyx theme override, basic context meter.
- **Phase 2.0 (Audit & Drawer Experiments):** Events drawer and Creator theme tuner (evaluated via dogfooding).
- **Phase 3.0 (Zero-Flash & Cold Boot Native Persistence):** Native `app.asar` repacker and automated `SessionStart` update detection.
- **Phase 4.0 (Radical Zero-Bloat Pruning & 1-Click Seal):** Purged Events drawer, Creator tuner, `lifecycle-logger.mjs`, and Stop hook; locked 2-pill bar (`#agy-mini-context-pill`, `#agy-seal-pill`) with Est. Session Cost.
- **Phase 5.0 (Hybrid Integration, Audit Fixes & Maintenance):**
  - Dynamic per-model context resolution, `Est. Session Cost v2` (`localStorage`, LRU cache), `vpObserver`/`zoomKeyHandler` cleanup, and initial hybrid modules (Quota Pool, Effort Slider, Smooth Caret, Astro Cat Buddy).
- **Phase 6.0 (Minimalist Operate UI Redesign, Real Window Basis & Duo Cowork Mascots - v3.0.0):**
  - Eliminated static `250k` ceiling and emoji chrome; switched all gauges (`16px`/`40px` SVG rings) to real `windowSize` (`1M`/`200k`/`131k`/`272k`).
  - Redesigned `#agy-ctx-popover` (`340px`, hover-preview + click-to-pin) with `Session` and on-demand `View Usage` multi-session analytics tabs (`generatorMetadata` model backfill).
  - Replaced `Claude`/`Codex` canvas effort slider with unified CSS Segmented Control + `Extra` (`XHigh`) badge detection; softened Home doodle to `~6%` two-tone slate-lavender; upgraded mascot to active **Duo Cowork Pixel Mascots** (`42px` -> `48px` Astro Cat + `24px` -> `28px` Mini Cowork Buddy).
- **Phase 6.1 (Lexical Smooth Caret Precision, Natural Mascot Timing & Full Repo Sync):**
  - Rewrote `setupSmoothCaret()` for exact Lexical Text/`<br>`/element/chip coordinate resolution across `selectionchange`, `input`, `focus`, `mouseup`, and `scroll`, added instant pre-paint snap and immediate `data-visible="false"` hide on selection/blur.
  - Calibrated Duo Mascots (`48px` + `28px`) to calm organic cadence (`1.15s-4.8s` keyframes), added `360ms-480ms` stage-fx crossfades, async `requestAnimationFrame` SVG morph (`520ms` zero-reflow), `MASCOT_MIN_DWELL_MS = 1200` dwell hysteresis, and the dedicated neutral `resting` breathing/staying transition bridge (`MASCOT_BRIDGE_MS`: `wake 750ms`, `pokeWake 450ms`, `switch 850ms`, `windDown 1750ms`) between state transitions.
  - Replaced all legacy showcase images with 100% live 1:1 Antigravity 2.0 screenshots inside `docs/assets/` (`01`..`06`), synced offline `tools/showcase-preview.html` sandbox, `plugin.json`, `SKILL.md`, `rules/AGENTS.md`, `skills/agy-dsh-heal/`, `README.md`, and `docs/01..04`.
