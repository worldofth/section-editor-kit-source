# Task Creation Result — mf-1-4

## Task overview

mf-1-4 (Phase 1, 1hr) authors `.frameworks/marketing/routes/init-subject/SKILL.md` — the subject-scoped bootstrap route that creates `subjects/{subject-id}/` with its `check/` and `cycles/` skeleton and carries the framework's hard discovery-foundation gate. The task matters beyond its size: the foundation refusal text it authors is the canonical pattern every subject-scoped marketing route repeats (Acceptance Criterion 2), and the per-subject gate living HERE (not in project init) is a load-bearing spec decision (Requirement 1). It depends on mf-1-3 because the two bootstrap routes must share conventions (frontmatter, sentinel convention, verification-report and commit posture).

## Template catalogue patterns referenced

The generator prompt combines two patterns: `generator/skill-implementation.md` as the backbone (frontmatter-by-donor-read, self-containment, minimalism, predecessor runtime-read with stop-and-flag) and the brand orchestrator's `## Pre-init Refusal` section as the refusal-shape donor — the plan's selection, since no standalone subject-init route exists in brand. The lightweight no-phase-gates discipline from the catalogue's session-skill selection guidance applies in its negative form: this is a deterministic file-producing route and the prompt names workshop ceremony as a defect. The evaluator adapts `evaluator/prompt-markdown-only.md` with S/P/Po/Q only. Phase Q carries the gate-contract checks: a verbatim path-shape grep for the placeholder-form foundation path, a navigation-grep guard against executable brand-artefact checks (with the negation-prose disambiguation — a NOT-Do mention of the soft-gate's real location is expected, an executable check is the finding), and the skeleton-minimalism check. Documentation adapts `documentation/standard.md` — tight scope, no meaningful latitude — with a note that its next_task computation lands on mf-1-review and should surface phase completion.

## Validations rationale

`validations: []` — one markdown deliverable; no command in `.context/praxis/config/commands.json` applies. Uniform markdown-only evaluator decision per plan.

## Prompt design choices

The prompt is optimised against the two realistic failure modes for a small route squeezed between two big siblings: scope creep (creating cycle content that belongs to new-cycle, or gating on brand artefacts that belong to consuming workshops) and convention drift from the init sibling. The first is countered by leading the skeleton section with "exactly these two directories, nothing else" and requiring the NOT-Do section to name both exclusions; the second by the mandatory runtime-read of mf-1-3's live SKILL and handoff with stop-and-flag if missing. The refusal-as-canonical-pattern framing is required in the deliverable itself so later route authors (Phases 4–6) copy wording rather than re-deriving it.

Context is a runtime-read list. The live foundation example is included as an existence probe only — it verifies the gate-target path shape on a real subject — with an explicit prohibition on naming this project's subject id in the deliverable (the portability grep enforces it as layer 3).

## Concerns and risks

mf-1-3's output is this task's convention source, and mf-1-3 has a pre-identified deviation budget; if its file-count or sentinel conventions shift, this prompt's parity expectations ride on the runtime-read rather than on anything pinned here — that is by design, but it means a broken mf-1-3 handoff quietly weakens this task's convention parity. The stop-and-flag rule covers the missing-handoff case; the subtler stale-handoff case (mf-1-3 iterated after this prompt was authored) is covered by reading the highest-numbered iteration.

The commit-posture instruction ("mirror init's posture exactly") delegates to the donor rather than fixing the answer, because mf-1-3 had latitude there; if init lands with no per-route commit step, this route should match, and the evaluator's sibling-parity check enforces agreement whichever way it lands.
