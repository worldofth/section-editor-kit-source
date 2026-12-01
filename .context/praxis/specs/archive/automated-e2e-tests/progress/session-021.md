# Session 021: e2e-7.5-2 Documentation — Mu-Plugin View-Finder Singleton Fix

## Summary

Task e2e-7.5-2 closed C2 from the Phase 7 review by fixing the mu-plugin view-finder singleton binding bug and un-skipping Chain 4.2 Layer 3 in both spec files. The task required **two iterations**: iteration 1 applied the wrong fix (container-level rebind); the evaluator identified the root cause (Factory singleton already resolved at theme boot); iteration 2 applied the correct fix (Factory-level `addLocation()`). Both spec file un-skips were retained and are now active. All kitchen-sink tests pass on both free and premium environments.

## C2 Closure Narrative

Phase 7's deliberate-regression audit (e2e-7-2) identified that Chain 4.2 Layer 3 (fragments-render readback) could not execute because the fixtures' view paths were unreachable. The analysis routed this to two infrastructure gaps:
- **C1 (premium-side, now e2e-7.5-3)**: Chain 5 was skipped due to missing `global.yaml` fixture
- **C2 (both environments, this task)**: Chain 4.2 Layer 3 was skipped due to a mu-plugin view-finder bug

**Pre-fix state**: `app('view.finder')` was a factory binding (new instance per call). The mu-plugin's `addLocation()` mutated a transient instance; subsequent `view($templatePath)` calls got a fresh finder with no path, throwing "Template render failed".

**Root cause (discovered iteration 1 → iteration 2)**: Illuminate's `ViewServiceProvider` boots the `view` singleton at theme load (before `wp_loaded`). The Factory receives a FileViewFinder via constructor and stores it as `$this->finder` — a direct PHP object reference. The Factory never re-queries the container after boot. So `$container->instance('view.finder', $finder)` (iteration 1's approach) correctly made subsequent `app('view.finder')` calls return the same object (confirmed by identical `spl_object_hash` hashes), but did not affect the specific instance the Factory already owned.

**Correct fix (iteration 2)**: `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')` — calling `Factory::addLocation()` directly, which delegates to `$this->finder->addLocation()` — the exact instance the Factory owns. The mutation persists for the remainder of the request.

## Singleton-Binding Choice & Iterations

**Iteration 1**: Applied Option (a) — `$container->make('view.finder')` + `addLocation()` + `$container->instance('view.finder', $finder)`. Evaluator iteration 1 returned `verdict: iterate` with detailed root-cause analysis showing Option (a) was insufficient.

**Iteration 2**: Replaced the Option (a) block with `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')`. This is Factory-level addLocation delegating to `$this->finder->addLocation()`. Evaluator iteration 2 returned `verdict: pass` — Chain 4.2 Layer 3 now passes on both environments.

## Empirical Verification

**Pre-fix probes (iteration 1)**: `spl_object_hash` checks were blocked by the permission system in the generator (write to shared docker container via `wp eval`). Per the `browser-crash-fallback-via-analysis` lesson, the fallback was invoked: the bug mechanism is structurally confirmed by e2e-7-1's session-017 evidence (verbatim in the evaluator-result-1.md) which explicitly used `wp eval` to demonstrate distinct hashes pre-fix. The factory-binding behaviour is deterministic and grounded.

**Post-fix probes (iteration 2, run by evaluator)**:
- **Singleton probe (container level)**: Identical hashes on both environments — `00000000000007390000000000000000` on premium; `000000000000072f0000000000000000` on free. (Note: these confirm container-level singleton identity, which is no longer the load-bearing requirement after the Factory-level fix; the probe is retained for completeness.)
- **Factory-level path count probe**: Baseline 1 path pre-dispatch (theme views only, no fixture path added outside FPM-served requests). The mu-plugin's `wp_loaded` action fires inside the FPM-served request, not in WP-CLI context, so the probe confirms the fixture path is only added during dispatch (expected behaviour).

**Kitchen-sink dispatch outcomes**:
- **Free**: 11 passed, 2 skipped, 0 failed. Wall-clock 13,764 ms (within 60,000 ms budget; near Phase 7 baseline of 15,356 ms — no regression).
- **Premium**: 12 passed, 1 skipped, 0 failed. Wall-clock 15,558 ms (within 60,000 ms budget; near Phase 7 baseline of 15,412 ms — no regression).
- **Test count shifts** match expectations:
  - Free: 10 passed + 1 failed + 2 skipped (iter 1) → 11 passed + 2 skipped (iter 2). Chain 4.2 Layer 3 no longer fails.
  - Premium: 11 passed + 1 failed + 1 skipped (iter 1) → 12 passed + 1 skipped (iter 2). Chain 4.2 Layer 3 no longer fails.

## Spec-File Edits (Iteration 1, Retained Through Iteration 2)

**Premium spec (`tests/e2e/premium/kitchen-sink.spec.ts`)**:
- Removed 29-line block: `// STRUCTURAL GAP (mu-plugin view-finder singleton bug)` comment block + `if (html.includes('class="wce-preview-error"')) { ... return; }` conditional skip
- Chain 4.1-precondition skip (`if (createdPostId === null || nonce === null)`) remains intact
- Layer 3 assertions (`expect(html).toContain('class="test-data-dump"')`, JSON.parse, toMatchObject) now run unconditionally

**Free spec (`tests/e2e/free/kitchen-sink.spec.ts`)**:
- Removed 16-line block: `// Free-site structural gap surfacing` comment block + `if (html.includes('class="wce-preview-error"')) { ... return; }` conditional skip
- Removed stale comment paragraph `// STRUCTURAL GAP (free site): the free Docker site uses the twentytwentyfive block theme` (12 lines) — this paragraph falsely described the current architecture (free now runs Sage post e2e-7.5-1) and would mislead future readers. Removal aligns with the `refactors-replace` lesson (weight 3).
- Chain 4.1-precondition skip remains intact
- Layer 3 assertions remain intact and now run unconditionally

