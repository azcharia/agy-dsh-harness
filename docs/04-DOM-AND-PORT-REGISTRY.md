# 04 - DOM Selectors, CSS Variables & Port Registry

*Status Terakhir: Antigravity 2.0 `v2.36.0+` (Design System: Onyx) - Diperbarui Phase 7.0 / v3.3.0*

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
- **CDP Discovery & Target Filtering Protocol (`scripts/cdp-injector.mjs`):**
  - Multi-Port Probe: `readAllDevToolsActivePorts()` membaca semua kandidat port dan `probeLiveDevToolsPort()` menguji `http://127.0.0.1:<PORT>/json/version` dengan retry backoff (`0ms`, `250ms`, `500ms`).
  - Endpoint HTTP: `http://127.0.0.1:<PORT>/json/list`.
  - Target Filter (`isHubPageTarget(t)`): `(t.type === 'page' || t.type === 'app')` (secara eksplisit **menolak `webview`**), memiliki `t.webSocketDebuggerUrl`, URL harus dimulai dengan `https://127.0.0.1:` atau `http://127.0.0.1:` (menolak `devtools://`, `data:`, `plugin://`, `about:`, `chrome://`).
  - Browser-Level WebSocket Fallback: `ws://127.0.0.1:<PORT><WEBSOCKET_BROWSER_PATH>` -> `Target.getTargets` -> `Target.attachToTarget({ targetId, flatten: true })` (menggunakan `globalThis.WebSocket` bila tersedia atau `MiniWebSocket` dengan FIN/continuation frame reassembly & 3000ms timeout).

---

## 2. Selector Inti Sistem Desain Onyx & Light-Mode Isolation
- **Root Theme Attribute (Dark Matte Only):**
  - Dark Matte: `html[data-agy-theme="dsh-matte"]` & `body[data-agy-theme="dsh-matte"]`
  - Light Mode Detection: `body.theme-light`, `html.light-theme`, atau `html[data-theme="light"]` -> `styleEl.textContent = ''` dan atribut `data-agy-theme` dihapus.
  - **Strict Scoping Invariant:** Seluruh 33+ rule surface/status/composer/menu/diff di `dist/custom-theme.css` wajib berprefiks `body[data-agy-theme="dsh-matte"]` agar zero bleed ke Light Mode.
- **WCV Three-Layer Browser-Hole Preservation:**
  - `body[data-has-browser-hole="true"]`, `body[data-has-drawer-browser-hole="true"]`, `.agy-sheet[data-sheet-inset]`, `.browser-hole-ancestor[data-has-browser-hole="true"]`, `[data-browser-hole="true"]` -> dipaksa `background-color: transparent !important; background-image: none !important;`.
- **Variabel Surface & Aksen Utama (`dist/custom-theme.css`):**
  - `--background`: `#111113 !important`
  - `--content`: `#151517 !important`
  - `--shell` / `--sidebar`: `#0e0e10 !important`
  - `--onyx-frame`: `#18181b !important`
  - `--card`: `#1c1c1f !important`
  - `--dsh-accent` / `--primary`: `#fab387` (Soft Pastel Peach)
  - `--dsh-doodle-opacity`: `0.08`
  - `--code-foreground`: `#b4befe` (Soft Pastel Lavender)
  - `--success` / `--diff-add`: `#a6e3a1` (Soft Pastel Mint)
  - `--error` / `--diff-delete`: `#f38ba8` (Soft Pastel Rose)
  - `--link`: `#89b4fa` (Soft Pastel Sky)
  - `setTitleBarOverlay`: `{ color: '#0e0e10', symbolColor: '#dcdcde' }` (hanya non-Light Mode)
- **Expressive Home Doodle (`body[data-agy-theme="dsh-matte"] .agy-home::before`):**
  - Mural SVG seamless `560x560` bertema Chalk Slate (`#cbd5e1`) & Soft Lavender (`#b4befe`) pada `opacity: var(--dsh-doodle-opacity, 0.08)` dengan **Dual-Layer Soft Fade Mask** (`radial-gradient(ellipse 52% 44% at 50% 48%, ...)` + `linear-gradient(to bottom, ...)` via `mask-composite: intersect` / `-webkit-mask-composite: source-in`).
