# 04 - DOM Selectors, CSS Variables & Port Registry

*Status Terakhir: Antigravity 2.0 `v2.36.0` (Design System: Onyx) - Diperbarui Phase 6.2 / v3.1.0 (2026-12-06)*

## 1. Lokasi `DevToolsActivePort` (Multi-Platform)
- **Windows Primary Path:** `%APPDATA%\Antigravity\DevToolsActivePort`
- **Windows Fallbacks:**
  - `%LOCALAPPDATA%\Antigravity\DevToolsActivePort`
  - `%APPDATA%\Antigravity IDE\DevToolsActivePort`
  - `%USERPROFILE%\.gemini\antigravity\DevToolsActivePort`
- **macOS / Linux Fallbacks:**
  - `~/Library/Application Support/Antigravity/DevToolsActivePort`
  - `${XDG_CONFIG_HOME:-~/.config}/Antigravity/DevToolsActivePort`
- **Format File:**
  - Baris 1: `<PORT>`
  - Baris 2: `<WEBSOCKET_BROWSER_PATH>`
- **CDP Discovery & Target Filtering Protocol:**
  - Endpoint HTTP: `http://127.0.0.1:<PORT>/json/list`
  - Target Filter: `(t.type === 'page' || t.type === 'app' || t.type === 'webview') && t.webSocketDebuggerUrl && !String(t.url || '').startsWith('devtools://') && !String(t.url || '').startsWith('data:')`
  - Browser-Level WebSocket Fallback: `ws://127.0.0.1:<PORT><WEBSOCKET_BROWSER_PATH>` -> `Target.getTargets` -> `Target.attachToTarget({ targetId, flatten: true })`.

---

## 2. Selector Inti Sistem Desain Onyx
- **Root Theme Attribute:**
  - Dark Mode: `body.theme-dark[data-agy-theme="dsh-matte"]`
- **Variabel Surface & Aksen Utama (`dist/custom-theme.css`):**
  - `--background`: `#111113 !important`
  - `--content`: `#151517 !important`
  - `--shell` / `--sidebar`: `#0e0e10 !important`
  - `--onyx-frame`: `#18181b !important`
  - `--card`: `#1c1c1f !important`
  - `--dsh-accent` / `--primary`: `#fab387` (Soft Pastel Peach)
  - `--code-foreground`: `#b4befe` (Soft Pastel Lavender)
  - `--success` / `--diff-add`: `#a6e3a1` (Soft Pastel Mint)
  - `--error` / `--diff-delete`: `#f38ba8` (Soft Pastel Rose)
  - `--link`: `#89b4fa` (Soft Pastel Sky)
  - `setTitleBarOverlay`: `{ color: '#0e0e10', symbolColor: '#dcdcde' }`
- **Komponen Host Utama:**
  - Composer Frame & Card: `.surface-composer` dan `.surface-composer-card`
  - Composer Footer: `.agy-composer-footer`
  - Model Selector Trigger: `[data-testid="model-selector-trigger"]`
  - Chat Input Editor: `.surface-composer-card [contenteditable="true"]`, `[data-testid="agent-input-box"]`
  - Send Button: `[data-testid="send-button"]`, `button[aria-label*="Send"]`, `.agy-send-button`
  - Conversation Viewport: `[data-testid="autoscroll-viewport"]`

---

## 3. Mount Points & Telemetry Engine (`dist/hud-overlay.js` v3.0.0)

### 3.1 React Fiber & Store Hooks (`ensureHostHooks`)
- **Viewport Slice Traversal:** Dari `[data-testid="autoscroll-viewport"]` naik hingga 40 fiber mencari `memoizedProps.trajectorySlice`.
- **Single Capped Root DFS (30,000 node max):** Dari `#root` (`__reactContainer$`) untuk menangkap:
  - `harness.agentService`: `getTokenBase`, `getCascadeTrajectory`, `retrieveUserQuotaSummary`.
  - `harness.rootStore`: store dengan `userStatus` (`cascadeModelConfigData.clientModelConfigs`) dan `trajectorySummaries.summaries`.
