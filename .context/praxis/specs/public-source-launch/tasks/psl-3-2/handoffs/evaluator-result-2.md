verdict: pass
github_zip_sha256: 400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff; equals_psl_3_1: yes
wporg_zip_sha256: 0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955; equals_psl_3_1: yes
inclusion_control: iteration 1 result stands (exit 1 with probe; exit 0 after removal); not re-run, the checker is unchanged

# Evaluator Result: psl-3-2 (iteration 2)

status:
  typecheck: passed
  lint: passed
  test: passed (3 consecutive full runs, no errors)
  build: passed (`npm run release:free`)
  browser: not-applicable
  overall: passed

## How I established the diff since iteration 1

`stat` mtimes: `scripts/check-package.mjs` 12:02:35, `check-package.test.ts` 12:01:46, `allowlist.yaml` 12:02:38, `commands.json` 12:02:50; all before evaluator-result-1.md (12:11:47). Only `src/editor/bootstrap.test.tsx` (12:12:46) was modified after it. `git diff --stat -- src ':!src/editor/bootstrap.test.tsx'` is empty. Both ZIP sha256s are still byte-equal to psl-3-1's. So the iteration-1 mutation set, domain, control and qualitative conclusions carry over unchanged, and I did not repeat them.

## Phase 1: Mechanical checks

| Command | Exit | Result |
|---|---|---|
| `make up SITE=free` | 0 | up |
| `npm run type-check` | 0 | clean |
| `npm run lint` | 0 | clean |
| `npm run test -- --run` run 1 / 2 / 3 | 0 / 0 / 0 | 135 files, 2639 tests passed each; `rg` for `Errors`, `Unhandled`, `window is not defined` in all three logs: no hit |
| `bootstrap.test.tsx` alone, 10 runs | 0 x10 | no error output |
| `bootstrap.test.tsx` alone, 4 runs under CPU load (6 busy-loop processes) | 0 x4 | no error output |
| `npm run release:free` | 0 | github and wporg each `OK: every rule passed`; `PASS vendor-tree`, `PASS inclusion` each |

ZIPs (`zip:` lines and `sha256sum build/*/section-editor-kit.zip` agree): github `400a08b0...2aff`, wporg `0b9781b8...5955`; equal to psl-3-1's `f1_github_zip_sha256` and `f1_wporg_zip_sha256`. `git status --porcelain` shows only the expected set (the iteration-1 files plus `src/editor/bootstrap.test.tsx`).

## F1 and D2 assessment

Root cause is right. `initSectionEditors()` mounts a React root and returns no handle, so each test left a live tree whose providers keep timers (`ValidationProvider` debounce `setTimeout`, `WordPressProvider` 100 ms `setInterval` plus 5 s `setTimeout`). A timer firing after vitest tore down jsdom gives `window is not defined`. That matches the two stack origins I saw in iteration 1 (`ValidationContext.tsx:65`, `WordPressProvider.tsx:96`). The fix addresses the cause: it records every root through a `vi.mock('react-dom/client')` wrapper (`vi.hoisted` array, spreads the real module, only `createRoot` is wrapped, the original is called) and `afterEach` unmounts them inside `act` before `restoreAllMocks` and the resets, so effect cleanups clear the timers. The mock is file-scoped, so no other test is affected, and the `Root[]` type is imported as a type. D2 is sound: test-only, no product change, no shipped byte moved (ZIP shas equal), and it falls under `test-failures-never-out-of-scope`.

Limit of the evidence: the race was intermittent (it showed once in my iteration-1 runs), so 3 full runs plus 14 isolated runs with no error is supporting evidence only. I did not run a negative control (the old test file reproducing the error) because that needs a stash or a new project file, both barred. The causal argument is the main support.

## Qualitative

No finding. Iteration-1 findings other than F1 are unchanged; F1 is resolved.

## Verdict

pass. All gates are green, F1 is fixed at its root cause, D2 is sound, and the iteration-1 conclusions hold (the rules files are untouched since evaluator-result-1, and both ZIP sha256s still equal psl-3-1's).
