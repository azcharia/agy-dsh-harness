# Decisions & Negative Knowledge Log (`agypulse` v4.0.0)

## Architectural Decisions

### [ADR-001] `agypulse` v4.0.0: 100% Native-Preserving Inline HUD, Corner Status Sign & `v2.41.1+` Root-Unpack Self-Heal (2026-12-16)
- **Status:** Accepted
- **Context:** Antigravity `v2.41.1` added a root-level unpacked file (`icon.ico`) alongside `node_modules/chrome-devtools-mcp`, tripping `verifyRepackedIntegrity()` when only `unpackDir` was passed. Antigravity `v2.41.1` also ships a clean native UI, making custom theme overrides and mascots intrusive.
- **Decision:**
  1. Standardize all components under **`agypulse`** (`v4.0.0`) and link globally via `~/.gemini/config/plugins/agypulse`.
  2. Enforce **100% Native Preservation**: inherit Antigravity CSS variables (`--card`, `--popover`, `--secondary`, `--foreground`, `--muted-foreground`, `--border`, `--primary`); never patch `dist/utils.js`, `app_storage.json`, Home screen, or WCV browser holes.
  3. Mount `#agypulse-inline-bar` (`#agypulse-ctx-pill` + `#agypulse-ctx-popover`) directly beside `[data-testid="model-selector-trigger"]`; replace all mascots with `#agypulse-status-sign` (`Reasoning`/`Working`/`Done`/`Attention`, `0%` compute at rest); keep zero-oscillation multi-word/Orchestrator effort control.
  4. Run `inspectInstalledAsar()` pre-flight before self-heal and pass both `unpackDir` and root `unpack` (`icon.ico`) to `@electron/asar` with fail-closed integrity verification and O(1) `sourceMtimeMs` zero-I/O fast-path.

### [ADR-002] Ultra-Clear Seal-Free Inline Bar & 1-Click Auto-Relaunch Activator (2026-12-16)
- **Status:** Accepted
- **Decision:**
  1. Remove `#agypulse-seal-pill` and handoff button handlers completely so the composer footer stays minimal (only the context ring beside the model selector).
  2. Upgrade `apply-staged-asar.cmd` (`NATIVE_PATCH_REVISION = v4.0.1`) to close Antigravity, swap `app.asar.staged` -> `app.asar`, and automatically relaunch `Antigravity.exe` in one click.
  3. Purge all legacy `agy-dsh-harness` files, archives, and dead ignore rules from the repository.

<!-- [ADR_INSERTION_ANCHOR]: Insert all new [ADR-XXX] entries strictly ABOVE this line! -->
---

## Active Engineering Invariants (Negative Knowledge)
- **Sandbox Isolation:** `contextIsolation: true` blocks Node `require()` in renderer preload; always inject from `dist/main.js` via `web-contents-created` + `contents.executeJavaScript()` on `127.0.0.1` Hub targets only (skip `webview`/`devtools://`/`plugin://`).
- **Pre-Pack Syntax & Integrity Gates:** Always serialize emitted JS literals with `JSON.stringify()`, validate via `new vm.Script()`, and require `0` missing stock/unpacked files in `verifyRepackedIntegrity()` before swapping `app.asar`.
- **Early CDP Switch:** Inject `app.commandLine.appendSwitch('remote-debugging-port', '0')` immediately after `require("electron")` (above `removeStaleActivePortFile()`).
- **Zero-Oscillation & Zero-Idle Compute:** Isolate Orchestrator effort badge splitting strictly to `isOrch === true`, gate `rootObserver` + `5000ms` timer on `document.hidden`, keep `0` steady-state DOM writes, and never declare `mcpServers` in `plugin.json` or use `fs.watch`.
- **Native `body[data-agy-theme]` Preservation (`v2.41.1+`):** Antigravity Desktop `v2.41.1+` uses `body[data-agy-theme]` (set natively via `document.body.toggleAttribute("data-agy-theme", m)`) to style 30+ native surfaces including `.agy-fastpick.surface-glass` (Search modal), `.quick-input-widget.surface-glass`, `.surface-glass`, `.agy-overlay`, `.agy-shell`, `.agy-sheet`, and sidebar action gradients. NEVER unconditionally call `document.body.removeAttribute('data-agy-theme')`; only remove it when its value strictly equals legacy `'dsh-matte'`.
