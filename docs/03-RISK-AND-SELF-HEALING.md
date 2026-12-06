# 03 - Risk Mitigation & Agent Self-Healing Protocol

Dokumen ini adalah SOP wajib bagi Agen Antigravity ketika pengguna melaporkan bahwa tema tidak muncul, Context Meter hilang, atau injeksi gagal setelah update aplikasi Antigravity.

---

## SKENARIO A: Kegagalan Koneksi `DevToolsActivePort` (Port Recovery Protocol)

### Gejala:
Script `cdp-injector.mjs` gagal terhubung ke WebSocket, file `DevToolsActivePort` tidak ditemukan, atau koneksi ditolak (`ECONNREFUSED`).

### Langkah Self-Healing untuk Agen:
1. **Pindai Lokasi Path Windows:**
   Periksa keberadaan file `DevToolsActivePort` secara berurutan di lokasi berikut:
   - `%APPDATA%\Antigravity\DevToolsActivePort`
   - `%LOCALAPPDATA%\Antigravity\DevToolsActivePort`
   - `%APPDATA%\Antigravity IDE\DevToolsActivePort`
   - `%USERPROFILE%\.gemini\antigravity\DevToolsActivePort`
2. **Validasi Proses & Port Aktif:**
   Jika file ditemukan tetapi port mati (stale file), jalankan perintah PowerShell ringan untuk mencari port debugging Chromium yang sedang *listening* milik proses `Antigravity.exe`:
   `Get-NetTCPConnection -State Listen | Where-Object { (Get-Process -Id $_.OwningProcess).ProcessName -match "Antigravity" }`
3. **Verifikasi Endpoint CDP:**
   Lakukan HTTP GET ke `http://127.0.0.1:<PORT>/json/version` dan `http://127.0.0.1:<PORT>/json/list`.
4. **Auto-Patch:**
   Perbarui daftar `ACTIVE_PORT_FILES` di `scripts/cdp-injector.mjs` dan catat perubahan tersebut di `04-DOM-AND-PORT-REGISTRY.md`.

---

## SKENARIO B: Perubahan Struktur DOM / Sistem Desain Onyx (DOM Investigation Protocol)

### Gejala:
Koneksi CDP berhasil, tetapi warna tema tidak berubah, atau *Visual Context Meter* / *Token Counter* tidak tampil di layar setelah Antigravity update.

### Langkah Self-Healing untuk Agen:
1. **Jangan Menebak Selector!**
2. **Jalankan Skrip Diagnostik DOM via CDP:**
   Kirim perintah evaluasi satu kali (`Runtime.evaluate`) melalui WebSocket CDP untuk mengambil *snapshot* struktur teratas DOM saat ini:
   - Ambil seluruh atribut pada `document.documentElement` dan `document.body` (cek apakah `data-agy-theme` atau `data-newux-theme="onyx"` berubah nama).
   - Ambil daftar seluruh *CSS Custom Properties* (`--*`) yang terdefinisi pada `:root` dan `body` menggunakan `getComputedStyle(document.body)`.
   - Ambil pohon hierarki class/atribut (`tagName`, `className`, `id`, `data-*`) hingga kedalaman 4 level untuk menemukan kontainer Sidebar, Chat Area, dan Overview Panel yang baru.
3. **Bandingkan dengan Registry:**
   Bandingkan hasil *snapshot* baru dengan catatan terakhir di `04-DOM-AND-PORT-REGISTRY.md`.
4. **Auto-Heal & Re-inject:**
   Perbarui variabel CSS di `custom-theme.css` dan target selector mount di `hud-overlay.js`, perbarui `04-DOM-AND-PORT-REGISTRY.md`, lalu jalankan `node scripts/cdp-injector.mjs apply`.

---

## SKENARIO C: Crash / Freeze UI Akibat Injeksi (Emergency Circuit Breaker)

### Gejala:
UI Antigravity menjadi lambat atau membeku setelah injeksi JS.

