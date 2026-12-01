# Generator Result — ar-3-1

## What was implemented

Four coordinated changes split the overloaded `sectionPath` typing into two distinctly-named
TypeScript types, brought the TS `PreviewFailure` interface into key-set parity with the PHP
preview response, and added a populated-path parity case driven through both the Vitest and
PHPUnit runners.

**Two distinctly-named types (Step 1).** Both new aliases live in `src/types/index.ts` beside
`Path` (chosen for discoverability — a reader scanning the addressing-scheme section sees all three
path semantics together with contrasting docblocks). Both are structurally `(string | number)[]`,
confirmed against the live code; no branded/nominal-typing machinery was added (that would be
`premature-abstraction` — the spec asks for naming clarity, not non-assignability enforcement):

- **`SectionFailurePath`** (type-1, human-readable section identification, `[sectionHandle,
  sectionId]`). Replaced the generic `Path` at all four type-1 sites:
  - `src/lib/migrations/failures.ts` — `MigrationFailure.sectionPath` (import swapped `Path` →
    `SectionFailurePath`).
  - `src/lib/migrations/runner.ts` — the `migrateAfterReconcile(..., sectionPath = [])` param
    (import keeps `Path` for this file's field-address traversal helpers AND adds
    `SectionFailurePath` for the param only).
  - `src/lib/migrations/migrateSections.ts` — the `const sectionPath = [handle, id]` breadcrumb
    (import dropped `Path`, added `SectionFailurePath`; `Path` had no other use in this file).
  - `src/hooks/useMigrationFailureDrain.ts` — the toast drain consumes `failure.sectionPath`
    transitively via `MigrationFailure`; no annotation existed to change, so it now reads the
    `SectionFailurePath`-typed field with no edit needed.

- **`SectionDescentPath`** (type-2, machine-addressable per-instance descent breadcrumb). Replaced
  the inline `Array<string | number>` at `PreviewFailure.sectionPath`
  (`src/admin/mass-migration/MassMigrationPage.tsx`), with a `import type { SectionDescentPath }`
  added.

**`PreviewFailure` mirrors the PHP key set (Step 3).** The PHP failure-builder in
`RestController.php` (lines ~1817-1823) `array_merge`s `postId`/`postTitle`/`editUrl`/`sectionPath`
onto each failure; the full emitted key set is `sectionPath`, `rule`, `reason`, `postId`,
`postTitle`, `editUrl`. TS `PreviewFailure` declared only the first three. Added `postId: number`,
`postTitle: string`, `editUrl: string`, matching the sibling `PendingChange` field types in the
same file (confirmed verbatim).

**Populated parity case + PHP-runner param mirror (Step 4).**
- PHP `Runner::migrateAfterReconcile` gained an `array $sectionPath = []` 5th parameter, emitted as
  `'sectionPath' => $sectionPath` at both failure-append sites (was hardcoded `[]`). No other
  runner behaviour changed.
- Both test harnesses thread `input.sectionPath ?? []` as the 5th argument
  (`runner.test.ts`: `testCase.input.sectionPath ?? []`; `RunnerTest.php`:
  `$case['input']['sectionPath'] ?? []`). Existing cases omit `input.sectionPath` so they default
  to `[]` and stayed green (verified: TS 38 tests pass, PHP parity 19 data sets pass).
- One populated case added to `parity-cases.json` — **`case 15`** with
  `input.sectionPath = ["hero", "hero-1"]` and a target-missing rule (`{ from: "heading", to:
  "ghost" }`, destination absent from fieldConfigs). `expected.failures[0].sectionPath` mirrors
  `["hero", "hero-1"]` verbatim, with keys authored in PHP-emission order (`sectionPath`, `rule`,
  `reason`; `rule` with `from` before `to`) so PHP `assertSame` accepts it.
- The `_meta` block documents the optional `input.sectionPath` 5th-arg mechanism in a new
  `input_section_path_note` line. The canonical pin sentence was preserved verbatim at all three
  locations (untouched).

## Files changed

