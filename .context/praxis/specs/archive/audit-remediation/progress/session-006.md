## Session 6 - 2026-06-30T00:00:00Z DEVIATION SESSION

### Task: ar-3-1 - Two distinctly-named sectionPath types + PreviewFailure fields + populated parity case (TS+PHP)

**Status**: passed
**Complexity**: 4hr

### What was done

The generator completed a coordinated four-part type-hygiene refactor:

1. **Two distinctly-named TypeScript types** (`SectionFailurePath` and `SectionDescentPath`) split the overloaded `sectionPath` semantic in `src/types/index.ts`. Both are structurally `(string | number)[]` with contrasting docblocks for discoverability. `SectionFailurePath` replaced `Path` at four type-1 failure-attribution sites: `MigrationFailure.sectionPath`, the `migrateAfterReconcile` param, the breadcrumb const in `migrateSections.ts`, and transitively in the toast drain. `SectionDescentPath` replaced the inline array at `PreviewFailure.sectionPath` in the mass-migration preview page.

2. **PreviewFailure interface parity** — Added `postId: number`, `postTitle: string`, and `editUrl: string` to the TS `PreviewFailure` interface in `MassMigrationPage.tsx` to mirror the full key set emitted by the PHP `RestController.php` failure builder (which already had these fields). Confirmed the types match sibling `PendingChange` field types verbatim.

3. **PHP-runner `$sectionPath` parameter** — Added an `array $sectionPath = []` 5th parameter to `Runner::migrateAfterReconcile` in PHP and mirrored it at both failure-append sites (was hardcoded `[]`). This is the pre-approved expected deviation — required for the populated parity case to round-trip through PHPUnit `assertSame` (order-sensitive comparison).

4. **Populated parity case + harness threading** — Added case 15 to `parity-cases.json` with `input.sectionPath = ["hero", "hero-1"]` (handle+id breadcrumb) driving a target-missing failure. Both harnesses thread `testCase.input.sectionPath ?? []` (TS) and `$case['input']['sectionPath'] ?? []` (PHP) as the 5th arg; existing cases omit the input key and default to `[]` (all stayed green).

5. **In-scope consumer fix** — Updated the `PREVIEW_RESPONSE_WITH_FAILURES` test fixture in `MassMigrationPage.test.tsx` to include the three new `PreviewFailure` fields, forced by the interface extension (TS2739). This is a contract-shift cleanup and a `test-failures-never-out-of-scope` obligation.

All validations passed green: type-check (clean after fixture fix), lint (clean), TS test suite (38 tests passed, including the populated case 15), build (3.02s), PHP parity (19 data sets under PHPUnit `assertSame` with new case 15), premium suite (255 tests OK).

### Deviations from Plan

**Expected approach:**
The plan named `RestController.php` and `SectionDescent.php` as the only PHP files that would change, focusing on the type naming in TS and the `PreviewFailure` mirror.

**Reality required:**
The PHP `Runner.php` file gained the `$sectionPath` parameter addition — not named in the plan's file list. This deviation is required structurally: the populated parity case cannot round-trip through the PHP runner without the param signature matching the TS harness thread.

**Why the deviation:**
The plan explicitly predicted Phase 3 as "the single most likely deviation source" in the prompt's Expected Deviation section, and named `Runner.php` as a "consumer the exploration did not surface." The populated case in step 4 exercises the type-1 `[handle, id]` path through both runners; the PHP runner must accept the parameter to thread it to the failure-append sites. Without the param, the PHP runner's signature would not match the TS call, and `case 15` would fail during PHPUnit data-provider assertion.

**What assumption was wrong:**
The plan's file-list assumption was incomplete — it did not account for the full set of consumers the populated parity case would touch. The term "populated case" in the spec meant an input with the `sectionPath` field set; the plan did not fully model what this meant for the PHP side's parameter threading until the case was authored.

**What this teaches us:**
Cross-language refactors with populated parity cases require end-to-end contract synchronization at the harness level, not just type naming. A "populated case" that exercises a field across both runners exposes any consumer not on the file list if the runners' calls do not match. This is a validation signal that worked correctly — the deviation was caught during authoring, not during review.

**Impact on remaining tasks:**
None — `ar-3-review` is the only dependent, and it validates the populated parity contract is sound.

### Disposition Shifts

**Reinforced patterns:**
- **Cross-source schema parity under N-source strict comparators** — The populated case was authored against PHP `assertSame` (order-sensitive), which exposed key-order requirements the TS `toEqual` would have masked. The lesson `cross-source-schema-parity` disciplines this: auth under the strictest comparator first, let the permissive ones pass.
- **Refactor replacement over co-existence** — The two new types fully replaced the overloaded `Path` at failure-shape sites; the "what stays" set (field-address Path consumers) was untouched. This follows the `refactors-replace` lesson: do not leave old patterns carrying new semantics.
- **Handoff-runtime-read discipline** — The Python runner surfaces were located by named identifier (`migrateAfterReconcile`, the two `$failures[]` appends) against live code, not by line numbers. The canonical prompt quoted `Runner.php:87` and `~125`/`~134`; the live code had the functions exactly where expected, confirming the discipline.

