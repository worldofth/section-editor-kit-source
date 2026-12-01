## Session 016 - Phase 5 review documentation

### Task: ifm-5-review - Phase 5 review
**Status**: passed
**Type**: review (REQUEST_CHANGES with successful remediation applied)

### Summary

Phase 5 review closed cleanly after a single review iteration followed by a focused review-fix sweep. The core acceptance criterion (AC-7: "PHP migration runner produces byte-identical output to the TS runner across every fixture in parity-cases.json") was MET across all 15 original fixture cases. The human-decision step approved fixes for four Medium findings and three Low findings, which were applied during the review-fix phase. A 16th fixture case was added to close the source-lookup-order coverage gap, bringing total fixture cases to 16 with 32 TS tests and 182 PHP tests, all passing. The phase is now functionally complete with a clean audit trail.

### Phase 5 Review Outcomes

#### Verdict and Findings

The phase-5-review.md report documented:
- **Verdict**: REQUEST_CHANGES (4 Medium + 3 Low findings)
- **AC-7 Status**: MET (all 15 original fixture cases pass byte-identically)
- **Critical findings**: 0
- **High findings**: 0
- **Medium findings** (all fixed):
  - M1: spec.md A4 Assumption Validation Log row still read "Pending" despite ifm-5-2 materially confirming the assumption → Fixed by updating to "Confirmed" with Phase 5 / ifm-5-2 citation
  - M2: Fixture-copy sync obligation had no tooling enforcement (canonical at repo root + container-access mirror in site tree) → Fixed by Option 3: Docker bind mount added; site-tree mirror deleted; RunnerTest.php fixture-path resolution updated to use `/var/www/tests-fixtures/migrations/parity-cases.json` directly
  - M3: Source-lookup-order coverage gap (no fixture case exercised same-key-in-both-slots) not captured in spec.md → Fixed by adding case 12 to the fixture
  - M4: Stale "Six levels up" comment in RunnerTest.php class docblock contradicted the actual 3-level path resolution → Fixed as part of M2 rewrite (subsumed)
- **Low findings** (all fixed or deferred):
  - L1: `nestedPathExists` empty-tail guard unreachable but defensive → Fixed by adding docblock comment explaining the defensive-guard rationale
  - L2: `pathExists` + `getAtPath` double-traversal pattern uses two separate boolean calls when one path exists → Deferred to Phase 6; recorded as carry-forward for scale-testing
  - L3: `REASON_SOURCE_MISSING` constant grep-discoverable but not test-exercised → Fixed by expanding the docblock with future-use framing

#### Three-Layered Defence Held End-to-End

The `cross-source-schema-parity` lesson (weight 5) demonstrated full effectiveness:
- **Layer 1 (prompt directive)**: Both generator prompts enumerate the eight byte-identical surfaces (rule shape, path-segment encoding, transform-effect shape, failure-record shape, sentinel reason strings, ARRAY_FIELD_TYPES, source lookup order, tabs traversal)
- **Layer 2 (static-context verbatim quotes)**: Both task folders carry `cross-source-parity-table.md` briefings with verbatim canonical text
- **Layer 3 (evaluator confirmatory grep)**: Both evaluators include `rg -F` checklists against the canonical-source pin (verified at all three required locations), the three sentinel strings, and the three ARRAY_FIELD_TYPES members

#### Appendix A — Cross-Source Parity Audit

Per-case byte-identical verdict for all 16 cases (15 original + case 12 added during review-fix):