### Langkah Mitigasi:
1. Semua elemen DOM yang disuntikkan WAJIB memiliki atribut `data-dsh-injected="true"`.
2. Semua `MutationObserver` WAJIB disimpan di dalam namespace global `window.__AGY_DSH_HARNESS__`.
3. Perintah darurat `node scripts/cdp-injector.mjs panic-remove` harus langsung mengeksekusi:
   - `window.__AGY_DSH_HARNESS__?.disconnectAll()`
   - Menghapus semua elemen `[data-dsh-injected="true"]` dari DOM tanpa perlu me-restart Antigravity.

---

## SKENARIO D: Hilangnya Injeksi Saat Restart Aplikasi (Persistence Recovery Protocol)

### Gejala:
Tema Matte dan HUD berfungsi normal saat sesi aktif, tetapi kembali ke default saat aplikasi Antigravity di-restart.

### Akar Masalah:
1. Plugin lokal belum di-junction ke direktori konfigurasi global Antigravity (`%USERPROFILE%\.gemini\config\plugins\agy-dsh-harness`), sehingga `hooks.json` tidak dimuat saat startup.
2. Perintah hook menggunakan relative path yang gagal ketika dipanggil dari direktori kerja lain.
3. Hook `SessionStart` hanya terpicu saat sesi chat dibuat, bukan saat pertama kali window aplikasi terbuka.

### Solusi Permanen 2 Lapis (Zero-Bloat & Zero-Daemon):
1. **Lapisan 1 (Plugin Junction & Minimal Lifecycle Hook):**
   - Pastikan plugin dikenali Antigravity (via Antigravity Extensions/Customizations atau Directory Junction ke `%USERPROFILE%\.gemini\config\plugins\agy-dsh-harness`).
   - Konfigurasikan `hooks.json` dengan satu hook `SessionStart`:
     `node scripts/session-start-hook.mjs` (timeout `15`, watchdog `2500ms` unreferenced).
2. **Lapisan 2 (Native Electron Main Process Hook di `dist/main.js`):**
   - Investigasi forensik membuktikan bahwa preload script renderer berjalan di bawah pembatasan sandbox (`contextIsolation: true`, `nodeIntegration: false`), sehingga pemanggilan `require('fs')` di dalam `preload.js` selalu gagal melempar error `Cannot find module 'fs'`.
   - Solusi definitif adalah memindahkan bootstrap loader ke level Main Process di `dist/main.js` di dalam `app.asar`. Main Process adalah runtime Node.js murni dengan hak akses penuh ke modul `fs`, `path`, dan API resmi Electron.
   - Menggunakan hook `electron.app.on('web-contents-created')` dan event `dom-ready`, Main Process secara otomatis menyuntikkan stylesheet via `contents.insertCSS()` dan HUD overlay via `contents.executeJavaScript()` seketika pada setiap window yang terbuka, dengan nol proses background (zero daemon).
   - Jalankan `node scripts/cdp-injector.mjs install-native` untuk mengemas ulang patch ini ke `app.asar`.
   - Untuk membatalkan instalasi native dan memulihkan stock `app.asar`, jalankan `node scripts/cdp-injector.mjs uninstall-native`.

---

## SKENARIO E: Unmounting Komponen SPA Saat Navigasi Home / Ganti Chat (SPA Route Re-attachment)

### Gejala:
Token counter `in · out · cache` atau Mini Context Pill hilang setelah pengguna beralih ke layar Home atau berganti sesi chat.

### Akar Masalah:
Antigravity adalah React SPA. Saat navigasi berlangsung, kontainer `[data-testid="autoscroll-viewport"]` dan composer dihancurkan lalu dibuat ulang oleh React runtime, mematikan MutationObserver yang terikat pada elemen lama.

### Solusi Self-Healing (SPA Route Engine):
1. HUD Overlay memantau referensi `activeViewport` pada level runtime.
2. Pasang MutationObserver ringan pada `#root` yang mendeteksi perubahan rute dalam waktu <16ms.
3. Saat kontainer viewport baru terpasang di DOM:
   - Lepaskan observer lama secara bersih.
   - Pasang observer baru pada viewport yang baru dibuat.
   - Lakukan pemindaian seketika terhadap seluruh toolbar pesan sistem (`[data-testid="cascade-system-message-toolbar"]`) dan blok kode.
   - Pasang kembali Mini Context Pill pada kontainer composer jika terlepas.

