# 01 - Architecture Specification & Compute Budget (Zero-Bloat)

## 1. Visi Proyek
Membangun **AGY-DSH Harness**, sebuah plugin kustom untuk Google Antigravity 2.0 yang menggabungkan fondasi *zero-flash native persistence* (`app.asar` + `SessionStart` self-healing), tema Matte Dark `#111113` dengan Operate UI minimalis (`v3.0.0`), serta modul telemetri dan interaksi (*Circular Context Gauges*, tab *View Usage*, *Model Quota Pool*, *Unified Segmented Effort Control*, *Smooth Caret*, dan *Duo Cowork Pixel Mascots*) tanpa mengorbankan performa perangkat.

## 2. Prinsip Arsitektur (Strict Rules untuk Agen)
1. **Zero Background Daemon:** DILARANG menggunakan file watcher abadi, daemon Node.js permanen, atau auto-spawn `mcpServers` di `plugin.json`.
2. **Fire-and-Forget Injection:** Semua injeksi CLI / hook (`hooks.json` -> `scripts/session-start-hook.mjs`) terhubung lewat WebSocket CDP (`DevToolsActivePort`), mengeksekusi tugas, lalu segera keluar (`process.exit(0)`) dengan watchdog timer.
3. **Passive & Filtered DOM Observation:** `MutationObserver` hanya diikat pada kontainer spesifik (`#root` untuk route changes dan `[data-testid="autoscroll-viewport"]` untuk pesan), dan wajib mengabaikan mutasi node `[data-dsh-injected="true"]` maupun `id.startsWith('agy-')`.
4. **Zero-Idle Compute & On-Demand Heavy Work:**
   - Loop `tick()` wajib memakai cooldown `500 ms` dan *state fingerprinting* (`lastStateFingerprint`) agar keluar lebih awal saat idle.
   - Fetch `retrieveUserQuotaSummary` menggunakan TTL `60s` dan dipicu saat inisialisasi atau interaksi popover (bukan polling cepat terus-menerus).
   - Kalkulasi analitik multi-sesi (`View Usage`) dan backfill model historis hanya berjalan *on-demand* saat tab `View Usage` dibuka.
   - *Unified Segmented Effort Control* berjalan 100% dengan transisi CSS (`150ms`), nol `<canvas>`, dan nol `requestAnimationFrame`. *Smooth Caret* melakukan resolusi post-commit Lexical (`selectionchange`/`<br>`/element leaf) lewat RAF terkoalesi dan langsung berhenti setelah target tercapai atau saat blur/seleksi.
   - **Duo Cowork Pixel Mascots** (`#agy-mascot-duo`: `48px` `#agy-astro-cat` + `28px` `#agy-cowork-buddy`) menggunakan inline crisp-pixel SVG dan `.mascot-stage-fx` (`thinking` buffering spinner+dots, `working` joyful hops + star orb arc, `idle` curled sleep + `Zzz`), serta menghentikan seluruh timer dan animasi (`animation: none !important`) setelah **30 detik** tanpa aktivitas (`sleeping`) atau saat `document.hidden`.
5. **Bounded RAM Cache:** Akumulasi riwayat penuh (`getCascadeTrajectory`) hanya menyimpan ringkasan angka token dan nama model (bukan teks/kode langkah) di dalam *in-memory LRU cache* (maks 15 sesi) dan `localStorage['agy-dsh-usage-v2']` (maks 50 sesi).
6. **GPU-Friendly Styling:** Menghindari `backdrop-filter: blur()`, *multi-layer neon box-shadow*, dan animasi CSS infinite pada latar idle.
7. **Single MCP Gateway:** `mcp/dsh-core-server.mjs` berfungsi sebagai gateway tunggal yang memuat modul `.mjs` dari `tools/` secara dinamis via `await import()`.

## 3. Referensi & Lineage
- Fondasi Native ASAR & Zero-Bloat: `D:\WORK\agy dsh harness` (`ADR-001` sampai `ADR-024`).
- Referensi Hybrid UI/Telemetry: `0DNANCY/agy-claude-style` (diporting secara selektif tanpa membawa `perf-assets.js` 602 KB, `i18n-locales.js` 326 KB, atau watcher/launcher eksternal), disempurnakan dengan standar Operate UI (`impeccable` & `frontend-design`) pada Phase 6.0.
