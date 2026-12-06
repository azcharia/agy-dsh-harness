# 01 - Architecture Specification & Compute Budget (Zero-Bloat)

## 1. Visi Proyek
Membangun **AGY-DSH Harness (Phase 6.2 / v3.1.0)**, sebuah plugin *function-first* untuk Google Antigravity 2.0 yang menggabungkan fondasi *update-safe zero-flash native persistence* (`app.asar` dengan dynamic `unpackDir`, 100% post-pack integrity gate, dan `SessionStart` self-healing), tema Matte Dark `#111113` aman terhadap Light Mode, serta modul telemetri dan interaksi (*Circular Context Gauges*, *Enum-Mapped Per-Step Cost & Est. Runway*, tab *View Usage*, *Model Quota Pool*, *Unified Segmented Effort Control*, *Cached-Focus Lexical Smooth Caret*, dan *Articulated Duo Mascots: Nova Astro-Cat & Bit Mini-Bot*) tanpa daemon latar dan tanpa mengorbankan fitur bawaan Antigravity.

## 2. Alur Sistem End-to-End (Cold Boot, Live Runtime, & Self-Healing)

```mermaid
flowchart TD
    ASAR["resources/app.asar (dist/main.js + dist/utils.js)"] -->|"Warm Window (#111113) & dom-ready"| DOM["Renderer DOM + React Root"]
    DOM -->|"CSS Overrides"| CSS["dist/custom-theme.css"]
    DOM -->|"Fiber & Store Hooks"| HUD["dist/hud-overlay.js (v3.0.0)"]
    HUD -->|"Toolbar & Gauge"| PILL["#agy-dsh-pill-bar + #agy-ctx-popover"]
    HUD -->|"Model Effort"| EFF["#agy-effort-popover"]
    HUD -->|"Lexical Caret"| CARET[".agy-smooth-caret"]
    HUD -->|"Status & Animation"| MASCOT["#agy-mascot-duo (48px Cat + 28px Buddy)"]
    HOOK["hooks.json (SessionStart)"] -->|"Spawns w/ 2500ms watchdog"| SSH["scripts/session-start-hook.mjs"]
    SSH -->|"Background"| CDP["scripts/cdp-injector.mjs self-heal"]
    CDP -->|"Repacks if overwritten"| ASAR
    CDP -->|"Live WebSocket Inject"| DOM
    MCP["mcp/dsh-core-server.mjs"] -->|"Dynamic import"| HEALTH["tools/system-health.mjs"]
```

