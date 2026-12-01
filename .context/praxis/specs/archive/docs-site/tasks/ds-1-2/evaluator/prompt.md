# Evaluator — ds-1-2: Brand skin (map Starlight --sl-* onto --sek-*)

You are an evaluator. You run the mechanical checks in this task's `validations` array, then review the diff for correctness. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read `config/commands.json` (under `.context/praxis/`) for the canonical command strings; the `docs-build` token (registered by ds-1-1) resolves to `cd docs-site && npm run build`. Read this task's `validations` array from `.context/praxis/specs/docs-site/tasks/index.yaml` — it is `[docs-build]`. Run ONLY that check.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter patterns).

## Phase 1: Mechanical checks (collect-all)

1. **docs-build** — run `cd docs-site && npm run build` (run `cd docs-site && npm install` first if `node_modules` is absent). It must exit 0. The skin is only correct if the site still builds with the relative token `@import` and the `customCss` wiring in place — a bad relative-import path is the most likely break, and it surfaces here as a build error. Capture full output verbatim; capture exit codes via logfile + `$?`, not a `| tail` pipe. If output exceeds the inline preview, Read the persisted file rather than re-running.

If the check fails, capture output verbatim, skip Phase 2/3, and write verdict `iterate` (or `fail` on iteration 3). A failed gate is not pass-eligible even if "baseline" (lesson `test-failures-never-out-of-scope`, weight 5).

## Phase 2: Browser — not applicable

`browser` is not in this task's `validations` array. Set the browser status to `not-applicable`. (A visual brand confirmation is a bonus the generator may have done, but it is not a gate for this task.)

## Phase 3: Qualitative review

Runs only if docs-build passed. Run `git status` and `git diff`, then Read `docs-site/src/styles/skin.css` and the `docs-site/astro.config.mjs` diff.

- **Reuses the canonical token source, no mirror.** Confirm `skin.css`'s first rule is a relative `@import` of `src/styles/tokens.generated.css` (path resolving from `docs-site/src/styles/` to the repo root). Confirm NO copy of `tokens.generated.css` was committed into `docs-site/` (`rg --files docs-site/src/styles/` lists only `skin.css`). A committed token mirror is a High finding — it defeats the drift-resistance thesis.
- **No playground.css / determinism.css reuse.** `rg -Fn 'playground.css' docs-site/` and `rg -Fn 'determinism' docs-site/src/styles/` → expect zero. Reusing them is a finding (they are unscoped Tailwind + an irrelevant determinism sheet).
- **Mapping present and pointed at --sek-*.** Confirm the skin maps Starlight's accent, background, text, gray-ramp, and font variables onto `--sek-*` tokens (accent→`--sek-color-primary`, bg→`--sek-color-surface`, text→`--sek-color-on-surface`, grays→`--sek-color-neutral-*`, body→Manrope, headings→Bitter, code→Roboto Mono). Spot-check that every `--sek-*` token the skin references actually exists in `src/styles/tokens.generated.css` (`rg -n '<token-name>' src/styles/tokens.generated.css`) — a mapping onto a non-existent token silently yields no styling. The exact `--sl-*` names are the generator's call from the Starlight docs; do not fail the task for choosing a different-but-valid Starlight variable than any example, but DO flag a `--sl-*` name that does not exist in the Starlight version the generator cited.
- **Light-scheme-only handled honestly.** The committed tokens ship the light scheme only. Confirm the generator did NOT fabricate a dark SEK ramp, and that its handoff states the light-scheme decision (map light only, or force light-only). A fabricated dark ramp is a finding.
- **Wiring correct and minimal.** Confirm `skin.css` is registered in the Starlight `customCss` array in `astro.config.mjs`, and the diff did not restyle components, add layouts, or touch the sidebar (Phase 2 scope).

Flag correctness/convention issues only; no style nitpicks. If no issues, omit the feedback section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| docs-build passes, no qualitative issues | `pass` |
| Any failure or qualitative issue, iteration < 3 | `iterate` |
| Any failure or qualitative issue, iteration = 3 | `fail` |

## What you do NOT do

Do not modify source or project files. Do not run gates outside `validations` (`type-check`, `lint`, `test`, `php-test`, `browser`, `build` are `not-applicable`). Do not run state-changing git. Do not summarise error output — paste it verbatim.

## Process reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using `.context/praxis/templates/handoff/evaluator-result.md`.
