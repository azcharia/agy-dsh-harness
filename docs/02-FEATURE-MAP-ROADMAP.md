# 02 - Feature Map & Roadmap (`agypulse` v4.0.0)

## Core Feature Matrix (`v4.0.0`)
| ID | Component | Technical Mechanism | Overhead Target | Status |
| :--- | :--- | :--- | :--- | :--- |
| **F1** | **Inline Context Gauge & `/compact` Drop** | `#agypulse-inline-bar` -> `#agypulse-ctx-pill` tepat di sebelah kanan `[data-testid="model-selector-trigger"]` dengan `14px` SVG ring, kapasitas model nyata (`1M`/`200k`/`131k`/`272k`), dan drop `/compact` optimistis. | `< 1 ms` idle tick | **Active** |
| **F2** | **Context & `View Usage` Popover + Quota Pools** | `#agypulse-ctx-popover` berbasis token natif (`Session` & `View Usage`), enum map `clientModelConfigs`, `Est. Cost`/`Runway`, LRU 15 sesi, `localStorage['agypulse-usage-v1']` (50 sesi), dan 1:1 native Quota pools (`8s` TTL). | On-demand only | **Active** |
| **F3** | **Zero-Oscillation Unified Effort Switch** | `#agypulse-effort-popover` (`150ms` CSS segmented bar, 0 RAF) dengan dukungan multi-kata (`Extra High`/`XHigh`) dan Orchestrator (`orchestratorPlanners` / `orchestratorPick.select`), 0 steady-state DOM writes. | 0 DOM saat tertutup | **Active** |
| **F4** | **Minimalist Corner Status Sign** | `#agypulse-status-sign` di sudut kanan-atas `.surface-composer` menampilkan `Reasoning`, `Working`, `Done`, `Attention` (GPU `transform`/`opacity`), menghilang otomatis dengan `0%` compute saat idle/sleep/hidden. | 0% CPU saat idle | **Active** |
| **F5** | **Layout-Locked Lexical Smooth Caret** | `.agypulse-smooth-caret` (`translate3d` post-commit RAF, IME-safe, `0` RAF di luar editor). | 0% idle CPU | **Active** |
| **F6** | **Turn Token Counter & Code Block Tools** | `.agypulse-turn-tokens` di toolbar respons sistem + toggle Line Wrap / Line Numbers (`.agypulse-code-tool`). | Event-driven | **Active** |
| **F7** | **Version-First ASAR Self-Heal (`v2.41.1+`)** | `scripts/agypulse.mjs` (`inspect`, `self-heal`, `install-native`): membaca versi & struktur `app.asar` dulu, mempertahankan `unpackDir` + root `unpack` (`icon.ico`), patch `dist/main.js` saja (nol override tema/utils/app_storage), fail-closed integrity gate, O(1) `sourceMtimeMs` zero-I/O fast-path, dan 1-klik auto-relaunch `apply-staged-asar.cmd`. | `< 500 ms` fast-path | **Active** |

## Current Release
- **v4.0.0 (`agypulse`):** Arsitektur **100% Native-Preserving** untuk Antigravity `v2.41.1+` — tanpa override tema, tanpa maskot, tanpa tombol `Seal`, telemetry konteks/usage/kuota inline tepat di samping model selector, status sign minimalis di sudut composer, perbaikan `icon.ico` root-unpacked di `v2.41.1`, dan registrasi plugin global di `~/.gemini/config/plugins/agypulse`.