| Case | TS result | PHP result | Verdict |
|------|-----------|------------|---------|
| 1 — move from lostValues to a primitive field in values | PASS | PASS | byte-identical |
| 2 — move from values to another field in values | PASS | PASS | byte-identical (after fixture key-order correction in ifm-5-2) |
| 3 — delete from lostValues | PASS | PASS | byte-identical |
| 4 — delete from values | PASS | PASS | byte-identical |
| 5 — source missing from both values and lostValues → no-op, no failure | PASS | PASS | byte-identical |
| 6 — target-missing failure when destination is not in fieldConfigs | PASS | PASS | byte-identical |
| 7a — target-is-array failure when destination is a repeater field | PASS | PASS | byte-identical |
| 7b — target-is-array failure when destination is a sections field | PASS | PASS | byte-identical |
| 7c — target-is-array failure when destination is a children field | PASS | PASS | byte-identical |
| 7d — target-is-array failure for path through a repeater (repeater.subfield) | PASS | PASS | byte-identical |
| 8 — multi-rule chain a→b then b→c | PASS | PASS | byte-identical |
| 9 — mixed: first rule succeeds, second rule fails for target-missing | PASS | PASS | byte-identical |
| 10 — empty migrations array returns inputs structurally unchanged | PASS | PASS | byte-identical |
| 11 — dotted-path traversal into a tabs branch succeeds when destination resolves | PASS | PASS | byte-identical |
| 11b — dotted-path source traversal from nested lostValues tabs structure | PASS | PASS | byte-identical |
| 12 — same key present in both lostValues and values; lostValues wins (source-lookup-order coverage) | PASS | PASS | byte-identical |

**AC-7 Closure Narrative**: Phase 5 closes the AC-7 acceptance criterion ("PHP/TS parity: the PHP migration runner produces byte-identical output to the TS runner across every fixture in parity-cases.json"). Closure is evidenced by: (1) the 16-case parity tally with all cases passing byte-identically across both runners; (2) the canonical-source pin sentence verified verbatim at all three required locations (fixture `_meta.canonical_source`, TS test file comment, PHP test file class docblock); (3) the `make test` premium-suite invocation running the 16 fixture cases under PHPUnit with `--testdox` enumeration confirming all 16 cases by name.

#### Appendix B — Premium-Suite-Default Verification

| Check | Status | Evidence |
|-------|--------|----------|
| `make test` runs premium suite unconditionally | PASS | Docker stack recreated with new bind mount; `make test` output contains `OK (182 tests, 692 assertions)` |
| `--testdox` lists 16 data-set invocations for RunnerTest | PASS | All 16 cases enumerated by name (1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b, 12) |
| No per-class env-var gating on RunnerTest | PASS | `rg -F 'getenv' RunnerTest.php` returns zero hits |
| RunnerTest data-set names are legible | PASS | `yield $case['name'] => [$case]` keyed-yield pattern maintained |
| Premium-suite test count delta matches expectation | PASS | 166 (pre-Phase-5) → 181 (iter-1) → 182 (case 12 added); delta +16 fixture cases = +16 tests, +5 assertions per case = +80 total assertions |

#### Appendix C — Free/Premium Boundary Audit

| Check | Status | Evidence |
|-------|--------|----------|
| `Runner.php` imports `use WCE\Migrations\Path` (only cross-plugin import) | PASS | Single `use WCE\Migrations\Path;` in RunnerTest.php; 1 hit via `rg '^use '` |
| No premium-namespace import in free plugin tree | PASS | `rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/` returns zero hits |
| Runner does NOT call WordPress globals or write functions | PASS | Zero hits for `update_post_meta`, `wp_save_post_revision`, `wp_update_post`, `do_action`, `apply_filters`, `UsageIndexer::` in Runner.php |
| A4 Assumption Validation Log row updated to Confirmed | PASS | spec.md line 62 updated with `Confirmed` status, Phase 5 (ifm-5-2) citation, and Outcome paragraph |

### Remediation Applied

#### Code Fixes

**M1 — Assumption Validation Log A4 row updated to Confirmed**
- File: `.context/praxis/specs/inactive-fields-and-migrations/spec.md` (line 62)
- Updated `Current Status` from "Pending" to "Confirmed"
- Set `Validated When` to "Phase 5 (ifm-5-2)"
- Expanded `Validation Method` to cite `use WCE\Migrations\Path;` import + 16 fixture-driven PHPUnit cases (now 182 total; was 181) + 32 TS test cases (now 32; was 31) all green
- Added `Outcome` paragraph explaining free→premium-imports-free dependency direction via standard PSR-4 class loading

