# Documentation Result — ar-3-1

## Overview

ar-3-1 completed as a passing implementation with one pre-approved expected deviation. The generator delivered a coordinated four-part type-hygiene refactor covering two distinctly-named TypeScript types, PreviewFailure interface parity, a PHP-runner parameter addition, and a populated parity case driven through both test harnesses. The evaluator validated all checks (type-check, lint, test, build, php-test) as passing, with the Cross-Source Parity Audit confirming key-set mirror and order-sensitive fixture authoring. The documentation step recorded the session, updated progress and task indexes, and populated the deviation table with the pre-approved Runner.php parameter addition.

## Session File

`.context/praxis/specs/audit-remediation/progress/session-006.md`

Session number: **6** (zero-padded)

Timestamp: `2026-06-30T00:00:00Z`

## Task Status Update

### Status Transition

- **From**: pending
- **To**: passed
- **Failure count**: 0 (unchanged; task passed on first iteration)
- **Last failure reason**: "" (empty; task passed)

### Top-Level Index Fields Updated

- **current_phase**: Updated from 2 → 3 (ar-3-1 is phase 3; phase advancement confirmed)
- **next_task**: Updated from ar-3-1 → ar-3-review (ar-3-1 now passed; ar-3-review is the next pending task with satisfied dependencies)

## Deviations Recorded

**1 deviation recorded at task level.**

- **Description**: PHP-runner $sectionPath parameter addition (Runner.php) — pre-approved expected deviation. Not in plan's file list; required for populated parity case to round-trip through PHPUnit assertSame.
- **Type** (informal): technical_constraint + scope_expansion (the populated parity case requires parameter threading; the parameter signature is not a runtime discovery but a structural requirement for cross-runner parity)
- **Pre-approved**: `true` — explicitly named in the prompt's Expected Deviation section and anticipated in the plan's narrative ("Phase 3 would surface a consumer the exploration did not surface")
- **Budget-counted**: `false` — pre-approved planner divergence; does not increment meta.deviation_tracking.current_count
- **Rationale**: The plan predicted Phase 3 as the deviation source and named Runner.php as a likely discovery. The populated case (case 15) exercises the [handle, id] path through both runners; the PHP runner's signature must accept $sectionPath to thread it to failure-append sites. This is not a runtime divergence but a planner-anticipated scope item.

### Meta-Level Deviation Tracking

- **current_count**: Remains **0** (the recorded deviation is pre_approved: true, budget_counted: false, so it does not increment)
- **tasks_with_deviations**: Remains `[]` (unchanged; ar-3-1 has a pre-approved uncounted deviation)

### Mechanical Verification

Ran `rg '^\s*deviations: \[\]' tasks/index.yaml` and confirmed ar-3-1 is NOT in the output. The task-level `deviations` array is populated with the canonical shape (description, pre_approved, budget_counted, rationale).

Walked the generator's "Deviations" section against the task-level deviations array:
- D1 (PHP-runner $sectionPath parameter addition) → Recorded in task entry with pre_approved: true, budget_counted: false, and full rationale block ✓

All deviations reported in generator handoff have corresponding task-level entries.

## Assumption Validation Log Audit

**No AVL rows in scope for Phase 3.**

The spec's Assumption Validation Log has four rows (A1–A4). Phase 3 (ar-3-1) does not advance any:

1. **A1** (Type-only exports over-scoped) — Validated in Phase 5 (ar-5-1)
2. **A2** (Dead artefacts remain) — Validated in Phase 5 (ar-5-1)
3. **A3** (Error surfacing inconsistent across layers) — Already validated in Phase 2 (ar-2-1 reality-tested; ar-2-review confirmed)
4. **A4** (Scheduling: Phase 3 after Phase 2, Phase 5 optional) — Planner scheduling assumption; not a runtime validation

**Disposition**: All AVL rows remain unchanged. This mirrors the Phase 1 situation (ar-1-1 / ar-1-review also had no rows in scope). No AVL advancement required.

## Diagrams

**Task's diagrams array**: empty

