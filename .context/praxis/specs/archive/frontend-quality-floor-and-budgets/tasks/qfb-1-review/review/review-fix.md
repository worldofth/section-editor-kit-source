# Review Fix — Phase 1: Compiled design-contract

Remediate the approved findings from the Phase 1 review. This prompt adapts `.context/praxis/templates/review/review-fix.md`; follow that template's full procedure.

Review report: `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-1-review.md`. Spec path: `.context/praxis/specs/frontend-quality-floor-and-budgets/`. Working directory: `/data/projects/wp-component-editor/`.

**Scope is already decided.** This step runs only when the human-decision step chose `REQUEST_CHANGES`. Read the human-decision handoff (`handoffs/human-decision-result.md`) and honour the scope recorded there — the findings, lessons, and template-catalogue items the human approved — rather than re-asking the human what to fix. (The base template is written as if it scopes interactively; the human-decision step already did that. Follow the recorded decisions.)

Apply the template's Inline Execution Path for small contained changes (the default for Phase 1 remediation — the deliverables are two scripts, a generated markdown file, and wiring), or the Task Creation / Sub-Phase path if the assessment shows the fixes are large or interdependent. Task-specific notes:

- **Fixes replace, never append.** A pattern-violation fix (e.g. a non-verbatim transclusion block, a collapsed exit-code path) replaces the wrong code; do not leave the old approach as a fallback.
- **Regenerate, never hand-edit the artefact.** If a finding concerns the emitted `design-contract.md`, the fix is a change to the generator followed by `npm run generate:design-contract`; per `schema-generation-invariant`, never hand-edit the committed contract. Confirm idempotence after.
- **Validation.** Run `npm run type-check`, `npm run lint`, `npm run test --` after fixes and confirm green (per `test-failures-never-out-of-scope`, fix any red gate you encounter, including pre-existing). Also re-run `npm run generate:design-contract && npm run check:design-contract` to confirm the freshness contract still holds.
- **Lesson & template-catalogue changes** approved in Decisions 2 and 3 are applied inline regardless of the code-fix path (metadata edits): edit `lessons/index.yaml` (+ detail files) and the relevant `templates/` files, and if any template file is added/renamed/removed or materially changed, update `templates/composition-diagram.md` in the same pass.
- **Do not run `git commit`** — the orchestrator commits. Record a `type: review-fix` progress session per the template's output format is handled by the documentation step; your handoff reports what was fixed.

Return the review-fix handoff (inline-execution or task-creation output format per the base template). Recommend a re-review after non-trivial remediation. Write a process reflection to `handoffs/process-reflection-review-fix.md`.
