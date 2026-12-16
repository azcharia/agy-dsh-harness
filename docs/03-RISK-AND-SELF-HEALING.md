# 03 - Risk Analysis & Self-Healing Playbook (`agypulse` v4.0.0)

## 1. Aturan Wajib: Version-First Pre-Flight
Sebelum melakukan injeksi, patch ASAR, atau pemulihan pasca-update Antigravity, jalankan selalu:
```powershell
node scripts/agypulse.mjs inspect
```
Pastikan:
- Versi terinstal terdeteksi (mis. `2.41.1`) dan `mainCompat.hasElectronRequire === true`.
- Seluruh pola unpacked (`unpackDir` seperti `node_modules/chrome-devtools-mcp` dan root `unpack` seperti `icon.ico`) terdeteksi otomatis.

## 2. Skenario Risiko & Mitigasi

### Skenario A: Update Antigravity Menimpa `resources/app.asar` (Stock Launch Tanpa CDP)
- **Gejala:** Setelah update (seperti `v2.36.0 -> v2.41.1`), `DevToolsActivePort` tidak ada sehingga live CDP dilewati, dan `app.asar` terkunci oleh proses `Antigravity.exe` yang sedang berjalan (`EBUSY`/`EPERM`).
- **Solusi Otomatis:**
  1. `SessionStart` (`hooks.json` -> `scripts/session-start-hook.mjs`) menjalankan `node scripts/agypulse.mjs self-heal --silent`.
  2. `agypulse.mjs` memeriksa versi baru, memperbarui `app.asar.backup` dari stock terbaru, mem-patch `dist/main.js` saja, memverifikasi 100% file stock + 100% unpacked entries (`unpackDir` + `unpack`), lalu menyimpan arsip terverifikasi ke `app.asar.staged` + `apply-staged-asar.cmd`.
  3. `agypulse.mjs` otomatis memasang 1 *zero-CPU kernel exit-swapper* (`Wait-Process` pada `Antigravity.exe`, deduplikasi lewat `app.asar.swapper.pid`): begitu Anda menutup Antigravity secara normal, `app.asar.staged` otomatis menukar `app.asar` dalam ~30ms lalu proses swapper langsung keluar (nol daemon permanen). Skrip `%LOCALAPPDATA%\Programs\antigravity\resources\apply-staged-asar.cmd` hanya opsional jika ingin memicu restart instan.

### Skenario B: Kegagalan Integrity Gate pada Versi Baru Antigravity
- **Gejala:** `Repack integrity gate failed! Missing stock files: X, missing unpacked files: Y`.
- **Penyebab Historis (`v2.41.1`):** Versi `2.41.1` menambahkan file unpacked di root (`icon.ico`). Kini `discoverUnpackedPatterns()` mengekstrak keduanya (`unpackDir` + `unpack`).
- **Tindakan jika muncul lagi di versi mendatang:** Jalankan `node scripts/agypulse.mjs inspect`, cek daftar unpacked baru dari `asar.getRawHeader()`, sesuaikan pola di `discoverUnpackedPatterns()` sebelum mengulang `self-heal`. Jangan pernah melewati `verifyRepackedIntegrity()`.

### Skenario C: Drift Selector DOM pada Update Antigravity
- **Gejala:** Inline bar (`#agypulse-inline-bar`) atau status sign (`#agypulse-status-sign`) tidak muncul meski `runtimeActive: true`.
- **Mitigasi:** Periksa selector aktual di jendela berjalan lewat CDP (`[data-testid="model-selector-trigger"]`, `.surface-composer`, `.surface-composer-card`, `[data-testid="autoscroll-viewport"]`), perbarui `dist/agypulse.js`, lalu jalankan `node scripts/agypulse.mjs apply`.

### Skenario D: Rollback Darurat (Circuit Breaker)
- Hapus seluruh injeksi live tanpa restart: `node scripts/agypulse.mjs panic-remove`
- Kembalikan `resources/app.asar` stock asli: `node scripts/agypulse.mjs uninstall-native`
