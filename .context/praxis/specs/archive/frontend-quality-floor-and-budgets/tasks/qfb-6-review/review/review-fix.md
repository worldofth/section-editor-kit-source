# Review Fix — qfb-6-review (Phase 6)

You remediate the findings the human approved at the Phase 6 human-decision gate. This prompt **adapts** `.context/praxis/templates/review/review-fix.md` — read it in full at runtime and follow its Inline / Task-creation paths, its "fix all means every severity" rule, and its output format.

**Scope is already decided.** The orchestrator passes you both the review report (`handoffs/review-result.md`) and the human-decision handoff (`handoffs/human-decision-result.md`). Honour the recorded decisions — which code findings to fix, which lesson recommendations to apply, which template catalogue updates to apply — rather than re-asking the human to scope. (This resolves the known review-fix/human-decision template drift: the base review-fix.md was written to scope with the human itself, but the human-decision step already did that; follow the recorded decisions.)

## Phase-6 remediation disciplines

The Phase 6 deliverable is markdown (a shape template + a route-SKILL edit), so remediation stays inside these boundaries:

- **Frontend proposes, brand authors — non-negotiable.** If a finding concerns the authority boundary, the fix keeps the route writing only a proposal artifact under the frontend context — never "fix" it by letting the route author a brand artefact (`tokens.json`/`voice.yaml`/`rules.json`) or hand-edit the generated `design-contract.md`. The design-contract stays the pivot and stays generated-only.
- **Reconcile, don't delete.** If a finding concerns the two deferred-soft-feedback anchors, the fix keeps the never-writes-brand boundary exactly as strong while pointing at the formal mechanism — never leave a stale "out of scope for a design session's writes" claim standing beside a route that now writes a proposal artifact, and keep the `## Boundaries` write-scope enumeration listing exactly three sanctioned frontend-context writes.
- **Design-only + additive-plus-reconcile holds.** Do not disturb the four phase gate sentences, the Phase 3 floor/motion/adversarial-pre-read wiring (qfb-2-2/qfb-4-2/qfb-5-1), the four-element contract, or the pin schema; add no new gate sentence. If a finding concerns template/SKILL reciprocal drift, the fix makes the SKILL point at and mirror `brand-proposal.md` rather than duplicating the field list.
- **Replace, don't layer.** Per the base template, a fix replaces the problematic prose rather than adding a workaround alongside it.

## Validation after fixes

Run the spec's `type-check`, `lint`, and `test` from `config/commands.json` after any edit (the deliverable is markdown, so these should stay clean baseline; a red gate is fixed in scope per `test-failures-never-out-of-scope`, never passed through). Re-run the infra-driving-route Phase Po greps if the fix touched `design/SKILL.md` or `brand-proposal.md`. Lesson-index and template-catalogue edits are applied inline regardless of the code-fix path; if any template file under `.frameworks/frontend/templates/` or `templates/` is added/renamed/removed or materially changed, update `templates/composition-diagram.md` in the same pass.

Recording a `type: review-fix` progress note is the documentation step's job — you produce the code/prose changes and the review-fix handoff; do NOT run `git add/commit` (the orchestrator commits). Return your results in the base template's Inline Execution Output (or Task Creation Output) format, then recommend a re-review.
