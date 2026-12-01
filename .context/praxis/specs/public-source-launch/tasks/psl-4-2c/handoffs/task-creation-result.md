# Task Creation Result: psl-4-2c

## Task overview

The orchestrator inserted psl-4-2c during psl-4-2b's pipeline on 2026-12-01. The maker's standing rule authorises it: a failing test gate is never out of scope and is never passed through.

psl-4-2b's generator iteration 2 saw `npm run test -- --run` exit 1 once (`tasks/psl-4-2b/handoffs/generator-result-2.md`):

- All 137 files and 3611 tests passed.
- Vitest reported one uncaught `ReferenceError: window is not defined` at `src/integrations/yoast/index.ts:250`.
- The error came from the bounded readiness poll (`setInterval`, 250 ms up to 30 s), which psl-3-4a added at `8551fd49`. The poll fired after the test file's jsdom environment had been torn down.
- Two reruns exited 0.

## Why a sibling task, and the order

The flaky code is psl-3-4a's, not psl-4-2b's. The test gate of psl-4-2b's evaluator needs a deterministic suite, so the ordering is:

1. psl-4-2b gains psl-4-2c as a dependency.
2. psl-4-2c runs before psl-4-2b's evaluator, and psl-4-2b's pipeline then resumes at its evaluator.
3. psl-4-review also gains psl-4-2c as a dependency.

## Binding constraint

**The fix is test-only.** psl-4-2's reproducibility gate builds the export and compares the free `dist/` byte for byte with the published 1.0.1 release. A change to `src/integrations/yoast/index.ts`, such as a `typeof window` guard in the poll or an exported stop function, would change the bundle and fail that gate. The generator therefore changes only the test file, or a setup file if the cause is there. It proves the dist tree hash is unchanged before and after the edit.

## Acceptance

The acceptance checks are mechanical:

- The leak is reproduced, or a deterministic probe shows the leaked interval.
- A no-leaked-timer assertion pins the fix, and a mutant shows it bites.
- 20 runs of the file and 3 runs of the suite are clean.
- The dist hash is identical before and after.
- Every existing assertion keeps its meaning.

## Validations

`[type-check, lint, test, build:free]`.

## Review

There were no task-creation review rounds. The task was inserted mid-pipeline for a flaky test, and its acceptance is fully mechanical.