**Challenged patterns:**
None.

**New patterns emerged:**
The "populated parity case" pattern revealed that file-list predictions alone do not fully capture scope when the case touches new parameter threads. The plan named the expected deviation but did not list the file — a structural gap. Lesson for Phase 4+: when a parity case is marked "populated," the scope audit must include a parameter-threading walk across both runners, not just the type-name sites.

### Validations

- **Type-check**: PASS — clean after in-scope fixture fix
- **Lint**: PASS — clean
- **Test (TS)**: PASS — 38 tests passed (includes new case 15 exercised directly)
- **Build**: PASS — built in 3.02s
- **PHP-test**: PASS — Free suite 462 tests OK, Premium suite 255 tests OK, parity data provider 15 cases including case 15 under PHPUnit assertSame

### Lessons Applied

- **`cross-source-schema-parity`** (weight 5) — Applied sub-discipline 1 (canonical anchors verification): read the `generator/canonical-sources.md` reference points for the restController and runner before authoring the param. Applied sub-discipline 3 (strictest-comparator authoring): authored `case 15` with key order matching PHP emission order (`sectionPath`, `rule`, `reason` with `rule.from` before `rule.to`), then verified both runners agreed. Both runners passed — the order-sensitive PHP `assertSame` confirmed the fixture structure was correct. Concrete artefact: `case 15` in `parity-cases.json` and the green PHPUnit `--filter test_fixture_case_parity` run with 19 data sets.

- **`refactors-replace`** (weight 4) — Replaced the overloaded `Path` and inline `Array<string | number>` usage at failure-shape sites rather than leaving both names carrying the semantic. Ran verification sweep (`rg "sectionPath:\s*Path"`) confirming the only residual match is `useFieldVisibility.ts:14`, a field-address tree path (sectionPath.join builds a sectionKey) — correctly in the "what stays" set. The cross-task contract-shift sub-clause drove the in-scope `MassMigrationPage.test.tsx` fixture cleanup. Concrete artefact: the post-rename sweep output.

- **`handoff-runtime-read`** (weight 5) — Located surfaces by named identifier against live files, not by line numbers. The prompt quoted `Runner.php:87` for the signature and `~125`/`~134` for the emit sites; verified the live `migrateAfterReconcile` function and the two `$failures[]` appends matched, landing the edits on the actual code. Concrete artefact: the Runner.php changes landed on the live failing append sites.

- **`fixture-isolation-for-round-trip-tests`** (weight 5) — Extended `parity-cases.json` directly as the cross-runner test bed; did not introduce a save-round-trip against a shipped fixture. `case 15` is a pure `migrateAfterReconcile` input/expected pair with no save path. Existing 14 cases stayed green (omitted `input.sectionPath`, defaulted to `[]`). Concrete artefact: case 15 in the fixture file.

- **`test-failures-never-out-of-scope`** (weight 5, universal) — The TS type-check error (TS2739) on the missing `PreviewFailure` fields forced an in-scope fixture cleanup in `MassMigrationPage.test.tsx`. The three new fields (`postId`, `postTitle`, `editUrl`) were added to the `PREVIEW_RESPONSE_WITH_FAILURES` test fixture. This is a contract-shift consequence, not gold-plating. Concrete artefact: the updated fixture in the test file.

- **`fix-all-errors`** (weight 5, universal) — All 38 TS test cases passed, all 255 PHP tests passed, type-check clean. No baseline failures carried through. Concrete artefact: the green validation runs.

- **`agent-git-discipline`** (weight 5, universal) — The diff shows 11 files changed (the 9 implementation files plus 2 test/fixture files). No extraneous edits, no deleted lines beyond the replacements. Git status shows only the named files, confirming scope adherence. Concrete artefact: git diff output.

### Assumptions Validated

**No AVL rows in scope for Phase 3.** The Assumption Validation Log has four rows (A1 through A4), but none is advanced by ar-3-1's type-hygiene work:
- A1 (Export over-scoping) and A2 (Dead artefacts) validate in Phase 5 (ar-5-1)
- A3 (Error surfacing consistency) was already reality-tested in Phase 2 (ar-2-1 / ar-2-review)
- A4 (Scheduling assumption) is a planner note, not a runtime validation

All AVL rows remain unchanged. This matches the Phase 1 situation (no rows in scope for ar-1-1 / ar-1-review).

### Next action

- `ar-3-review` is the next pending task (depends on ar-3-1, now passed)

---