**M2 — Docker bind mount added; site-tree mirror deleted; RunnerTest.php updated (Option 3)**
- Files affected:
  - `docker/premium-site/docker-compose.yml`: Added `- ../../tests/fixtures/migrations:/var/www/tests-fixtures/migrations:ro` bind mount to `php-fpm` and `php-cli` services
  - `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`: Rewrote `resolveFixturePath()` to use `/var/www/tests-fixtures/migrations/parity-cases.json` directly; updated class-level and method-level docblocks to describe actual bind-mount resolution (removed stale "Six levels up" comment)
  - `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`: Deleted (mirrored copy no longer needed; canonical is bind-mounted)
  - Recreated Docker stack (`docker compose down && docker compose up -d`) to apply the new mount
  - Verified bind mount works: `docker exec wce_premium_php_cli ls -la /var/www/tests-fixtures/migrations/` shows `parity-cases.json` accessible

**M3 — Added case 12 to the fixture (source-lookup-order coverage)**
- File: `tests/fixtures/migrations/parity-cases.json`
- New case 12: "same key present in both lostValues and values; lostValues wins"
  - Input: `values = { shared: "value-from-values", other: "keep" }`, `lostValues = { shared: "value-from-lost" }`
  - Migration rule: `{ from: "shared", to: "target" }`
  - Output: `values = { shared: "value-from-values", other: "keep", target: "value-from-lost" }`, `lostValues = {}`
  - Closes the coverage gap: if a future implementation inverts the source-lookup order, this case would surface the drift immediately
- Both runners produce byte-identical output for the case

**M4 — Class docblock updated (subsumed by M2)**
- The stale "Six levels up" comment in RunnerTest.php class docblock was replaced as part of the M2 rewrite
- New docblock describes the actual bind-mount resolution without obsolete path-level details

**L1 — Added docblock comment on `nestedPathExists` defensive guard**
- File: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`
- Documented the `count($path) === 0 → return false` branch with a multi-paragraph explanation
- Notes that the empty-path case is unreachable from the public `pathExists` entry but exists for structural symmetry with the TS source
- Serves as defensive code if a future caller invokes the helper directly

**L3 — Expanded `REASON_SOURCE_MISSING` docblock with future-use framing**
- File: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`
- Added detailed paragraph explaining when the constant would be emitted
- Documents the "strict mode" scenario that would flip the no-op branch at `if (!$lostFound && !$valFound)`
- Clarifies the failure-record shape and the closed-enum invariant

**L2 — DEFERRED to Phase 6**
- The `pathExists` + `getAtPath` double-traversal pattern (O(depth) overhead) is sound per Deviation 3 documentation
- Deferred as a carry-forward for Phase 6's scale-test (FR-13's N≥100 post fixture)
- If scale-test reveals latency impact, optimize to a single combined call returning `['found' => true, 'value' => $v]` shape

#### Lessons Applied

**`cross-source-schema-parity` (weight 5, unchanged)**
- Added sub-section "Fixture authoring under N-source strict-comparator parity" to detail file
- Includes four-step discipline + worked example from Phase 5 case 2 (TS `toEqual` order-insensitive vs PHP `assertSame` order-sensitive)
- Summary in `index.yaml` unchanged; weight 5 principal framing intact
- File: `.context/praxis/lessons/cross-source-schema-parity.md`

**`host-vs-container-path-discipline` (weight 2 → 3)**
- Bumped weight in `index.yaml` from 2 to 3
- Updated summary to cite Phase 5 ifm-5-2 re-confirmation + new "briefing-side container-path verification" sub-discipline
- Added full sub-section to detail file covering verification command (`docker exec <container> ls -la <path>`), when mandatory vs optional, and parallel to cross-source-schema-parity grep-anchor live-verification rule
- Files: `.context/praxis/lessons/index.yaml`, `.context/praxis/lessons/host-vs-container-path-discipline.md`

