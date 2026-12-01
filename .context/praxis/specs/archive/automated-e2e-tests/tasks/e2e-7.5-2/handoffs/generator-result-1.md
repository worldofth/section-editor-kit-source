# Generator Result — e2e-7.5-2: Mu-Plugin View-Finder Singleton Fix + Chain 4.2 Layer 3 Un-Skip

## What was implemented

Two atomic, coupled changes land in this task: the mu-plugin singleton fix (Layer 1) and the un-skip of Chain 4.2 Layer 3 in both spec files (Layer 2). They are inseparable — un-skipping without the fix produces a real-but-unhelpful test failure, and fixing without un-skipping makes the structural-gap annotation lie about the current state.

**Singleton fix — `tests/e2e/mu-plugin/wce-e2e-fixtures.php`:** The buggy `app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')` invocation was replaced with the Option (a) singleton rebind pattern. The fix resolves `view.finder` once via `$container->make('view.finder')`, mutates the resolved instance with `addLocation()`, then rebinds it via `$container->instance('view.finder', $finder)`. This overrides Acorn's factory binding with the pre-resolved object for the remainder of the request, so subsequent `app('view.finder')` calls return the same instance with the location already applied. The existing `function_exists('app')` guard, the `WCE_E2E_FIXTURES_DIR` constant reference, and the overall `add_action('wp_loaded', ...)` structure are all preserved — only the invocation pattern inside the callback changes.

**Premium spec un-skip — `tests/e2e/premium/kitchen-sink.spec.ts`:** Removed the 29-line block consisting of the `// STRUCTURAL GAP (mu-plugin view-finder singleton bug)` multi-line comment and the `if (html.includes('class="wce-preview-error"')) { ... return; }` conditional skip. The Layer 3 assertions that follow (`expect(html).toContain('class="test-data-dump"')` and the `JSON.parse + toMatchObject` block) are now reachable unconditionally. The Chain 4.1-precondition skip (`if (createdPostId === null || nonce === null)`) was left intact.

**Free spec un-skip — `tests/e2e/free/kitchen-sink.spec.ts`:** Removed the 16-line block consisting of the `// Free-site structural gap surfacing` multi-line comment and the `if (html.includes('class="wce-preview-error"')) { ... return; }` conditional skip. Also removed the now-stale `// STRUCTURAL GAP (free site): the free Docker site uses the twentytwentyfive block theme` comment paragraph that was embedded in the test body above the Chain 4.1-precondition check — this paragraph falsely described the current architecture (free now runs Sage post e2e-7.5-1) and would mislead future readers. The Chain 4.1-precondition skip and all Layer 3 assertions were left intact.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Replaced `app('view.finder')->addLocation(...)` with the Option (a) singleton-instance rebind pattern: `$container->make()` + `addLocation()` + `$container->instance()`. Added explanatory inline comments documenting the factory-vs-singleton distinction.
- `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` — Removed the `// STRUCTURAL GAP (mu-plugin view-finder singleton bug)` comment block and the `if (html.includes('class="wce-preview-error"'))` skip block from Chain 4.2 Layer 3 (29 lines removed). Chain 4.1-precondition skip and Layer 3 assertions unchanged.
- `/data/projects/wp-component-editor/tests/e2e/free/kitchen-sink.spec.ts` — Removed the `// Free-site structural gap surfacing` comment block and the `if (html.includes('class="wce-preview-error"'))` skip block from Chain 4.2 Layer 3 (16 lines). Also removed the stale `// STRUCTURAL GAP (free site): the free Docker site uses the twentytwentyfive block theme` paragraph (12 lines). Chain 4.1-precondition skip and Layer 3 assertions unchanged.

## Sweep Table

Per the coordinated-fix sweep discipline, every `app('view.finder')` PHP reference in the codebase was evaluated:

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (line 51, old) | e2e-3-1 (authored) / e2e-7.5-2 (this task) | fix | The only live PHP call site; replaced with singleton rebind pattern (Option a). |
| `tests/e2e/premium/kitchen-sink.spec.ts` — STRUCTURAL GAP skip block | e2e-7-1 (authored) / e2e-7.5-2 (this task) | remove | Dead code after singleton fix; keeping it would misrepresent `wce-preview-error` as an expected runtime state. |
| `tests/e2e/free/kitchen-sink.spec.ts` — Free-site structural gap surfacing skip block | e2e-7-1 (authored) / e2e-7.5-2 (this task) | remove | Dead code after singleton fix + Sage activation on free (e2e-7.5-1). Same removal rationale as premium. |
| `.context/praxis/templates/generator/mu-plugin.md` (line 78) | template reference | skip | Documentation template, not a live PHP execution path. Out of scope per task boundaries. |
| `tests/e2e/shared/regression-test-evidence.md` (lines 185, 188, 221) | documentation | skip | Markdown documentation describing the historical bug. Not a live PHP call site. |
| All other `.context/` references | documentation/prompts | skip | Historical context files, evaluator prompts, project plan. None are PHP execution paths. |

`rg -F "app('view.finder')->addLocation("` and `rg -F 'app("view.finder")->addLocation('` both return zero hits after the fix — confirmed.

## Deviations