**Validation**: Both spec un-skip blocks were removed cleanly with their preceding comment blocks. Chain 4.1-precondition skips intact. Chain 5 skips intact. `rg -F 'test.describe.serial'` returns zero hits — no regressions.

## Sweep Outcomes

Per coordinated-fix sweep discipline:

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | e2e-3-1 (authored) / e2e-7.5-2 (fixed) | fixed (iter 2) | Original buggy `app('view.finder')->addLocation(...)` was replaced in iter 1 with Option (a) container rebind; iter 2 replaces that with `app('view')->addLocation(...)` which reaches the Factory's owned finder. |
| `tests/e2e/premium/kitchen-sink.spec.ts` skip block | e2e-7-1 (authored) / e2e-7.5-2 iter 1 (removed) | removed (iter 1) | Dead code after singleton fix. Absent in current working tree. |
| `tests/e2e/free/kitchen-sink.spec.ts` skip block | e2e-7-1 (authored) / e2e-7.5-2 iter 1 (removed) | removed (iter 1) | Dead code after singleton fix. Absent in current working tree. |
| `.context/` documentation files | historical context | skip | Not PHP execution paths. |

**Confirmation**: `rg -F "app('view.finder')->addLocation("` and `rg -F 'app("view.finder")->addLocation('` both return zero hits.

## Assumption Validation Log Audit

Walked the spec.md Assumption Validation Log. Affected assumptions:

- **A4** (test-only mu-plugin gates on `WCE_E2E_FIXTURES=1`, inert otherwise): The singleton fix is inside the gated block; no inertness change. A4 status remains **Confirmed**.
- **A6** (kitchen-sink runs under 5 minutes per environment): Re-confirmed by this task's wall-clock measurements (13,764 ms free / 15,558 ms premium vs Phase 7 baseline 15,356 ms / 15,412 ms). A6 status remains **Confirmed**.
- **A10** (deliberately introduced regression caught by kitchen-sink within one run): NOT re-evaluated. This is e2e-7.5-6's responsibility. A10 remains **Invalidated** (Chain 5 skip made the regression undetectable). No change.

## Fixture Isolation Invariant

**Invariant check**: `git diff tests/e2e/fixtures/` is empty — no fixture views were modified. The `fixture-isolation-for-round-trip-tests` cleanup invariant holds.

## Lessons Applied

**`browser-crash-fallback-via-analysis` (weight 4)**: The generator's prescribed `spl_object_hash` probes (intended to verify pre-fix / post-fix socket behaviour) were blocked by the permission system in iteration 1. The fallback path was invoked: the bug is structurally confirmed in e2e-7-1's session-017 evidence (the e2e-7-1 generator used `wp eval` to prove distinct hashes), and the code-analysis evidence — factory binding produces new instances; container rebind does not reach the Factory's `$this->finder` — is grounded, not speculative. Iteration 1 made this analysis path explicit; iteration 2 applied the evaluator's deterministic diagnosis. The post-fix `spl_object_hash` probes (run by the evaluator with permissions) provided runtime confirmation. This is the lesson's "code-analysis evidence tactic" in action.

**`fixture-isolation-for-round-trip-tests` (weight 5)**: The un-skip work makes Chain 4.2 Layer 3 reachable, which means the fragments-render path now exercises fixture views (`tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php`, `kitchen-sink-free.blade.php`). Per the lesson's cleanup invariant, no fixture files were modified in either iteration. The invariant holds. The dispatch step (which exercises the views) is the evaluator's responsibility; the invariant check applies to committed file state, which is clean.

## Scope Containment

**Files modified**:
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — factory-level addLocation fix (iteration 2)
- `tests/e2e/free/kitchen-sink.spec.ts` — skip block removal + stale comment removal (iteration 1)
- `tests/e2e/premium/kitchen-sink.spec.ts` — skip block removal (iteration 1)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-2/handoffs/index.yaml` — task-folder bookkeeping

`git status` and `git diff --stat` confirm exactly these files.

## Downstream Signal

Chain 4.2 Layer 3 is now structurally reachable on both premium and free environments. Both environments run Sage (premium always; free post e2e-7.5-1), so `app('view')` boots and the Factory-level `addLocation()` takes effect in the FPM-served request path.

- **e2e-7.5-3** (global.yaml fixture): Can rely on Chain 4.2 Layer 3 passing when designing the Chain 5 globals fixture. The view.finder singleton assumption for fixture views now holds on both environments.
- **e2e-7.5-4** (Chain 4.3 React reconciliation): Can rely on the fixture render pipeline working end-to-end.
- **e2e-7.5-6** (audit re-run): Inherits a kitchen-sink with Chain 4.2 Layer 3 active on both environments; when the pa-8.5-2 regression is re-introduced, the regression-net now includes Chain 4.3 (if authored in e2e-7.5-4) and Chain 5 (if authored in e2e-7.5-3), providing deeper coverage than e2e-7-2's original audit.

## Process Notes

- **Iteration cycle required**: Iteration 1's Option (a) was structurally plausible (singleton binding is a valid pattern for some use cases) but wrong for this context. The evaluator's root-cause analysis was precise and actionable. Iteration 2 applied the fix cleanly.
- **No restart needed**: The mu-plugin source is copy-mounted at globalSetup time; the source file change propagates on the next Playwright run.
- **Empirical verification trade-off**: Pre-fix `wp eval` probes were blocked in iteration 1. The code-analysis fallback (grounded in Illuminate's API contract) combined with iteration 2's post-fix dispatch results provides sufficient empirical grounding.
