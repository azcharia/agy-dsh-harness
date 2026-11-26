# 02 - Feature Map & Implementation Roadmap

## Core Architecture & Feature Matrix (Phase 5.0)
| ID | Component | Technical Mechanism | Overhead Target | Status |
| :--- | :--- | :--- | :--- | :--- |
| **F1** | **Dynamic Context Meter & Turn Counter** | `hud-overlay.js`: Resolusi kapasitas per model (`contextWindowUsage` / `clientModelConfigs` / regex) + ceiling `min(250k, windowSize)` + thinking tokens. | `< 0.1 ms` idle tick | **Production Active** |
| **F2** | **1-Click `⚡ Seal` Auto-Send Button** | Capture-phase click delegation dengan Draft Safety Guard (`⚠️ Input not empty`). | 0 MB overhead | **Production Active** |
| **F3** | **Est. Session Cost v2 & Cache Savings** | Full-history `getCascadeTrajectory` LRU cache (15 sesi) + `localStorage['agy-dsh-usage-v2']` + tarif per model + pemisahan `cacheWriteTokens`. | ~1 MB LRU | **Production Active** |
| **F4** | **Zero-Bloat Matte Dark Theme + Pastel Canvas** | Pure CSS overrides `#111113` (`custom-theme.css`) + 1-layer 26-icon Catppuccin Mocha pastel cosmic doodle (12% opacity). | Lighter than stock | **Production Active** |
| **F5** | **Zero-Flash Cold Boot Persistence** | Direct extraction & repacking ke `resources/app.asar` (`dist/main.js`, `dist/utils.js`) + `app_storage.json` cross-platform. | 0 background daemons | **Production Active** |
| **F6** | **Automatic Self-Healing Engine** | `SessionStart` hook (`session-start-hook.mjs`) mendeteksi overwrite update dan memulihkan patch secara diam-diam. | On-demand (<300ms) | **Production Active** |
| **F7** | **On-Demand Model Quota Pool Telemetry** | `svc.retrieveUserQuotaSummary` (TTL 60s) menampilkan kuota `5h` & `Weekly` + reset ETA di `#agy-ctx-popover`. | 0% idle CPU | **Production Active** |
| **F8** | **Interactive Thinking Effort Slider** | Popover `#agy-effort-popover` (gaya `Claude` / `Codex`, tanpa aset WebP 602 KB) terikat ke `setSelectedModel` via Fiber. | 0 DOM saat tertutup | **Production Active** |
| **F9** | **Smooth Typing Caret (IME-Safe)** | Interpolasi `translate3d` (~120 ms RAF, berhenti otomatis saat diam) pada editor composer. | 0% idle CPU | **Production Active** |
| **F10** | **Astro Cat Buddy (AGY Pixel Mascot)** | Inline crisp-pixel SVG (`32x32`) di `.surface-composer-card`, polite auto-hide (`<480px`/popup), tidur otomatis setelah **30s** idle. | 0% CPU saat sleep | **Production Active** |

## Evolution & Milestones
- **Phase 1.0 (Foundation & Styling):** Windows CDP injector, Onyx theme override, basic context meter.
- **Phase 2.0 (Audit & Drawer Experiments):** Events drawer and Creator theme tuner (evaluated via dogfooding).
- **Phase 3.0 (Zero-Flash & Cold Boot Native Persistence):** Native `app.asar` repacker and automated `SessionStart` update detection.
- **Phase 4.0 (Radical Zero-Bloat Pruning & 1-Click Seal):** Purged Events drawer, Creator tuner, `lifecycle-logger.mjs`, and Stop hook; locked 2-pill bar (`#agy-mini-context-pill`, `#agy-seal-pill`) with Est. Session Cost.
- **Phase 5.0 (Hybrid Integration, Audit Fixes & Maintenance):**
  - Fixed per-model Context Window & Compaction Ceiling clamping (`min(250k, windowSize)`), unanchored model regexes, and `Est. Session Cost v2` (`localStorage`, full-trajectory LRU hydration, updated model pricing, `cacheWriteTokens` separation).
  - Fixed `vpObserver` array accumulation and missing `zoomKeyHandler` teardown in `disconnectAll()`, plus `tools/system-health.mjs` (`filePath`) and CDP `data:` target filtering.
  - Integrated selective hybrid modules from `0DNANCY/agy-claude-style`: Model Quota Pool (`retrieveUserQuotaSummary`), Thinking Effort Slider (`Claude`/`Codex`), Smooth Caret, and custom AGY-native **Astro Cat Buddy** (30s idle-to-sleep).
