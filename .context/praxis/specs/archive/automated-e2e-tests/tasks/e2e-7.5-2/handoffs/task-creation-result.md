# Task Creation Result — e2e-7.5-2

## Task overview

Task e2e-7.5-2 — "Fix mu-plugin view-finder singleton binding; un-skip Chain 4.2 Layer 3 in both spec files; resolve C2" — is the second task of Phase 7.5 and the load-bearing C2 closure. Its concrete deliverable is two coupled changes that MUST land in the same commit: (1) a surgical edit to `tests/e2e/mu-plugin/wce-e2e-fixtures.php`'s `wp_loaded` callback that converts the buggy `app('view.finder')->addLocation(...)` invocation into a singleton-bound resolution+mutation pattern, and (2) removal of the now-dead `wce-preview-error` conditional skip blocks in both `tests/e2e/free/kitchen-sink.spec.ts` (lines ~416–430) and `tests/e2e/premium/kitchen-sink.spec.ts` (lines ~530–557).

The task exists because Acorn binds `view.finder` as a factory by default — `app('view.finder')` returns a NEW `FileViewFinder` instance per call. The mu-plugin's wp_loaded callback mutates a transient instance via `addLocation()`, but the next `view($templatePath)` call inside `PreviewController::renderFragmentView()` resolves a fresh instance with no added path, throwing `InvalidArgumentException: Unrecognized extension in file: blocks.kitchen-sink-premium.`. PreviewController's catch arm wraps the error as a `wce-preview-error` div; the kitchen-sink Chain 4.2 Layer 3 detects the wrapper and surfaces a `structural-gap` annotation with `test.skip(true, ...)`. Closing the bug requires both the binding fix (the path mutation must persist across calls) and the un-skip (the assertion path must run unconditionally now that the wrapper is impossible).

This task and e2e-7.5-1 (Sage activation on free) together resolve C2 from the Phase 7 review. e2e-7.5-1 closed the free-side architectural gap (no Acorn on twentytwentyfive); this task closes the premium-side singleton-binding bug AND verifies the same fix unblocks Layer 3 on both environments.

## Template catalogue patterns referenced

The generator prompt **combines** two catalogue patterns:

- **`generator/mu-plugin.md`** as the file-shape backbone. The mu-plugin template embeds the env-gate-first ordering rule, the `function_exists('app')` guard discipline, the `getenv()` (not `$_ENV`) preference, and the hook timing reference (wp_loaded for Acorn helpers, init for post-type registration). All of these guardrails apply verbatim to this task because the deliverable is a surgical edit to an existing mu-plugin: the env-gate must remain the first executable statement, the function_exists guard must be preserved, and the wp_loaded hook is the correct timing for Acorn-container interactions. The static context file's "Current mu-plugin state" section anchors the surgical edit site by structural marker (`add_action('wp_loaded'`) rather than line number, per `handoff-runtime-read` discipline.

- **`generator/coordinated-fix.md`** for the multi-file scope discipline. The task bundles two findings (the mu-plugin singleton fix and the un-skip across two spec files) that share a root cause (the factory-binding bug). Coordinated-fix's required sweep table makes the multi-file decisions auditable: every `app('view.finder')` call site in the project is enumerated, every spec-file edit site is enumerated, and the table forms the structural backbone for the generator-result handoff. The "third-level fixes" license (when sweep uncovers sibling sites with the same root cause, fix in the same change set) protects against a follow-up that re-introduces the bug elsewhere.

The generator's latitude is bounded by three fix candidates (Option a singleton-instance rebind, Option b config-based path extension, Option c full singleton constructor rebind) presented in the static context file. Option (a) is recommended; the generator picks (b) or (c) only on empirical failure of (a) and records the choice as a deviation.

The evaluator prompt adapts `evaluator/prompt.md`'s Playwright-Dispatch Variant (Kitchen-Sink Flavour) for the kitchen-sink dispatch verification, plus a singleton-binding probe via `docker exec wp eval 'spl_object_hash(...)'` on both environments. The probe is the cheap pre-flight smoke test; the kitchen-sink dispatch is the formal validation.

The documentation prompt is `documentation/standard.md` straightforwardly, with a deviation-variant fallback if the generator chose Option (b) or (c).

## Validations rationale

The task's `validations` array is `[browser]` per the global tasks index. The choice rationale:

- **`type-check` excluded**: only mu-plugin PHP and spec TypeScript are touched. The spec TypeScript edits are pure deletions (removing skip blocks); no new types or imports are introduced. A type-check would re-run the full project type-check for no signal relevant to this task.
- **`lint` excluded**: same reasoning. The deletions don't introduce lint findings.
- **`test` excluded**: no Vitest unit tests cover mu-plugin behaviour or the kitchen-sink Chain 4.2 logic. The kitchen-sink IS the test.
- **`build` excluded**: no `src/` files modified; no plugin or React bundle rebuild needed.
- **`browser` included**: the deliverable's correctness is verified by the kitchen-sink dispatch (Playwright-Dispatch Variant) plus the spl_object_hash probe. Both are runtime/operational verifications that fit the `browser` validation slot.
- **`php-test` excluded**: no PHPUnit suite covers this mu-plugin path. The mu-plugin is loaded only when WCE_E2E_FIXTURES=1, which neither the free nor premium PHPUnit suites set.

Confirmed against `.context/praxis/config/commands.json`. The kitchen-sink dispatch shape (`npx playwright test --project=kitchen-sink-{env} --output=test-results-kitchen-sink-{env}`) is documented in the evaluator prompt directly per the Playwright-Dispatch Variant section.