- **Komponen Host Utama:**
  - Composer Frame & Card: `.surface-composer` dan `.surface-composer-card`
  - Composer Footer: `.agy-composer-footer`
  - Model Selector Trigger: `[data-testid="model-selector-trigger"]`
  - Chat Input Editor: `.surface-composer-card [contenteditable="true"]` (`data-lexical-editor="true"`), `[data-testid="agent-input-box"]`
  - Send Button: `[data-testid="send-button"]`, `button[aria-label*="Send"]`, `.agy-send-button`
  - Conversation Viewport: `[data-testid="autoscroll-viewport"]`

---

## 3. Mount Points & Telemetry Engine (`dist/hud-overlay.js` v3.3.0)

### 3.1 React Fiber, Redux Subscription & Store Hooks (`ensureHostHooks`)
- **Viewport Slice Traversal:** Dari `[data-testid="autoscroll-viewport"]` naik hingga 40 fiber mencari `memoizedProps.trajectorySlice`.
- **Single Capped Root DFS (30,000 node max):** Dari `#root` (`__reactContainer$`) untuk menangkap:
  - `harness.agentService`: `getTokenBase`, `getCascadeTrajectory`, `retrieveUserQuotaSummary`.
  - `harness.rootStore`: store dengan `userStatus` (`cascadeModelConfigData.clientModelConfigs`), `modelSelection`, `modelQuotaApi`, dan `trajectorySummaries.summaries`.
  - **Optimistic Store Subscription:** `harness.rootStore.subscribe(...)` (`60ms` coalesced) memantau `modelQuotaApi`, `modelSelection`, `conversation`, `trajectorySummaries`, dan `userStatus`.
- **Real Per-Model Context Window (`resolveModelLimits`) & `/compact` Checkpoint:**
  - Urutan resolusi `windowSize`: `slice.contextWindowUsage.maxContextTokens` -> `contextWindowMetadata.maxContextTokens` / `modelInfo.maxTokens` -> `clientModelConfigs` -> unanchored regex (`/gpt-oss/i` `131072`, `/claude/i` `200000`, `/gpt-5|codex/i` `272000`, `/gemini/i` `1048576`).
  - **Post-`/compact` Checkpoint:** Step `checkpoint` (`case === 'checkpoint' || type === 23`, `status === 3`) menandai `isCompacted: true` dan langsung menampilkan `baseTokens + summaryOut` alih-alih input pre-compact summarizer.
- **Session Accumulation, Enum Cost & Dynamic Cache Multiplier:**
  - ID Sesi: `slice.conversationId || slice.cascadeId || slice.trajectoryId`.
  - Model Enum Mapping: `resolveStepModelId()` memetakan `modelUsage.model` enum terhadap `clientModelConfigs[].modelOrAlias.choice.value`.
  - Full-History Hydration: `svc.getCascadeTrajectory({ cascadeId })` dengan *in-memory LRU cache* (maks 15 sesi) dan `localStorage['agy-dsh-usage-v2']` (maks 50 sesi, ditulis dengan debounce `2000ms` + flush unload).
  - Tarif eksplisit memisahkan `inputTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens`, tiering `>200k`, dan menghitung multiplier cache dinamis (`cacheRead / in`, mis. `0.25x` untuk `gpt-oss`).

### 3.2 Dedicated Composer Micro-Strip (`#agy-dsh-pill-bar`) & Dual-Tab Popover (`#agy-ctx-popover`)
- **Mount Method:** `container.insertBefore(pillBarEl, footer || trigger)` di atas `.agy-composer-footer`.
- **Locked 2-Control Structure (`6px` radius):**
  1. `#agy-mini-context-pill`: `16px` circular SVG gauge (`.agy-ring-svg`) + Full (`>= 480px`) `XX% · Xk / Y · ZZ%` (atau `~XX% · Xk / Y · Compacted`, dan `Ready` saat di Home); Compact (`< 480px`) `XX% · Xk` (atau `--` saat di Home).
  2. `#agy-seal-pill`: Checkpoint SVG `12px` + `Seal` / `Seal Now` (`>= 0.80`). **Home Guard:** saat `!lastUsageState.currentId && !lastUsageState.hasData`, pill diset `hidden = true`, `disabled = true`, `display: none !important`, dan `handleSealClick()` menolak eksekusi (`No active session`).