---

## SKENARIO F: Split-View / Side-Panel Collision & Horizontal Overflow (Responsive Composer Dock & Auto-Compact HUD)

### Gejala:
Ketika pengguna membuka Right Side Panel (review, diff, atau files) dan menariknya ke arah kiri (lebar kolom chat menyempit menjadi ~320px : 420px):
- Baris toolbar bawah Composer (`.agy-composer-footer`) kehabisan ruang horizontal.
- `#agy-dsh-pill-bar` menabrak tombol Model Selector, Turbo, Mic, atau terpotong keluar batas kanan (`overflow: hidden`).

### Akar Masalah:
Sebelumnya `#agy-dsh-pill-bar` disisipkan ke dalam flex baris yang sama dengan tombol trigger `[data-testid="model-selector-trigger"]`. Pada viewport sempit, total lebar seluruh tombol toolbar bawah melebihi kapasitas kolom obrolan.

### Solusi Permanen (ADR-013):
1. **Dedicated Composer Status Strip:**
   - `#agy-dsh-pill-bar` dipindahkan menjadi baris horizontal mandiri (`width: 100%`) di dalam `.surface-composer-card`, tepat di atas `.agy-composer-footer`.
   - Menggunakan flex-wrap aman: `display: flex; flex-wrap: wrap; align-items: center; gap: 6px; width: 100%; padding: 4px 10px 2px 10px; box-sizing: border-box;`.
   - Dengan pemisahan ini, pill tidak akan pernah menabrak toolbar bawah tombol tindakan.
2. **ResizeObserver Auto-Compact Mode:**
   - Dipasang ResizeObserver pasif pada kontainer composer dengan ambang batas `480px`.
   - Lebar `>= 480px`: Full Mode (`XX% · Xk / Y · ZZ%` dengan ring `16px`, tombol `Seal`, dan **Duo Cowork Pixel Mascots** `#agy-mascot-duo` terlihat).
   - Lebar `< 480px`: Compact Mode (`XX% · Xk`, tombol `Seal`, dan `#agy-mascot-duo` auto-hide).
   - Referensi disimpan di `harness.composerResizeObserver` dan dibersihkan bersih via `disconnectAll()`.
3. **Viewport-Boundary Clamping Popover:**
   - Koordinat `#agy-ctx-popover` (`340px`) dihitung dengan boundary clamping:
     `left = Math.max(8, Math.min(rect.left, window.innerWidth - popWidth - 8))`
     `top = Math.max(8, rect.top - popHeight - 8)`
   - Popover dijamin 100% utuh di dalam viewport meskipun kolom chat ditarik ekstrem.

---

## SKENARIO G: Official App Update Recovery, Document-Level Click Delegation & Responsive Turn Token Counter (Fase 3.8)

### Gejala:
1. Aplikasi Antigravity diperbarui oleh installer resmi (Official Update), menimpa `resources/app.asar` sehingga tema kembali ke biru navy Onyx bawaan dan layar Home menampilkan teks salam baru ("Hello, Azcha.").
2. Tombol `≡ Events` dan `🎨 Creator` tidak membuka drawer saat diklik karena event click ditelan oleh synthetic event listener React pada `.surface-composer-card`.
3. Teks token turn counter (`.agy-turn-tokens`) terpotong sisi kirinya saat panel kanan digeser mentok ke kiri karena properti `white-space: nowrap`.

### Solusi Self-Healing (ADR-014):
1. **Auto-Recovery Pasca-Update:**
   - Jalankan `node scripts/cdp-injector.mjs apply` untuk menyuntikkan ulang CSS dan HUD script secara live via CDP.
   - Jalankan `node scripts/cdp-injector.mjs install-native` untuk membuat cadangan baru `app.asar.backup` dan mengemas ulang Main Process hook serta Zero-Flash bootstrap langsung ke dalam `app.asar` biner baru.