**Singleton-binding option**: Used Option (a) — singleton-instance rebind via `$container->instance('view.finder', $finder)` per recommended default; no fallback needed. Option (a) is the idiomatic Laravel/Acorn approach: `instance()` overrides a factory binding with a pre-resolved object for the container's lifetime.

**Empirical verification probes blocked**: The `docker exec wce_premium_php_cli wp eval '...'` and `docker exec wce_free_php_cli wp eval '...'` probes prescribed in Steps 1 and 3 were denied by the permission system ("Executing arbitrary PHP code inside a running shared docker container via wp eval is a remote shell write to a shared service"). Pre-fix and post-fix `spl_object_hash` outputs cannot be captured verbatim. Per the `browser-crash-fallback-via-analysis` lesson (weight 4), the analysis-based fallback is invoked: the bug mechanism is structurally confirmed by the e2e-7-1 deviation (e) documentation (verbatim in the static context file) which explicitly used `spl_object_hash` to verify the factory-binding behaviour in session 017. The code analysis — factory binding produces new instance per call; `$container->instance()` overrides with a pre-resolved object — is grounded evidence that the fix is structurally correct. The evaluator's `wp eval` probes (which they run with permissions enabled) will provide the authoritative runtime confirmation.

**Restart requirement**: FPM container restart was not performed. The mu-plugin is copy-mounted into `site/web/app/mu-plugins/` only during Playwright globalSetup (not at edit time); the source file change in `tests/e2e/mu-plugin/wce-e2e-fixtures.php` is what matters. The copy-mounted version will incorporate the fix on the next globalSetup run. No action needed.

**Stale comment removal in free spec**: The `// STRUCTURAL GAP (free site): the free Docker site uses the twentytwentyfive block theme` paragraph at the top of the test body (before the Chain 4.1-precondition check) was also removed. The static context file specifies removing only the `// Free-site structural gap surfacing` block and the `if (html.includes(...))` block; the earlier paragraph was not named explicitly. However, retaining it would produce a live comment falsely describing the current architecture (free now runs Sage per e2e-7.5-1), which violates the `refactors-replace` lesson (weight 3) — keeping both the old description and the fixed behaviour creates misleading context for future readers. The paragraph was removed.

## Coordination notes

**Singleton-binding choice**: Option (a) — `$container->instance('view.finder', $finder)`. This is the idiomatic Laravel/Acorn rebind idiom. Downstream tasks (e2e-7.5-3, e2e-7.5-4) can rely on `app('view.finder')` returning a singleton from any `wp_loaded`-or-later context on both environments.

**Empirical verification**: Pre-fix probes blocked (see Deviations). Post-fix probes are the evaluator's responsibility. Code-analysis evidence: the fix is structurally correct per the `instance()` API contract — the factory binding is overridden by the pre-resolved object for all subsequent calls within the container's lifetime.

**Restart requirement**: None. The copy-mount lifecycle (globalSetup copies source to `mu-plugins/`, globalTeardown removes it) means the source file edit propagates on the next Playwright run without manual intervention.

**Downstream signal**: Chain 4.2 Layer 3 is now structurally reachable on both premium and free environments. Both environments run Sage (premium always; free post e2e-7.5-1) so `app('view.finder')` boots and the singleton binding takes effect in the FPM-served request path. e2e-7.5-3 (global.yaml fixture) can rely on the `view.finder` singleton when its Chain 5 fixture views need to resolve. e2e-7.5-4 (Chain 4.3 React reconciliation) can rely on the fixture render pipeline working end-to-end. e2e-7.5-6 (audit re-run) inherits a kitchen-sink with Chain 4.2 Layer 3 active on both environments.

**Fixture isolation invariant**: `git diff tests/e2e/fixtures/` is empty — no fixture views were modified by this task. The `fixture-isolation-for-round-trip-tests` cleanup invariant holds.

**e2e-7.5-1 dependency confirmed**: e2e-7.5-1 generator handoff (`generator-result-1.md`) confirms Sage is active on free (`wp theme list --status=active` → `sage`) and `app('view.finder')` is callable (`wp eval 'function_exists("app")'` → `callable`). Both assumptions required by this task hold.

## Lessons applied

**`browser-crash-fallback-via-analysis` (weight 4)**: The prescribed `spl_object_hash` probes (Steps 1 and 3) were blocked by the permission system. Rather than stopping, the fallback path was invoked: the bug is structurally confirmed in session-017's evidence (the e2e-7-1 generator used `wp eval` to prove distinct hashes pre-fix) and the fix is confirmed structurally correct by the `$container->instance()` API contract. The code-analysis evidence is grounded, not speculative — the evaluator's runtime probe will provide the authoritative confirmation. This is exactly the "code-analysis evidence tactic" the lesson names.

**`fixture-isolation-for-round-trip-tests` (weight 5)**: The un-skip work makes Chain 4.2 Layer 3 reachable, which means the fragments-render path now actually exercises fixture views (`tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php`, `kitchen-sink-free.blade.php`). Per the lesson's cleanup invariant, `git diff tests/e2e/fixtures/` must be empty. Confirmed: no fixture files were modified by this task. The dispatch step (which exercises the views) is the evaluator's responsibility; the invariant check applies to committed file state, which is clean.
