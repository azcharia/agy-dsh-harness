# 01 - Architecture Specification & Compute Budget (Zero-Bloat)

## 1. Visi Proyek
Membangun **AGY-DSH Harness**, sebuah plugin kustom untuk Google Antigravity 2.0 yang menggabungkan fondasi *zero-flash native persistence* (`app.asar` + `SessionStart` self-healing), tema Matte Dark `#111113`, serta modul telemetri dan interaksi terpilih (*Model Quota Pool*, *Thinking Effort Slider*, *Smooth Caret*, dan *Astro Cat Buddy*) tanpa mengorbankan performa perangkat.

## 2. Prinsip Arsitektur (Strict Rules untuk Agen)
1. **Zero Background Daemon:** DILARANG menggunakan file watcher abadi, daemon Node.js permanen, atau auto-spawn `mcpServers` di `plugin.json`.
2. **Fire-and-Forget Injection:** Semua injeksi CLI / hook (`hooks.json` -> `scripts/session-start-hook.mjs`) terhubung lewat WebSocket CDP (`DevToolsActivePort`), mengeksekusi tugas, lalu segera keluar (`process.exit(0)`) dengan watchdog timer.
3. **Passive & Filtered DOM Observation:** `MutationObserver` hanya diikat pada kontainer spesifik (`#root` untuk route changes dan `[data-testid="autoscroll-viewport"]` untuk pesan), dan wajib mengabaikan mutasi node `[data-dsh-injected="true"]` maupun `id.startsWith('agy-')`.
4. **Zero-Idle Compute & On-Demand Heavy Work:**
   - Loop `tick()` wajib memakai cooldown `500 ms` dan *state fingerprinting* (`lastStateFingerprint`) agar keluar lebih awal saat idle.
   - Fetch `retrieveUserQuotaSummary` menggunakan TTL `60s` dan dipicu saat inisialisasi atau interaksi popover (bukan polling cepat terus-menerus).
   - `requestAnimationFrame` untuk *Thinking Effort Slider* hanya aktif saat popover terbuka, dan *Smooth Caret* otomatis berhenti begitu posisi target tercapai (~120 ms).
   - **Astro Cat Buddy** menggunakan inline crisp-pixel SVG (< 8 KB) dan menghentikan seluruh timer/animasi setelah **30 detik** tanpa aktivitas (`sleeping`) atau saat `document.hidden`.
5. **Bounded RAM Cache:** Akumulasi riwayat penuh (`getCascadeTrajectory`) hanya menyimpan ringkasan angka token (bukan teks/kode langkah) di dalam *in-memory LRU cache* (maks 15 sesi) dan `localStorage['agy-dsh-usage-v2']` (maks 20 sesi).
6. **GPU-Friendly Styling:** Menghindari `backdrop-filter: blur()`, *multi-layer box-shadow*, dan animasi CSS infinite pada latar idle.
7. **Single MCP Gateway:** `mcp/dsh-core-server.mjs` berfungsi sebagai gateway tunggal yang memuat modul `.mjs` dari `tools/` secara dinamis via `await import()`.

## 3. Referensi & Lineage
- Fondasi Native ASAR & Zero-Bloat: `D:\WORK\agy dsh harness` (`ADR-001` sampai `ADR-021`).
- Referensi Hybrid UI/Telemetry: `0DNANCY/agy-claude-style` (diporting secara selektif tanpa membawa `perf-assets.js` 602 KB, `i18n-locales.js` 326 KB, atau watcher/launcher eksternal).