2. **Document-Level Capture-Phase Click Delegation:**
   - Pasang capture-phase listener di level `document` (`document.addEventListener('click', handler, true)`).
   - Simpan referensi di `window.__AGY_DSH_HARNESS__.docClickHandler` dan bersihkan pada `disconnectAll()`.
   - Ketika `e.target.closest('#agy-events-pill')` atau `e.target.closest('#agy-creator-pill')` terdeteksi, pastikan `#agy-events-drawer` dan `#agy-events-backdrop` terpasang di `document.body` (auto-mount saat itu juga), lalu buka tab yang bersangkutan.
   - Pastikan tombol pill memiliki `pointer-events: auto !important; cursor: pointer !important; position: relative; z-index: 50;`.
3. **Responsive Auto-Compact Turn Token Counter:**
   - Pada `.agy-turn-tokens`, simpan teks format penuh di `data-full-text` dan format ringkas di `data-compact-text` (contoh: `674k↓ 91k↑ ⚡97%`).
   - Hubungkan pembaruan token counter ke fungsi `applyHUDDensity(isCompact)` dengan ambang batas responsive `480px`.
   - Saat mode compact aktif (`< 480px`), terapkan `white-space: normal !important; overflow-wrap: anywhere !important; max-width: 100% !important; font-size: 10px !important;` sehingga teks tidak pernah terpotong keluar dari batas layar.

---

## SKENARIO H: Drawer Not Sliding In Due to Inline Specificity & Doodle Occlusion (Fase 3.8b)

### Gejala:
1. Event click pada `#agy-events-pill` dan `#agy-creator-pill` berhasil tereksekusi dan menambahkan class `.open`, tetapi secara fisik `#agy-events-drawer` tetap berada di luar layar (`x >= window.innerWidth`) karena inline style `transform: translateX(100%)` yang diberikan saat elemen dibuat mengalahkan selektor class CSS.
2. 26-Icon Cosmic Doodle pada layar Home ("Good to see you, Azcha.") hanya tampak mengintip ~15px di celah paling atas karena tertutup oleh background solid (`#111113`) dari elemen pembungkus anak (`<div>`) di dalam `.agy-sheet:has(.agy-home)`.

### Solusi Self-Healing (ADR-015):
1. **JavaScript Direct Inline Style Override pada Drawer:**
   - Di `dist/hud-overlay.js`, ubah `setDrawerVisibility(open)` agar secara langsung menulis `style.cssText` inline pada `#agy-events-drawer` dan `#agy-events-backdrop`:
     - Buka: `drawer.style.cssText = 'position:fixed !important; top:0 !important; right:0 !important; bottom:0 !important; width:420px !important; max-width:92vw !important; background:#141417 !important; border-left:1px solid #2e2e36 !important; z-index:2147483646 !important; display:flex !important; flex-direction:column !important; transform:translateX(0) !important; visibility:visible !important; opacity:1 !important; pointer-events:auto !important; box-shadow:-12px 0 32px rgba(0,0,0,0.75) !important;'`
     - Tutup: `drawer.style.cssText = 'display:none !important; transform:translateX(105%) !important; visibility:hidden !important;'`
2. **Dual-Phase Event Listeners:**
   - Pasang listener `mousedown` dan `click` sekaligus baik pada level elemen maupun pada document-level capture listener.
3. **Verifikasi Bounding Box Fisik via CDP:**
   - Evaluasi koordinat riil: `rect.width >= 350`, `rect.right <= window.innerWidth + 1.5`, `rect.left < window.innerWidth`, `display === 'flex'`, `visibility === 'visible'`.
4. **Transparent Wrapper Stacking Context:**
   - Di `dist/custom-theme.css`, tetapkan seluruh elemen anak di dalam `.agy-sheet:has(.agy-home)` dan `.agy-home` dengan `background-color: transparent !important; background-image: none !important;`.
   - Naikkan pseudo-element doodle `.agy-sheet:has(.agy-home)::before` ke `z-index: 1 !important; pointer-events: none !important;`.
   - Letakkan kontainer teks dan composer pada `z-index: 2 !important; position: relative !important;`.
   - Dengan konfigurasi ini, motif doodle cosmic 100% tampil di sekeliling teks tanpa pernah tertutup background elemen pembungkus anak.

---

## SKENARIO I: Glass-Border Distraction, Double Doodle Ghosting, & 250k Compaction Awareness (Fase 3.9)