- **Cold-Boot Layer:** [scripts/cdp-injector.mjs](file:///d:/WORK/agy%20dsh%20harness/scripts/cdp-injector.mjs) menanamkan loader native ke `resources/app.asar` (`dist/main.js`, `dist/utils.js`, `app_storage.json`). File `main.js`, `preload.js`, dan `utils.js` di root repositori merupakan salinan referensi biner Electron Antigravity hasil patching.
- **UI & Telemetry Layer:** [dist/custom-theme.css](file:///d:/WORK/agy%20dsh%20harness/dist/custom-theme.css) mengatur palet Matte `#111113` dan doodle Home (`~6%`), sementara [dist/hud-overlay.js](file:///d:/WORK/agy%20dsh%20harness/dist/hud-overlay.js) mengelola hooks React Fiber / `rootStore`, kalkulasi kapasitas model nyata, kursor Lexical, dan maskot dengan jeda alami.
- **Visual & Health Tooling:** [tools/showcase-preview.html](file:///d:/WORK/agy%20dsh%20harness/tools/showcase-preview.html) menyediakan sandbox pratinjau komponen offline `v3.0.0`, sementara seluruh aset gambar di [docs/assets/](file:///d:/WORK/agy%20dsh%20harness/docs/assets) (`01`..`06`) adalah tangkapan layar asli 1:1 langsung dari Google Antigravity 2.0, dan [tools/system-health.mjs](file:///d:/WORK/agy%20dsh%20harness/tools/system-health.mjs) memeriksa kesehatan proses `Antigravity.exe` serta port CDP.

## 3. Prinsip Arsitektur (Strict Rules untuk Agen)
1. **Zero Background Daemon:** DILARANG menggunakan file watcher abadi, daemon Node.js permanen, atau auto-spawn `mcpServers` di `plugin.json` (`v3.0.0`).
2. **Fire-and-Forget Injection:** Semua injeksi CLI / hook (`hooks.json` -> `scripts/session-start-hook.mjs`) terhubung lewat WebSocket CDP (`DevToolsActivePort`), mengeksekusi tugas, lalu segera keluar (`process.exit(0)`) dengan watchdog timer `2500ms`.
3. **Passive & Filtered DOM Observation:** `MutationObserver` hanya diikat pada kontainer spesifik (`#root` untuk route changes dan `[data-testid="autoscroll-viewport"]` untuk pesan), dan wajib mengabaikan mutasi node `[data-dsh-injected="true"]` maupun `id.startsWith('agy-')`.
4. **Zero-Idle Compute, Smooth Motion, & On-Demand Heavy Work:**
   - Loop `tick()` wajib memakai cooldown `500 ms`, Read-Before-Write (`computePopupVisible()` sebelum tulis DOM), dan *state fingerprinting* agar keluar lebih awal saat idle (`~1-2 ms`).
   - Fetch `retrieveUserQuotaSummary` menggunakan TTL `60s` dan dipicu saat inisialisasi atau interaksi popover (bukan polling cepat terus-menerus).
   - Kalkulasi analitik multi-sesi (`View Usage`) dan backfill model historis (`generatorMetadata[].plannerConfig.modelName`) hanya berjalan *on-demand* saat tab `View Usage` dibuka.
   - *Unified Segmented Effort Control* berjalan 100% dengan transisi CSS (`150ms`), nol `<canvas>`, dan nol `requestAnimationFrame`. *Smooth Caret* melakukan resolusi post-commit Lexical (`selectionchange`/`<br>`/element leaf) lewat RAF terkoalesi, langsung snap sebelum reveal, dan berhenti atau bersembunyi instan (`data-visible="false"`) saat seleksi/blur.
   - **Duo Cowork Pixel Mascots** (`#agy-mascot-duo`: `48px` `#agy-astro-cat` + `28px` `#agy-cowork-buddy`) memakai ritme animasi santai dan organik (`1.15s` hingga `4.8s`), crossfade badge `360ms-480ms`, `520ms` `requestAnimationFrame` SVG morph tanpa forced reflow, `MASCOT_MIN_DWELL_MS = 1200` anti-flicker, **jembatan transisi netral `resting` (`agyStayBreath` `2.8s`: `wake 750ms`, `pokeWake 450ms`, `switch 850ms`, `windDown 1750ms`)** sebelum masuk ke animasi berikutnya, dan menghentikan seluruh timer, animasi, serta transisi (`animation: none !important; transition: none !important;`) setelah **30 detik** idle (`sleeping`) atau saat `document.hidden`.
5. **Bounded RAM Cache:** Akumulasi riwayat penuh (`getCascadeTrajectory`) hanya menyimpan ringkasan angka token dan nama model (bukan teks/kode langkah) di dalam *in-memory LRU cache* (maks 15 sesi) dan `localStorage['agy-dsh-usage-v2']` (maks 50 sesi).
6. **GPU-Friendly Styling:** Menghindari `backdrop-filter: blur()`, *multi-layer neon box-shadow*, dan animasi CSS infinite pada latar idle.
7. **Single MCP Gateway:** `mcp/dsh-core-server.mjs` berfungsi sebagai gateway tunggal yang memuat modul `.mjs` dari `tools/` secara dinamis via `await import()`.

## 4. Referensi & Lineage
- Fondasi Native ASAR & Zero-Bloat: `D:\WORK\agy dsh harness` (`ADR-001` sampai `ADR-024`, `FAIL-001` sampai `FAIL-010`).
- Referensi Hybrid UI/Telemetry: `0DNANCY/agy-claude-style` (diporting secara selektif tanpa membawa `perf-assets.js` 602 KB, `i18n-locales.js` 326 KB, atau watcher/launcher eksternal), disempurnakan dengan standar Operate UI (`impeccable` & `frontend-design`) pada Phase 6.0 dan kalibrasi gerak alami pada Phase 6.1.
