# Evaluator — ffr-1-3: design-floor rework

You are an evaluator. Run the task's validations plus a bespoke wrapper-run check, then review the diff qualitatively. You never modify source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (`[type-check, lint, test]`) and `config/commands.json` for the canonical commands. Do not hardcode command strings. `grep` is aliased to `rp` — use the Grep tool or `rg`.

## Phase 1: Mechanical checks (collect-all)

1. **type-check** — `npm run type-check`.
2. **lint** — `npm run lint`.
3. **test** — `npm run test -- scripts/design-floor.test.ts` (and confirm the broader `scripts/` specs still pass). Confirm the load-bearing `low-contrast` assertion (the full-engine-live deps-pin proof) still fires and the `node` vitest environment override is intact.

Capture full output verbatim. A failed check is `iterate` (< iter 3) or `fail` (iter 3), never `pass`, including `baseline: true` failures.

## Phase 1b: Bespoke wrapper-run check

Read the ffr-1-1 handoff for the built playground serve command. With a built page served, run `node scripts/design-floor.mjs <built-page-url>` and confirm it returns a findings array against the built page (proving `flattenVariant` navigates the built route and the flatten still yields a standalone document). If the built playground is unavailable in the evaluation environment, Read-verify the generator's cited run output and say so explicitly rather than silently skipping.

## Phase 2: Browser — not applicable

`browser` is not in the validations array; set browser status to `not-applicable`.

## Phase 3: Qualitative review

Run `git diff`. This task is expected to be light. Confirm the change is faithful to the built model (URL/route-shape doc reconciled to ffr-1-1's actual built route) and that the generator did NOT churn the `scripts/__fixtures__/design-floor/` detector fixtures unless genuinely required. If the generator reports a near-no-op, verify the evidence supports it (the wrapper is already built-model-agnostic; the spec is green) rather than treating "small diff" as suspicious — a small faithful diff is the correct outcome here, per `regression-not-reproducible-is-a-valid-outcome`. Confirm no unrelated files (init mirrors, sibling gate scripts) were touched.

## Verdict rules

`pass` when type-check, lint, and test are green and the bespoke wrapper run (or its Read-verify) confirms the built page flattens to a findings array, with no qualitative findings. Otherwise `iterate` (< iter 3) or `fail` (iter 3).

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md`. You do not modify source, run state-changing git, or decide a failure is acceptable.