### Gejala:
1. Kanvas layar Home memiliki garis pembatas kotak kaca (`border`, `border-radius`, `box-shadow`) yang membatasi area sheet dan kotak composer.
2. Doodle SVG ter-render ganda (ghosting) akibat pemasangan pseudo-element pada `.agy-sheet` dan `.agy-home` secara bersamaan dengan offset berbeda.
3. Meteran konteks berbasis 1M raw window tidak mencerminkan batas nyata auto-compaction Antigravity (~250k token), sehingga pengguna tidak mendapat peringatan dini saat sesi mendekati pemadatan konteks.

### Solusi Self-Healing (ADR-016):
1. **Glass-Border Removal & Single-Layer Doodle Lock:**
   - Di `dist/custom-theme.css`, setel `border: none !important; border-radius: 0 !important; box-shadow: none !important;` pada `.agy-sheet:has(.agy-home)` dan semua pembungkus Home.
   - Nonaktifkan pseudo-element pada `.agy-sheet` (`content: none !important; display: none !important;`).
   - Kunci doodle hanya pada `.agy-home::before` dengan mask terfokus `radial-gradient(ellipse 240px 95px at 50% 42%, transparent 0%, transparent 60%, black 100%)`.
2. **Multi-Color Soft Pastel Vectors:**
   - 26 ikon diberi warna stroke/fill dari 6 palet Catppuccin Mocha Pastel (Lavender, Peach, Mint, Sky, Mauve/Pink, Soft Yellow).
3. **250k Compaction Ceiling & Color Thresholds:**
   - Mini Context Pill dan Overview Context Card menggunakan `EFFECTIVE_COMPACT_LIMIT = 250000` sebagai pembagi persentase utama.
   - Ambang warna: `< 70%` Normal (Soft Mint `#a6e3a1`), `70%-85%` Warning (Soft Peach `#fab387`), `>= 85%` Critical (Soft Rose `#f38ba8` + `⚠️`).
4. **Decoupling Heuristic Compaction Tracker (Fase 3.9b, ADR-017):**
   - Menghapus seluruh pelacakan heuristik berbasis DOM teks `"Compacting"` dan penurunan delta token karena menyebabkan false positive yang parah saat riwayat obrolan memuat kata "compacting" atau saat slice me-render ulang.
   - Tampilan Mini Context Pill dikembalikan ke format bersih dan presisi: `● Ctx: XX% (Xk/250k) · Cache: YY%`.
   - Popover menampilkan ringkasan bersih: Compaction Budget (`Xk/250k`), Model Raw Limit (`Xk/1M`), dan token turn/cache.

---

## SKENARIO J: Zero-Idle Compute, Strict Equality Guards, & Zombie Process Elimination (Fase 3.10, ADR-018)

### Gejala:
1. `Antigravity.exe` mengonsumsi daya komputasi tinggi (~11.8% CPU dan ~9.9% GPU) terus-menerus dalam kondisi idle (tidak sedang memproses pesan pengguna).
2. Terdapat proses zombie `node.exe` yang terakumulasi di background akibat auto-spawn `mcpServers` pada `plugin.json` dan hook tanpa pengatur waktu terminasi (watchdog).

### Solusi Self-Healing (ADR-018):
1. **Strict Equality Guards pada Penulisan DOM:**
   - Setiap fungsi injeksi DOM (`updateMiniPill`, `applyHUDDensity`, `mountPillBar`) wajib memeriksa apakah nilai baru sama persis dengan nilai lama (`if (el.textContent === nextText) return;`) sebelum melakukan mutasi.
2. **Filter Mutasi Internal pada MutationObserver:**
   - Callback observer pada `#root` dan `autoscroll-viewport` memfilter elemen milik harness:
     `if (mutation.target.closest?.('[data-dsh-injected="true"]') || mutation.target.id?.startsWith('agy-')) continue;`
   - Ini memutus siklus layout thrashing dan infinite repaint loop.
3. **Throttled & Fingerprinted Tick:**
   - Eksekusi `tick()` dibatasi dengan cooldown 500ms dan state fingerprinting. Interval fallback relaksasi dinaikkan dari 2000ms menjadi 5000ms.
