# 03 - Risk Mitigation & Agent Self-Healing Protocol (Phase 7.0 / v3.3.0)

Dokumen ini adalah SOP wajib bagi Agen Antigravity ketika tema tidak muncul, HUD hilang, embedded browser tertutup, atau injeksi gagal setelah update Antigravity.

---

## SKENARIO A: Kegagalan Koneksi `DevToolsActivePort` (Port Recovery Protocol)

### Gejala:
Script `cdp-injector.mjs` gagal terhubung ke WebSocket, file `DevToolsActivePort` tidak ditemukan, atau port lama memicu `ECONNREFUSED`.

### Langkah Self-Healing untuk Agen:
1. **Multi-Port Discovery & Liveness Probe:** `readAllDevToolsActivePorts()` memindai seluruh kandidat `DevToolsActivePort` secara berurutan (`%APPDATA%\Antigravity\`, `%LOCALAPPDATA%\Antigravity\`, `%APPDATA%\Antigravity IDE\`, `%USERPROFILE%\.gemini\antigravity\`, serta jalur macOS/Linux) dan `probeLiveDevToolsPort()` menguji `/json/version` dengan retry backoff (`0ms`, `250ms`, `500ms`).
2. **Validasi Proses & Port Aktif:**
   Jika semua file stale, jalankan PowerShell ringan untuk memeriksa port listening milik `Antigravity.exe`:
   `Get-NetTCPConnection -State Listen | Where-Object { (Get-Process -Id $_.OwningProcess).ProcessName -match "Antigravity" }`
3. **Verifikasi Endpoint CDP:**
   HTTP GET ke `http://127.0.0.1:<PORT>/json/version` dan `http://127.0.0.1:<PORT>/json/list` (target Hub disaring lewat `isHubPageTarget`: hanya `page`/`app` di `127.0.0.1`, menolak `webview`).
4. **Auto-Patch:** Perbarui `ACTIVE_PORT_FILES` di `scripts/cdp-injector.mjs` dan catat di `docs/04-DOM-AND-PORT-REGISTRY.md`.

---

## SKENARIO B: Perubahan Struktur DOM / Sistem Desain Onyx (DOM Investigation Protocol)

### Gejala:
Koneksi CDP berhasil, tetapi warna tema tidak berubah, atau Context Gauge / Smooth Caret / Pixelcore Mascots tidak tampil setelah update Antigravity.

### Langkah Self-Healing untuk Agen:
1. **Jangan Menebak Selector!**
2. **Jalankan Skrip Diagnostik DOM via CDP:** Evaluasi `Runtime.evaluate` satu kali untuk memeriksa atribut `document.documentElement` / `document.body` (`data-agy-theme="dsh-matte"`, `theme-light`, `data-has-browser-hole`), CSS Custom Properties `--*`, dan hierarki `.agy-home`, `.surface-composer-card`, `[data-testid="autoscroll-viewport"]`.
3. **Bandingkan & Pulihkan:** Cocokkan dengan `docs/04-DOM-AND-PORT-REGISTRY.md`, perbarui `dist/custom-theme.css` / `dist/hud-overlay.js`, lalu jalankan `node scripts/cdp-injector.mjs apply` dan `install-native`.

---

## SKENARIO C: Crash / Freeze UI Akibat Injeksi (Emergency Circuit Breaker)

### Gejala:
UI Antigravity menjadi lambat atau membeku setelah injeksi JS.

### Langkah Mitigasi:
1. Semua elemen DOM yang disuntikkan wajib memiliki `data-dsh-injected="true"`; semua timer timeout dilacak via `Set` (`trackTimeout`), dan semua observer disimpan di `window.__AGY_DSH_HARNESS__`.
2. Jalankan `node scripts/cdp-injector.mjs panic-remove` untuk mengeksekusi `disconnectAll()` dan menghapus seluruh elemen `[data-dsh-injected="true"]` tanpa menutup Antigravity.

---

## SKENARIO D: Hilangnya Injeksi Saat Restart Aplikasi (Persistence Recovery Protocol)

### Gejala:
Tema Matte dan HUD berfungsi saat sesi aktif, tetapi kembali ke default setelah Antigravity restart.

### Akar Masalah:
1. Plugin lokal belum terdaftar/terhubung di direktori plugin Antigravity (`~/.gemini/config/plugins/agy-dsh-harness`), sehingga `hooks.json` tidak dimuat saat `SessionStart`.
2. `hooks.json` dijalankan Antigravity dengan CWD di root plugin (`node scripts/session-start-hook.mjs`), dan hook `SessionStart` hanya terpicu saat sesi percakapan dibuat oleh Language Server — bukan saat jendela desktop pertama kali dibuka.

### Solusi Permanen 2 Lapis (Zero-Bloat & Zero-Daemon):
1. **Lapisan 1 (`hooks.json` -> `scripts/session-start-hook.mjs`):**
   - Pastikan plugin aktif sehingga `hooks.json` menjalankan `node scripts/session-start-hook.mjs` (timeout `15`, stdin drain dibatasi `300ms`, selalu menulis `{}\n` sebelum exit, watchdog `2500ms`) yang memicu `node scripts/cdp-injector.mjs self-heal --silent` secara terpisah (*detached*).
2. **Lapisan 2 (Native Electron Main Process Hook di `dist/main.js`):**
   - Preload renderer (`dist/preload.js`) berjalan di sandbox (`contextIsolation: true`, `nodeIntegration: false`) sehingga `require('fs')` gagal (`FAIL-001`).
   - Loader native di `dist/main.js` (`resources/app.asar`) menyuntikkan `--remote-debugging-port=0`, menjaga `browser-window-created` `#111113` (Dark Mode only, non-webview), dan pada `web-contents-created` (`dom-ready` + fallback `did-finish-load`) memuat `<style id="agy-dsh-theme-css">` lalu `dist/hud-overlay.js` secara *mtimeMs-cached* melalui `contents.executeJavaScript(cssInjector)` khusus untuk URL Hub `127.0.0.1` (`contents.getType() !== 'webview'`).
   - Jalankan `node scripts/cdp-injector.mjs install-native` untuk mengemas ulang (memakai `@electron/asar` lokal dari `package.json`, fail-closed `verifyRepackedIntegrity()`, dan `uninstall-native` untuk kembali ke stock).

---

## SKENARIO E: Unmounting Komponen SPA Saat Navigasi Home / Ganti Chat

### Gejala:
Pill bar, Token Counter, atau Maskot sempat hilang saat pengguna berpindah antara layar Home dan sesi obrolan.

### Solusi Self-Healing (SPA Route Engine):
- `rootObserver` pada `#root` (`50ms` debounce, memfilter mutasi `[data-dsh-injected="true"]` dan `id.startsWith('agy-')`) memanggil `reattachViewportObserver()`, `mountPillBar()`, `ensureMascotMounted()`, `tagEffortBadge()`, dan `harness.resyncCaret()`, lalu memicu `tick(true)` ketika `.surface-composer-card` atau `activeViewport` berganti.

---

## SKENARIO F: Split-View / Side-Panel Collision & Horizontal Overflow

### Solusi Permanen (ADR-013):
1. `#agy-dsh-pill-bar` berdiri sebagai baris horizontal mandiri di dalam `.surface-composer-card` di atas `.agy-composer-footer`.
2. `ResizeObserver` pada `.surface-composer-card` (ambang `480px`) mengaktifkan Compact Mode (`< 480px`: label ringkas + `#agy-mascot-duo` disembunyikan).
3. `#agy-ctx-popover` (`340px`) terpasang di `document.body` dengan `position: fixed` dan boundary clamping viewport.

---

## SKENARIO G [HISTORICAL / SUPERSEDED]: Official App Update Recovery & Event Drawer (Fase 3.8)
> *Catatan: `#agy-events-pill`, `#agy-creator-pill`, dan `#agy-events-drawer` telah dihapus permanen di Phase 4.0 (ADR-020). Capture-phase delegation & Auto-Compact Turn Counter tetap dipertahankan.*
- Saat update resmi menimpa `resources/app.asar`, UI kembali ke stock (mis. layar Home *"Hello, <User>."*). Capture-phase click delegation pada `document` (`document.addEventListener('click', handler, true)`) dan mode compact `.agy-turn-tokens` (`< 480px`) mencegah event tertelan React atau teks token terpotong.

---

## SKENARIO H [HISTORICAL / SUPERSEDED]: Drawer Inline Specificity & Doodle Wrapper Occlusion (Fase 3.8b)
> *Catatan: Drawer telah dihapus di Phase 4.0; aturan wrapper transparan Home tetap aktif di `dist/custom-theme.css`.*
- Di layar Home (*"Good to see you, <User>."*), seluruh `<div>` pembungkus di dalam `.agy-sheet:has(.agy-home)` dan `.agy-home` dipaksa `background-color: transparent !important; background-image: none !important;` dengan `.agy-home::before` pada `z-index: 1` dan konten/composer pada `z-index: 2`.

---

## SKENARIO I [HISTORICAL / SUPERSEDED]: Glass-Border Removal & 250k Compaction Ceiling (Fase 3.9)
> *Catatan: Pembagi statis `250k` dan heuristik DOM `"Compacting"` telah digantikan sepenuhnya oleh kapasitas model nyata (`windowSize` di Phase 6.0 / `ADR-022`) dan deteksi checkpoint `/compact` (`ADR-029`).*
- Penghapusan border kaca pada `.agy-sheet:has(.agy-home)` dan penonaktifan pseudo-element ganda pada `.agy-sheet::before/::after` dipertahankan hingga kini.

---

## SKENARIO J: Zero-Idle Compute, Strict Equality Guards, & Zombie Process Elimination (ADR-018)

### Gejala:
Konsumsi CPU/GPU tinggi saat idle akibat loop `MutationObserver`, atau akumulasi proses yatim `node.exe`.

### Solusi Permanen:
1. Strict equality check sebelum menulis DOM (`textContent`, `innerHTML`, `setAttribute`, `style.cssText`).
2. Filter internal di `MutationObserver` (`[data-dsh-injected="true"]`, `id.startsWith('agy-')`), cooldown `tick()` `250ms` (dengan state fingerprint) + interval fallback `5000ms`, dan debounce `rootObserver` `50ms`.
3. Nol `mcpServers` daemon auto-spawn di `plugin.json`; timeout dilacak lewat `Set` (`trackTimeout`), watchdog hook `2500ms` (stdin drain `300ms`), dan watchdog CLI keluar dengan exit code `124`.

---

## SKENARIO K: Unified Post-Update Self-Healing, Hardened ASAR Backup, & Single Skill (ADR-019 / ADR-025)

### Solusi Permanen:
1. Perintah tunggal `node scripts/cdp-injector.mjs self-heal` menjalankan live CDP apply (multi-port `/json/version` probe), memeriksa `isAsarPatched()`, menyegarkan `app.asar.backup` hanya bila `app.asar` bebas marker `AGY-DSH`, dan mengemas ulang `app.asar`.
2. Jika `Antigravity.exe` mengunci `app.asar` (`EBUSY`/`EPERM`/`EACCES`), archive disimpan ke `resources/app.asar.staged` beserta metadata versi/SHA-256 (`app.asar.staged.meta.json`) dan helper `apply-staged-asar.cmd` di folder `resources/` (bukan di `scripts/`).
3. Skill `agy-dsh-heal` hanya disimpan di `skills/agy-dsh-heal/SKILL.md` (tanpa duplikasi global).

---

## SKENARIO L: Per-Model Enum Limits, Cost v2, & Step Status 3 Guard (Fase 5.0–6.1, FAIL-010 / FAIL-012)

### Gejala:
1. Persentase konteks melenceng pada model non-1M (`200k` Claude, `131k` GPT-OSS) atau `modelUsage.responseModel` kosong di `v2.36.0`.
2. Maskot terkunci di `error` saat turn selesai (`CortexStepStatus = 3` / `lastStepError.isBenign === true`) atau tersembunyi oleh `<div role="listbox">` tersembunyi `0x0`.

### Solusi Permanen:
1. Resolusi model melalui `clientModelConfigs` (`modelOrAlias.choice.value` -> `modelId`) dan regex unanchored; akurasi biaya memakai per-step `>200k` tiering dan cache multiplier dinamis (`0.25x` untuk `gpt-oss`).
2. Cek `lastStep?.error` (bukan `status === 3`), abaikan `isBenign === true` kecuali step error aktif, dan filter popup dengan `rect.width > 10 && rect.height > 10`.

---

## SKENARIO M: WCV Browser-Hole Occlusion, Port-Change TDZ Crash, & `main.js` Quote Escaping (Phase 6.2, FAIL-013 / FAIL-014)

### Gejala:
1. Embedded browser testing pane (`WCV_THREE_LAYER_STACK`) menjadi hitam pekat (`#111113`), atau injeksi gagal di port loopback baru akibat `ReferenceError` TDZ pada `totalsList`/`composerResizeObserver` saat migrasi cookie `agy-usage`.
2. Repack `dist/main.js` gagal dijalankan saat cold start karena backslash quote `\"` di dalam template literal ikut ter-unescape menjadi `"` mentah.

### Solusi Permanen (`ADR-027`, `ADR-028`):
1. **WCV Browser-Hole Preservation & Hub Isolation:** Kecualikan `body[data-has-browser-hole="true"]`, `body[data-has-drawer-browser-hole="true"]`, `.agy-sheet[data-sheet-inset]`, dan `.browser-hole-ancestor` dari background `#111113`; paksa `background-color: transparent !important` agar layer `browserWcv` di bawahnya tetap terlihat. `isHubPageTarget()` menolak `webview` dan hanya mengizinkan `page`/`app` di `127.0.0.1`.
2. **TDZ Hoisting & Loud Error Surfacing:** Deklarasikan seluruh state mutable (`totalsList`, `composerResizeObserver`, `pillBarEl`, dll.) di atas objek `harness`, lindungi teardown dengan `try/catch`, dan tampilkan error `Runtime.evaluate` secara eksplisit di `cmdApply()`.
3. **JSON-Serialized `cssInjector` & Pre-Pack `vm.Script` Gate:** Serialisasikan string JS emitter di `scripts/cdp-injector.mjs` memakai `JSON.stringify()`, lalu kompilasi `dist/main.js`, `dist/utils.js`, `dist/agy-dsh-bundle.js`, dan `cssInjector` via `assertValidJsSyntax()` (`node:vm`) sebelum `asarPackDir()`, serta jalankan fail-closed `verifyRepackedIntegrity()` (mewajibkan `@electron/asar` tersedia).

---

## SKENARIO N: Post-`/compact` Context Lag, Home `Seal` Mis-Trigger, Light-Mode Leak, & Caret/Mascot Lock (Phase 6.3–7.0, ADR-029 / ADR-030 / FAIL-015)

### Gejala:
1. Setelah `/compact`, Context HUD masih menampilkan input pre-compact (`477.1k / 46%`) hingga turn berikutnya.
2. Tombol `Seal` terlihat aktif di layar Home kosong, Caret meloncat ke bawah pada `<p><br></p>` atau menumpuk di `#agy-dsh-pill-bar`, dan CSS dark/status tanpa prefiks merembes ke Light Mode.
3. Mascot SVG rig terasa kaku atau menghilang saat berpindah Home/sesi ketika `curMode === next`.

### Solusi Permanen (`ADR-029`, `ADR-030`, `FAIL-015`):
1. **Optimistic Redux & Post-`/compact` Checkpoint:** `rootStore.subscribe` (`60ms` coalesced) memprioritaskan `modelSelection` langsung; `readUsage()` mengenali step `checkpoint` (`case === 'checkpoint' || type === 23`, `status === 3`) sebagai event compaction dan langsung menampilkan `baseTokens + summaryOut` (`isCompacted: true`), sementara `QUOTA_TTL_MS` diset `8s` untuk sinkronisasi 1:1 pool akun (`Gemini Models`, `Claude and GPT models`).
2. **Home-Guarded `Seal` & Light-Mode Isolation:** Saat `!lastUsageState.currentId && !lastUsageState.hasData` (Home), `#agy-mini-context-pill` menampilkan `Ready` (`--` compact), `#agy-seal-pill` disembunyikan/dinonaktifkan (`hidden`, `disabled`, `display: none !important`), dan `handleSealClick()` menolak klik dengan `No active session`. Seluruh 33 aturan dark/status di `dist/custom-theme.css` wajib berprefiks `body[data-agy-theme="dsh-matte"]` (dan `buildApplyExpression` mengosongkan `styleEl.textContent = ''` saat Light Mode).
3. **Living Ink-Doodle Pure Cat & Expressive `560x560` Doodle (`ADR-032`):** Maskot dirender sebagai single articulated inline SVG cat (`#agy-mascot-duo` / `#agy-astro-cat`, `54x44`) yang terpasang langsung di `.surface-composer` (`bottom: calc(100% - 1px)`), selaras dengan mural doodle Home `560x560` (`--dsh-doodle-opacity: 0.08`), memakai token CSS Light/Dark natif, `1100ms` dwell, `prefers-reduced-motion`, dan `30s` `sleeping` zero-compute cutoff. Effort switch mendukung token multi-kata (`Extra High`/`XHigh`) dengan isolasi `isOrch` sehingga 0 osilasi DOM.