- **Auto-Compact Engine:** `ResizeObserver` pada `.surface-composer-card` dengan ambang batas `480px`.
- **Isolated Hover/Pinned Popover (`#agy-ctx-popover`, `340px`):**
  - Terpasang di `document.body` (`position: fixed`, viewport-clamped, tertutup oleh klik luar atau `Esc`).
  - **Tab `Session` (`[data-pop-tab="session"]`):** `40px` ring gauge, model display name, grid metrik (`Turn In / Out`, `Cache Hit Rate`, `Est. Session Cost`, `Saved via Cache`), `Pricing Basis`, `Est. Runway`, `Base Context`, `Session Total`, serta pool kuota aktif (`QUOTA_TTL_MS = 8000` / `8s` TTL).
  - **Tab `View Usage` (`[data-pop-tab="usage"]`):** Dihitung on-demand dari `localStorage['agy-dsh-usage-v2']` + `trajectorySummaries.summaries`, menampilkan seluruh pool kuota akun (`Gemini Models`, `Claude and GPT models`), breakdown model, dan daftar sesi terbaru.

### 3.3 Overview Panel Card, Turn Counter & Code Block Tools
- **Overview Context Card:** `#agy-context-card` (Shadow DOM `open`) pada `[data-testid="overview-panel"] > .overflow-y-auto`, dibersihkan penuh bersama `cardHostEl`/`shadow`/`cardState`/`lastCardStateKey` di `disconnectAll()`.
- **Turn Token Counter:** `.agy-turn-tokens` di `[data-testid="cascade-system-message-toolbar"] > div > div.ml-auto`.
- **Code Block Tools:** `.agy-code-tool[data-tool="wrap|lines"]` sebelum `button[aria-label="Copy code"]`, tersimpan di cookie `agy-code`.

### 3.4 Interactive Modules (Phase 7.0)
- **Unified Segmented Effort Control:**
  - Badge tag `.agy-effort-badge` pada `[data-testid="model-selector-trigger"]` (`Minimal|Low|Medium|Med|High|XHigh|Extra|Max|Thinking`).
  - Capture-phase click membuka `#agy-effort-popover` (`300px`) pada `document.body`; `.agy-effort-seg` (`150ms` CSS indicator), nol `<canvas>`, nol RAF, memicu `tick(true)` optimistis.
- **Layout-Locked Smooth Typing Caret:**
  - `.agy-smooth-caret` pada `document.body` (`transform: translate3d`, IME-safe) menggunakan coalesced post-commit RAF (`0` RAF di luar composer).
  - Mendukung Lexical Text node, `<br>`/`<p><br></p>`, inline chip, `document.hasFocus()`, boundary clamp terhadap `editor.getBoundingClientRect()`, dan non-overlap clamp di atas `#agy-dsh-pill-bar`.
- **Pixelcore Duo Cowork Mascots (`#agy-mascot-duo`):**
  - Terpasang di `.surface-composer-card` (`top: -54px !important; right: 14px !important; gap: 5px !important;`), memvalidasi `el.isConnected` lewat `ensureMascotMounted()`, grounded hover (`transform: none`, tanpa `title` tooltip).
  - **Sprite Strip Architecture (`tools/pixelcore-mascots/atlas-meta.json`):**
    - `#agy-astro-cat` (`56x56` px): `<div class="pixel-sprite nova-sprite"></div>` (`28x28` art-px @ 2x integer scale, strip `168x196` -> `background-size: 336px 392px`, `image-rendering: pixelated`).
    - `#agy-cowork-buddy` (`36x36` px): `<div class="pixel-sprite bit-sprite"></div>` (`18x18` art-px @ 2x integer scale, strip `108x126` -> `background-size: 216px 252px`, `image-rendering: pixelated`).
    - Payload base64 gabungan: `6,888` bytes (`6.73 KB`).
  - **7 State (`steps(N)` CSS Keyframes):** `resting` (row 0, 4f @ 3 fps), `thinking` (row 1, 4f @ 4 fps + dots-only `.mascot-buffer` 3 titik lavender tanpa spinner), `working` (row 2, 6f @ 8 fps + `.mascot-play-orb`), `happy` (row 3, 4f @ 6 fps + `.mascot-happy-fx`), `idle` (row 4, 4f @ 2 fps + `.mascot-zzz-wrap`), `error` (row 5, 2f @ 6 fps + `.mascot-error-fx`), `sleeping` (row 6 statis `0px -336px` / `0px -216px`; `animation: none !important; transition: none !important; will-change: auto !important;` setelah `30000 ms` idle atau `document.hidden`).
  - Jembatan transisi netral `resting` (`MASCOT_BRIDGE_MS`: `wake 420ms`, `pokeWake 300ms`, `switch 520ms`, `windDown 1100ms`) dan `MASCOT_MIN_DWELL_MS = 1100`.