**`premium-suite-default-test` (weight 2, unchanged)**
- No edits required per human decision
- Lesson held cleanly in Phase 5; weight stays at 2 pending a second canonical instance in Phase 6

#### Template Catalogue Updates

**T1 — Created `templates/evaluator/php-cross-source-parity.md` (NEW evaluator template variant)**
- Inherits structural body of `php-evaluator.md` verbatim
- Adds recurring shapes from Phase 5 ifm-5-2:
  - Cross-Source Parity Audit section (pin-sentence verification at all N locations, sentinel reason string set, type-set membership, test-case enumeration discipline, no-fixture-case-hardcoded discipline, cross-plugin import direction)
  - `--testdox` named-test verification with `--list-tests` discovery count
  - Briefed container-path live-verification before running `make test`
  - `rg -F` multi-pattern negative-filter discipline note
  - Cross-Source Parity Audit matrix shape for qualitative-feedback section

**T2 — Extended `templates/generator/cross-source-parity-table.md` with "single-line pin discipline"**
- Added as item 4 in authoring discipline section
- Documents that pin sentence must be on single physical line, regardless of docblock line-length convention
- Covers Unicode-character preservation (`↔` must be literal, not ASCII fallback)
- Renumbered subsequent items accordingly

**T3 — Extended `templates/generator/cross-source-parity-table.md` with "container-path anchor live-verification"**
- Added as item 5 in authoring discipline section
- When briefing names container-internal absolute path as load-bearing, live-verify at briefing-authoring time
- Includes verification command + when mandatory vs optional + cross-reference to `host-vs-container-path-discipline` lesson

**T4 — Extended `templates/documentation/deviation.md` with "Common Cross-Language Deviation Shapes"**
- New top-level section covering five recurring shapes:
  - `{}` vs `[]` distinguishability in PHP
  - `array_key_exists` vs `isset` for null-value keys
  - Integer-vs-string segment coercion in array keys
  - Key-order semantics across strict-vs-loose comparators (with case-2 worked example from ifm-5-2)
  - Discriminated-union return shapes in PHP
- Each shape includes "Deviation framing" paragraph for documentation steps to cite

**Updated `templates/composition-diagram.md`**
- Added new section for `evaluator/php-cross-source-parity.md` between existing `php-evaluator.md` and `prompt-markdown-only.md` sections
- Added summary line in template catalogue list

#### Process / Prompt Improvements

**Absolute template-path references in evaluator prompts**
- Replaced `templates/handoff/evaluator-result.md` with `.context/praxis/templates/handoff/evaluator-result.md` in:
  - `.context/praxis/templates/evaluator/prompt.md` (2 instances)
  - `.context/praxis/templates/evaluator/php-evaluator.md` (2 instances)
  - `.context/praxis/templates/evaluator/prompt-markdown-only.md` (1 instance)
  - `.context/praxis/templates/evaluator/php-cross-source-parity.md` (1 instance, new file)

**`rg -F` multi-pattern negative-filter discipline note**
- Added as sub-section in new `php-cross-source-parity.md` template
- Documents `rg -F` `|`-as-literal behaviour
- Prescribes two correct forms: (a) drop `-F` and use regex alternation, (b) chain N separate `rg -v -F` invocations

### Fixture Topology Simplification (M2 Closure Note)

The Phase 5 architecture shifted from "two copies with implicit sync obligation" to "one canonical source with bind mount":

**Before (Deviation 1 from ifm-5-2)**:
- Canonical: `tests/fixtures/migrations/parity-cases.json`
- Mirror: `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`
- Sync obligation: manual, human-enforced, no tooling backstop

**After (M2 Option 3)**:
- Canonical: `tests/fixtures/migrations/parity-cases.json` (at repo root)
- Docker mount: `-v ../../tests/fixtures/migrations:/var/www/tests-fixtures/migrations:ro`
- Access in container: `/var/www/tests-fixtures/migrations/parity-cases.json`
- Sync obligation: eliminated by collapsing to single source

