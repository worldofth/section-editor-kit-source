# Review-Fix Result — ifm-5-review

## Scope (from human-decision handoff)

**Decision 1 (Code Findings)**: REQUEST_CHANGES with scope "fix M1, M2 (Option 3), M3, M4, L1, L3; defer L2 to Phase 6".

**Decision 2 (Lesson Recommendations)**: Approve all proposed lesson edits.

**Decision 3 (Template Catalogue Recommendations)**: Approve all proposed template edits.

**Decision 4 (Process / Prompt Improvements)**: Apply the two concrete prompt edits called out — absolute template-path references in evaluator prompts + `rg -F` multi-pattern negative-filter discipline note.

## Fixes applied

### Code fixes (Decision 1)

- **M1 — A4 row in spec.md updated to Confirmed.** Edited the A4 row of the Assumption Validation Log to set `Current Status` to `Confirmed`, `Validated When` to `Phase 5 (ifm-5-2)`, `Validation Method` to a multi-line narrative citing the `use WCE\Migrations\Path;` import + 15 fixture-driven PHPUnit cases (now 16) + 31 TS test cases (now 32) all green, and `Outcome` to a paragraph explaining the free→premium-imports-free dependency direction via standard PSR-4 class loading. The wording follows the A6 row's structure already in the spec.
  - File: `.context/praxis/specs/inactive-fields-and-migrations/spec.md` (line 62)

- **M2 — Docker bind mount added; site-tree mirror deleted; RunnerTest.php fixture-path resolution + docblocks updated (Option 3).**
  - Added `- ../../tests/fixtures/migrations:/var/www/tests-fixtures/migrations:ro` bind mount to BOTH the `php-fpm` and `php-cli` services in `docker/premium-site/docker-compose.yml`. The mount is read-only because PHPUnit only reads the fixture.
  - Recreated the premium-site Docker stack (`docker compose down && docker compose up -d`) to apply the new mount (a restart alone does not pick up volume changes).
  - Verified the mount works: `docker exec wce_premium_php_cli ls -la /var/www/tests-fixtures/migrations/` shows `parity-cases.json` accessible as `www-data`.
  - Deleted the site-tree mirror at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`, plus the now-empty parent directories `tests/fixtures/migrations/` and `tests/fixtures/`.
  - Rewrote `resolveFixturePath()` in `RunnerTest.php` to use the container-canonical path `/var/www/tests-fixtures/migrations/parity-cases.json` directly (no more `__DIR__` + relative `../`). The `\RuntimeException` diagnostic now points the maintainer at the docker-compose bind mount + the need to recreate the container after mount changes.
  - Rewrote both docblocks (class-level + `resolveFixturePath()` method-level) to describe the actual bind-mount resolution. The stale "Six levels up" comment is gone (covered M4); the new docblocks name the canonical host path AND the container mount path AND the docker-compose mount declaration.
  - Files: `docker/premium-site/docker-compose.yml`, `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`, `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` (deleted)

- **M3 — Added case 12 to the fixture for "same-key-in-both-slots, lostValues wins".** The new case exercises the source-lookup-order contract: `values` has `{ shared: "value-from-values", other: "keep" }`, `lostValues` has `{ shared: "value-from-lost" }`, and a migration `{ from: "shared", to: "target" }` writes `"value-from-lost"` (the lostValues variant) to the destination. Result: `values = { shared: "value-from-values", other: "keep", target: "value-from-lost" }`, `lostValues = {}` (the source-side key was deleted because `$inLost` was true; the values-side `shared` key remains untouched). Both runners produce byte-identical output for the case; if a future implementation inverts the lookup order, the case would surface the drift immediately.
  - File: `tests/fixtures/migrations/parity-cases.json`
  - The TS test now reports 32 tests passing (16 inline + 16 fixture-driven); the PHPUnit RunnerTest now reports 16 tests, 80 assertions (16 cases × 5 assertions each: 2 mutation-invariant + 3 output-parity).

- **M4 — Class docblock updated (subsumed by M2).** The "Six levels up" stale comment in the class docblock was replaced as part of the M2 rewrite. The new docblock describes the actual bind-mount resolution and removes the obsolete six-level narrative.
  - File: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`

- **L1 — Added docblock comment on `nestedPathExists` noting the empty-tail case is unreachable from `pathExists`.** Documented the defensive empty-path guard with a multi-paragraph explanation: pathExists's `count($tail) === 0 → return true` short-circuits before recursing into `nestedPathExists`, so the empty-path branch is structurally unreachable from the public entry. The guard exists for structural symmetry with the TS source's `getNestedAtPath` shape and to keep the helper safe if a future caller invokes it with an empty path directly.
  - File: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` (above the `nestedPathExists` method)

- **L2 — DEFERRED to Phase 6 (per human decision; no code change).** Recorded as a carry-forward note in this handoff (see Follow-on tasks below).

- **L3 — Expanded `REASON_SOURCE_MISSING` docblock with future-use framing.** Added a detailed paragraph explaining the future-use framing: what condition would trigger emission (a "strict mode" variant of the runner flipping the no-op branch at `if (!$lostFound && !$valFound)`), when it would be emitted (exactly once per unmatched move/delete rule), and the failure-record shape it would carry (same `sectionPath` + `rule` shape as the other two reasons). Also added a closed-enum invariant statement: only the three declared strings may appear as `reason` values; new failure modes must add a new constant in the block, not introduce a free-string literal at the call site.
  - File: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` (REASON_SOURCE_MISSING constant docblock)

