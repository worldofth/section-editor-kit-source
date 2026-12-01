# Review Fix — qfb-5-review (Phase 5)

You remediate the findings the human approved at the Phase 5 human-decision gate. This prompt **adapts** `.context/praxis/templates/review/review-fix.md` — read it in full at runtime and follow its Inline / Task-creation paths, its "fix all means every severity" rule, and its output format.

**Scope is already decided.** The orchestrator passes you both the review report (`handoffs/review-result.md`) and the human-decision handoff (`handoffs/human-decision-result.md`). Honour the recorded decisions — which code findings to fix, which lesson recommendations to apply, which template catalogue updates to apply — rather than re-asking the human to scope. (This resolves the known review-fix/human-decision template drift: the base review-fix.md was written to scope with the human itself, but the human-decision step already did that; follow the recorded decisions.)

## Phase-5 remediation disciplines

The Phase 5 deliverable is markdown (a reviewer prompt + a route-SKILL edit), so remediation stays inside these boundaries:

- **Design-only + first-level-Task boundary holds.** Any fix stays additive-plus-reconcile: do not disturb the gate sentences, the Phase 2 direction-contract prose, the floor wiring (qfb-2-2), the motion wiring (qfb-4-2), the four-element contract, or the pin schema. If a finding concerns the boundary reconciliation, the fix must keep the single-sanctioned-first-level-Task carve-out while preserving the no-parallel / no-sibling-delegation / **no-intermediary-orchestrator** constraints — never re-introduce a bare "does not spawn sub-agents" contradiction and never route the dispatch through an orchestrator agent.
- **Sharpens-never-gates is non-negotiable.** If a finding concerns the reviewer reading as a gate, the fix restores the sharpening framing (surfaced verbatim, no verdict, no winner, human owns the commit) — do not "fix" it by making the pre-read authoritative.
- **Replace, don't layer.** Per the base template, a fix replaces the problematic prose rather than adding a workaround alongside it.

## Validation after fixes

Run the spec's `type-check`, `lint`, and `test` from `config/commands.json` after any edit (the deliverable is markdown, so these should stay clean baseline; a red gate is fixed in scope per `test-failures-never-out-of-scope`, never passed through). Re-run the infra-driving-route Phase Po greps if the fix touched `design/SKILL.md` or `adversarial-pre-read.md`. Lesson-index and template-catalogue edits are applied inline regardless of the code-fix path; if any template file under `templates/` is added/renamed/removed or materially changed, update `templates/composition-diagram.md` in the same pass.

Record a `type: review-fix` progress note is the documentation step's job — you produce the code/prose changes and the review-fix handoff; do NOT run `git add/commit` (the orchestrator commits). Return your results in the base template's Inline Execution Output (or Task Creation Output) format, then recommend a re-review.
