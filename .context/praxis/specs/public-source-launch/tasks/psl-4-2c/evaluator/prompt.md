# Evaluator: psl-4-2c — Stop the Yoast bridge test leaking a real readiness-poll interval

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for a test-isolation fix. The Yoast bridge test let the module's readiness poll (`setInterval`) outlive the test environment, which produced an intermittent uncaught `window is not defined` and a suite exit of 1. The fix must be test-only, so the free bundle stays byte-identical. You re-run the reproduction, the mutant and the gates independently, then review the change, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`: its Working Directory, Error Capture and verdict rules apply as written, and there is no browser phase.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-4-2c/`.

Read first: the newest `handoffs/generator-result-<n>.md`; `git diff -- src/`; `src/integrations/yoast/index.ts` `:220-320`.

## Checks (collect-all, sequential, each output to a log, exit read off the command)

1. **Test-only.** `git diff --name-only -- src/` lists only `src/integrations/yoast/index.test.ts`, or a setup file the generator justified. `src/integrations/yoast/index.ts` is unchanged.
2. **Dist unchanged.** Run `npm run build:free`, then compute the `site/web/app/plugins/section-editor-kit/dist/` tree hash (sha256 over sorted `<sha256>  <relative path>` lines). It equals the generator's `dist_tree_after` and `dist_tree_before`.
3. **Cause.** Read the generator's leaking-evaluation analysis against the test file. Each case that evaluates the module either cannot start the poll (Yoast's stub app is complete) or runs under fake timers whose pending timers are cleared before `useRealTimers()`. A remaining case that can start a real interval is `iterate`.
4. **Stability.** Run `npx vitest run src/integrations/yoast/index.test.ts` 20 times and the whole suite (`npm run test -- --run`) 3 times. Every exit must be 0, with 0 `window is not defined` lines.
5. **The pin bites.** On a scratch copy of the test file, never the committed one, re-run the generator's mutant and one of your own: remove a different `clearAllTimers()` or `useFakeTimers()`. Quote each mutated line. The new no-leaked-timer assertion fails. Restore, and confirm `git diff -- src/` equals the generator's diff.
6. **Gates.** `npm run type-check` and `npm run lint` exit 0.
7. **Nothing else.** Compared with the generator's recorded starting porcelain, only the test file and this task's `handoffs/` changed. psl-4-2's and psl-4-2b's uncommitted files are untouched.

## Qualitative review

- Every existing assertion keeps its meaning. No case was weakened, skipped or deleted to make the flake go away.
- The new assertion is deterministic: it does not depend on timing or on test order.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
test_only: <yes|no>
dist_identical: <yes|no; hash>
stability: <file runs n/n exit 0; suite runs n/n exit 0; window errors 0>
pin_bites: <yes|no; mutants>
gates: type-check <exit>; lint <exit>; test <totals>

Then one entry per check (command, exit, verbatim output on failure), the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