This simplification removes the M2 finding's root cause and strengthens the phase-closure posture for Phase 6.

### Deferrals

**L2 carry-forward to Phase 6**: The `pathExists` + `getAtPath` double-traversal pattern in `Runner.php::migrateAfterReconcile` is preserved for Phase 5. The structural adaptation is sound (Deviation 3 documents the rationale); per-rule overhead is microseconds at typical post sizes. Phase 6's scale-test (FR-13's N≥100 post fixture) is the right venue to re-evaluate. If scale-test reveals latency impact, optimize to single combined call returning tagged-array shape. For now, the simpler split-call shape is more readable.

### Validation Summary

**Final validation matrix after all fixes**:

| Check | Result | Notes |
|-------|--------|-------|
| Type-check | PASS | 0 errors |
| Lint | PASS | 0 warnings |
| Tests (Vitest) | PASS | 32/32 (16 original inline + 16 fixture-driven) |
| PHPUnit (free) | PASS | 404 tests, 1313 assertions (unchanged) |
| PHPUnit (premium) | PASS | 182 tests, 692 assertions (+1 test, +5 assertions from case 12) |
| Bind mount verification | PASS | `/var/www/tests-fixtures/migrations/parity-cases.json` accessible in container (www-data) |
| Canonical fixture sole copy | PASS | `tests/fixtures/migrations/parity-cases.json` is the only copy; mirror deleted |
| spec.md A4 row status | PASS | "Confirmed" with Phase 5 / ifm-5-2 citation |
| Pin sentence at 3 locations | PASS | `rg -F` returns exactly one hit each in fixture, TS test, PHP test |

### Architecture Diagrams

Phase 5 added a PHP runner with no production caller yet. The architectural diagrams (`reconciliation-flow.md`, `crud-operations.md`, `overall-architecture.md`) do not require updates at this phase closure. The PHP runner becomes visible in the overall architecture once Phase 6 wraps it with REST endpoints (ifm-6-1). Diagram-update budget is a carry-forward for Phase 6 closure.

### Current Phase Advance

Phase 5 is complete and closed. `current_phase` in `tasks/index.yaml` advances to 6. `next_task` set to `ifm-6-1`.

### Lessons & Templates Summary

**Lessons modified**:
- `cross-source-schema-parity`: Added fixture-authoring sub-section; weight 5 unchanged
- `host-vs-container-path-discipline`: Weight 2 → 3; added container-path-verification sub-section

**Templates created/extended**:
- Created: `templates/evaluator/php-cross-source-parity.md`
- Extended: `templates/generator/cross-source-parity-table.md` (2 sections added)
- Extended: `templates/documentation/deviation.md` (1 section added)
- Updated: `templates/composition-diagram.md` (new entry added)
- Updated: 5 evaluator prompt files (absolute template-path references)

### Re-Review Decision

**Skip Phase 5 re-review; close the phase.**

All four Medium findings were narrow and fixes localised. M1 is a single-row spec.md edit. M2 is a docker-compose addition + RunnerTest.php fixture-path rewrite, verified end-to-end by re-running the full PHPUnit suite from a recreated container. M3 is one new fixture case passing byte-identically across both runners. M4 subsumed by M2's docblock rewrite. Three Low findings are documentation-only (L1, L3) or deferred (L2 → Phase 6 carry-forward).

All validations green: 32/32 Vitest, 404/404 free PHPUnit, 182/182 premium PHPUnit, zero type-check / lint warnings. The bind-mount + canonical-fixture topology is structurally simpler than the prior mirror setup. Spec.md A4 row is now Confirmed with full citation. Docblocks are consistent with code. Lesson + template catalogue updates strengthen Phase 6 prep.

Phase 5 is functionally complete with a clean audit trail. Phase 6 can build on a green baseline.
