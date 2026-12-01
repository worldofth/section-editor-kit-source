# Task Creation Result — ifm-7.6-5

## Task overview

ifm-7.6-5 is the fifth implementation task of Phase 7.6, pinning robustness coverage for the **mass-migration preview enumeration when `_wce_data` contains orphan section instances** — i.e., section data whose handle is no longer present in the resolved post-type config tree (because the section's yaml was removed or renamed since the post was saved). The TS-side walker `migrateFieldsLevel` documents the intentional-skip pattern at `src/lib/migrations/migrateSections.ts:82-90`: orphans are returned untouched, never reaching the migration runner; the reconcile path handles their visibility via the InactiveFieldsPanel. The PHP-side equivalent — `SectionDescent::collectSectionInstances` and the REST preview handlers that consume it — has not been audited for the same robustness property. ifm-7.6-5 closes that gap.

The task is framed around three possible outcomes: (A) PHP already matches TS-side and silently skips orphans cleanly (test additions are the deliverable); (B) PHP crashes on orphans (production fix in `SectionDescent.php` or `RestController.php` lands alongside the failing assertion); (C) PHP enumerates orphans as malformed pending changes (fix to skip them silently, mirroring TS-side). All three outcomes are pre-categorised in the prompt with explicit action paths.

## Template catalogue patterns referenced

Generator prompt adapts `templates/generator/general.md`. The customisation foregrounds the outcome-categorisation discipline (mirroring ifm-7.6-3's verification-first approach) and the cross-source byte-symmetry obligation (the PHP fix, if any, must match the TS-side intentional-skip comment verbatim in pattern, not just in spirit).

Evaluator prompt adapts `templates/evaluator/prompt.md`. Phase 1 runs all six gates with Docker preflight before php-test. Phase 2 engages Playwright-Dispatch Variant. Phase 3 has seven task-specific audits: cross-source byte-symmetry (the most important), no orphan enumeration as pending changes, no new orphan-reporting surface (anti-feature-creep), PHPUnit test discovery via `--testdox`, multi-layer Playwright assertion completeness, no path-find-then-loop walker, fixture-isolation discipline.

Documentation prompt adapts `templates/documentation/deviation.md`. Used regardless of outcome — even outcome A produces a contract-vs-reality verification observation worth recording explicitly. Three commit-message variants provided.

## Validations rationale

All six gates. The task may produce production code changes if outcome B or C surfaces, so build + browser must be in the validation array for the regression net.

- `type-check`: applies to any spec additions and potential TS test additions
- `lint`: applies
- `test`: Vitest covers `migrateSections.test.ts` (9 cases); optional TS test addition runs here
- `browser`: Playwright spec assertion (if added) plus existing regression suite
- `php-test`: PHPUnit gate — `SectionDescentTest`, `RestEndpointsTest`, `RestEndpointsDescentTest` are the canonical homes for new tests
- `build`: both bundles must succeed; if a PHP fix landed and a TS test was added, both layers must rebuild cleanly

No exclusions.

## Prompt design choices

The generator prompt is optimised for:

1. **The PHP side's contract status is unknown; verify it first.** Like ifm-7.6-3, this task could have any of three outcomes. The prompt instructs the generator to write the PHPUnit test first against the documented contract (silent skip), run it, observe, then act on the verdict. This prevents the generator from reading the PHP source first and writing the test to match what the code does (which would defeat the contract-vs-reality verification).

2. **Byte-symmetry with TS-side is non-negotiable.** If a PHP fix lands, it must structurally mirror TS-side's pattern. The TS-side uses `.map()` with `if (!matchingConfig) return sectionInstance`; the natural PHP equivalent is `foreach` with `if (!$matchingConfig) continue;`. The prompt names this pattern explicitly so any iteration toward a more elaborate PHP fix (e.g., custom error reporting, exception throwing) gets rejected by the evaluator's audit.

3. **No new orphan-reporting surface.** The orphan visibility belongs to the InactiveFieldsPanel (per ifm-2-1); mass-migration is silent-skip only. The prompt and evaluator both explicitly prohibit adding orphan-reporting features as part of this task — that would be scope creep into a separate feature surface.

Three context files:

- **`generator/predecessor-output.md`** — TS-side intentional-skip pattern verbatim, PHP-side public surface (with open-question framing about iteration shape), REST preview handler flow, section usage index considerations
- **`generator/robustness-target.md`** — the scenario, expected behaviour, three outcome categorisations with action paths, verification sequence, canonical seed-data shape, why this matters beyond test coverage
- **`generator/integration-sites.md`** — files touched per deliverable, possible runtime-fix sites, WP-CLI seed pattern, the index-vs-direct-invocation tradeoff for PHPUnit testing

## Concerns and risks

1. **Outcome B/C may require a fix spanning both `SectionDescent.php` and `RestController.php`.** If both files have orphan-handling gaps, the fix scope is wider than a single helper change. The task is sized 2hr; if the fix is large, the generator should pause and escalate via the deviation entry. Mitigation: the prompt explicitly allows for this branch via the requires-human-review pattern even though `requires_human_review: false` is set in the task index.

2. **Section usage index drift may complicate the test scenario.** The realistic production case is a post indexed BEFORE the section was removed from config. The PHPUnit test bypasses the index by invoking `collectSectionInstances` directly; the Playwright test must populate `wp_wce_section_usage` via WP-CLI to realistically reproduce. The prompt names this distinction explicitly.

3. **Orphan-data seeding requires a handle that has NEVER been a section yaml.** If the generator uses a handle that has yaml at task-execution time (e.g., `migrations-descent-section` accidentally reused as orphan), the test is wrong. Mitigation: the prompt provides `legacy-banner-removed` as a clearly-orphan-named handle; the evaluator's audits don't verify the orphan handle is truly absent from yaml, but the test's expected behaviour ("zero pending changes for this handle") catches the mistake if the handle has yaml.

4. **The optional TS-side assertion may already be covered by ifm-7.5-1's tests.** The TS walker's intentional-skip behaviour was likely tested in the original 9 cases. If so, no new TS test is needed (the optional flag accommodates this). The generator should read `migrateSections.test.ts` first to determine. Mitigation: the optional framing handles the both-yes-and-no path.

5. **Cross-source symmetry with TS-side requires reading both files at runtime.** The prompt names the TS source location (`migrateSections.ts:82-90`) and the PHP source location (`SectionDescent.php`). If the line ranges drift, the generator must re-locate via structural marker (the comment "ifm-7.5-review M5: intentional" is the structural marker). Mitigation: explicit instruction to re-verify at runtime via `handoff-runtime-read` (weight 5).

6. **Index-state drift between `folder:` and on-disk state.** Same as ifm-7.6-1/2/3/4.
