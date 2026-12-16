# 01 - Architecture Specification & Compute Budget (Zero-Bloat)

## 1. Visi Proyek
Membangun **AGY-DSH Harness (Phase 7.1 / v3.3.0)**, sebuah plugin *function-first* untuk Google Antigravity 2.0 yang menggabungkan fondasi *update-safe zero-flash native persistence* (`resources/app.asar` dengan dynamic `unpackDir`, `vm.Script` pre-pack syntax gate, fail-closed stock integrity gate, O(1) `sourceMtimeMs` zero-I/O self-heal fast-path, dan `SessionStart` self-healing), tema Matte Dark `#111113` yang terisolasi aman dari Light Mode serta WCV 3-layer Browser hole, doodle Home `560x560` ber-mask dua lapis (`0.08` opacity), serta modul telemetri dan interaksi (*Circular Context Gauges*, post-`/compact` checkpoint drop, *Enum-Mapped Per-Step Cost & Est. Runway*, tab *View Usage* + 1:1 *Account Quota Pools*, Home-guarded 1-Click `Seal`, *Light/Dark-Native Unified Segmented Effort Control* dengan dukungan `Extra High`/`XHigh` & Orchestrator, *Layout-Locked Lexical Smooth Caret*, dan *Living Ink-Doodle Pure Cat `54x44` Nova*) tanpa daemon latar.

## 2. Alur Sistem End-to-End (Cold Boot, Live Runtime, & Self-Healing)

```mermaid
flowchart TD
    ASAR["resources/app.asar (dist/main.js + dist/utils.js)"] -->|"Warm Window (#111113 Dark Only) & dom-ready"| DOM["Renderer DOM + React Root (Hub Only)"]
    DOM -->|"Scoped CSS Overrides (data-agy-theme=dsh-matte)"| CSS["dist/custom-theme.css"]
    DOM -->|"Fiber & Redux Store Hooks"| HUD["dist/hud-overlay.js (v3.3.0)"]
    HUD -->|"Toolbar, Gauge & Home Guard"| PILL["#agy-dsh-pill-bar + #agy-ctx-popover"]
    HUD -->|"Model Effort"| EFF["#agy-effort-popover"]
    HUD -->|"Lexical Caret"| CARET[".agy-smooth-caret"]
    HUD -->|"Articulated Ink-Doodle SVG"| MASCOT["#agy-mascot-duo (#agy-astro-cat 54x44 Pure Cat Nova)"]
    HOOK["hooks.json (SessionStart)"] -->|"300ms stdin + 2500ms watchdog"| SSH["scripts/session-start-hook.mjs"]
    SSH -->|"Background"| CDP["scripts/cdp-injector.mjs self-heal"]
    CDP -->|"Repacks if overwritten"| ASAR
    CDP -->|"Multi-port WebSocket Inject"| DOM
    MCP["mcp/dsh-core-server.mjs"] -->|"Dynamic import (mtimeMs cache)"| HEALTH["tools/system-health.mjs"]
```

- **Cold-Boot Layer:** [scripts/cdp-injector.mjs](../scripts/cdp-injector.mjs) menanamkan loader native ke `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`) menggunakan `@electron/asar` lokal yang dipin di [package.json](../package.json). `dist/main.js` menyuntikkan `<style id="agy-dsh-theme-css">` dan `dist/hud-overlay.js` dengan `contents.executeJavaScript(...)` secara *mtimeMs-cached* khusus pada target Hub (`127.0.0.1` `page`/`app`, menolak `webview`), serta membiarkan Menu & Zoom bawaan Antigravity tetap utuh.
- **UI & Telemetry Layer:** [dist/custom-theme.css](../dist/custom-theme.css) mengisolasi seluruh rule dark/status di bawah `body[data-agy-theme="dsh-matte"]` (aman bagi Light Mode & WCV `[data-has-browser-hole="true"]`), merender doodle Home `560x560` (`--dsh-doodle-opacity: 0.08`, dual-layer mask), Light/Dark-native `#agy-effort-popover`, dan animasi GPU-only Living Ink-Doodle Pure Cat (Nova). [dist/hud-overlay.js](../dist/hud-overlay.js) (`v3.3.0`) mengelola Fiber / lazy `rootStore.subscribe` (`60ms`), deteksi checkpoint `/compact`, penjagaan `Seal` di Home, kalkulasi kapasitas model nyata, Smooth Caret, dan Pure Cat Nova (jeda penuh saat `document.hidden`).
- **Visual & Health Tooling:** [tools/showcase-preview.html](../tools/showcase-preview.html) menampilkan pratinjau interaktif Doodle Home, 7 state Living Ink-Doodle Pure Cat (Nova), dan toggle Dark Matte vs Light Mode; aset [docs/assets/](assets/) (`01`..`06`) berisi tangkapan layar terverifikasi; dan [tools/system-health.mjs](../tools/system-health.mjs) memeriksa proses `Antigravity.exe` serta endpoint CDP.