## Prompt design choices

The generator prompt is optimised against four failure modes that have cost iterations on similar tasks:

1. **Stale line-number reference** — the static context file documents that the line cited as "51" in the original Phase 7 audit is now line 50 due to e2e-3-3's path-parity carry-forward fix. The prompt directs the generator to locate by structural marker (`add_action('wp_loaded'`) rather than line number, and prescribes runtime-reading the e2e-3-1 and e2e-3-3 generator handoffs per `handoff-runtime-read` lesson.

2. **Wrong fix shape** — three fix candidates (a/b/c) are presented with worked code shapes and a clear recommendation. Without this guardrail, generators frequently invent novel approaches (e.g., adding a global static path array, monkey-patching `view()` directly) that work in toy cases but interact badly with Acorn's container lifecycle.

3. **Asymmetric un-skip** — the task explicitly requires un-skipping in BOTH spec files. The static context file calls out the skip block locations in both files with structural markers; the prompt's Step 4 enumerates both. A common asymmetric outcome would be fixing the mu-plugin and un-skipping only the premium spec because that's where the bug originally surfaced; e2e-7.5-1's free-side Sage activation makes the free un-skip equally necessary.

4. **Removing the function_exists guard** — both the static context file and the prompt body explicitly forbid removing the function_exists('app') guard. Without it, the file fatals under WP-CLI invocations with `--skip-themes`.

The static context file `generator/c2-finding-and-singleton-bug.md` was chosen because the C2 finding text, the e2e-7-1 deviation (e) bug description, the three fix candidates with worked code shapes, and the spec-file structural markers for the un-skip are all load-bearing details that bloat the prompt body if inlined. Pointing at them via a structured static context file keeps the prompt scannable and the context rereadable in iter-N+1.

The evaluator prompt's Phase 2 includes a singleton-binding probe BEFORE the kitchen-sink dispatch — without it, a failed singleton fix would surface as a Chain 4.2 Layer 3 skip (with the structural-gap annotation re-appearing), but the discriminator between "fix didn't apply" and "fix applied but render is broken" would be ambiguous. The pre-dispatch probe makes the discriminator unambiguous: distinct hashes = fix didn't apply (iterate); identical hashes + Layer 3 fail = different bug (investigate).

## Concerns and risks

**Acorn restart requirement**. The mu-plugin is copy-mounted by globalSetup at suite start, but Acorn's container state persists across requests within an FPM worker's lifetime. After the singleton-binding code change, an existing FPM worker may still have the factory binding cached from before the mu-plugin was reloaded. The prompt directs the generator to restart FPM if the post-fix probe still shows distinct hashes. Without this discipline, a correct fix can look like a failure on the first probe.

**Acorn API drift**. Option (a)'s `$container->instance('view.finder', $finder)` assumes Acorn exposes Laravel's standard `instance()` binding method. If Acorn's container fork has divergent API (renamed method, different signature), the generator falls back to (b) or (c). The static context file flags this as a possibility but doesn't enumerate every Acorn version's container API; the generator must adapt empirically.

**FPM hot-reload of mu-plugins**. Some Docker setups apply OPcache invalidation on file change automatically; others require `fpm reload` or container restart. Whether the mu-plugin edit takes effect on the next request without explicit intervention is environment-dependent. The prompt's verification protocol catches this — the generator runs the post-fix probe, and if distinct hashes appear, knows to restart FPM.

**Spec edit scope creep**. Removing one skip block makes the surrounding code visually disrupted; there's a temptation to "tidy up" — re-flow the comment block above, normalise indentation, remove obsolete log statements. The boundaries section explicitly forbids any spec edit beyond the named removal targets. The evaluator's qualitative review checks that only the documented blocks were removed and the surrounding code is unchanged.

**Singleton-binding option disclosure (post-review-fix)**. After the phase review's REQUEST_CHANGES iteration, the prompt now mandates explicit naming of the singleton-binding option (a/b/c) in the handoff's Deviations section EVEN WHEN Option (a) was used as the default. This non-optional disclosure gives downstream tasks (e2e-7.5-3 / -4 / -6) a stable reference for which Acorn idiom is in play, and the evaluator's qualitative review now enforces the disclosure as a non-optional handoff field. The change closes the original concern that the verdict rule didn't distinguish between Option-(a) success and Option-(c) success.

**Singleton override side-effects**. Binding `view.finder` as a singleton (Option a) changes the lifecycle of the FileViewFinder instance for the rest of the request. If any downstream code (Acorn internals, Sage's ThemeServiceProvider, other plugins) depends on getting a fresh finder per call, the singleton override could cause subtle breakage. The static context file notes this as a non-zero risk but argues the breakage would be visible (something else's view-resolution would fail in the kitchen-sink dispatch). If the dispatch surfaces an unexpected failure pattern post-fix, this is the second hypothesis to investigate after "the singleton fix didn't apply".

**Test counts as verdict signal**. The evaluator prompt asserts that test counts shift from "10 passed + 2 skipped" / "11 passed + 2 skipped" (Phase 7 baseline) to "11 passed + 1 skipped" / "12 passed + 1 skipped" (Layer 3 reachable, Chain 5 still skipped). Counting via Playwright's text reporter is brittle if test names change between iterations. The prompt directs the evaluator to check `test.info().annotations` from the JSON reporter for `structural-gap` presence/absence rather than relying on raw counts; counts are a confirming signal, not the primary one.
