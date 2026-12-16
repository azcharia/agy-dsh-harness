# 04 - DOM, Selector & Port Registry (`agypulse` v4.0.0)

## 1. Host & CDP Port Discovery
- **Target Hub Guard (`isHubPageTarget`):** Hanya menarget `type: 'page' | 'app'` pada `http(s)://127.0.0.1:*` dengan `#root` + penanda Hub (`.agy-sheet`, `.agy-home`, `[data-testid="sidebar-content"]`, `[data-testid="autoscroll-viewport"]`, `.surface-composer-card`). Menolak `webview`, `devtools://`, `plugin://`, dan URL eksternal.
- **DevTools Port Files (`readAllDevToolsActivePorts`):** Memeriksa `%APPDATA%\Antigravity\DevToolsActivePort`, `%LOCALAPPDATA%\Antigravity\DevToolsActivePort`, dan `~/.antigravity/DevToolsActivePort` dengan retry `/json/version` (`0ms`, `250ms`, `500ms`).

## 2. Injected DOM & CSS Contract (Zero Theme Overrides)
- **Stylesheet:** `<style id="agypulse-style" data-agypulse-injected="true">` — mewarisi CSS variables bawaan Antigravity (`--card`, `--popover`, `--secondary`, `--foreground`, `--muted-foreground`, `--border`, `--primary`); nol override `body`/`html`/`.agy-home`/WCV hole.
- **Inline Telemetry Bar (`#agypulse-inline-bar`):**
  - Disisipkan tepat setelah `[data-testid="model-selector-trigger"]` di dalam `trigger.parentElement` (inline sejajar di footer composer).
  - `#agypulse-ctx-pill`: `14px` SVG ring + readout ringkas (`27% · 281k / 1M · 99%`, `Ready` di Home, compact `< 560px`).
  - `#agypulse-seal-pill`: tombol `Seal` 1-klik (`hidden` + `disabled` di Home; Draft Safety Guard `Input not empty`).
- **Context & Usage Popover (`#agypulse-ctx-popover`):** Terpasang di `document.body` (`position: fixed`), tab `Session` & `View Usage`, `QUOTA_TTL_MS = 8000`, `localStorage['agypulse-usage-v1']` (maks 50 sesi, debounce `2000ms`), LRU cache 15 sesi.
- **Unified Effort Switch (`.agypulse-effort-badge`, `#agypulse-effort-popover`):** Mendukung token multi-kata (`Extra High`, `Very High`, `XHigh`, `Minimal`, `Low`, `Medium`, `Med`, `High`, `Extra`, `Max`, `Thinking`) dan Orchestrator (`data-agypulse-orch-badge="true"`, `data-agypulse-orch-orig`), dengan `0` steady-state DOM writes.
- **Corner Status Sign (`#agypulse-status-sign`):**
  - Terpasang di `.surface-composer` (`bottom: calc(100% + 6px); right: 14px;`), fallback `.surface-composer-card`.
  - State aktif: `thinking` (`Reasoning`), `working` (`Working`), `done` (`Done`, `2.2s`), `error` (`Attention`).
  - State istirahat: `idle` / `resting` / `sleeping` → `opacity: 0; animation: none !important;` (`0%` compute).
- **Smooth Caret & Utilities:** `.agypulse-smooth-caret` (`0` RAF di luar editor), `.agypulse-turn-tokens`, `.agypulse-code-tool`.

## 3. Native Persistence (`resources/app.asar`)
- **Hanya memodifikasi `dist/main.js`** (`NATIVE_PATCH_REVISION = '// AGYPULSE Patch Revision: v4.0.0'`): early `--remote-debugging-port=0` sesudah `require("electron")` + `mtimeMs`-cached Hub-only loader. Tidak pernah menyentuh `dist/utils.js` atau `app_storage.json`.
- **Unpacked Preservation (`v2.41.1+`):** `discoverUnpackedPatterns()` mengekstrak `unpackDir` (`node_modules/chrome-devtools-mcp`) dan `unpack` (`icon.ico`), diverifikasi oleh fail-closed `verifyRepackedIntegrity()`.
- **Global Plugin Link:** `C:\Users\user\.gemini\config\plugins\agypulse` → junction ke root repo ini.
