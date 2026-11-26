# 04 - DOM Selectors, CSS Variables & Port Registry

*Status Terakhir: Antigravity 2.0 (Design System: Onyx) - Diperbarui Phase 5.0 (2026-11-26)*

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

## 3. Mount Points & Telemetry Engine (`dist/hud-overlay.js` v2.0.0)

### 3.1 React Fiber & Store Hooks (`ensureHostHooks`)
- **Viewport Slice Traversal:** Dari `[data-testid="autoscroll-viewport"]` naik hingga 40 fiber mencari `memoizedProps.trajectorySlice`.
- **Single Capped Root DFS (30,000 node max):** Dari `#root` (`__reactContainer$`) untuk menangkap:
  - `harness.agentService`: `getTokenBase`, `getCascadeTrajectory`, `retrieveUserQuotaSummary`.
  - `harness.rootStore`: store dengan `userStatus` (`cascadeModelConfigData.clientModelConfigs`).
- **Dynamic Context Window & Ceiling:**
  - Urutan resolusi `windowSize`: `slice.contextWindowUsage.maxContextTokens` -> `contextWindowMetadata.maxContextTokens` / `modelInfo.maxTokens` -> `clientModelConfigs` -> unanchored regex (`/gpt-oss/i` `131072`, `/claude/i` `200000`, `/gpt-5|codex/i` `272000`, `/gemini/i` `1048576`).
  - `effectiveLimit = windowSize <= 250000 ? windowSize : 250000`.
- **Session Accumulation & Cost v2:**
  - ID Sesi: `slice.conversationId || slice.cascadeId || slice.trajectoryId`.
  - Full-History Hydration: `svc.getCascadeTrajectory({ cascadeId })` dengan *in-memory LRU cache* (maks 15 sesi).
  - Persistensi: `localStorage['agy-dsh-usage-v2']` (maks 20 sesi, migrasi sekali dari cookie `agy-usage`).
  - Tarif eksplisit memisahkan `inputTokens`, `outputTokens`, `cacheReadTokens`, dan `cacheWriteTokens`.

### 3.2 Dedicated Composer Status Strip (`#agy-dsh-pill-bar`) & Hover Popover (`#agy-ctx-popover`)
- **Mount Method:** `container.insertBefore(pillBarEl, footer || trigger)` di atas `.agy-composer-footer`.
- **Locked 2-Pill Structure:**
  1. `#agy-mini-context-pill`: Full (`>= 480px`) `Ctx: XX% (Xk/Y) · Cache: ZZ%`; Compact (`< 480px`) `XX% (Xk) · ZZ%`.
  2. `#agy-seal-pill`: Full `⚡ Seal` (atau `⚡ Seal Now` bila ratio >= `0.80`); Compact `⚡` / `⚡!`.
- **Auto-Compact Engine:** `ResizeObserver` pada parent container dengan ambang batas `480px`.
- **Isolated Hover Popover (`#agy-ctx-popover`):**
  - Terpasang di `document.body` (`position: fixed`, viewport-clamped).
  - Menampilkan Model, Compaction Budget, Model Raw Limit, Turn Input/Output, Cache Read/Write/Hit Rate, Base Context, Session Total, `Est. Session Cost` (`.pop-cost`), `Saved via Cache` (`.pop-saved`), dan `Quota (5h)` / `Quota (Weekly)` (`.pop-quota-5h`, `.pop-quota-wk`, TTL `60s` on-demand).

### 3.3 Overview Panel Card, Turn Counter & Code Block Tools
- **Overview Context Card:** `#agy-context-card` (Shadow DOM `open`) pada `[data-testid="overview-panel"] > .overflow-y-auto`.
- **Turn Token Counter:** `.agy-turn-tokens` di `[data-testid="cascade-system-message-toolbar"] > div > div.ml-auto` (mendukung `thinkingOutputTokens` dan mode compact `< 480px`).
- **Code Block Tools:** `.agy-code-tool[data-tool="wrap|lines"]` sebelum `button[aria-label="Copy code"]`, tersimpan di cookie `agy-code`.

### 3.4 Hybrid Interactive Modules (Phase 5.0)
- **Thinking Effort Slider:**
  - Badge tag `.agy-effort-badge` pada sub-span effort di `[data-testid="model-selector-trigger"]`.
  - Capture-phase click membuka `#agy-effort-popover` pada `document.body`; membaca `modelOptions` dan `setSelectedModel` dari Fiber trigger; gaya `claude` / `chatgpt` tersimpan di `localStorage['agy-dsh-prefs']`.
- **Smooth Typing Caret:**
  - `.agy-smooth-caret` pada `document.body` (`transform: translate3d`, IME-safe, RAF berhenti otomatis saat settled).
- **Astro Cat Buddy:**
  - `#agy-astro-cat` pada `.surface-composer-card` (`top: -30px; right: 12px;`), crisp `32x32` inline SVG, 6 state (`idle`, `thinking`, `working`, `happy`, `error`, `sleeping`), tidur dan berhenti total setelah `30000 ms` idle (`ASTRO_CAT_SLEEP_MS = 30000`), serta auto-hide saat `< 480px` atau ada popup visible.

---

## 4. Mekanisme Persistence (Zero-Daemon)
- **Native ASAR Patch (`scripts/cdp-injector.mjs install-native`):**
  - Windows: `%LOCALAPPDATA%\Programs\antigravity\resources\app.asar`
  - Patch `dist/main.js` (`browser-window-created` `#111113`, Zoom Engine `BaseWindow`, `dom-ready` `insertCSS` + `executeJavaScript`), `dist/utils.js` (`#111113`), fallback `dist/agy-dsh-bundle.js`, dan `app_storage.json` (`hubSurfaceBackgroundColor: "#111113"`).
- **Lifecycle Hook (`hooks.json`):**
  - Hanya `SessionStart` -> `node scripts/session-start-hook.mjs` (watchdog `2500ms`).

---

## 5. Phase 5.0 Performance & Process Invariants
- **Idle Tick Budget:** Interval `5000ms` dengan cooldown `500ms` dan fingerprint early-exit (`< 1ms` saat idle).
- **MutationObserver Filter:** Semua mutasi `[data-dsh-injected="true"]` dan `id.startsWith('agy-')` diabaikan; referensi tunggal `harness.vpObserver` & `harness.rootObserver` mencegah akumulasi observer saat pindah chat.
- **Astro Cat Idle Cutoff:** `30000ms` inactivity atau `document.hidden` menghentikan seluruh timer/animasi.
- **Plugin MCP Servers:** 0 daemon di `plugin.json`.