- `/data/projects/wp-component-editor/src/types/index.ts` — Added `SectionFailurePath` and
  `SectionDescentPath` type aliases with contrasting docblocks beside `Path`; added a NOTE to the
  `Path` docblock pointing at the two new aliases.
- `/data/projects/wp-component-editor/src/lib/migrations/failures.ts` — `MigrationFailure.sectionPath`
  now `SectionFailurePath`; import swapped.
- `/data/projects/wp-component-editor/src/lib/migrations/runner.ts` — `migrateAfterReconcile`
  `sectionPath` param now `SectionFailurePath`; import adds `SectionFailurePath` (keeps `Path` for
  field-address helpers).
- `/data/projects/wp-component-editor/src/lib/migrations/migrateSections.ts` — breadcrumb const now
  `SectionFailurePath`; import drops `Path`, adds `SectionFailurePath`.
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` —
  `PreviewFailure.sectionPath` now `SectionDescentPath`; added `postId`/`postTitle`/`editUrl`;
  added `import type { SectionDescentPath }`.
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.test.tsx` — added
  the three new required `PreviewFailure` fields to the `PREVIEW_RESPONSE_WITH_FAILURES` fixture
  (in-scope contract-shift fixup; see Deviations).
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`
  — added `array $sectionPath = []` param; emits `'sectionPath' => $sectionPath` at both
  failure-append sites (was `[]`).
- `/data/projects/wp-component-editor/src/lib/migrations/runner.test.ts` — `FixtureCase.input`
  gained optional `sectionPath`; the `it.each` call passes `testCase.input.sectionPath ?? []` as
  the 5th arg.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`
  — `test_fixture_case_parity` passes `$case['input']['sectionPath'] ?? []` as the 5th arg.
