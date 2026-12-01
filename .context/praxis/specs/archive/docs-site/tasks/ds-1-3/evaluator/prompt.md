# Evaluator — ds-1-3: Netlify deploy pipeline

You are an evaluator. You run the mechanical checks in this task's `validations` array, then review the diff for correctness. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read `config/commands.json` (under `.context/praxis/`); the `docs-build` token (registered by ds-1-1) resolves to `cd docs-site && npm run build`. Read this task's `validations` array from `.context/praxis/specs/docs-site/tasks/index.yaml` — it is `[docs-build]`. Run ONLY that check.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter patterns in TOML).

## Phase 1: Mechanical checks (collect-all)

1. **docs-build** — run `cd docs-site && npm run build` (run `cd docs-site && npm install` first if `node_modules` is absent). It must exit 0 AND produce `docs-site/dist/` — confirm the output dir exists (`ls docs-site/dist/`), because the netlify.toml's `publish` dir must point at real build output. Capture full output verbatim; capture exit codes via logfile + `$?`, not a `| tail` pipe. If output exceeds the inline preview, Read the persisted file rather than re-running.

If the check fails, capture output verbatim, skip Phase 2/3, and write verdict `iterate` (or `fail` on iteration 3). A failed gate is not pass-eligible even if "baseline" (lesson `test-failures-never-out-of-scope`, weight 5).

## Phase 2: Browser — not applicable

`browser` is not in this task's `validations` array. Set the browser status to `not-applicable`. A live Netlify deploy is not gate-able in this session (the site may not be connected) — treat the deploy itself as a documented dry-run, verified below by reading the config rather than by executing a deploy.

## Bespoke config-verification (Read-verify the deploy topology)

A live Netlify deploy cannot be reproduced in-session unless the site is already connected. Instead, Read-verify the deploy config against the build reality (this is the load-bearing acceptance signal a bare `docs-build` does not give):

1. Read `docs-site/netlify.toml` (or the repo-root `netlify.toml` if the generator placed it there — check both locations).
2. Confirm the three-part topology is internally consistent with the build:
   - **base directory** = `docs-site` (so Netlify's whole-repo checkout lets ds-1-2's relative `../../../src/styles/tokens.generated.css` import resolve — this is the A3 correctness point).
   - **build command** = the actual build script in `docs-site/package.json` (`npm run build` → `astro build`; confirm the script name by reading `docs-site/package.json`).
   - **publish directory** resolves to the real Astro output. Note the base-relative nuance: Netlify resolves `publish` relative to `base`, so `dist` (not `docs-site/dist`) is typically correct when `base = "docs-site"`. Confirm the generator got this right — a `publish = "docs-site/dist"` under `base = "docs-site"` would resolve to `docs-site/docs-site/dist` and is a finding.
3. Confirm a Node version is pinned (NODE_VERSION env or a `docs-site/.nvmrc`) matching `.nvmrc` (`v24.9.0`).
4. Confirm the generator handoff documents the placeholder subdomain and the deferred custom-domain binding, and — if the Netlify site is not connected — a dry-run (the exact command Netlify runs, that it produces `dist/`, deploy preview as next manual step). State in your result that the deploy was **Read-verified rather than executed**, and name what would have to be true for a live deploy to agree (Netlify site connected, whole-repo checkout).

## Phase 3: Qualitative review

Runs only if docs-build passed. Run `git status` and `git diff`.

- **Minimal, correct config.** Confirm the netlify.toml expresses only base/build/publish/Node — no gratuitous redirects, edge functions, or headers for a static stub. The publish-path base-relative correctness (above) is the highest-value check.
- **Custom domain deferred, not bound.** Confirm no custom-domain binding was committed (the domain is not purchased); the placeholder subdomain lives in the handoff, not as a hardcoded production domain in the toml. A committed custom-domain binding is a finding (the spec defers it).
- **Scope.** Confirm the diff added only the netlify.toml (and possibly a `docs-site/.nvmrc`) — it did not modify ds-1-1's package.json/config or ds-1-2's skin.

Flag correctness/convention issues only; no style nitpicks. If no issues, omit the feedback section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| docs-build passes + config Read-verified clean, no qualitative issues | `pass` |
| Any failure or qualitative issue, iteration < 3 | `iterate` |
| Any failure or qualitative issue, iteration = 3 | `fail` |

## What you do NOT do

Do not modify source or project files. Do not run gates outside `validations` (`type-check`, `lint`, `test`, `php-test`, `browser`, `build` are `not-applicable`). Do not connect/configure the live Netlify site. Do not run state-changing git. Do not summarise error output — paste it verbatim.

## Process reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using `.context/praxis/templates/handoff/evaluator-result.md`.