4. **Zombie Process Elimination:**
   - Menghapus daemon `mcpServers` dari `plugin.json` dan memasang watchdog unreferenced timer (`setTimeout(() => process.exit(0), 2500).unref()`) pada setiap hook dan script CLI.

---

## SKENARIO K: Unified Post-Update Self-Healing, Hardened ASAR Backup, & Global Skill (Fase 3.11, ADR-019)

### Gejala:
1. Google Antigravity melakukan pembaruan otomatis (official update), menimpa `resources/app.asar` sehingga kembali ke stock styling.
2. Keberadaan file `app.asar.backup` dari versi aplikasi lama menimbulkan risiko *downgrade mismatch* jika `uninstall-native` dijalankan pada biner versi baru.

### Solusi Self-Healing (ADR-019):
1. **Single-Door Self-Healing Command:**
   - Perintah tunggal `node scripts/cdp-injector.mjs self-heal` mengotomatisasi seluruh alur pemulihan:
     - Memeriksa koneksi CDP dan menyuntikkan live CSS/JS (`apply`).
     - Memverifikasi keberadaan elemen HUD di DOM (`status`).
     - Memeriksa biner `app.asar`. Jika biner belum dipatch (`!isAsarPatched()`), secara otomatis memperbarui `app.asar.backup` dengan biner versi baru, lalu memasang native Main Process hook.
2. **Hardened Backup Synchronization di `cmdInstallNative()`:**
   - Sebelum melakukan patching, sistem memeriksa apakah `app.asar` yang sedang aktif mengandung marker patch `AGY-DSH`.
   - Jika biner bersih (stock update dari Google), file `app.asar.backup` langsung diperbarui dengan versi baru tersebut (`fs.copyFileSync(asarPath, backupPath)`).
3. **Background Auto-Healing via `SessionStart` Hook:**
   - File `scripts/session-start-hook.mjs` memicu `node scripts/cdp-injector.mjs self-heal --silent` pada proses latar belakang terpisah (detached, unref), sehingga pemulihan pasca-update berjalan secara transparan saat sesi percakapan pertama dimulai.
4. **Single Canonical Skill (`skills/agy-dsh-heal/SKILL.md`):**
   - Skill `agy-dsh-heal` dikelola terpusat di dalam plugin (`D:\WORK\agy dsh harness\skills\agy-dsh-heal\SKILL.md`) tanpa duplikasi di folder global `~/.gemini/config/skills/` agar daftar skill tetap tunggal dan bebas drift.

---

## SKENARIO L: Hybrid Module Edge Cases & Per-Model Limit Drift (Fase 5.0, ADR-021)

### Gejala:
1. Context percentage tidak akurat untuk model dengan batas non-1M (seperti Claude `200k` atau GPT-OSS `131k`) atau model baru yang tidak cocok dengan regex berawalan `^`.
2. `Est. Session Cost` menghitung terlalu rendah pada model baru (fallback tarif murah) atau terpotong pada chat panjang karena `stepsInSlice` hanya memuat window virtual.
3. **Astro Cat Buddy** terus berada di state `error` akibat `slice.lastStepError.isBenign === true` yang tertinggal, atau tersembunyi akibat elemen tersembunyi `0x0` dengan `role="listbox"`.
4. `cdp-injector.mjs` menyuntikkan payload ke window splash `data:text/html`.

### Solusi Permanen (ADR-021):
1. **Dynamic Per-Model Limit & Clamping:**
   - Resolusi kapasitas model dari `contextWindowUsage.maxContextTokens`, `contextWindowMetadata.maxContextTokens`, `clientModelConfigs`, dan regex tanpa `^` anchor (`gpt-oss`, `claude`, `gpt-5|codex`, `gemini`).
   - `effectiveLimit = windowSize <= 250000 ? windowSize : 250000`.
