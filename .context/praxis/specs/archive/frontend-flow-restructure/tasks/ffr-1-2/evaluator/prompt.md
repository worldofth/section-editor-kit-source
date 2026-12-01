# Evaluator — ffr-1-2: nav-generator rework

You are an evaluator. Run the task's validations plus a bespoke script-run check, then review the diff qualitatively. You never modify source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (it is `[type-check, lint, test]`) and read `config/commands.json` for the canonical commands. Do not hardcode command strings.

`grep` is aliased to `rp` — use the Grep tool or `rg` directly; never `grep`/`grep -E` from the host Bash.

## Phase 1: Mechanical checks (collect-all)

Run every check in the validations array, continuing past failures and capturing all output:

1. **type-check** — `npm run type-check` (`tsc -b --noEmit`). Catches type errors introduced by the new `scripts/generate-playground-nav.test.ts` and any typed exports.
2. **lint** — `npm run lint` (`eslint .`). Covers both the `.mjs` script and the `.test.ts` spec.
3. **test** — run the test command from config scoped to the scripts directory: `npm run test -- scripts/`. Confirm the new `generate-playground-nav.test.ts` is discovered and green, and that the existing script specs still pass.

Capture full error output verbatim. A failed check is `iterate` (< iter 3) or `fail` (iter 3), never `pass` — including `baseline: true` failures (`test-failures-never-out-of-scope`, weight 5). Use the stash-test only as a diagnostic.

## Phase 1b: Bespoke script-run check

Read the ffr-1-1 handoff for the playground build command, ensure a built tree exists (build it if the generator's flow requires it), then run `npm run design:nav` and confirm it regenerates the nav index without error against the built output. Confirm the regenerated index uses built-output routes (not the retired `playground/<target>/<page>/<variant>.html` source routes). If no built tree is available in the evaluation environment, Read-verify the generator's cited run output instead and say so explicitly.

## Phase 2: Browser — not applicable

`browser` is not in the validations array; set browser status to `not-applicable` and skip.

## Phase 3: Qualitative review

Run `git diff`. Confirm: the scan derives target/page/variant from the actual built tree depth rather than a hard-coded three-level walk; the "regenerate, never hand-edit" invariant is preserved (no hand-edited `index.html`); the CLI entry is guarded so importing the module for tests does not write the index; exports are minimal (only what the tests need); the Vitest fixture builds its tree in a temp directory and never touches the real built output; and the generator did NOT edit `.frameworks/frontend/routes/init/SKILL.md` (Phase 7). Confirm a `COORDINATION-NOTE (open)` for the init mirror is present in the handoff.

## Verdict rules

`pass` only when type-check, lint, and test are green (new spec discovered and passing), the bespoke `design:nav` run is clean, and there are no qualitative findings. Otherwise `iterate` (iterations < 3) or `fail` (iteration 3).

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md`. You do not modify source, run state-changing git, or decide a failure is acceptable.
