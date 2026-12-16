# 01 - Architecture Specification & Compute Budget (`agypulse` v4.0.0)

## 1. Visi & Prinsip Inti
**agypulse (`v4.0.0`)** adalah plugin ringan berorientasi performa dan fungsionalitas untuk Google Antigravity Desktop (`v2.41.1+`). Prinsip wajibnya:
1. **100% Native-Preserving:** DILARANG mengubah tema bawaan, warna latar, `dist/utils.js`, `app_storage.json`, layar Home, Menu, Zoom, maupun WCV Browser Holes milik Antigravity Desktop. Seluruh kontrol terinjeksi mewarisi token CSS natif (`var(--card)`, `var(--popover)`, `var(--secondary)`, `var(--foreground)`, `var(--muted-foreground)`, `var(--border)`, `var(--primary)`).
2. **Version-First Before Action:** Setiap proses `self-heal`, `install-native`, dan skill `/agypulse-heal` wajib menjalankan `inspectInstalledAsar()` terlebih dahulu untuk membaca versi `package.json`, kecocokan anchor `dist/main.js`, serta daftar lengkap unpacked entries (baik direktori `unpackDir` maupun file root `unpack` seperti `icon.ico` pada `v2.41.1+`).
3. **Inline Composer Ergonomics & Minimalist Sign:** Fitur konteks, usage, dan kuota dipasang **inline tepat di samping `[data-testid="model-selector-trigger"]`** (tanpa tombol `Seal` agar footer composer tetap bersih). Tidak ada maskot — sudut kanan-atas `.surface-composer` hanya menampilkan status sign minimalis (`Reasoning`, `Working`, `Done`, `Attention`) yang menghilang otomatis dengan `0%` compute saat idle/tidur.

## 2. Alur Sistem End-to-End

```mermaid
flowchart TD
    INS["scripts/agypulse.mjs inspect"] -->|"Version + unpackDir + unpack (icon.ico)"| SH["scripts/agypulse.mjs self-heal"]
    HOOK["hooks.json (SessionStart)"] -->|"80ms stdin + 3s dedup"| SSH["scripts/session-start-hook.mjs"]
    SSH -->|"Background (O(1) zero-I/O fast-path)"| SH
    SH -->|"Patch dist/main.js only + vm.Script + integrity gate"| ASAR["resources/app.asar"]
    ASAR -->|"mtimeMs-cached Hub-only loader (127.0.0.1)"| RUN["dist/agypulse.css + dist/agypulse.js"]
    RUN -->|"Inline beside model-selector-trigger"| BAR["#agypulse-inline-bar + #agypulse-ctx-popover"]
    RUN -->|"Multi-word + Orchestrator (0 DOM oscillation)"| EFF["#agypulse-effort-popover"]
    RUN -->|"Outer top-right .surface-composer"| SIGN["#agypulse-status-sign"]
    RUN -->|"Lexical post-commit RAF (0 idle)"| CARET[".agypulse-smooth-caret"]
    MCP["mcp/agypulse-server.mjs"] -->|"On-demand stdio"| HEALTH["tools/system-health.mjs"]
```

## 3. Invarian Performa & Keamanan
1. **Zero Background Daemon:** Nol `fs.watch`, nol `mcpServers` di `plugin.json`, nol proses Node persisten.
2. **Zero-I/O Self-Heal Fast-Path:** `app.asar.staged.meta.json` menyimpan `sourceSize` dan `sourceMtimeMs`. Saat Antigravity berjalan (`win32`) dan arsip staged sudah valid untuk versi terinstal, `self-heal` langsung keluar (`EBUSY_SKIPPED`) dengan `0` byte ditulis ke SSD.
3. **Zero Hidden-Tab Compute:** `rootObserver` dan interval `5000ms` berhenti total saat `document.hidden === true`. `rootStore.subscribe` (`60ms`) terpasang secara lazy di `tick()` (`250ms` cooldown, `8s` `QUOTA_TTL_MS`).
4. **GPU-Only Micro-Motion:** Nol `backdrop-filter: blur()`, nol selector universal `body *`. Animasi `#agypulse-status-sign` hanya memakai `transform`/`opacity` dan dinonaktifkan pada `idle`/`sleeping`/`prefers-reduced-motion`.
5. **Hardened MCP Gateway:** `agypulse_create_or_update_tool` terkunci di balik `AGYPULSE_ALLOW_DYNAMIC_TOOLS=1`, validasi `node --check`, atomic rename, dan `mtimeMs` cache.