2. **Est. Session Cost v2:**
   - Hidrasi riwayat penuh via `svc.getCascadeTrajectory` dengan LRU cache 15 sesi (ringkasan angka saja), persistensi `localStorage['agy-dsh-usage-v2']` (20 sesi), pemisahan `cacheWriteTokens`, serta tarif eksplisit untuk `opus`, `sonnet`, `gpt-oss`, `flash`/`3.8`, `hydrogen`/`gemini-4`, `pro`/`3.1`/`2.5-pro`.
3. **Astro Cat Guard:**
   - Mengabaikan `lastStepError.isBenign === true` kecuali step terakhir benar-benar memiliki `lastStep.error`.
   - Memfilter popup hanya yang berdimensi nyata (`rect.width > 10 && rect.height > 10`).
   - Memaksa tidur (`sleeping`) dan menghentikan seluruh timer setelah `ASTRO_CAT_SLEEP_MS = 30000` atau saat `document.hidden`.
4. **CDP Target Filtering:**
   - Menambahkan `!String(t.url || '').startsWith('data:')` di `executeAcrossAntigravityPages` dan `cmdBenchmark`.

---

## SKENARIO M: Minimalist Operate UI, Real Window Basis, Extra Effort Span, & View Usage Backfill (Fase 6.0, ADR-022 / ADR-023)

### Gejala:
1. Pembagi statis `250k` menyebabkan persentase palsu `> 100%` (`165%`/`173%`) pada model `gemini-4-hydrogen` (`1M`), sementara emoji chrome (`⚠️`, `⚡`, `★`), neon glow, dan toggle `Claude`/`Codex` di `#agy-effort-popover` mengganggu kebersihan visual.
2. Antigravity 2.0 merender sub-span `" Extra"` pada `[data-testid="model-selector-trigger"]` untuk varian `XHigh`, sehingga regex `tagEffortBadge()` sebelumnya gagal menandai badge.
3. Rekor lama di `localStorage['agy-dsh-usage-v2']` tidak menyimpan `model` dan beberapa langkah histori `getCascadeTrajectory` memiliki `responseModel` kosong sehingga tab `View Usage` mengelompokkan sesi lama ke `Prior / Mixed`.

### Solusi Permanen (ADR-022 / ADR-023):
1. **Real Model Window Basis:** Menghapus `EFFECTIVE_COMPACT_LIMIT = 250000` dan mengkalibrasi seluruh circular gauge (`16px`/`40px`), popover, dan `#agy-context-card` langsung ke `windowSize` asli model.
2. **Extra Effort Badge Detection & Segmented Control:** Menambahkan `Extra` / `Med` ke regex `tagEffortBadge()` dan `EFFORT_RANK`, serta mengganti dual-style `<canvas>` slider menjadi satu CSS Segmented Control (`.agy-effort-seg`).
3. **On-Demand View Usage Model Backfill:** Memperluas `summarizeFullSteps(steps, traj)` untuk membaca `traj.generatorMetadata[].plannerConfig.modelName` saat tab `View Usage` dibuka (dibatasi `modelV3Checked`), menghasilkan breakdown model akurat tanpa beban idle.
4. **Zero-Compute Duo Mascot Sleep:** `#agy-mascot-duo` menonaktifkan seluruh animasi CSS via `#agy-mascot-duo[data-state="sleeping"] * { animation: none !important; }` setelah 30 detik idle.

---

## SKENARIO N: Lexical Smooth Caret Drift & Mascot State Choreography (Fase 6.1, ADR-024)

### Gejala:
1. Smooth typing caret (`.agy-smooth-caret`) melompat ke koordinat acak saat editor Lexical (`data-lexical-editor="true"`) baru difokuskan, sesudah `Shift+Enter` (`<br>`), atau tertinggal sesudah mutasi Lexical karena pengukuran berjalan di `keydown` sebelum commit DOM, serta meninggalkan frame awal `(0, 0)` atau bayangan saat seleksi rentang / blur.
2. Maskot `#agy-mascot-duo` terlalu kecil dan kaku (hanya geser 2px), status `thinking` jarang aktif karena mengandalkan `thinkingTokens` pada langkah selesai, dan status `idle` tidak langsung masuk pose tidur lelap sebelum cutoff 30 detik.