### Lesson index edits (Decision 2)

- **`cross-source-schema-parity` (weight 5, unchanged)**: Added a new sub-section "Fixture authoring under N-source strict-comparator parity" to the detail file with a four-step discipline + worked example drawn from Phase 5 case 2 (TS Vitest `toEqual` order-insensitive vs PHP `assertSame` order-sensitive). The summary in `index.yaml` was not changed — the lesson's principal weight-5 framing remains intact; this is an additive sub-discipline note.
  - File: `.context/praxis/lessons/cross-source-schema-parity.md`

- **`premium-suite-default-test` (weight 2, unchanged)**: No edits required per the human decision (the lesson holds at 2; the second canonical instance after Phase 6 may justify the future bump to 3).

- **`host-vs-container-path-discipline` (weight 2 → 3)**: Bumped the weight in `index.yaml` from 2 to 3. Updated the summary to cite the Phase 5 ifm-5-2 re-confirmation + the new "briefing-side container-path verification" sub-discipline. Added a full sub-section to the detail file covering the verification command (`docker exec <container> ls -la <path>`), when the verification step is mandatory vs optional, and the parallel to the cross-source-schema-parity grep-anchor live-verification rule.
  - Files: `.context/praxis/lessons/index.yaml`, `.context/praxis/lessons/host-vs-container-path-discipline.md`

### Template catalogue updates (Decision 3)

- **T1 — Created `templates/evaluator/php-cross-source-parity.md`** (NEW evaluator template variant). Inherits the structural body of `php-evaluator.md` verbatim and adds the recurring shape from Phase 5 ifm-5-2: a Cross-Source Parity Audit (pin-sentence verification at all N required locations, sentinel reason string set verification, type-set membership verification, test-case enumeration discipline, no-fixture-case-hardcoded-in-test discipline, cross-plugin import direction verification), `--testdox` named-test verification with `--list-tests` discovery count, briefed container-path live-verification before running `make test`, and an `rg -F` multi-pattern negative-filter discipline note. Also includes a Cross-Source Parity Audit matrix shape for the qualitative-feedback section.
  - File: `.context/praxis/templates/evaluator/php-cross-source-parity.md` (new file)

- **T2 — Extended `templates/generator/cross-source-parity-table.md` with "single-line pin discipline"**. Added as item 4 in the authoring discipline section: the canonical-source pin sentence must be on a single physical line, regardless of docblock or comment-block line-length convention, so the evaluator's `rg -F` grep produces a literal single-line match without `--multiline` flags. Also covers Unicode-character preservation (`↔` must be the literal character, not an ASCII fallback like `<->`). Renumbered the subsequent `rg -Fc` item to item 6.
  - File: `.context/praxis/templates/generator/cross-source-parity-table.md`

- **T3 — Extended `templates/generator/cross-source-parity-table.md` with "container-path anchor live-verification sub-discipline"**. Added as item 5 in the authoring discipline section: when a briefing names a container-internal absolute path as load-bearing for the deliverable, live-verify the path inside the running container at briefing-authoring time. Includes the verification command + when mandatory vs optional + cross-reference to the `host-vs-container-path-discipline` lesson.
  - File: `.context/praxis/templates/generator/cross-source-parity-table.md`

- **T4 — Extended `templates/documentation/deviation.md` with "Common Cross-Language Deviation Shapes" section**. Added a new top-level section at the end of the template covering five recurring shapes: `{}` vs `[]` distinguishability in PHP, `array_key_exists` vs `isset` for null-value keys, integer-vs-string segment coercion in array keys, key-order semantics across strict-vs-loose comparators (with the case-2 worked example from ifm-5-2), and discriminated-union return shapes in PHP. Each shape includes a "Deviation framing" paragraph that documentation steps can cite directly when recording deviations on cross-language tasks.
  - File: `.context/praxis/templates/documentation/deviation.md`

- **Composition diagram updated to reference the new template**. Added a new section for `evaluator/php-cross-source-parity.md` between the existing `php-evaluator.md` and `prompt-markdown-only.md` sections, plus a summary line in the template catalogue list.
  - File: `.context/praxis/templates/composition-diagram.md`

### Process / Prompt Improvements (per human decision)