- **Real Per-Model Context Window (`resolveModelLimits`):**
  - Urutan resolusi `windowSize`: `slice.contextWindowUsage.maxContextTokens` -> `contextWindowMetadata.maxContextTokens` / `modelInfo.maxTokens` -> `clientModelConfigs` -> unanchored regex (`/gpt-oss/i` `131072`, `/claude/i` `200000`, `/gpt-5|codex/i` `272000`, `/gemini/i` `1048576`).
  - Seluruh persentase dan gauge memakai kapasitas asli model (`effectiveLimit = windowSize`, tanpa pembagi statis `250000`).
- **Session Accumulation, Cost v2 & Model Backfill:**
  - ID Sesi: `slice.conversationId || slice.cascadeId || slice.trajectoryId`.
  - Full-History Hydration: `svc.getCascadeTrajectory({ cascadeId })` dengan *in-memory LRU cache* (maks 15 sesi), mengekstrak `responseModel` serta `traj.generatorMetadata[].plannerConfig.modelName`.
  - Persistensi: `localStorage['agy-dsh-usage-v2']` (maks 50 sesi, menyimpan `model` & `updatedAt`, migrasi sekali dari cookie `agy-usage`).
  - Tarif eksplisit memisahkan `inputTokens`, `outputTokens`, `cacheReadTokens`, dan `cacheWriteTokens`.

### 3.2 Dedicated Composer Micro-Strip (`#agy-dsh-pill-bar`) & Dual-Tab Popover (`#agy-ctx-popover`)
- **Mount Method:** `container.insertBefore(pillBarEl, footer || trigger)` di atas `.agy-composer-footer`.
- **Locked 2-Control Structure (`6px` radius, zero emoji):**
  1. `#agy-mini-context-pill`: `16px` circular SVG gauge (`.agy-ring-svg`) + Full (`>= 480px`) `XX% · Xk / Y · ZZ%`; Compact (`< 480px`) `XX% · Xk`. Hover memicu preview, klik mem-pin popover (`data-pinned="true"`).
  2. `#agy-seal-pill`: Checkpoint SVG `12px` + Full `Seal` (atau `Seal Now` bila ratio >= `0.80`); Compact `Seal` / `Seal!`.
- **Auto-Compact Engine:** `ResizeObserver` pada parent container dengan ambang batas `480px`.
- **Isolated Hover/Pinned Popover (`#agy-ctx-popover`, `340px`):**
  - Terpasang di `document.body` (`position: fixed`, viewport-clamped, tertutup oleh klik luar atau `Esc`).
  - **Tab `Session` (`[data-pop-tab="session"]`):** `40px` ring gauge + model display name, grid metrik 2-kolom (`Turn In / Out`, `Cache Hit Rate`, `Est. Session Cost`, `Saved via Cache`), baris `Model Window`, `Cache R / W`, `Base Context`, `Session Total`, serta bar `Quota (5h)` & `Quota (Weekly)` (`TTL 60s` on-demand).
  - **Tab `View Usage` (`[data-pop-tab="usage"]`):** Dihitung on-demand dari `localStorage['agy-dsh-usage-v2']` + `trajectorySummaries.summaries`, menampilkan total sesi, total biaya/hemat, bar breakdown per keluarga model (`.agy-model-bars`), dan daftar sesi terbaru (`.agy-usage-list`).

### 3.3 Overview Panel Card, Turn Counter & Code Block Tools
- **Overview Context Card:** `#agy-context-card` (Shadow DOM `open`) pada `[data-testid="overview-panel"] > .overflow-y-auto`, terkalibrasi penuh ke `windowSize` asli.
- **Turn Token Counter:** `.agy-turn-tokens` di `[data-testid="cascade-system-message-toolbar"] > div > div.ml-auto` (format compact bersih `Xk↓ Yk↑ Z%` tanpa emoji).
- **Code Block Tools:** `.agy-code-tool[data-tool="wrap|lines"]` sebelum `button[aria-label="Copy code"]`, tersimpan di cookie `agy-code`.

### 3.4 Interactive Modules (Phase 6.0)
- **Unified Segmented Effort Control:**
  - Badge tag `.agy-effort-badge` pada sub-span effort di `[data-testid="model-selector-trigger"]` (mencocokkan `Minimal|Low|Medium|Med|High|XHigh|Extra|Max|Thinking`).
  - Capture-phase click membuka `#agy-effort-popover` (`300px`) pada `document.body`; merender `.agy-effort-seg` dengan indikator geser CSS `150ms` dan deskripsi 1-baris, terikat ke `modelOptions` / `setSelectedModel` via Fiber (nol `<canvas>`, nol RAF, nol toggle `Claude`/`Codex`).
