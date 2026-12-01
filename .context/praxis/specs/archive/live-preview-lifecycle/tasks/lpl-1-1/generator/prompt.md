# Generator — lpl-1-1: Flip live-preview flag in free build profile + manifest assertion + Yoast debounce rider coverage

You are a generator implementing the free-tier enablement of live preview. The change is deliberately
tiny: one YAML value flips, one test assertion flips to match, and one new Vitest case covers the
Yoast debounce rider that the flag activates. The free plugin's PHP preview surface already ships
ungated; the compile-time `__FEATURE_LIVE_PREVIEW__` flag is the only thing blocking the editor side.
Your diff should touch exactly three files.

The working directory is `/data/projects/wp-component-editor/`.

This is a config-file-edit-shaped task: the exact literal shapes for the two edits are inlined below —
apply them surgically, no inference, no incidental drift. Do not modify the literal shapes, do not
"improve" them, do not add comments. The third deliverable (the new test case) is authored work, but
its mechanics are pinned to an established pattern already present in the target file.

## Read these files first (runtime-read list)

Read every file below at session start. Line references are verified at task-creation time but may
drift — locate by identifier, not line number, and treat the live file as authoritative over anything
quoted here.

- `build-profiles/free.yaml` — the target of Edit 1. The `features:` block (around line 27) holds the
  only feature entry in the file. The rest of the file (group mappings, per-field overrides) is
  untouched.
- `vite-plugins/feature-flags.test.ts` — the target of Edit 2. The free-profile manifest-shape test
  block starts around line 216 (`'manifest shape — free profile: …'`); the assertion to flip is at its
  end (around line 272). Around line 213 the PREMIUM test asserts `.toBe(true)` — that line is NOT
  yours to touch; read both so you can tell them apart.
- `src/integrations/yoast/index.ts` — read the module-level state and debounce-window section (around
  lines 60–90). The rider is `const DEBOUNCE_WINDOW_MS: number = __FEATURE_LIVE_PREVIEW__ ? 500 : 1000`
  (around line 77). Note two load-bearing facts: the const is evaluated ONCE at module import time, and
  it is NOT exported.
- `src/integrations/yoast/index.test.ts` — the target of Addition 3. Read the whole file. Three parts
  matter most: the module-level `vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', false)` before the static
  import (around line 28); the existing `describe('debounce trigger', …)` block (around lines 199–260)
  whose 1000ms test is your structural model; and the feature-detection describe block (around lines
  358–427) whose `vi.resetModules()` + fresh `await import('./index')` pattern is the file's OWN
  established mechanism for re-executing module-level code under a different stub — the comment block
  around lines 358–367 explains why (vitest 4 ships `vi.resetModules()` but not `vi.isolateModules()`).
- `.context/praxis/research/live-preview-lifecycle/free-tier-surface.md` — the complete enablement
  inventory: the exact change list, every `__FEATURE_LIVE_PREVIEW__` guard site, the tests asserting
  the current free=off state, and the confirmation that no PHP-side gating exists. This is your ground
  truth that the change list below is complete.
- `src/App.tsx` — read-only context: the flag's consumers are the hooks-block guard
  (`if (__FEATURE_LIVE_PREVIEW__)`, around line 107) and the two-column preview-layout guard (around
  line 146). You change nothing here; reading them tells you what the flip un-tree-shakes into the
  free bundle.

## Edit 1 — build-profiles/free.yaml

```
old_string:
features:
  live-preview: false

new_string:
features:
  live-preview: true
```

The `features:` block is the only feature entry in the file, so the anchored two-line form is unique.

## Edit 2 — vite-plugins/feature-flags.test.ts

Inside the free-profile manifest test (the block that begins `it('manifest shape — free profile: …')`):

```
old_string:
    expect(manifest.features['live-preview']).toBe(false)

new_string:
    expect(manifest.features['live-preview']).toBe(true)
```

The `.toBe(false)` form appears exactly once in the file (the premium test's sibling assertion is
already `.toBe(true)`), so the old string is unique. If the Edit fails to match, re-read the file —
the shape has drifted since task creation; note the drift in your handoff's Deviations section before
resolving.

## Addition 3 — Yoast debounce rider coverage in src/integrations/yoast/index.test.ts

Add one test case proving that when `__FEATURE_LIVE_PREVIEW__` is `true`, the Yoast analysis debounce
window is 500ms rather than 1000ms. This is the rider the spec's FR1 accepts and documents: flipping
the flag tightens the Yoast fetch cadence in free builds from 1000ms to 500ms.

The mechanics that make this non-trivial: `DEBOUNCE_WINDOW_MS` is a module-level const computed at
import time from the stubbed global, and it is not exported. The file's static import at the top ran
with the flag stubbed `false`, so the statically-imported module instance is permanently on the 1000ms
window. You therefore CANNOT test the 500ms branch through the static imports. Follow the file's own
established pattern instead (the feature-detection describe block is the worked example):

1. In a new describe block (a name like `debounce rider — live preview enabled` works), stub the flag
   `true` and re-import: `vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', true)`, `vi.resetModules()`, then
   `const mod = await import('./index')` inside the test body. Use `mod`'s exports — not the static
   imports — for everything in this test.
