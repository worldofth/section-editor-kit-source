github_zip_sha256: 400a08b003abf8bb1eb10e17b41f95876dee600682a48f83da9755d7a3812aff
wporg_zip_sha256: 0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955
equal_to_iteration_1: yes, both
gate_result: pass

# psl-3-2 generator result (iteration 2)

Iteration-1 work is unchanged. This iteration addresses evaluator finding F1 only.

## F1 root cause and fix

`initSectionEditors()` (`src/editor/bootstrap.tsx`) calls `createRoot(rootElement).render(...)` and returns no handle. `src/editor/bootstrap.test.tsx` never unmounted those roots, so each test left a live React tree. Its providers schedule timers: `ValidationProvider` (debounced validation `setTimeout`, `ValidationContext.tsx:65`) and `WordPressProvider` (100ms `setInterval` polling `window.wp`, plus a 5s `setTimeout`, `WordPressProvider.tsx:96`). When one fired after vitest tore down jsdom, `window` was undefined: the 2 unhandled `ReferenceError: window is not defined` errors the evaluator saw (a race, hence intermittent).

Fix (test only, no product change): `bootstrap.test.tsx` now wraps `react-dom/client`'s `createRoot` through `vi.mock` + `vi.hoisted`, recording each root, and `afterEach` unmounts them inside `act` before the existing resets. Unmounting runs the effect cleanups (`clearTimeout`, `clearInterval`), so no timer outlives the test.

## Evidence

- `bootstrap.test.tsx` alone, 8 consecutive runs: exit 0 each, 4 tests passed, no `Unhandled`/`window is not defined`/`Errors` output.
- Full `npm run test -- --run`, 3 consecutive runs: exit 0 each, 135 files, 2639 tests passed, no unhandled-error output.
- The race was intermittent, so absence over 11 runs is supporting evidence; the causal fix (no live timers after test end) is the main argument.

## Gates (sequential)

| Command | Exit | Result |
|---|---|---|
| `npm run type-check` | 0 | clean |
| `npm run lint` | 0 | clean |
| `npm run test -- --run` x3 | 0,0,0 | 135 files, 2639 tests, no errors |
| `npm run release:free` | 0 | both channels `OK: every rule passed`; `PASS vendor-tree`, `PASS inclusion` each |

ZIP sha256 (packager `zip:` lines and `sha256sum` agree): github `400a08b0…2aff`, wporg `0b9781b8…5955`, equal to iteration 1 and psl-3-1. `git status --porcelain` adds only `src/editor/bootstrap.test.tsx` to iteration 1's set.

## Deviations

- D1 (iteration 1, unchanged): `scripts/prefix-rename/allowlist.yaml` pointer `:174` to `:295`. pre_approved: false; budget_counted: true.
- D2: changed `src/editor/bootstrap.test.tsx`, outside the prompt's file list. In scope because the maker's standing rule (`test-failures-never-out-of-scope`) says a failing test run is fixed by the task that sees it, baseline or not, and the maker directed this fix for this retry. Test-only; no shipped byte changed (ZIP shas equal).
  - pre_approved: false
  - budget_counted: true

## Lessons applied

- `test-failures-never-out-of-scope`: F1, a red full-suite run on an untouched file, was root-caused and fixed in this task instead of passed through.