## 3. Prinsip Arsitektur (Strict Rules untuk Agen)
1. **Zero Background Daemon:** DILARANG menggunakan file watcher abadi, daemon Node.js permanen, atau auto-spawn `mcpServers` di `plugin.json` (`v3.3.0`).
2. **Fire-and-Forget Injection:** Semua injeksi CLI / hook (`hooks.json` -> `scripts/session-start-hook.mjs`) terhubung lewat WebSocket CDP (`readAllDevToolsActivePorts()` + probe `/json/version` dengan retry `250ms`/`500ms`), hanya menyentuh target Hub `isHubPageTarget` (`page`/`app` di `127.0.0.1`, menolak `webview`), lalu segera keluar (hook watchdog `2500ms`, stdin drain `300ms`; CLI watchdog exit `124`).
3. **Passive & Filtered DOM Observation:** `MutationObserver` pada `#root` (`50ms` debounce) dan `[data-testid="autoscroll-viewport"]` wajib mengabaikan mutasi `[data-dsh-injected="true"]` dan `id.startsWith('agy-')`. Seluruh timer timeout dilacak via `Set` (`trackTimeout`) dan dibersihkan di `disconnectAll()`.
4. **Zero-Idle Compute, Smooth Motion, & On-Demand Heavy Work:**
   - Loop `tick()` memakai cooldown `250ms`, Read-Before-Write (`computePopupVisible()` sebelum tulis DOM), dan *state fingerprinting* agar keluar cepat saat idle (`< 1 ms`).
   - Fetch `retrieveUserQuotaSummary` menggunakan `QUOTA_TTL_MS` `8s` (`8000ms`), disinkronkan bersama `rootStore.modelQuotaApi` saat startup, selesai turn, dan saat popover dibuka.
   - Kalkulasi analitik multi-sesi (`View Usage`) dan backfill model historis (`generatorMetadata[].plannerConfig.modelName`) berjalan *on-demand* saat tab `View Usage` dibuka; `localStorage` ditulis dengan debounce `2000ms` + flush saat `beforeunload`/`visibilitychange`.
   - *Unified Segmented Effort Control* berjalan 100% dengan transisi CSS (`150ms`), nol `<canvas>`, nol RAF, dan memicu `tick(true)` optimistis. *Smooth Caret* melakukan resolusi post-commit Lexical (`selectionchange`/`<br>`/`<p><br></p>`) lewat RAF terkoalesi (`0` RAF di luar editor), menjaga jarak aman di atas `#agy-dsh-pill-bar`, dan bersembunyi instan (`data-visible="false"`) saat seleksi/blur.
   - **Living Ink-Doodle Pure Cat** (`#agy-mascot-duo` / `#agy-astro-cat`: `54x44` articulated inline SVG Nova) terpasang pada `.surface-composer` (`bottom: calc(100% - 1px)`), memakai 7 state GPU-composited (`transform`/`opacity` only, termasuk siluet tidur melingkar terpisah pada `idle`/`sleeping`), token warna Light/Dark natif tanpa `filter: invert()`, aksesibilitas keyboard (`role="button"`, `tabindex="0"`), `MASCOT_MIN_DWELL_MS = 1100`, jembatan `resting`, `@media (prefers-reduced-motion: reduce)`, dan cutoff `sleeping` zero-compute setelah **30 detik** idle atau saat `document.hidden`.
5. **Bounded RAM Cache:** Ringkasan `getCascadeTrajectory` disimpan di *in-memory LRU cache* (maks 15 sesi) dan `localStorage['agy-dsh-usage-v2']` (maks 50 sesi).
6. **GPU-Friendly Styling & Light-Mode Isolation:** Menghindari `backdrop-filter: blur()`, `body *`, serta aturan dark/status tak terlingkup di luar `body[data-agy-theme="dsh-matte"]`.
7. **Hardened MCP Gateway:** [mcp/dsh-core-server.mjs](../mcp/dsh-core-server.mjs) (`v3.3.0`) menyediakan `dsh_list_tools`, `dsh_create_or_update_tool` (terkunci di balik `DSH_ALLOW_DYNAMIC_TOOLS=1`, validasi `node --check` + temp rename atomik, proteksi nama built-in), `dsh_apply_live_ui`, dan `system_health` dengan cache `mtimeMs` agar modul dinamis tidak bocor ESM.

## 4. Referensi & Lineage
- Fondasi Native ASAR, Hardening, Zero-Oscillation Effort, & Pure Cat: `.handoff/DECISIONS.md` (`ADR-025`..`ADR-033`, `FAIL-001`..`FAIL-015`) dan `.handoff/DECISIONS-ARCHIVE.md` (`ADR-001`..`ADR-024`).
- Referensi UI/Telemetry: `0DNANCY/agy-claude-style` (porting selektif tanpa bloat), disempurnakan melalui Operate UI (`Phase 6.0–6.3`) dan Living Ink-Doodle Pure Cat + Startup Zero-I/O Hardening (`Phase 7.0–7.1`).