### Solusi Permanen (ADR-024):
1. **Lexical Post-Commit Caret Resolver (`setupSmoothCaret`):**
   - Menyatukan pengukuran pada satu `requestAnimationFrame` terkoalesi untuk event `selectionchange`, `input`, `keydown`, `keyup`, `click`, `mouseup`, `focus`, dan `scroll`.
   - Menambahkan resolusi eksplisit Element node `<p>`/`<br>` (`childNodes[off]` dan `prev === 'BR'`), text range sub-offset, chip inline, boundary clamping ke `editor.getBoundingClientRect()`, `applyCaretDOM()` sebelum reveal, serta sembunyi instan `data-visible="false"` (`visibility: hidden`) saat non-collapsed selection atau blur.
2. **Expressive Multi-Part Duo Mascots, Neutral Resting Bridge, & Live Thinking Detection:**
   - Memperbesar `#agy-astro-cat` ke `48px` dan `#agy-cowork-buddy` ke `28px` dengan multi-group SVG terpisah (`.cat-head`, `.cat-tail`, `.cat-body`, `.buddy-antenna`, `.buddy-body`) dan `.mascot-stage-fx`: `resting` sebagai jembatan pose netral berdiri dengan napas tenang (`agyStayBreath` `2.8s`) di setiap perpindahan state (`MASCOT_BRIDGE_MS`: `wake 750ms`, `pokeWake 450ms`, `switch 850ms`, `windDown 1750ms`); `thinking` menampilkan buffering spinner (`1.35s`) + 3 dots (`1.5s`); `working` memicu hops (`1.9s`) + arcing star orb (`2.6s`); `idle` masuk pose tidur melingkar (`data-pose="sleep"`, napas `4.8s` + `Zzz` `3.6s`) sebelum cutoff total `animation: none !important; transition: none !important;` di `30000 ms`.
   - Menggunakan status run langsung (`trajectorySummaries.summaries[id].status === 2`), fase `step.case === 'plannerResponse'` (tanpa `response`/`toolCalls`), crossfade `.mascot-stage-fx` `360ms-480ms`, async `requestAnimationFrame` SVG morph (`520ms` bebas reflow), serta `MASCOT_MIN_DWELL_MS = 1200` anti-flicker hysteresis dengan `scheduleMascotSync()` (`280ms` debounce).

---

## SKENARIO O: Kegagalan Auto-Heal Pasca-Update `v2.36.0` & Duplikasi Skill `agy-dsh-heal` (ADR-025)

### Gejala:
1. Setelah Antigravity update ke `v2.36.0`, `resources/app.asar` kembali ke kondisi stock, `DevToolsActivePort` tidak dibuat (terhapus oleh `removeStaleActivePortFile`), dan pemulihan otomatis `SessionStart` gagal secara diam-diam tanpa log.
2. Skill `agy-dsh-heal` muncul ganda karena terpasang sekaligus di global `~/.gemini/config/skills/agy-dsh-heal/` dan di plugin `skills/agy-dsh-heal/`.

### Solusi Permanen (ADR-025):
1. **Early CDP Port Switch di `dist/main.js`:** `injectEarlyCdpSwitch()` menyisipkan `app.commandLine.appendSwitch('remote-debugging-port', '0')` tepat setelah `require("electron")` sebelum `removeStaleActivePortFile` dieksekusi saat startup.
2. **Resolusi Lokal `@electron/asar`, Proteksi Backup, & Atomic Staging:** `resolveAsarModule()` memakai API JS `@electron/asar` lokal tanpa latency `npx -y`, `hasAnyDshPatch()` menjaga agar `app.asar.backup` hanya diperbarui dari biner stock, dan `tryApplyStagedAsar()` mengamankan `app.asar.staged` + `scripts/apply-staged-asar.cmd` apabila `Antigravity.exe` mengunci berkas (`EBUSY`/`EPERM`).
3. **Observabilitas `logs/self-heal.log` & Deduplikasi Skill:** Baik `scripts/session-start-hook.mjs` maupun `scripts/cdp-injector.mjs` menulis log terotasi ke `logs/self-heal.log`, sementara salinan duplikat global `~/.gemini/config/skills/agy-dsh-heal/` dihapus sehingga hanya skill plugin yang aktif.
