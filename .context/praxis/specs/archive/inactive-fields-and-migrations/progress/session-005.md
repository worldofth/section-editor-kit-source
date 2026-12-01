# Session 005 — Phase 1 Review (ifm-1-review)

**Date**: 2026-05-14
**Task**: ifm-1-review (Phase 1 review)
**Status**: passed (REQUEST_CHANGES with successful remediation)

## Summary

Phase 1 completed with a REQUEST_CHANGES verdict followed by successful remediation of two medium-severity findings (M1 documentation hazard, M2 wrapper-shape edge case) and four template catalogue recommendations. All validation gates pass. The Phase 1 foundation (MigrationRule type, handle-pattern constraint, regenerated schemas, path utility pair, top-level lostValues persistence, PHP transformer round-trip + conflict validation) is ready for Phase 2.

## Review Findings

### Critical (0)

None.

### High (0)

None.

### Medium (2)

**M1 — Outdated transformer-asymmetry premise in ifm-1-4 manifest and review prompt Focus 5**

Status: FIXED. The review noted that the ifm-1-4 manifest and the review prompt's Focus 5 encoded the false premise that "transformValidationToEditor does NOT exist", contradicting the actual codebase where `ConfigTransformer.php:879` already implements the symmetric pair. This was a documentation hazard that could mislead future task authors. The fix replaced the outdated claim with the accurate symmetric-pair description and added a historical note instructing readers to verify codebase facts at runtime.

**M2 — Wrapper-shape detection silent edge case in main.tsx**

Status: FIXED. The review flagged a potential misclassification of legacy flat payloads where a user-named field happens to be called `values` and contains an object. The wrapper-shape detector (`'values' in parsed && parsed.values is object`) would treat this as the new wrapper format, discarding the top-level fields. The fix hardened the discriminator to require EXACTLY two top-level keys (`values` and `lostValues`), both non-null non-array objects. This raises the collision threshold from one field name to two, and is symmetric with how the serializer emits the wrapper shape. A regression test pins the exact failure case: a legacy flat payload with a user-named `values` tabs field (containing min/max/avg) alongside a `title` field now survives intact.

### Low (4)

**L1 — Defensive `delete` arm in transformMigrationsToConfig**

Status: ACCEPTED AS-IS. The human approved this finding as acceptable — the permissive `delete` values (true | 'true' | 1) are defensive dead code since the schema rejects non-bool `delete` values upstream.

**L2 — String(segment) UB in pathToDotted**

Status: ACCEPTED AS-IS. The human approved — no current call-site produces `undefined`/`NaN`, so the undefined-behavior risk is moot.

**L3 — Undeclared Node version requirement on lint-handle-pattern.js**

Status: ACCEPTED AS-IS. The human approved — Node 24+ is the project floor, so the `node:fs/promises glob` requirement is implicit.

**L4 — lint-handle-pattern.js not wired to npm**

Status: ACCEPTED AS-IS. The human approved — the script is one-shot; ongoing enforcement is via `lint:config` and the regenerated schemas, which are sufficient.

## Human Decisions

**Decision 1 (Code Findings)**: REQUEST_CHANGES — fix M1 and M2; accept L1–L4 as-is.

**Decision 2 (Lesson Recommendations)**: No lesson recommendations — the review surfaced no new patterns beyond the existing 46-lesson corpus.

**Decision 3 (Template Catalogue)**: Approve all five recommendations:
- T1: Add PHPUnit dot-progress note to evaluator template
- T2: Add Docker-preflight step to PHP-validated task templates
- T3: Correct the M1 documentation hazard (overlaps with M1 fix; fixes the review template so the hazard does not recur)
- T4: Add component-tree walk discipline to react-component generator template
- T5: Add "codebase-facts must be runtime-verified" reminder to prompt-authoring template

## Remediation Applied

The review-fix step applied all approved changes inline (below the 5-file code threshold, no architectural changes, no test rewriting beyond one regression test).

### Code Changes (M1 and M2)

**M1 — ifm-1-4 manifest customization entry** (`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-1-4/manifest.yaml`):

Replaced the outdated asymmetry claim with the actual symmetric-pair description. Added a historical note instructing readers: "Codebase-fact claims in prompts must be verified against HEAD at dispatch time; do not trust authoring-time assumptions."

**M1 — Review prompt Focus 5** (`.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-1-review/review/prompt.md`):

Retitled from "Asymmetric transformer pattern adherence" to "Symmetric transformer pattern adherence". Re-anchored the reference to `ConfigTransformer.php:879` with an instruction to re-verify against HEAD. Added a historical note pointing to the M1 finding and the `handoff-runtime-read` lesson.

**M2 — Wrapper-shape discriminator** (`src/main.tsx`, `src/components/HiddenInput.tsx`, `src/lib/sectionsDataLayer.test.ts`):

Replaced the loose `'values' in parsed && parsed.values is object` check with a robust two-key discriminator: the wrapper shape requires EXACTLY two top-level keys (`values` and `lostValues`), both non-null non-array objects. Any other shape (extra keys, missing `lostValues`, non-object values) falls through to the legacy flat path. Mirrored the same discriminator in `HiddenInput.tsx`'s dev-mode previous-snapshot parsing for parity.

Added a regression test pinning the failure case: a legacy flat payload with a user-named `values` tabs field (containing min/max/avg sub-fields) alongside a `title` field is NOT misclassified — both top-level keys survive intact.

### Template Catalogue Changes (T1–T5)