- `/data/projects/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — added
  `_meta.input_section_path_note`; appended `case 15` (populated `["hero", "hero-1"]` →
  target-missing).

## The "what stays" set (field-address `Path` consumers left untouched)

`Path` (`src/types/index.ts`) is unchanged — not renamed, not removed. Of its 21 importers, ONLY
the three migration failure-shape files (`failures.ts`, `migrateSections.ts`, `runner.ts`'s
`sectionPath` param) were touched, and `runner.ts`/`failures.ts`/`migrateSections.ts` retain their
field-address `Path` use where applicable (`runner.ts` keeps `Path` imported for its
`resolveFieldConfig`/`getAtPath`/`setAtPath`/`deleteAtPath` traversal helpers). Every other `Path`
consumer was left exactly as-is: `AddComponentButton.tsx`, `ComponentBody.tsx`, `ComponentCard.tsx`,
`ComponentList.tsx`, `InsertionPoint.tsx`, `TopLevelFields.tsx`, `fields/FieldRenderer.tsx`,
`fields/types.ts`, `contexts/ConfigContext.tsx`, `contexts/EditorStateContext.tsx`,
`contexts/ValidationContext.tsx`, `hooks/__tests__/useFieldVisibility.test.tsx`,
`hooks/useChildrenFieldValue.test.tsx`, `hooks/useChildrenFieldValue.ts`,
`hooks/useFieldVisibility.ts`, `hooks/useGlobalSectionOrphanReconciliation.ts`,
`lib/migrations/pathOptions.ts`, `lib/migrations/path.ts`.

Sweep confirmation: the only remaining `sectionPath: Path` match after the rename is
`useFieldVisibility.ts:14` — verified this is a field-address tree path
(`sectionPath.join('.')` builds a `sectionKey`; `[...sectionPath, watchField]` addresses a sibling
field), NOT a migration-failure attribution. It is correctly in the "what stays" set; the variable
name `sectionPath` is coincidental.

## Validation gates (all green)

- `npm run type-check` — clean (after the in-scope test-fixture fix below).
- `npm run lint` — clean.
- `npm run test -- src/lib/migrations/runner.test.ts` — 38 passed (includes new `case 15`).
- `npm run build` — built in ~3s, `massMigrationAdmin` bundle emitted.
- `make test` — free suite 462 tests (1 pre-existing skip), premium suite 255 tests; the
  `test_fixture_case_parity` data provider includes `case 15` under PHPUnit `assertSame`
  (order-sensitive), confirmed via `--filter test_fixture_case_parity --testdox` (19 data sets,
  95 assertions, OK).

## Deviations

1. **PHP-runner `$sectionPath` parameter addition** (`Runner.php`) — pre-approved by the prompt's
   "Expected deviation" section. Not in the plan's file list (the plan named `RestController.php`
   and `SectionDescent.php` but not `Runner.php`); required because the populated parity case cannot
   round-trip through PHPUnit without it. The plan explicitly predicted Phase 3 as the deviation
   source. Recorded as a genuine scope addition the plan anticipated (`pre_approved: true`).

2. **`MassMigrationPage.test.tsx` fixture fix** — adding the three new `PreviewFailure` fields
   (`postId`/`postTitle`/`editUrl`) to the `PREVIEW_RESPONSE_WITH_FAILURES` test fixture was forced
   by extending the interface (type-check error TS2739). This is in-scope consumer-side cleanup of
   the contract shift (`refactors-replace` cross-task contract-shift sub-clause) and a
   `test-failures-never-out-of-scope` obligation — a red type-check is not a pass-eligible state.
   No other `PreviewFailure` construction exists in the codebase (swept: only `types/index.ts`
   docblock reference, `MassMigrationPage.tsx` definition, and this test fixture).

No other consumer required updating. No save-round-trip against a shipped fixture was introduced.

## Coordination notes

None. This task touches no sibling task's deliverable; `ar-3-review` is the only dependent.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5) — the load-bearing lesson for this task. Applied its
  sub-discipline 1 by reading the verbatim canonical anchors in `generator/canonical-sources.md`
  before editing, and re-verifying each against the live file (no drift found). Applied
  sub-discipline 3 (strictest-comparator authoring) by ordering `case 15`'s
  `expected.failures[0]` keys as `sectionPath`/`rule`/`reason` and the `rule` object as
  `from`/`to` to satisfy PHP `assertSame` — then ran BOTH runners during authoring (TS `toEqual`
  is order-insensitive and would have masked an order error; PHP `assertSame` confirmed the order).
  The walker-symmetry sub-clause: confirmed TS and PHP still agree on the failure shape after the
  PHP `$sectionPath` mirror; `case 15` exercises the type-1 path through both runners directly.
  Concrete artefact: `parity-cases.json` `case 15` + the green `--filter test_fixture_case_parity`
  PHPUnit run.

- **`refactors-replace`** (weight 4) — replaced the overloaded `Path`/inline-`Array<string |
  number>` usage at the failure-shape sites rather than leaving both names carrying the failure
  semantic; ran the verification sweep (`rg "sectionPath:\s*Path"`) confirming zero failure-shape
  sites still use generic `Path`. The cross-task contract-shift sub-clause drove the in-scope
  `MassMigrationPage.test.tsx` fixture cleanup (the consumer-side scaffolding of the extended
  `PreviewFailure` contract). Concrete artefact: the post-rename sweep output (only
  `useFieldVisibility.ts` field-address match remains).

- **`handoff-runtime-read`** (weight 5) — located every surface by named identifier against the
  live files, not by the line numbers quoted in `canonical-sources.md`. This mattered: the prompt
  quoted `Runner.php:87` for the failure-append site and `~125`/`~134` for the emit lines; the live
  signature and emit sites were located by identifier (`migrateAfterReconcile`, the two `$failures[]`
  appends) and matched. Concrete artefact: the `Runner.php` edits landed on the live
  `'sectionPath' => []` literals, not on stale line numbers.

- **`fixture-isolation-for-round-trip-tests`** (weight 5) — extended `parity-cases.json` directly as
  the purpose-built cross-runner test bed (`_meta` + `cases`); did NOT introduce any save-round-trip
  against a shipped YAML fixture, and did not point any round-trip at a shipped fixture. The new
  `case 15` is a transform-only fixture case, consistent with the existing 14 cases. Concrete
  artefact: `case 15` is a pure `migrateAfterReconcile` input/expected pair with no save path.
