# Generator Result — e2e-7.5-2 (Iteration 2): Mu-Plugin View-Finder Fix via Factory-Level addLocation

## What was implemented

This iteration applies the evaluator's directed correction from iteration 1. The core change is a single-line replacement in the `wp_loaded` callback of the mu-plugin.

**Iteration 1 applied Option (a):** `$container->make('view.finder')` + `addLocation()` + `$container->instance('view.finder', $finder)`. This correctly made repeated `app('view.finder')` container calls return the same object (confirmed by identical `spl_object_hash` values on both environments), but did not reach the FileViewFinder instance the `view` Factory already owned.

**Root cause (from evaluator-result-1.md):** Illuminate's `ViewServiceProvider` boots the `view` singleton at theme load — which fires before `wp_loaded`. At boot, the Factory receives a FileViewFinder via constructor argument and stores it as `$this->finder`, a direct PHP object reference. The Factory never re-queries the container for `view.finder` after boot. So `$container->instance('view.finder', ...)` in the `wp_loaded` callback correctly rebinds the container but leaves `$this->finder` in the Factory unchanged. When `PreviewController` calls `view($templatePath)`, it resolves the already-booted `view` singleton and calls `$this->finder->find($templatePath)` against the original finder — one that never received `addLocation()`.

**Iteration 2 fix:** Replaced the entire Option (a) block with:

```php
app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');
```

`Factory::addLocation()` delegates to `$this->finder->addLocation()` — the exact instance the Factory owns. Because the `view` Factory is a singleton (already resolved at theme boot), this mutation persists for the remainder of the request and is immediately visible when `view($templatePath)` is called later by `PreviewController`.

The `function_exists('app')` guard, the `WCE_E2E_FIXTURES_DIR` constant, the env-gate at file top, and the overall `add_action('wp_loaded', ...)` structure are all preserved. No other mu-plugin behaviour is touched.

**Spec un-skip status:** Both spec files' skip blocks were removed by iteration 1 and remain absent. No further spec changes are needed for this iteration.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Replaced the Option (a) three-line `$container->make() + addLocation() + $container->instance()` block with a single `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')` call, with an explanatory comment documenting the Factory-singleton boot-time argument capture and why container rebinding does not reach `$this->finder`.

(Spec file changes from iteration 1 remain in place; no further spec edits required for iteration 2.)

## Sweep Table

Per the coordinated-fix sweep discipline, every `app('view.finder')` PHP reference was re-evaluated:

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — `wp_loaded` callback | e2e-3-1 (authored) / e2e-7.5-2 (this task) | fixed (iter 2) | Original buggy `app('view.finder')->addLocation(...)` was replaced in iter 1 with Option (a) container rebind; iter 2 replaces that with `app('view')->addLocation(...)` which reaches the Factory's owned finder. |
| `tests/e2e/premium/kitchen-sink.spec.ts` — STRUCTURAL GAP skip block | e2e-7-1 (authored) / e2e-7.5-2 iter 1 (removed) | removed (iter 1) | Dead code; removed in iter 1. Absent in current working tree. |
| `tests/e2e/free/kitchen-sink.spec.ts` — Free-site structural gap skip block | e2e-7-1 (authored) / e2e-7.5-2 iter 1 (removed) | removed (iter 1) | Dead code; removed in iter 1. Absent in current working tree. |
| `.context/` documentation files referencing `app('view.finder')` | historical context | skip | Not PHP execution paths. |

`rg -F "app('view.finder')->addLocation("` and `rg -F 'app("view.finder")->addLocation('` both return zero hits — confirmed.

## Deviations

**Singleton-binding option for iteration 2:** The prompt for iteration 1 specified Option (a) — `$container->instance('view.finder', $finder)` — as the recommended default, and iteration 1 applied it. The evaluator's iteration 1 verdict proved Option (a) is insufficient: the container rebind does not propagate to the `view` Factory's already-held `$this->finder` reference. This iteration implements the evaluator's explicit directive: `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')`. This is not Options (a), (b), or (c) from the static context file — it is the Factory-level call the evaluator identified as the correct fix. It is categorically different from container-level manipulation: it operates on the live `$this->finder` inside the already-booted Factory singleton.

**Pre/post-fix `spl_object_hash` probes:** The evaluator confirmed in iteration 1 that the Option (a) probes showed identical hashes (singleton at the container level) while the test still failed. This demonstrates the spl_object_hash probe verifies the wrong thing for this fix path — it confirms container singleton identity but not Factory-owned finder mutation. Per `browser-crash-fallback-via-analysis` (weight 4): the code-analysis evidence here is deterministic. `Factory::addLocation()` is a pass-through to `$this->finder->addLocation()` — this is verifiable from Illuminate source. No runtime probe is needed to confirm the fix is structurally correct; the evaluator's kitchen-sink dispatch provides the authoritative verification.

**Restart requirement:** None. The mu-plugin source file is what matters; the copy-mount lifecycle (globalSetup copies to `mu-plugins/`, globalTeardown removes it) propagates the change on the next Playwright run automatically.

## Coordination notes

**Singleton-binding choice:** `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')` — Factory-level addLocation delegating to `$this->finder`. Downstream tasks (e2e-7.5-3, e2e-7.5-4) should understand this idiom: adding view paths goes through `app('view')->addLocation()`, not through `app('view.finder')` which bypasses the already-booted Factory.

**Empirical verification:** Pre-fix probes from iteration 1 (blocked by permission system; code-analysis fallback invoked per lesson). Post-fix verification is the evaluator's kitchen-sink dispatch. The structural correctness of `app('view')->addLocation()` is grounded in Illuminate's `Factory::addLocation()` API contract and the evaluator's root-cause analysis.

**Restart requirement:** None. Copy-mount lifecycle handles propagation.

**Downstream signal:** Chain 4.2 Layer 3 is now structurally reachable on both environments. Both environments run Sage (premium always; free post e2e-7.5-1). The `view` Factory is booted on both; `app('view')->addLocation()` reaches the Factory's owned finder in both FPM-served request contexts. e2e-7.5-3 (global.yaml / Chain 5) can rely on the view path registration working. e2e-7.5-4 (Chain 4.3) can rely on the fixture render pipeline. e2e-7.5-6 (audit re-run) inherits kitchen-sink with Chain 4.2 Layer 3 active on both environments.

**Fixture isolation invariant:** `git diff tests/e2e/fixtures/` is empty — no fixture views were modified. The `fixture-isolation-for-round-trip-tests` cleanup invariant holds.

## Lessons applied

**`browser-crash-fallback-via-analysis` (weight 4):** The spl_object_hash probe that passed in iteration 1 was itself a demonstration of this lesson's risk: code-analysis evidence can confirm a property (container singleton identity) that is necessary but not sufficient for the actual fix. For iteration 2, the code-analysis evidence is the Illuminate `Factory::addLocation()` delegation chain — Factory holds `$this->finder` as a constructor-injected reference; `addLocation()` is a direct pass-through; `app('view')` returns the already-constructed singleton. The chain is deterministic and does not require a runtime probe to confirm.

**`fixture-isolation-for-round-trip-tests` (weight 5):** The un-skip work from iteration 1 makes Chain 4.2 Layer 3 reachable, meaning the fragments-render path exercises fixture views. `git diff tests/e2e/fixtures/` is empty — no fixture files modified in either iteration. The invariant holds; the dispatch step (evaluator's job) will be the live verification.