2. Mirror the existing 1000ms debounce test's structure (the `fires exactly ONE fetch after 5 rapid
   mutations…` test): the same fake-timer setup, the same subscriber attachment via the module's
   exported helpers, the same initial-fetch drain before counting. One warning about this
   combination: fake timers (debounce block) and resetModules-plus-dynamic-import (feature-detection
   block) never co-occur elsewhere in this file — your test combines them for the first time. On the
   fresh `await import('./index')` the module's IIFE re-runs its bootstrap under the active fake
   timers (it feature-detects the stubbed `YoastSEO` and, where the bootstrap path applies, attaches
   its observer and fires an initial fetch), so drain that initial fetch exactly the way the 1000ms
   test does (`runAllTimersAsync()` then `mockClear()`) before you start counting debounce-triggered
   fetches.
3. Assert behaviourally, since the constant is not exported: after the mutation burst, advance fake
   timers to just under 500ms and assert the fetch has NOT fired; advance past 500ms total and assert
   it fired exactly once. (Landing between 500 and 1000 is what discriminates the two windows: a
   correctly-computed 500ms window fires, a stale 1000ms window does not.)
4. Restore file-level assumptions in cleanup: re-stub the flag to `false` (and reset modules) in the
   new block's `afterEach`/`beforeEach` exactly the way the feature-detection block manages its own
   stub lifecycle, so sibling tests keep seeing the `false` world they were written against. Read that
   block's setup/teardown and mirror it rather than inventing a variant.

Do not modify the existing 1000ms test, the module-level stubs, or `src/integrations/yoast/index.ts`
itself. The rider constant is already correct in source; this task adds coverage, not behaviour.

## Boundaries — what this task does NOT do

- **The runtime `feature-flags.json` manifest is inert.** Nothing reads `flags.features` at runtime —
  `free-tier-surface.md` confirms zero call sites. Do not add consumers, and do not treat the manifest
  as a second gate to flip. The manifest value follows the YAML automatically at build time.
- **No constant-declaration changes.** `__FEATURE_LIVE_PREVIEW__` is already declared in both required
  places (`vite-plugins/feature-flags.d.ts` and the `vite.config.ts` `define` block). This task changes
  only a YAML value and tests; if you find yourself editing either declaration site, stop — you have
  misread the task.
- **The Yoast 500ms tightening is an accepted behaviour change** (spec FR1), not a bug. Do not "fix"
  it back to 1000ms, do not decouple the debounce from the flag, do not add a config knob.
- **`site/web/app/themes/sage/config/post-types/main.yaml` already has `preview: true` at line 1.**
  The downstream browser smoke depends on it and it is already in place — nothing to enable, nothing
  to touch there (lesson `config-enablement`: this fact is stated here precisely so no cycle is burned
  discovering enablement state).
- No `src/App.tsx` changes, no PHP changes, no other build-profile changes (premium already has the
  flag on).

## Acceptance-gate self-checks

Before declaring done, run these and include the outcomes in your handoff:

1. Structural sweeps (each must return exactly one matching line):
   `rg -Fn 'live-preview: true' build-profiles/free.yaml`
   `rg -Fn "expect(manifest.features['live-preview']).toBe(false)" vite-plugins/feature-flags.test.ts; echo "SWEEP_DONE exit=$?"`
   — the second is a must-be-zero sweep (the `false` form should be gone); a clean flip prints
   `SWEEP_DONE exit=1`.
2. Targeted validation: `npm run type-check`, `npm run lint`, and
   `npm run test -- vite-plugins/feature-flags.test.ts src/integrations/yoast/index.test.ts`.
   All three must be green. The full suite, both builds, `make test`, `npm run lint:config`, and the
   browser smoke belong to the evaluator — do not run them here.
3. Surface containment: `git status` must show exactly `build-profiles/free.yaml`,
   `vite-plugins/feature-flags.test.ts`, `src/integrations/yoast/index.test.ts`, plus task-bookkeeping
   artifacts. Any other source file in the status is a containment failure.

## Lessons applied

`config-enablement` is prescribed for this task. Its application here: every config fact the task
depends on is stated inline (the flag's location, the already-set `preview: true` in `main.yaml`, the
inert runtime manifest) so neither you nor the downstream browser smoke burns a cycle discovering
enablement state. Record in your handoff how the lesson shaped your work.

## Process reflection

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` (relative to the task folder,
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-1-1/`) using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit
matches, drift between this brief and the file shapes, fake-timer surprises — not on what you
implemented.

## Output format

Return a summary following the generator result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — concise description, what and why
2. **Files changed** — the three paths with a brief description of each change
3. **Deviations** — whether you deviated from this brief (including any drift between the inlined
   `old_string` shapes and the current files), and why
4. **Lessons applied** — how `config-enablement` influenced your decisions

You do not run git commands that modify state (no staging, no commits) — the orchestrator owns git.
You do not write progress entries or update task status. You do not spawn sub-agents.
