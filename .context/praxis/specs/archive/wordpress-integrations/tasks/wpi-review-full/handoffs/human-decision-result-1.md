# Human Decision — wpi-review-full (Full-Spec Review)

Date: 2026-05-25
Reviewer: tomh

## Decision 1: Code Findings

**Verdict**: APPROVE

No code changes needed. All Medium findings (M1–M5) explicitly skipped per human decision:
- M1 (missing lesson registration) — skip code-fix; addressed via Decision 2 (lesson registration is a metadata edit, not a code-fix).
- M2 (spec.md Phase 5 LinkField unsurfaced) — skip.
- M3 (spec.md Phase 6 wce_shortcode→wce_text drift) — skip.
- M4 (companion to M1, task-index reference) — skip.
- M5 (trust-model operator-facing docs) — skip.

All Low findings already closed or accepted out-of-scope. No carryforward action.

Rationale: human reviewed all five Mediums and judged them not worth fixing at closure. The documentation drifts (M2, M3, M5) are acceptable because the implementation is strictly better than the spec text; the spec history (combined with the per-task handoffs and per-phase reviews) preserves the audit trail.

## Decision 2: Lessons

**L1 — Register `feature-flag-constants-live-in-two-places`**: Approve

Apply as written: author detail file at `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` (weight 2, category architecture); append index entry; increment `total_lessons` from 59 to 60.

## Decision 3: Template Catalogue

All six recommendations approved as written:

- **T1**: Approve — register the missing lesson (overlaps with L1; same action).
- **T2**: Approve — mark static-context file:line citations as "approximate, verify at runtime" in generator templates.
- **T3**: Approve — document `react-component.md` use for non-JSX TS modules in `composition-diagram.md`.
- **T4**: Approve — add build-profile-vs-spec parity check at task-creation time (`create-tasks/SKILL.md`).
- **T5**: Approve — TanStack Query `staleTime` guidance for finite-list hooks in `generator/general.md`.
- **T6**: Approve — runtime-verification preference over confident WP-core behaviour assertions in predecessor-output briefings.

## Routing

- Decision 1 (APPROVE) → no code review-fix.
- Decision 2 (L1 Approve) + Decision 3 (T1–T6 Approve) → review-fix step runs to apply lesson registration + template catalogue edits inline.

After review-fix, documentation step computes `next_task` (expected to land on `wpi-final`).
