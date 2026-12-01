verdict: pass
test_only: yes
dist_identical: yes; two independent builds hash 91b515e2f91fdc11d0ac8f92e52ee3b4f9120a7386ca7b711a2495dacbef85d6 (my method; see check 2 note on the generator's differing algorithm)
stability: file runs 20/20 exit 0; suite runs 3/3 exit 0 (137 files, 3611 tests each); window errors 0
pin_bites: yes; mutant A (generator's) not re-run, my own: L602 `vi.useFakeTimers()` removed -> "expected 1 to be +0" (and 2, 3 ...); L238 `vi.useFakeTimers()` removed -> 2 failed (behavioural, not the pin); L513 `vi.clearAllTimers()` removed -> survives (see check 5)
gates: type-check 0; lint 0; test 0, 137 files / 3611 tests passed

# Evaluator Result: psl-4-2c (iteration 1)

## Check 1: test-only
`git diff --name-only -- src/` lists only `src/integrations/yoast/index.test.ts` (62 insertions, 25 deletions). `index.ts` unchanged. Pass.

## Check 2: dist unchanged
`npm run build:free` exit 0, twice. The dist tree is gitignored (not tracked), no dist file references the test file. My hash (sha256 over `<sha256>  <path>` lines, C-locale sorted, 71 files) is identical across both builds: 91b515e2...85d6. NOTE: this does not equal the generator's recorded c2f9dbd0... The prompt did not define the exact line format, and I tried four variants (locale vs C sort, trailing newline or not); none reproduced c2f9. I could not rebuild a pre-edit tree without git write commands, so identity rests on: the only `src/` change is a `*.test.ts` file that no bundle imports, plus build determinism across two runs. The generator also noted its "before" hash was taken after the edit (D1), so its before/after pair proves only determinism too. Accepted as pass; the gap is the algorithm mismatch, not the evidence.

## Check 3: cause
Read the generator's analysis against the test file and index.ts:220-320. The IIFE starts a `setInterval` only when `yoastAppAvailable()` is false. Static import is now evaluated after the hoisted stubs, so it sees a complete app and registers at once (no poll). The describe blocks that `await import('./index')` run under `vi.useFakeTimers()` (lines 238, 319, 401, 503, 602), which replaces `globalThis.setInterval`, so no real interval can start. No remaining case can start a real interval; the afterEach pin proves it per case.

## Check 4: stability
`npx vitest run src/integrations/yoast/index.test.ts` x20: exits all 0, 25/25 tests each. `npm run test -- --run` x3: exit 0 each, `Test Files 137 passed`, `Tests 3611 passed`. 0 occurrences of `window is not defined`, Unhandled or Errors in any log (ANSI stripped).

## Check 5: the pin bites
Run on scratch copy `index.mut.test.ts` in the same directory (deleted afterwards). I did not re-run the generator's mutant A or B; I ran my own three:
- L602 `    vi.useFakeTimers()` (beforeEach of 'bootstrap registers when Yoast becomes available') replaced by a comment: exit 1, `AssertionError: expected 1 to be +0 // Object.is equality`, then 2, 3 as the leak accumulates. The new assertion fails.
- L238 `    vi.useFakeTimers()` (feature-detect early exit): exit 1, 2 failed / 23 passed, first message `expected "vi.fn()" to be called once, but got 0 times` (an existing behavioural assertion failed rather than the pin; the case relies on fake timers for its own logic).
- L513 `    vi.clearAllTimers()` (debounce rider afterEach): exit 0, 25 passed. This mutant SURVIVES. It is expected: the pin counts only real-timer starts, and `clearAllTimers()` before `useRealTimers()` only discards fake timers, which can never leak into the real environment. The prompt's check-3 wording ("cleared before useRealTimers") overstates what protects the suite; `useFakeTimers()` and the hoisted stubs are the actual protection. Not a defect of the change.
After restoring (copy deleted): `git diff -- src/` md5 a3fe4b43... unchanged, `git status --porcelain` identical before and after my mutants.

## Check 6: gates
`npm run type-check` exit 0. `npm run lint` exit 0. `npm run test -- --run` exit 0 (137 files / 3611 tests).

## Check 7: nothing else
Porcelain matches the starting snapshot given in the session context plus ` M src/integrations/yoast/index.test.ts` and this task's handoffs. psl-4-2 and psl-4-2b files untouched. I ran no git write commands.

## Qualitative review
- Existing assertions: the diff moves the stubs and mock fns into `vi.hoisted()` with identical names and values; no `it`/`describe` was altered, skipped or deleted, and the test count is unchanged (25 cases, 3611 suite total).
- New assertion: a file-level `afterEach` over a counter that wraps `globalThis.setInterval`. It is deterministic: counting is synchronous and independent of timing; the static import is caught by the first case's afterEach, and later evaluations by their own. Order-independent because the count only rises and any leak fails every later case too.
- Minor observation (no action required): the hoisted wrapper replaces `globalThis.setInterval` for the file's lifetime; vitest isolates files, so nothing else is affected. Two pre-existing comments in the "Import module under test" block still say the global is "already stubbed above", which remains true.

## Verdict
pass, iteration 1.