- **Smooth Typing Caret:**
  - `.agy-smooth-caret` pada `document.body` (`transform: translate3d`, IME-safe) menggunakan coalesced post-commit RAF pada event `selectionchange`, `input`, `keydown`, `keyup`, `click`, `mouseup`, `focus`, dan `scroll`.
  - Resolusi koordinat mendukung Lexical Text node, `<br>`/Element node (`<p><br></p>`, `Shift+Enter`), inline chip, serta boundary clamp terhadap `editor.getBoundingClientRect()`. Pre-paint snap saat muncul pertama dan `data-visible="false"` instan (`visibility: hidden`) saat blur atau seleksi rentang.
- **Duo Cowork Pixel Mascots (`#agy-mascot-duo`):**
  - Terpasang di `.surface-composer-card` (`top: -46px; right: 14px; gap: 6px;`), berisi `#agy-astro-cat` (`48x48` pixel SVG) dan `#agy-cowork-buddy` (`28x28` pixel SVG) beserta `.mascot-stage-fx` (transisi `opacity`/`visibility` `360ms-480ms`).
  - 7 state dengan jembatan transisi netral `resting` (`MASCOT_BRIDGE_MS`: `wake 750ms`, `pokeWake 450ms`, `switch 850ms`, `windDown 1750ms`) dan `MASCOT_MIN_DWELL_MS = 1200` hysteresis agar setiap perpindahan animasi selalu jeda tenang terlebih dahulu: `resting` pose berdiri netral + napas `2.8s` (`agyStayBreath`); `thinking` buffering spinner (`1.35s`) + 3 dots (`1.5s`) + float (`3.4s`) lewat deteksi `plannerResponse`; `working` hops (`1.9s`) + `.mascot-play-orb` arc (`2.6s`) via `trajectorySummaries.summaries[id].status === 2`; `idle` pose tidur melingkar `data-pose="sleep"` (`4.8s` breath + `3.6s` `.mascot-zzz-wrap`); `happy` (`1.15s` bounce + sparkles); `error` alert `!`; `sleeping` cutoff `animation: none !important; transition: none !important;` setelah `30000 ms` idle atau `document.hidden`, plus auto-hide `< 480px` atau saat ada popup.

---

## 4. Mekanisme Persistence (Zero-Daemon)
- **Native ASAR Patch (`scripts/cdp-injector.mjs install-native`):**
  - Windows: `%LOCALAPPDATA%\Programs\antigravity\resources\app.asar` (dengan staging fallback `app.asar.staged` + `scripts/apply-staged-asar.cmd` saat `EBUSY`).
  - Patch `dist/main.js` (early `--remote-debugging-port=0` sebelum `removeStaleActivePortFile`, `browser-window-created` `#111113`, Zoom Engine `BaseWindow`, `dom-ready` `insertCSS` + `executeJavaScript`), `dist/utils.js` (`#111113`), fallback `dist/agy-dsh-bundle.js`, dan `app_storage.json` (`hubSurfaceBackgroundColor: "#111113"`).
- **Lifecycle Hook (`hooks.json`):**
  - `SessionStart` -> `node scripts/session-start-hook.mjs` (watchdog `2500ms`) -> `node scripts/cdp-injector.mjs self-heal --silent` (watchdog `90s`, menulis log ke `logs/self-heal.log`).

---

## 5. Phase 6.0 Performance & Process Invariants
- **Idle Tick Budget:** Interval `5000ms` dengan cooldown `500ms` dan fingerprint early-exit (`< 1ms` saat idle).
- **MutationObserver Filter:** Semua mutasi `[data-dsh-injected="true"]` dan `id.startsWith('agy-')` diabaikan; referensi tunggal `harness.vpObserver` & `harness.rootObserver` mencegah akumulasi observer saat pindah chat.
- **Duo Mascots Idle Cutoff:** `30000ms` inactivity atau `document.hidden` menghentikan seluruh timer dan menonaktifkan animasi CSS (`animation: none !important`).
- **Home Doodle Subtlety:** `--dsh-doodle-opacity: 0.06` dengan dua nada `#94a3b8` / `#b4befe` pada `.agy-home::before`.
- **Plugin MCP Servers:** 0 daemon di `plugin.json`.