---

## 4. Mekanisme Persistence & MCP Gateway (Zero-Daemon)
- **Native ASAR Patch (`scripts/cdp-injector.mjs install-native`):**
  - Windows: `%LOCALAPPDATA%\Programs\antigravity\resources\app.asar` (dengan staging fallback `app.asar.staged`, `app.asar.staged.meta.json`, dan `apply-staged-asar.cmd` di dalam `resources/` saat `EBUSY`).
  - Menggunakan `@electron/asar` lokal dari `package.json`, `discoverUnpackedPatterns()` dinamis, pre-pack `assertValidJsSyntax()` (`node:vm`), dan fail-closed `verifyRepackedIntegrity()`.
  - Patch `dist/main.js` (`NATIVE_PATCH_REVISION = '// AGY-DSH Patch Revision: v3.3.0-pixelcore'`): early `--remote-debugging-port=0` sebelum `removeStaleActivePortFile`, `browser-window-created` `#111113` (Dark Mode & non-webview only), `web-contents-created` (`dom-ready` + `did-finish-load` fallback) menyuntikkan CSS & HUD secara *mtimeMs-cached* melalui `contents.executeJavaScript(...)` khusus pada URL `127.0.0.1` (menolak `webview`), meninggalkan Menu & Zoom bawaan Antigravity tetap utuh.
  - Patch `dist/utils.js` (branch Dark Mode `#111113`, Light Mode `#FAFAFA` utuh), fallback `dist/agy-dsh-bundle.js`, dan `app_storage.json` (`hubSurfaceBackgroundColor: "#111113"` hanya bila bukan Light Mode).
- **Lifecycle Hook (`hooks.json`):**
  - `SessionStart` -> `node scripts/session-start-hook.mjs` (`300ms` bounded stdin drain, selalu emit `{}\n`, `2500ms` watchdog) -> `node scripts/cdp-injector.mjs self-heal --silent` (`90s` CLI watchdog, exit `124` on timeout, menulis ke `logs/self-heal.log` rotasi `64 KB`).
- **Hardened MCP Gateway (`mcp/dsh-core-server.mjs` v3.3.0):**
  - Built-in tools: `dsh_list_tools`, `dsh_create_or_update_tool` (terkunci di balik `DSH_ALLOW_DYNAMIC_TOOLS=1`, temp file + `node --check` + atomic rename, proteksi built-in), `dsh_apply_live_ui` (`execFile` async), dan dynamic tool `system_health` (`tools/system-health.mjs`).

---

## 5. Phase 7.0 Performance & Process Invariants
- **Idle Tick Budget:** Interval fallback `5000ms` dengan cooldown `tick()` `250ms` (`TICK_COOLDOWN_MS = 250`), `rootObserver` debounce `50ms`, `QUOTA_TTL_MS = 8000` (`8s`), dan fingerprint early-exit (`< 1ms` saat idle).
- **Timer & Observer Hygiene:** Semua mutasi `[data-dsh-injected="true"]` dan `id.startsWith('agy-')` diabaikan; timeout dikelola lewat `Set` (`trackTimeout`) dan dibersihkan total di `disconnectAll()`.
- **Pixelcore Mascots Idle Cutoff:** `30000ms` inactivity atau `document.hidden` menghentikan seluruh timer dan menonaktifkan animasi CSS (`animation: none !important`).
- **Home Doodle Subtlety:** `--dsh-doodle-opacity: 0.08` dengan mural `560x560` Chalk Slate `#cbd5e1` / Soft Lavender `#b4befe` dan dual-layer soft fade mask pada `.agy-home::before`.
- **Plugin MCP Servers:** 0 background daemon di `plugin.json`.
