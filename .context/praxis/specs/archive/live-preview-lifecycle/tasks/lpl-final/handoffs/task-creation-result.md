# Task Creation Result — lpl-final

## Task overview

`lpl-final` (phase 999, "Spec completion — remove from active, add to completed") is the terminal task of
the `live-preview-lifecycle` spec. It is a standard task (generator → evaluator → documentation). Its
single dependency is `lpl-review-full`; once the full-spec review passes, this task performs the
spec-tracking bookkeeping that closes the spec: remove `live-preview-lifecycle` from
`.context/praxis/specs/active.yaml` (leaving the `marketing-framework` entry in place) and append a
completed-spec entry to `.context/praxis/specs/completed.yaml`. It fills the closure gap between "the work
is reviewed and approved" and "the spec is recorded as done" — the same admin step that closed
`sek-brand-application` and every prior completed spec.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md`, the catalogue's default for surgical edits to
canonical short project files via its "static context declined for canonical project files" discipline —
the exact shape here (two small YAML index files read live at runtime, no frozen snapshot). The evaluator
prompt adapts `evaluator/prompt-markdown-only.md` rather than the standard `evaluator/prompt.md`, because
the deliverable is YAML-only with `validations: []`; that variant drops Phase 1 Mechanical Checks and
makes Structural Verification, Pattern-Parity, and Qualitative Review first-class. The documentation
prompt adapts `documentation/standard.md` (not the deviation variant) because the deliverable is fully
specified with no design latitude, and not `documentation/review.md` because this is a standard task.
`sba-final` is the direct precedent for all three prompts; the substitutions are this spec's closure
facts.

The evaluator adaptation carries the task-specific structural checks in Phase S (live-preview-lifecycle
absent from active.yaml AND marketing-framework surviving exactly once; present-exactly-once in
completed.yaml with all required fields and the in-place path; both files parse via a real YAML parser), a
Phase P pattern-parity check against the `sek-brand-application` sibling entry (field set, key order,
block-scalar style, in-place `path` convention), a documented Phase Po skip (praxis-framework content),
and a Phase Q faithfulness spot-check of the summary against `reviews/full-spec-review.md`, `spec.md`'s
Deferred Follow-ups and Closure Disposition sections, and `project-plan.md`.

## Validations rationale

`validations: []`. The deliverable is two YAML edits to praxis spec-tracking indexes — there is no
TypeScript, PHP, or test surface, so none of the commands.json validation gates applies. The verification
burden shifts entirely to the markdown-only evaluator's structural, pattern-parity, and qualitative
phases, plus a YAML-parse check. This matches how `sba-final` and the other markdown/YAML-only tasks in
the praxis corpus are configured.

## Prompt design choices

The generator prompt is optimised for two things: getting the mechanical edit exactly right (remove one
active entry cleanly without disturbing the marketing-framework survivor; append one completed entry with
the precise required field set and the in-place `path`) and producing a faithful multi-phase summary. It
carries a per-phase outcome skeleton so the generator does not re-derive the spec's arc from scratch, but
instructs it to read `spec.md`, `project-plan.md`, `reviews/full-spec-review.md`,
`a8-global-wrapper-findings.md`, and `progress/index.yaml` at runtime to ground every claim — the skeleton
is scaffolding, not a substitute for reading the actual outcomes.

Two guardrails are load-bearing. First, the "do NOT move/archive the spec folder" instruction: recent
completed specs (`sek-brand-application`, `audit-remediation`, `boundary-safety-hardening`) kept their
in-place `.context/praxis/specs/<name>` path while older archived specs used `archive/<name>`; the
generator must follow the in-place precedent. Second — the adaptation specific to this spec — the summary
MUST record the two Deferred Follow-ups: the `__global_wrapper__` section-add editor-unmount crash closes
OPEN as tracked backlog (pre-existing, out-of-scope, left unfixed under lpl-3-2's no-fix discipline), and
the A8 global-wrapper fragment degradation closes ACCEPTED (Outcome B; the "broken" Review Trigger did not
fire). The completed.yaml summary is the durable cross-spec record, and a summary presenting the spec as
closing with no open items — or implying the crash was fixed — would misrepresent its most consequential
dispositions. The evaluator's Phase Q explicitly fails a summary that omits either follow-up. The
`completed:` date is resolved at execution time rather than hardcoded at authoring, per the sba-final
precedent.

No static context files were staged. Both index files, plus the spec/plan/review sources for the summary,
are canonical project files read at runtime; the full-spec-review deliverable does not exist until the
predecessor runs, so a frozen snapshot would be both stale and impossible to capture at authoring time.

## Concerns and risks

The main risk is the summary's faithfulness — a completion summary is prose synthesis, and the generator
could over- or under-state an outcome, with the two Deferred Follow-ups the highest-stakes candidates for
under-statement (an "all green, spec done" summary reads better than an honest "closes with an open
editor-crash backlog item"). The evaluator's Phase Q faithfulness spot-check (with both omission failure
modes named explicitly, including the implies-the-crash-was-fixed variant) is the compensating control,
and the prompt forbids inventing outcomes. A secondary, low risk is block-scalar indentation drift in the
appended completed.yaml entry; the evaluator's YAML-parse check and Phase P style-parity check catch this.
A third, low risk is collateral damage to the surviving marketing-framework entry during the active.yaml
removal; the evaluator's survivor check catches it. There are no missing predecessors at execution time
(lpl-review-full will have run), and the deliverable is small and well-bounded — this is a low-complexity
closure task.
