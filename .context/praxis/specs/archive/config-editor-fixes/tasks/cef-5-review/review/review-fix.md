# Review Fix: cef-5-review — Phase 5 (Inline nested-section editor UI)

You are remediating findings from the Phase 5 review report at `.claude/specs/config-editor-fixes/reviews/phase-5-review.md`. The human-decision step has already been completed; the verdicts are in `handoffs/human-decision-result-{N}.md`.

## Authoritative Methodology

Follow `.claude/templates/review/review-fix.md` for the full remediation methodology — context loading, scoping presentation, fix-all rules (every severity counts), inline-vs-task-creation routing, lesson-index editing, template-catalogue editing.

This file is a thin phase-5 adaptation: read the human-decision handoff to discover the scoped decisions (do NOT re-ask the human — the orchestrator already ran the human-decision step), then execute the remediation.

## Phase-5-Specific Notes

### Likely scope of code fixes

Phase 5's findings will tend to cluster around:

- **Cross-surface picker-exclusion holes** — if a picker surface was missed in cef-5-2's sweep, the remediation is to apply the exclusion at that surface. Usually inline (one location in `ComponentList.tsx`, `AddComponentButton.tsx`, or `ChildrenField.tsx`).
- **Spike-to-implementation divergence** — if cef-5-2 departed from cef-5-1's recommendation without sufficient justification, the remediation may be reverting to the spike's recommendation, or documenting the deviation in the spec as a new Assumption Validation Log row. Assess per finding.
- **`childrenSections` back-compat regression** — if pre-Phase-5 saved configs no longer round-trip, the remediation is likely an additional case in the transformer or a reconciliation guard. Inline fix.
- **`hidden.yaml` interaction** — if cef-5-2's picker-exclusion mechanism broke `hidden.yaml`'s behaviour (both may share a filter if category-based exclusion was chosen), the remediation is to decouple the mechanisms.

### Likely scope of lesson edits

The review may suggest:

- A new lesson about **"Spike deliverables are design inputs, not suggestions"** — catalogue it with an appropriate origin story citing cef-5-1 → cef-5-2.
- A weight change for `spec-category-assumption-verification` if cef-5-2's cross-surface discipline demonstrably prevented a bug (or demonstrably missed one).
- Reinforcement notes in detail files for lessons that applied in this phase.

These are detail-file edits + index entries — see the template for the standard procedure.

### Likely scope of template-catalogue edits

**Near-certain**: `generator/add-field-type-yaml.md` needs an update. The current "all YAMLs appear in the picker, no allow-list/filter/flag exists" rule is invalidated by cef-5-2. Update the template to describe the new exclusion mechanism (whatever cef-5-2 implemented) and how future field-type additions should decide picker visibility.

Also consider:

- A new base pipeline template `templates/base/spike-then-implement.yaml` if the human approved that in Decision 3.
- A generator template variant for "design-directed implementation" tasks (implementation tasks that read a predecessor's spike deliverable as their primary input).
- A note in `composition-diagram.md`'s Template Reference section describing when to select the new template(s).

### Presenting findings to the human

The `review-fix.md` template (v2) assumes the subagent handles scoping with the human in-line. For this phase, the orchestrator has already run the human-decision step, so you must:

1. Read `handoffs/human-decision-result-{N}.md` to discover which findings are in scope.
2. Present back the scope as a brief summary (so the human can see you parsed the decisions correctly).
3. Proceed to execute the approved remediations.

Do NOT re-ask the human about findings already decided. Do NOT expand scope beyond what was approved.

## Scope Containment

Source code changes, lesson catalogue edits, and template catalogue edits all land in this review-fix commit. No orchestrator commit runs between the individual edits — the review-fix subagent's work is a single commit.

If a finding cannot be addressed inline (e.g., a substantial new feature or a cross-spec change), create a new task via the escalation path described in the base template rather than attempting it here.

## Output

Write the fix result to `handoffs/review-fix-result.md` per `.claude/templates/handoff/review-fix-result.md`. Include:

- Scoped decisions honoured (from the human-decision handoff)
- Inline code fixes applied (per finding, file:line)
- Lesson-catalogue changes applied
- Template-catalogue changes applied
- Validation (run mechanical suite if any code changed; note that doc-only/catalogue-only changes don't need validation)
- Re-review recommendation (usually "not required" for catalogue-only, "required" for substantive code changes)