- **Absolute template-path references in evaluator prompts**. Replaced `templates/handoff/evaluator-result.md` with `.context/praxis/templates/handoff/evaluator-result.md` in:
  - `.context/praxis/templates/evaluator/prompt.md` (2 instances)
  - `.context/praxis/templates/evaluator/php-evaluator.md` (2 instances)
  - `.context/praxis/templates/evaluator/prompt-markdown-only.md` (1 instance)
  - `.context/praxis/templates/evaluator/php-cross-source-parity.md` (1 instance, new file already updated)

- **`rg -F` multi-pattern negative-filter discipline note**. Added as a sub-section under the Cross-Source Parity Audit in the new `php-cross-source-parity.md` template. Documents the `rg -F` `|`-as-literal behaviour and prescribes two correct forms: (a) drop `-F` and use regex alternation for closed-enum sentinel strings without regex metacharacters, (b) chain N separate `rg -v -F` invocations one per pattern when the patterns include regex metacharacters.

## Validation

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exits 0; zero errors |
| Lint | PASS | `npm run lint` exits 0; zero warnings |
| Tests (Vitest) | PASS | `npm run test -- src/lib/migrations/runner.test.ts` reports 32/32 passing (16 original inline + 16 fixture-driven) |
| PHPUnit (free + premium) | PASS | Free suite: 404 tests, 1313 assertions (unchanged). Premium suite: 182 tests, 692 assertions (+1 test, +5 assertions from the new case 12). `--testdox` enumerates all 16 fixture cases by name. |
| Bind mount works in container | PASS | `docker exec wce_premium_php_cli ls -la /var/www/tests-fixtures/migrations/` shows `parity-cases.json` accessible (www-data). After recreating the stack to apply the new mount, `make test` ran end-to-end on the first attempt with no path-resolution errors. |
| Site-tree mirror deleted | PASS | `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` removed; empty parent directories removed; canonical fixture at `tests/fixtures/migrations/parity-cases.json` is the sole copy. |
| spec.md A4 row reads Confirmed | PASS | Line 62 of spec.md shows `Confirmed` with `Validated When = Phase 5 (ifm-5-2)`, citation of `use WCE\Migrations\Path;` import, and Outcome paragraph. |
| All docblock fixes in place | PASS | RunnerTest.php class docblock + resolveFixturePath() method docblock rewritten; Runner.php nestedPathExists has new defensive-guard docblock; Runner.php REASON_SOURCE_MISSING constant has expanded future-use framing. |
| Pin sentence at all 3 locations | PASS | `rg -F` for the pin sentence returns exactly one hit each in `tests/fixtures/migrations/parity-cases.json`, `src/lib/migrations/runner.test.ts`, and `RunnerTest.php`. The `↔` U+2194 character is preserved literally at all three. |

## Follow-on tasks suggested

- **L2 carry-forward to Phase 6**: Per the human decision, the `pathExists` + `getAtPath` double-traversal pattern in `Runner.php::migrateAfterReconcile` is preserved as-is for Phase 5. Phase 6's scale-test (FR-13's N≥100 post fixture) is the right venue to re-evaluate: if the double-traversal contributes meaningfully to end-to-end latency, optimise to a single combined call returning a discriminated tagged-array shape (`['found' => true, 'value' => $v]`). For now, the structural adaptation is sound (Deviation 3 documents the rationale), the per-rule overhead is microseconds at typical sizes, and the simpler split-call shape is more readable than the tagged-array alternative. This handoff records the deferral so Phase 6 task creators know to revisit it.

- **A second canonical instance for `premium-suite-default-test`**: The lesson held cleanly across Phase 5 without intervention but only has one canonical instance recorded (Phase 5 ifm-5-2). Phase 6 ifm-6-1 (REST endpoints with PHPUnit coverage) and ifm-6-3 (write-strategy implementation with PHPUnit coverage) are both candidate second-instances. If both hold cleanly, the weight can move from 2 to 3 at Phase 6 review.

- **No follow-ons required for L1 (documentation-only) or L3 (documentation-only)** — both are closed by this fix.

## Re-review recommendation

**Skip Phase 5 re-review; close the phase.**

Rationale: the four Medium findings were all narrow and the fixes are localised. M1 is a single-row spec.md edit. M2 is a docker-compose addition + RunnerTest.php fixture-path rewrite — both verified end-to-end by re-running the full PHPUnit suite from a recreated container. M3 is one new fixture case that passes byte-identically across both runners (verified by both Vitest and `--testdox` named-test enumeration). M4 is subsumed by M2's docblock rewrite. The three Low findings are documentation-only (L1, L3) or deferred (L2 → Phase 6 carry-forward note).

All validations green: 32/32 Vitest, 404/404 free PHPUnit, 182/182 premium PHPUnit, zero type-check / lint warnings. The bind-mount + canonical-fixture topology is structurally simpler than the prior mirror + 3-level peer-plugin hop and removes the "two-file sync obligation" finding (M2) at its root. Spec.md's A4 row is now Confirmed with full citation. The docblocks are consistent with the code. The lesson + template catalogue updates strengthen the Phase 6 prep without any code-side changes.

The phase is functionally complete and the audit trail is now clean. Phase 6 can build on a green baseline.