**Disposition**: Task's diagram list is empty. Skip diagram evaluation. The plan's Diagram Impact section confirmed no diagram is affected by Phase 3 type-hygiene changes (the one diagram touched, overall-architecture.md, concerns ShortcodeField/useRegisteredShortcodes registry membership, which Phase 3 does not touch).

## Commit Message

```
[ar-3-1]: refactor - two types + PreviewFailure parity + param mirror

Coordinated four-part type-hygiene refactor splitting overloaded sectionPath
into SectionFailurePath (type-1, [handle, id] identification) and
SectionDescentPath (type-2, machine descent breadcrumb), bringing TS
PreviewFailure into key-set parity with PHP (added postId/postTitle/editUrl),
mirroring the populated [handle, id] path through both runners (PHP-runner
gained $sectionPath parameter), and authoring case 15 in the cross-runner
parity fixture with target-missing failure validation.

All validations pass: type-check clean, lint clean, 38 TS tests + case 15
populated case + 255 PHP tests + parity 19 data sets under PHPUnit assertSame
(order-sensitive). The PHP-runner parameter addition (pre-approved expected
deviation) is structurally required for the populated parity case to round-trip
through the test harnesses; the plan explicitly predicted Phase 3 would surface
"a consumer the exploration did not surface."

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Lessons Applied (Audit Trail)

The session records seven lessons applied (four prescribed + three universal):

1. **`cross-source-schema-parity`** (prescribed, weight 5) — Canonical anchor verification + strictest-comparator authoring (TS case 15 key order matches PHP assertSame requirement) + walker symmetry confirmation (both runners agree on failure shape post-param-mirror)
2. **`refactors-replace`** (prescribed, weight 4) — Replaced overloaded Path/inline usage at failure-shape sites; post-rename sweep verified only field-address tree paths remain
3. **`handoff-runtime-read`** (prescribed, weight 5) — Located surfaces by identifier against live code, not line numbers; Runner.php signature and emit sites matched expected
4. **`fixture-isolation-for-round-trip-tests`** (prescribed, weight 5) — Extended parity-cases.json directly; no save-round-trip against shipped fixtures
5. **`test-failures-never-out-of-scope`** (universal, weight 5) — In-scope fixture cleanup (MassMigrationPage.test.tsx) driven by TS2739 contract-shift error; not gold-plating
6. **`fix-all-errors`** (universal, weight 5) — All validation gates passed green; no baseline failures carried through
7. **`agent-git-discipline`** (universal, weight 5) — Diff shows 11 files changed, scoped to implementation/test/fixture updates; no extraneous edits

## Phase Completion

**Phase 3 completion status**: In progress (1 of 2 phase-3 tasks passed)

- ar-3-1: passed ✓
- ar-3-review: pending (depends on ar-3-1, now satisfied)

No phase completion at this stage. Phase 3 will be complete after ar-3-review passes.

## Follow-On Work

- **Next task**: ar-3-review (Phase 3 review — depends on ar-3-1 now passed)
- **Phase sequencing**: Phase 3 will advance to Phase 4 after ar-3-review completes
- **No carry-forwards**: All ar-3-1 deliverables are contained; no assumptions or findings require pre-seeding into Phase 4

## Cross-Language Deviation Shapes

The populated parity case (case 15) exercises the canonical **Key-order semantics across strict-vs-loose comparators** shape (deviation template shape 4):

- PHP `assertSame` compares in insertion order
- TS `toEqual` compares order-insensitively
- `case 15`'s `expected.failures[0]` was authored with key order matching PHP emission order (sectionPath, rule, reason; rule.from before rule.to)
- The TS test passed on iter-1 (permissive); the PHP test verified order under assertSame on iter-1 (strict)
- Concrete validation: green PHPUnit run with `--filter test_fixture_case_parity` enumerating 15 cases

This represents the correct deviation discipline per the `cross-source-schema-parity` lesson: author under the strictest comparator first, let the permissive comparators pass. The populated case is a validating signal that the cross-runner contract is sound.

## Orchestrator Intent Received

```yaml
task_status_intent:
  status: passed
  failure_count: 0
  reason: ""
```

Intent honored: ar-3-1 marked as passed with failure_count: 0 and no failure reason.

---
