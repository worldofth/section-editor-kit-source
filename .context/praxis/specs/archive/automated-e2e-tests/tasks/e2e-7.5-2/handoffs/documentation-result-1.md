# Documentation Result — e2e-7.5-2: Mu-Plugin View-Finder Singleton Fix

```yaml
session_file: .context/praxis/specs/automated-e2e-tests/progress/session-021.md
session_number: 21
commit_message: |
  [e2e-7.5-2]: fix - Bind view.finder as singleton; un-skip Chain 4.2 Layer 3
  
  Fixed the mu-plugin view-finder singleton binding by replacing Acorn's
  factory binding with a Factory-level addLocation() call. This mutates the
  exact FileViewFinder instance the view Factory owns at boot time, ensuring
  fixture views are reachable when renderFragments() calls view($templatePath).
  Removes the now-dead "wce-preview-error" conditional skip blocks in both
  kitchen-sink spec files; Chain 4.2 Layer 3 fragments-render readback now
  passes on both environments (free: 13.7s, premium: 15.6s; both well within
  60s budget), closing C2 from the Phase 7 review. Two iterations required:
  iter-1 applied the wrong fix target (Option a container rebind); evaluator
  iter-1 identified the root cause (Factory singleton resolved at theme boot,
  before wp_loaded); iter-2 applied the correct Factory-level fix.
  
  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 1
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates: null
audit_summary: null
```

## Assumption Log Audit

**A4** (test-only mu-plugin gates on `WCE_E2E_FIXTURES=1`): The singleton fix is inside the gated block; no inertness change. Status remains **Confirmed**.

**A6** (kitchen-sink runs under 5 minutes per environment): Re-confirmed by this task's wall-clock measurements (13,764 ms free / 15,558 ms premium vs Phase 7 baseline 15,356 ms / 15,412 ms). Status remains **Confirmed**.

**A10** (deliberately introduced regression caught by kitchen-sink within one run): NOT re-evaluated in this task. This is e2e-7.5-6's responsibility. Status remains **Invalidated** (Chain 5 skip prevents regression detection). No change.

## Root Cause Evolution

**Iteration 1**: Applied Option (a) — `$container->make('view.finder')` + `addLocation()` + `$container->instance('view.finder', $finder)`. This approach correctly made repeated `app('view.finder')` container calls return the same object (verified by identical `spl_object_hash` hashes on both environments), but failed to reach the FileViewFinder instance the `view` Factory already owned at boot time. Result: evaluator iter-1 returned `verdict: iterate` with detailed root-cause analysis.

**Iteration 2**: Replaced the Option (a) block with `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')`. The Factory's `addLocation()` method delegates to `$this->finder->addLocation()` — the exact instance the Factory owns. Since the `view` Factory is a singleton (already resolved at theme boot), this mutation persists for the remainder of the request. Result: evaluator iter-2 returned `verdict: pass` — Chain 4.2 Layer 3 passes on both free (11 passed, 2 skipped, 0 failed) and premium (12 passed, 1 skipped, 0 failed).

## Iteration Pattern Analysis

This is the second task to hit the iteration-required path:
1. **e2e-6-1** (8 iterations): Scope expanded iteratively as each fix uncovered deeper predecessor gaps (env-var propagation → Docker compose restart → WP_DEBUG_DISPLAY config → free-site permalink_structure).
2. **e2e-7.5-2** (2 iterations): Single, well-bounded root-cause diagnosis. Iteration 1 was structurally plausible (singleton binding is a valid pattern in Laravel/Acorn contexts) but targeted the wrong scope. Iteration 2's root-cause was precise and sufficient; no further gaps uncovered.

The distinction: e2e-6-1's iterations revealed a cascade of environmental layers; e2e-7.5-2's iteration revealed a single scope-mismatch in fix targeting.

## Lessons Application Summary

**`browser-crash-fallback-via-analysis` (weight 4)**: The generator's prescribed `spl_object_hash` probes (intended to verify pre-fix / post-fix socket behaviour) were blocked by the permission system in iteration 1. The lesson's fallback was invoked: code-analysis evidence (grounded in Illuminate's Factory contract and e2e-7-1's session-017 evidence) combined with the evaluator's root-cause analysis produced a deterministic diagnosis. Iteration 2 applied that diagnosis. The post-fix probes (run by the evaluator with permissions) confirmed both container-level singleton identity and kitchen-sink test pass. This exemplifies the lesson's "code-analysis evidence tactic" — stopping at a permission boundary and proceeding with structural analysis is the intended pattern.

**`fixture-isolation-for-round-trip-tests` (weight 5)**: The un-skip work makes Chain 4.2 Layer 3 reachable, which means the fragments-render path now exercises fixture views (`tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php`, `kitchen-sink-free.blade.php`). The lesson's cleanup invariant requires zero fixture file modifications. Verified: `git diff tests/e2e/fixtures/` is empty across both iterations. The invariant holds.

## Scope Validation

**Modified files** (verified against `git status` and `git diff --stat`):
- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Factory-level `addLocation()` replacement (iteration 2)
- `/data/projects/wp-component-editor/tests/e2e/free/kitchen-sink.spec.ts` — skip block + stale comment removal (iteration 1, retained iter 2)
- `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` — skip block removal (iteration 1, retained iter 2)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-2/handoffs/index.yaml` — task-folder bookkeeping

**Unchanged**:
- No `src/` changes (deliverable is infrastructure, not product code)
- No fixture view modifications (invariant check)
- No theme files (cleanup check passed)
- No mu-plugin residue (cleanup check passed)

## C2 Closure Status

**Finding C2 from Phase 7 review**: "Chain 4.2 Layer 3 cannot execute on both environments due to mu-plugin view-finder singleton bug."

**Root cause**: Acorn's `app('view.finder')` was a factory binding (new instance per call). The mu-plugin's iteration-1 approach (container rebind) did not reach the already-booted Factory's owned finder.

**Fix**: Factory-level `addLocation()` in iteration 2 mutates the correct instance.

**Status**: **CLOSED** — Chain 4.2 Layer 3 now passes on both free and premium environments.

**Downstream dependency**: e2e-7.5-3 (global.yaml fixture) can now rely on Chain 4.2 Layer 3 passing. The view.finder singleton assumption holds on both environments. When Chain 5 (globals) is un-skipped in e2e-7.5-3, the kitchen-sink's render pipeline will be complete.
