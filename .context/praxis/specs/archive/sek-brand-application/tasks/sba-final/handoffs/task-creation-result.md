# Task Creation Result — sba-final

## Task overview

`sba-final` (phase 999, "Spec completion — remove from active, add to completed") is the terminal task of
the `sek-brand-application` spec. It is a standard task (generator → evaluator → documentation). Its single
dependency is `sba-review-full`; once the full-spec review passes, this task performs the spec-tracking
bookkeeping that closes the spec: remove `sek-brand-application` from `.context/praxis/specs/active.yaml`
(leaving the `marketing-framework` entry in place) and append a completed-spec entry to
`.context/praxis/specs/completed.yaml`. It fills the closure gap between "the work is reviewed and
approved" and "the spec is recorded as done" — the same admin step that closed `audit-remediation` and
every prior completed spec.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md`, the catalogue's default for surgical edits to canonical
short project files via its "static context declined for canonical project files" discipline — the exact
shape here (two small YAML index files read live at runtime, no frozen snapshot). The evaluator prompt
adapts `evaluator/prompt-markdown-only.md` rather than the standard `evaluator/prompt.md`, because the
deliverable is YAML-only with `validations: []`; that variant drops Phase 1 Mechanical Checks and makes
Structural Verification, Pattern-Parity, and Qualitative Review first-class. The documentation prompt
adapts `documentation/standard.md` (not the deviation variant) because the deliverable is fully specified
with no design latitude, and not `documentation/review.md` because this is a standard task.

The evaluator adaptation carries the task-specific structural checks on Phase S (sek-brand-application
absent from active.yaml AND marketing-framework surviving exactly once — a survivor check the ar-final
precedent did not need since its active.yaml emptied; present-exactly-once in completed.yaml with all
required fields and the in-place path; both files parse), a Phase P pattern-parity check against the
`audit-remediation` sibling entry (field set, key order, block-scalar style, in-place `path` convention), a
documented Phase Po skip (praxis-framework content), and a Phase Q faithfulness spot-check of the summary
against `reviews/full-spec-review.md`, `project-plan.md`, and the sba-5-review human-decision record.

## Validations rationale

`validations: []`. The deliverable is two YAML edits to praxis spec-tracking indexes — there is no
TypeScript, PHP, or test surface, so none of the commands.json validation gates applies. The verification
burden shifts entirely to the markdown-only evaluator's structural, pattern-parity, and qualitative
phases, plus a YAML-parse check. This matches how the other markdown/YAML-only tasks in the praxis corpus
are configured.

## Prompt design choices

The generator prompt is optimised for two things: getting the mechanical edit exactly right (remove one
active entry cleanly without disturbing the marketing-framework survivor; append one completed entry with
the precise required field set and the in-place `path`) and producing a faithful multi-phase summary. It
carries a per-phase outcome skeleton so the generator does not re-derive the spec's arc from scratch, but
instructs it to read `spec.md`, `project-plan.md`, `reviews/full-spec-review.md`, the spec deliverables,
and `progress/index.yaml` at runtime to ground every claim — the skeleton is scaffolding, not a substitute
for reading the actual outcomes.

Two guardrails are load-bearing. First, the "do NOT move/archive the spec folder" instruction: recent
completed specs (`audit-remediation`, `boundary-safety-hardening`) kept their in-place
`.context/praxis/specs/<name>` path while older archived specs used `archive/<name>`; the generator must
follow the in-place precedent. Second — the adaptation specific to this spec — the summary MUST record the
Phase-5 aesthetic-rejection disposition: the maker rejected the rendered theme at the sba-5-review gate
(surface too warm, hand-tuned `#F7F5F2` preferred; hovers should use brand hues; semantic tokens should
`var()`-reference primitives; lavender focus rejected) and recorded a redo plan via a frontend-exploration
framework; the spec halted then resumed. The completed.yaml summary is the durable cross-spec record, and
a summary presenting the theme as unreservedly accepted would misrepresent the spec's most consequential
human decision. The evaluator's Phase Q explicitly fails a summary that omits it. The `completed:` date is
resolved at execution time rather than hardcoded at authoring (a small departure from the ar-final
precedent, which hardcoded the date and happened to execute the same day).

No static context files were staged. Both index files, plus the spec/plan/review sources for the summary,
are canonical project files read at runtime; the full-spec-review deliverable does not exist until the
predecessor runs, so a frozen snapshot would be both stale and impossible to capture at authoring time.

## Concerns and risks

The main risk is the summary's faithfulness — a completion summary is prose synthesis, and the generator
could over- or under-state an outcome, with the Phase-5 rejection the highest-stakes candidate for
under-statement. The evaluator's Phase Q faithfulness spot-check (with the rejection-omission failure
named explicitly) is the compensating control, and the prompt forbids inventing outcomes. A secondary, low
risk is block-scalar indentation drift in the appended completed.yaml entry; the evaluator's YAML-parse
check and Phase P style-parity check catch this. A third, low risk is collateral damage to the surviving
marketing-framework entry during the active.yaml removal; the evaluator's survivor check catches it. There
are no missing predecessors at execution time (sba-review-full will have run), and the deliverable is
small and well-bounded — this is a low-complexity closure task.
