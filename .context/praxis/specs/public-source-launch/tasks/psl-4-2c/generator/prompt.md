# Generator: psl-4-2c — Stop the Yoast bridge test leaking a real readiness-poll interval

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator fixing an intermittent unit-test failure. Follow `.context/praxis/templates/generator/general.md`: § How to Work, § Boundaries and § Output Format. The evaluator re-runs everything.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`.

## Why this task exists

psl-4-2b's generator (`tasks/psl-4-2b/handoffs/generator-result-2.md`) saw `npm run test -- --run` exit 1 once. All 137 files and 3611 tests passed, but Vitest reported one uncaught error: `ReferenceError: window is not defined` at `src/integrations/yoast/index.ts:250` (`yoastAppAvailable()` reading `window.YoastSEO`). It came from the bounded readiness poll (`setInterval` at `:310-314`, 250 ms up to 30 s) firing after the test file's jsdom environment had been torn down. Two reruns exited 0. The poll was added by psl-3-4a (`8551fd49`).

The maker's standing rule: a failing test gate is never out of scope and is never passed through. This task makes the suite deterministic.

## Binding constraint: test-only

psl-4-2's reproducibility gate builds the export and compares `site/web/app/plugins/section-editor-kit/dist/` byte for byte with the published free 1.0.1 release. **Do not change `src/integrations/yoast/index.ts`** or any other file that reaches the free bundle. Fix the leak in `src/integrations/yoast/index.test.ts`, or in a test setup file if the cause is there. If you conclude that no test-only fix can work, stop with `decision: needed` and the evidence.

## Read first

- `src/integrations/yoast/index.ts` `:220-320`: `registered`, `readyPollTimer`, `stopReadyPoll`, `yoastAppAvailable`, `registerWithYoast`, and the bootstrap IIFE. The poll starts whenever the module evaluates without `window.YoastSEO.app` ready. Nothing stops it from outside, because `stopReadyPoll` is not exported, and adding an export would change the bundle.
- `src/integrations/yoast/index.test.ts`: every `describe` block, and every place the module is evaluated (the top-of-file static import, and each `await import('./index')` after `vi.resetModules()`). Note which cases run under `vi.useFakeTimers()` and which `afterEach` blocks call `vi.clearAllTimers()` before `vi.useRealTimers()`.
- `vitest.config.*` and any setup file it names (environment, pool, isolation).

## What to do

1. **Find the leaking evaluation(s).** For each module evaluation in the test file, decide whether it can start the poll under **real** timers: the module evaluates while Yoast's app is absent or incomplete, and fake timers are not installed at that moment. Also cover a fake-timer evaluation whose pending interval survives because `useRealTimers()` runs without `clearAllTimers()`, if that can leave a real timer behind; check Vitest 4's behaviour by running it, not from memory. List each candidate with its line number and your reasoning.
2. **Reproduce.** Run `npx vitest run src/integrations/yoast/index.test.ts` at least 20 times in a loop, plus the whole suite 3 times. Write each exit to a log and count the `window is not defined` errors. If the error does not reproduce, add a deterministic probe instead. After each evaluation case, use `vi.getTimerCount()` under fake timers, or a spy on the real `setInterval`/`clearInterval` in a scratch copy of the test, to show that a real interval is left running. Record what you ran and what it showed.
3. **Fix by isolation.** Make every case that evaluates the module leave no live interval behind. For example:
   - install fake timers before every `await import('./index')` that could start the poll;
   - call `vi.clearAllTimers()` before `vi.useRealTimers()` in every relevant `afterEach`;
   - for the top-level static import, make sure the stubbed app it sees is complete, so the IIFE registers at once and never polls; confirm this.
   Keep every existing assertion unchanged in meaning.
4. **Pin it with a test.** Add an assertion that fails if a case leaves a poll running: for example, an `afterEach` in the bootstrap describes that asserts `vi.getTimerCount() === 0` after the case's own cleanup, or an explicit case that evaluates the module with Yoast absent under fake timers and asserts the timer is cleared at the bound. Prove it bites with a mutant on a scratch copy of the test file: remove one `clearAllTimers()` or one `useFakeTimers()`, and show that the new assertion fails. Quote the mutated line and restore the file. Run `npm run type-check` right after editing the test.
5. **Re-run the reproduction.** Run the file 20 times and the whole suite 3 times: 0 errors, every exit 0.

## Gates you run yourself (sequential, each output to a log first, exit read off the command)

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (the whole suite, totals).
2. **The dist is unchanged.** Before your edit, compute the tree hash of `site/web/app/plugins/section-editor-kit/dist/` after `npm run build:free`: sha256 over sorted `<sha256>  <relative path>` lines, written to a file. Rebuild after your edit and hash again. The two must be identical.
3. `git status --porcelain`: record it before you start. The only new changes are the test file (and a setup file, if the fix needed one) and this task's `handoffs/`. psl-4-2's uncommitted work and psl-4-2b's uncommitted work (two `gallery-03.jpg` files, two image manifests, `DemoImporter.php`, psl-4-2b's handoffs) are not yours. Do not touch them.

## Boundaries

- Files you may change: `src/integrations/yoast/index.test.ts`; a Vitest setup file only if the leak's cause is there (say why); and this task's `handoffs/`. Not `src/integrations/yoast/index.ts`, and not anything else that reaches a bundle.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore`. The orchestrator owns all git operations. No sub-agents.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with bare header lines:

cause: <the leaking evaluation(s), file:line>
repro_before: <n file runs, n suite runs; error count>
fix: <one line>
pin: <the new assertion; the mutant and the case it failed>
repro_after: <n file runs, n suite runs; error count; exits>
dist_tree_before: <sha256>; dist_tree_after: <sha256>; identical: <yes|no>
gates: type-check <exit>; lint <exit>; test <exit, totals>

Then the evidence per step, `## Gates`, a `For psl-4-2b:` line saying the suite is stable for its evaluator, and a `For psl-4-review:` line if anything about psl-3-4a's poll design deserves review. Add a Deviations section per `handoff/generator-result.md` § Deviations, and a process reflection at `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
