cause: src/integrations/yoast/index.test.ts top-level static `import ... from './index'` (was line 59) evaluated BEFORE the file's `vi.stubGlobal('YoastSEO', ...)` (was line 50), so the bootstrap IIFE saw no Yoast app and started a REAL setInterval at src/integrations/yoast/index.ts:311 (called from :319)
repro_before: 20 file runs, 0 suite runs; 0 `window is not defined` errors (flake did not reproduce); deterministic probe instead: 1 real setInterval started per file run, still live after every one of the 25 cases
fix: wrap the YoastSEO / wp / __FEATURE_LIVE_PREVIEW__ stubs and their mock fns in `vi.hoisted()` so they exist before './index' evaluates; the IIFE then registers at once and never polls
pin: top-level `afterEach(() => expect(realIntervalStarts.count).toBe(0))` over a counting wrapper on globalThis.setInterval installed in vi.hoisted; mutant A (YoastSEO stub line removed from the hoisted block) failed 25/25 cases; mutant B (`vi.useFakeTimers()` removed from the 'bootstrap feature-detect early exit' beforeEach) failed 11 cases, first "bootstrap feature-detect early exit > does not call registerPlugin / registerModification when window.YoastSEO is undefined: expected 1 to be +0"
repro_after: 20 file runs, 3 suite runs; 0 `window is not defined` errors; all exits 0
dist_tree_before: c2f9dbd01843dc98b2166bb8b545797af57f969404cdd912bff98a4d2ac5d770; dist_tree_after: c2f9dbd01843dc98b2166bb8b545797af57f969404cdd912bff98a4d2ac5d770; identical: yes (see Deviations D1: "before" was taken after the test edit)
gates: type-check 0; lint 0; test 0, 137 files / 3611 tests passed (3 runs)

## What was implemented

Only `src/integrations/yoast/index.test.ts` changed. The module under test starts a bounded `setInterval` poll whenever it evaluates without a complete `window.YoastSEO.app`. ES `import` declarations are hoisted above all other top-level statements, so the file's plain `vi.stubGlobal('YoastSEO', ...)` ran after the static import, and the first evaluation of `./index` always saw Yoast absent and started a real 250 ms poll. It was cleared only on success, and nothing ever completed it (the later cases import fresh module copies). Under load the poll could tick after the worker's jsdom environment was torn down: `ReferenceError: window is not defined` at `index.ts:250`, exit 1 with every test green.

The fix moves the three global stubs and the mock functions into `vi.hoisted()`, which runs before the imports. The static import now sees a complete app, registers immediately and starts no poll. Mock names and their meaning are unchanged, so all existing assertions are untouched.

## Step evidence

1. Candidates (every module evaluation in the test file):
   - Static import (was :59): evaluated with Yoast ABSENT under REAL timers (stub ran after the hoisted import). LEAK. Confirmed by probe below.
   - 'debounce rider' (`await import('./index')`, ~:318 originally): fake timers installed, `YoastSEO` complete, so the IIFE registers at once, no poll. Its afterEach lacks `clearAllTimers()` but the probe shows no real interval, and no interval exists under fake timers. Not a leak.
   - 'bootstrap feature-detect early exit' (3 imports) and 'bootstrap registers when Yoast becomes available' (8 imports): all under `useFakeTimers()` with `clearAllTimers()` before `useRealTimers()` in afterEach. Not leaks.
2. Reproduction: `npx vitest run src/integrations/yoast/index.test.ts` x20 before the edit: all exit 0, 0 `window is not defined` (the race needs a worker teardown while the poll is live, which does not occur in a single-file run). Deterministic probe instead: a scratch setup file (project root, deleted afterwards) wrapped real `setInterval`/`clearInterval` and logged a live set after every case. Result: one `REAL setInterval by bootstrapYoastIntegration (index.ts:311) <- index.ts:319`, and `LIVE REAL INTERVALS after: 1` after all 25 cases. A first probe pasted inside the test file showed nothing because the hoisted import evaluates before in-file code; the setup-file probe is the valid one. I did not run the 3 whole-suite runs before the edit; the probe proves the leak deterministically.
3. Fix: see above. Type-check run right after the edit: exit 0.
4. Pin: `realIntervalStarts` counter in the hoisted block wraps `globalThis.setInterval`; `vi.useFakeTimers()` replaces the global while installed, so only real-timer starts count. A file-level `afterEach` asserts 0, so the first case's afterEach catches the static import and every later case catches its own evaluation.
   - Mutant A: line 55 (`vi.stubGlobal('YoastSEO', { app: mockYoastApp })` in the hoisted block) replaced with `// MUTANT removed YoastSEO stub` in a scratch copy `index.mutant.test.ts`: 25 of 25 cases failed (the leaked static-import poll is counted by every afterEach).
   - Mutant B: in 'bootstrap feature-detect early exit' beforeEach, `vi.useFakeTimers()` removed: 11 failed, starting at that block's first case, `AssertionError: expected 1 to be +0`.
   - Scratch copies deleted; the real file is as edited.
5. After: 20 file runs, exits all 0, 0 `window is not defined`. 3 suite runs: exits 0, 0, 0, each `Test Files 137 passed`, `Tests 3611 passed`, no Errors line. The test count stays 3611 because the pin is an `afterEach`, not a new case.

## Gates

1. `npm run type-check` exit 0; `npm run lint` exit 0; `npm run test -- --run` exit 0 (137 files, 3611 tests), three runs.
2. Dist tree hash (sha256 over `<sha256>  <path>` lines sorted by path, 71 files, after `npm run build:free`): two builds, both `c2f9dbd01843dc98b2166bb8b545797af57f969404cdd912bff98a4d2ac5d770`. `git diff --stat -- src` shows only `src/integrations/yoast/index.test.ts`; `index.ts` untouched.
3. `git status --porcelain` before vs after: the single new line is ` M src/integrations/yoast/index.test.ts` (plus this task's handoffs). Nothing of psl-4-2 or psl-4-2b touched. No git write commands run.

## Files changed

- `/data/projects/wp-component-editor/src/integrations/yoast/index.test.ts` — stubs and mocks moved into `vi.hoisted()`, `realIntervalStarts` counter and file-level `afterEach` pin added
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-2c/handoffs/generator-result-1.md` and `process-reflection-generator.md`

## Deviations

- D1: The "before" dist hash was computed after the test edit, because I only reached the build gate after editing (I had no pre-edit hash). The test file is not part of any bundle and `src/` changed in no other file, so the two hashes cannot differ by construction; I took two clean builds instead.
  - pre_approved: false
  - budget_counted: false

## Coordination notes

None.

## Lessons applied

Test-failure rule (never out of scope): the psl-4-2b intermittent failure was root-caused and fixed rather than rerun. Verified by running, not memory: Vitest 4 `useFakeTimers` replaces `globalThis.setInterval`, so the wrapper sees only real starts.

For psl-4-2b: the suite is stable for its evaluator: 3 consecutive whole-suite runs exit 0 with 137 files / 3611 tests and no uncaught errors, and the root cause is removed rather than masked.

For psl-4-review: psl-3-4a's poll design is sound for production (bounded, stopped on success), but `stopReadyPoll` is not reachable from outside the module, so any consumer that evaluates the module without Yoast under real timers gets an unstoppable 30 s interval. If a later bundle-affecting change is allowed, an exported test-only reset would let tests stop it directly; not needed now.
