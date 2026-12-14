# Anti-Slop Vendored Plugin Provenance

- **Source:** Local `anti-slop` skill bundle (`C:\Users\user\.gemini\config\skills\anti-slop\assets\anti-slop`)
- **Upstream repository / exact commit:** unknown (not recorded in bundled skill snapshot; nested `vendor/eslint-stylistic/UPSTREAM.md` and `LICENSE` preserved verbatim)
- **Installed path:** `tools/oxlint/anti-slop/`
- **Compatible packages:** `oxlint@1.98.0`, `@oxlint/plugins@1.98.0`
- **Intentional deviations:** In `.oxlintrc.json`, the 10 TypeScript-only rules (`anti-slop/no-runtime-typeof`, `no-chained-type-assertions`, `no-known-value-widening`, `no-object-parameters`, `no-unknown-parameters`, `no-unknown-returns`, `no-unknown-type-aliases`, `no-unsafe-dictionary-type`, `no-widen-then-assert`, `require-safety-comment-for-type-assertion`) and formatting-only `anti-slop/require-readable-spacing` are disabled (`"off"`) because this repository is plain JavaScript (`.mjs`/`.js`) and formatting is excluded from the blocking lint gate.
