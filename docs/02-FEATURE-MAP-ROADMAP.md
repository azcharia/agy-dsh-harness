# 02 - Feature Map & Implementation Roadmap

## Core Architecture & Feature Matrix (Phase 4.0)
| ID | Component | Technical Mechanism | Overhead Target | Status |
| :--- | :--- | :--- | :--- | :--- |
| **F1** | **Real-Time Context Meter & Turn Counter** | DOM injection (`hud-overlay.js`). Displays % Context Window (250k budget), hover breakdown, and per-turn token usage. | ~0 MB RAM | **Production Active** |
| **F2** | **1-Click ⚡ Seal Auto-Send Button** | Native capture-phase click delegation with Draft Safety Guard. Auto-inserts handoff prompt and triggers auto-send. | 0 MB overhead | **Production Active** |
| **F3** | **Live Session Cost & Cache Savings** | Zero-compute memory breakdown calculating estimated API costs and dollars saved via prompt caching. | 0 MB overhead | **Production Active** |
| **F4** | **Zero-Bloat Matte Dark Theme + Pastel Canvas** | Pure CSS variable overrides (`custom-theme.css`) with 1-layer 26-icon pastel cosmic doodle canvas (12% opacity). | Lighter than stock | **Production Active** |
| **F5** | **Zero-Flash Cold Boot Persistence** | Direct extraction and repacking into `resources/app.asar` with `app_storage.json` background lock. | 0 background daemons | **Production Active** |
| **F6** | **Automatic Self-Healing Engine** | `SessionStart` lifecycle hook (`session-start-hook.mjs`) detecting update overwrites and self-healing silently. | On-demand (<300ms) | **Production Active** |

## Evolution & Milestones
- **Phase 1.0 (Foundation & Styling):** Windows CDP injector, Onyx theme override, basic context meter.
- **Phase 2.0 (Audit & Drawer Experiments):** Events drawer and Creator theme tuner (evaluated via dogfooding).
- **Phase 3.0 (Zero-Flash & Cold Boot Native Persistence):** Native `app.asar` repacker and automated `SessionStart` update detection.
- **Phase 4.0 (Radical Zero-Bloat Pruning & 1-Click Seal):**
  - Completely pruned `≡ Events` pill, `🎨 Creator` pill, drawer modal, backdrop, and `lifecycle-logger.mjs` (removed turn-end Stop hook overhead and cross-session log pollution).
  - Implemented 1-Click `⚡ Seal` Auto-Send button with Draft Safety Guard (`⚠️ Input not empty`).
  - Added live Est. Session Cost and Cache Savings estimator to hover popover.
  - Verified 2-pill clean bar (`#agy-mini-context-pill` and `#agy-seal-pill`) with zero residual memory footprint.
