# Generator Result — lpl-1-1

## What was implemented

Flipped the free-tier build profile's `features.live-preview` flag from `false` to `true`, updated
the corresponding manifest-shape test assertion to match, and added a new Vitest case proving the
Yoast debounce-window rider that this flag activates: when `__FEATURE_LIVE_PREVIEW__` is `true`,
the Yoast analysis fetch debounces at 500ms instead of 1000ms. The free plugin's PHP preview
surface (rewrite rule, `PreviewController`, asset enqueue) was already ungated and unconditionally
present per the research artefact — flipping the compile-time constant is the only thing needed to
un-tree-shake the editor-side preview panel (`App.tsx` L107/L146 guards) into the free bundle.

The new test case was the substantive authored work. `DEBOUNCE_WINDOW_MS` in
`src/integrations/yoast/index.ts` is a module-level `const` computed once at import time from the
build-time constant, and it is not exported, so the 500ms branch cannot be observed through the
file's static import (which is permanently pinned to the `false` → 1000ms world by the module-level
`vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', false)` that runs before that static import). The new
test instead follows the file's own established `vi.resetModules()` + fresh `await import('./index')`
pattern (already used by the `bootstrap feature-detect early exit` describe block) to force a second
module instance to evaluate `DEBOUNCE_WINDOW_MS` under a `true` stub, combined with the fake-timer +
MutationObserver-attach mechanics from the existing `debounce trigger` describe block. The assertion
is behavioural (fetch call count at specific timer advances) since the constant itself is not
observable directly: not-yet-fired at 400ms elapsed, fired-exactly-once at 900ms elapsed (past the
500ms window but still under the stale 1000ms window — the range that discriminates the two).

## Files changed

- `/data/projects/wp-component-editor/build-profiles/free.yaml` — flipped `features.live-preview:
  false` → `true` (line 28). No other lines touched.
- `/data/projects/wp-component-editor/vite-plugins/feature-flags.test.ts` — flipped the free-profile
  manifest-shape test's trailing assertion `expect(manifest.features['live-preview']).toBe(false)` →
  `.toBe(true)` (inside the `'manifest shape — free profile: …'` block). The sibling premium
  assertion (`.toBe(true)`, inside the premium manifest-shape block) was left untouched.
- `/data/projects/wp-component-editor/src/integrations/yoast/index.test.ts` — added a new
  `describe('debounce rider — live preview enabled', …)` block (inserted between the existing
  `debounce trigger` and `attachDebouncedSubscriber sentinel behavior` blocks) containing one test:
  `'fires exactly ONE fetch at the 500ms window (not 1000ms) after 5 rapid mutations when the
  live-preview flag is on'`. `beforeEach`/`afterEach` mirror the `debounce trigger` block's
  fake-timer + post_ID/`sekCurrentValues` DOM stub setup/teardown; the `afterEach` additionally
  re-stubs `__FEATURE_LIVE_PREVIEW__` back to `false` and calls `vi.resetModules()`, mirroring the
  `bootstrap feature-detect early exit` block's stub-lifecycle restoration so sibling tests continue
  to see the file's canonical `false` world. No existing test in the file was modified.

## Deviations

None. All three edits matched the task brief's inlined `old_string` shapes exactly on the first
attempt — no drift between the brief and the live files at generator runtime. The new test's
structure follows the brief's four-step recipe verbatim (stub-true + resetModules + dynamic import →
mirror the 1000ms test's fake-timer/attach/drain mechanics → assert not-fired-under / fired-past the
500ms boundary → restore the false world in cleanup).

One implementation-level judgment call, not a deviation from the brief: the brief's step 3 example
language ("advance fake timers to just under 500ms... advance past 500ms total") was implemented as
400ms then +500ms (total 900ms) rather than +500ms then +100ms (total 1000ms), specifically to stay
strictly under the stale 1000ms window at the "fired" assertion point — landing at exactly 1000ms
would not discriminate a correctly-computed 500ms window from a stale 1000ms window that fires on
its own trailing edge. 900ms is comfortably inside the 500–1000ms discriminating range the brief
names in its final parenthetical.

## Lessons applied

`config-enablement` (prescribed): the task brief inlined every config fact this task depended on —
the flag's exact location (`build-profiles/free.yaml` `features:` block), confirmation that
`site/web/app/themes/sage/config/post-types/main.yaml` already has `preview: true` and needs no
touch, and the fact that the runtime `feature-flags.json` manifest is inert (no consumers) so it is
not a second gate to flip. This meant no cycles were spent discovering enablement state — the only
research needed was reading the five runtime-read files named in the brief plus the linked
`free-tier-surface.md` research artefact, all of which confirmed the brief's claims verbatim (e.g.
`free-tier-surface.md`'s change list matches exactly the two YAML/test edits made here, and its
"(c) Tests asserting current free=off state" section explicitly named `index.test.ts` L28/L243 as
flag-independent and un-broken by the flip, which the test run below confirms).

## Acceptance-gate self-checks (run at generator time)

1. Structural sweeps:
   - `rg -Fn 'live-preview: true' build-profiles/free.yaml` → `28:  live-preview: true` (exactly one
     match).
   - `rg -Fn "expect(manifest.features['live-preview']).toBe(false)" vite-plugins/feature-flags.test.ts; echo "SWEEP_DONE exit=$?"`
     → no match, `SWEEP_DONE exit=1` (clean flip confirmed — the `false` form is gone).
2. Targeted validation:
   - `npm run type-check` → clean (`tsc -b --noEmit`, no output, exit 0).
   - `npm run lint` → clean (`eslint .`, no output, exit 0).
   - `npm run test -- vite-plugins/feature-flags.test.ts src/integrations/yoast/index.test.ts` →
     2 test files passed, 28 tests passed (11 in `feature-flags.test.ts`, 17 in `index.test.ts` — 16
     pre-existing + 1 new), 0 failures.
3. Surface containment: `git status` shows exactly three modified files —
   `build-profiles/free.yaml`, `vite-plugins/feature-flags.test.ts`,
   `src/integrations/yoast/index.test.ts` — with no other source file present. The task-bookkeeping
   folder (`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-1-1/`) was found already tracked
   in the git index at generator runtime (confirmed via `git ls-files`), so it produces no status
   noise here.