**T1 — evaluator/prompt.md**: Added "PHPUnit Dot-Progress vs Named-Test Verification" and "Docker Preflight (PHP-Validated Tasks)" subsections under Phase 1 (Mechanical Checks). Codifies that PHPUnit's default dot output does not print class names, so an empty grep is NOT evidence of skipping; confirm via `--testdox` or `--list-tests`. Also establishes that PHP-validated tasks must run `make up && make isAccessible` before test gates.

**T2 — evaluator/prompt.md** (same file as T1): See T1 above.

**T3 — ifm-1-4/manifest.yaml and ifm-1-review/review/prompt.md** (same as M1 above): Documentation hazard fix so future task authors do not form an incorrect mental model.

**T4 — generator/react-component.md**: Added "Walk the actual component tree before threading props" directive. When a task brief names a prop chain, the generator must walk each parent's JSX to confirm the real child rather than trusting the brief's endpoints. Cites ifm-1-3's App.tsx 4th-file intermediary as the canonical failure shape.

**T5 — task.md**: Added "Authoring discipline: codebase facts must be runtime-verified" section. Codifies that codebase-fact claims in prompts ("X exists / does not exist", "Y is at lines N-M", "the pattern at Z is symmetric / asymmetric") are hypotheses at authoring time, not facts at dispatch time. Names the four authoring checks: verify-at-authoring, structural-anchor over bare-line-number, instruct-runtime-verify, double-check "does NOT exist" claims. References the `handoff-runtime-read` lesson.

### Composition-Diagram Sync

Updated `.context/praxis/templates/composition-diagram.md` in three places to reflect the template changes:

1. Added a sentence about the new "walk the actual component tree before threading props" directive in the `generator/react-component.md` subsection.
2. Added bullets about the new "Docker Preflight" and "PHPUnit Dot-Progress" subsections in the `evaluator/prompt.md` subsection.
3. Added a new "Codebase-facts-in-prompts discipline (cross-cutting authoring rule)" subsection naming `task.md` as the canonical surface. References the `handoff-runtime-read` lesson and ifm-1-4's reflection.

### No Lesson Changes

Per Decision 2, the review surfaced no new lessons and the human approved no lesson weight changes. No lesson edits were applied.

## Validation Results

All validation gates passed after the review-fix wave:

| Check | Status | Notes |
|---|---|---|
| `npm run type-check` | PASS | `tsc -b --noEmit` exit 0 |
| `npm run lint` | PASS | `eslint .` exit 0 |
| `npx vitest run src/lib/sectionsDataLayer.test.ts src/components/HiddenInput.test.tsx` | PASS | 2 test files, 173 tests (159 in sectionsDataLayer + 14 in HiddenInput); new regression test passes |
| `npm run test` (full suite) | PASS | 113 test files, 1794/1794 tests (baseline 1793; +1 for new regression test); 19.59s wall-clock |

Validation gates outside the scope of the fix were not re-run (`npm run build`, `make test`, `npm run lint:config` — none of the touched files affect those gates).

## Diagram Evaluation

The review-fix step touched template files and two code files that affect reactive data flow but not architectural diagrams. The diagrams evaluated by ifm-1-3's documentation step (`architecture/reconciliation-flow.md` and `architecture/crud-operations.md`) remain current — no structural changes to wrapper shape detection warrant diagram updates. The wrapper-shape discriminator hardening is internal to `main.tsx` and does not shift the high-level reconciliation flow. Diagrams reviewed, no changes needed.

## Assumption Validation Log

**A1 (Handle pattern does not break existing configs)**: Status remains **Confirmed** per ifm-1-1's evidence (50 files, 974 handles, zero violations).

**A6 (TS/PHP runner parity reduces to three contracts)**: Status remains **Pending (partially validated)**. ifm-1-4 completed the PHP-side rule-shape round-trip. The wrapper-shape fix is a data-layer refinement that does not affect the migration rule shape or path resolution; assumption validation is pending Phase 5's fixture-driven parity tests.

## Deferrals

No findings were deferred. L1–L4 were accepted as-is per the human's explicit decision; they are not deferred to future phases.

## Follow-on Tasks Suggested

The review-fix handoff recommended a Phase 1 re-review pass to verify:

- Confirm the ifm-1-4 manifest customisation no longer encodes the outdated asymmetry premise.
- Confirm the Focus 5 wording in the review prompt is corrected.
- Confirm the M2 wrapper-shape discriminator change is structurally sound (exactly-two-keys rule) and the new regression test pins the user-named-`values` failure case.
- Confirm the four template files received the approved updates and the composition-diagram sync is complete.

This re-review is incorporated into the `/work-next` flow as a follow-on action.

## Lessons Applied

No lessons were applied by the review-fix step (Decision 2 specified no lesson recommendations). However, the M1 and M2 remediation cited and reinforced two existing lessons:

- **handoff-runtime-read** (weight 5): Applied via the M1 documentation fix and the codebase-facts-in-prompts discipline added to T5. The lesson's core principle — verify codebase facts at dispatch time, not authoring time — is now explicitly encoded in the template.
- **out-of-scope-validation** (weight 5): Reinforced by the L1–L4 acceptance decision — all four are defensive patterns that fall outside the current scope and are correctly deferred to future phases or validation cycles.

## Phase Completion

All Phase 1 tasks now have `status: passed`:
- ifm-1-1: passed
- ifm-1-2: passed
- ifm-1-3: passed
- ifm-1-4: passed
- ifm-1-review: passed (this task)

Phase 1 is complete. Phase 2's first task (ifm-2-1, "InactiveFieldsPanel surface") depends only on ifm-1-3 (passed), so ifm-2-1 is ready to execute. The current_phase advances to 2 and next_task becomes ifm-2-1.
