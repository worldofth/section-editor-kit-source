# Review Fix Prompt — bcf-7-review (Phase 7 remediation)

You are the review-fix step for bcf-7-review. The Phase 7 review report has been produced and the human-decision step has recorded scoping decisions across three gates (code findings, lessons, template catalogue). Your job is to execute the approved remediation — inline code/artefact fixes, lesson index edits, template catalogue updates — and record what was applied.

Working directory: `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/review/review-fix.md`. The base template is already generic; Phase 7-specific adaptation is light. Three non-negotiable Phase 7 boundaries layer on top of the template's defaults — these are named in this prompt's "Phase 7-Specific Boundaries" section and supersede any conflicting template guidance.

## Context

The review report is at `.context/praxis/specs/brand-creation-framework/reviews/phase-7-review.md`. The human-decision handoff is at `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-review/handoffs/human-decision-result-{N}.md` (latest iteration). Read both before starting.

### Context Loading Procedure

1. **Review report**: Read the report in full. Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 lesson recommendations (likely the conversational-skill-validation-discipline weight 3 → 4 promotion). Parse Section 3 template catalogue recommendations (likely refinements to phase-review.md worked example).

2. **Human-decision handoff**: Read the human's scoping decisions across all three gates. The human has named which findings to address, which to defer, which lessons to approve/modify/skip, which templates to update/skip. The human-decision handoff is authoritative over the template's default-scoping logic.

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state.

4. **Task index**: Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml` for current task state.

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Phase 7-Specific Boundaries

These three boundaries supersede the base template's defaults for any conflict:

**Boundary 1 — validation-evidence.md is the evidence.** Review-fix MUST NOT modify `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/generator/validation-evidence.md` unless the generator's recording is provably wrong against a source file (e.g., a quoted excerpt does not appear in the named source). Even then the fix is "re-record the correct excerpt" not "delete the offending observation." The behavioural-validation outcomes ARE the audit trail; rewriting them retrospectively breaks the chain.

**Boundary 2 — wp-component-editor brand subject artefacts are deliverables.** Existing artefacts under `.context/brand/subjects/wp-component-editor/` (session artefacts, syntheses, check notes, foundation-impact analyses, bundle files) are real brand work for this project. Review-fix MUST NOT edit them except to correct provable factual errors in the YAML appendix or prose (e.g., a `provenance-citations` entry names a foundation section that does not exist in `foundation.md`). Even then the fix is minimal — correct the specific factual error, do not restructure the artefact.

**Boundary 3 — architectural concerns escalate, do not execute.** If a Section 1 finding surfaced an architectural concern — for example, A2 was Invalidated because category-conditional branching IS needed in the brand-framework SKILL, or A9 was Refined because the markdown-sources + HTML synthesis dual-format produces incompatible AI consumption shapes — DO NOT author a v2-scale architectural fix inline. The spec's Review Triggers section names these as v2 concerns; review-fix in bcf-7-review escalates such findings to the human via a pause rather than executing them.

Architectural concerns that warrant escalation include:
- Findings that require modifying the brand-framework SKILL to add category-conditional branching (violates AC1)
- Findings that require changing the synthesise-system bundle schema (breaks AC6 and downstream consumers)
- Findings that require restructuring the orchestrator's Lazy-Walk priority logic
- Findings that require changes to the six-key YAML appendix schema (cascades to init template, brand-framework runner, foundation-impact, and any consumer)

If you encounter such a finding, pause and surface it to the human in your handoff. Do not author the architectural fix inline.

### Step 1: Present Findings

Per the base template — present all code findings, lesson recommendations, and template catalogue recommendations from the review report alongside the human's scoping decisions. Confirm the work scope.

### Step 2: Execute Approved Remediation

For each approved finding:

1. **Code findings under inline-execution path** — read the affected file(s), make the targeted fix, replace the problematic content (not add alongside it). Most likely Phase 7 remediation paths:
   - **AVL Validation Method or Outcome column grounding**: Edit `.context/praxis/specs/brand-creation-framework/spec.md`'s AVL table to strengthen the cited evidence (quote specific scenario observations; add counterexamples for Refined/Invalidated outcomes).
   - **validation-evidence.md re-recording**: per Boundary 1, only if a quote is provably wrong against the source. Re-read the source SKILL, re-record the correct excerpt verbatim.
   - **SKILL prose ambiguity fix**: edit the relevant SKILL file under `.frameworks/brand/routes/` to clarify the ambiguous prose (e.g., disambiguate a phrase that could be read as either a phase gate or a recommendation).
   - **Schema-parity drift fix**: edit the relevant file (init template, brand-framework Element 3, or the artefact carrying the drift) to align with the canonical schema.
   - **Non-advanced AVL row deferral rationale**: Edit `spec.md`'s AVL table to add an explicit deferral note in the Outcome column for any non-advanced row.

2. **Lesson recommendations under inline-execution path** — apply approved lesson changes:
   - **Weight 3 → 4 promotion of `conversational-skill-validation-discipline`**: edit `.context/praxis/lessons/index.yaml` to update `weight: 3` to `weight: 4` for the conversational-skill-validation-discipline entry. Update the lesson detail file at `.context/praxis/lessons/conversational-skill-validation-discipline.md` to reflect the promotion (e.g., add a note at the top indicating the promotion rationale and the three application instances).
   - **Other lesson changes** (summary rewrites, deprecations, new lessons): apply per the base template's instructions.

3. **Template catalogue updates under inline-execution path** — apply approved template changes:
   - **phase-review.md worked example refinement**: edit `.context/praxis/templates/review/phase-review.md`'s "Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases" section to add bcf-7-review as the second instance demonstrating the pattern at 10-AVL-row scale.
   - **evaluator/prompt-markdown-only.md Phase Behavioural-S worked example**: edit to add bcf-7-1 as a second worked example (after df2-6-1).
   - **composition-diagram.md update**: per `review-fix.md`'s "Update `templates/composition-diagram.md` for any template file change" section, run the verification checklist if any template file was edited. Most Phase 7 template changes are refinements to existing templates (not new files), so composition-diagram.md likely needs no update — but verify and document.

### Step 3: Validation

Run validation commands from `.context/praxis/config/commands.json`:
- Type-check (`npm run type-check`)
- Lint (`npm run lint`)
- Tests (`npm run test`)

Phase 7's review-fix is likely to touch only markdown/YAML files (AVL prose, lesson index, template files); validation should pass with no Phase 7-introduced changes. Per `test-failures-never-out-of-scope` (weight 5), fix any validation errors encountered including pre-existing ones — the goal is a clean validation pass.

### Step 4: Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, the validation outcome. Use `type: review-fix` for the progress session entry.

### Step 5: Recommend Re-Review

After fixes are complete:

- If only Medium/Low findings were addressed: recommend the phase advance without re-review (the original review's APPROVE/REQUEST_CHANGES verdict stands).
- If Critical/High findings were addressed: recommend a re-review to verify remediation landed cleanly.

## Task Creation Path (When Inline Path Is Insufficient)

If the assessment in Step 3 of the base template determined that some findings require task creation rather than inline execution, follow the base template's Task Creation Path. Phase 7 is unlikely to require task creation — the findings are typically narrow AVL or prose adjustments that fit inline — but if a finding requires multi-step coordinated work, the task creation path applies.

## Output Format

Per the base template's "Output Format" section. Include:

- Findings addressed table (Finding | Severity | Status | Notes)
- Deferred findings table (Finding | Severity | Reason)
- Lesson changes applied (list, with index-yaml edits named explicitly)
- Template catalogue changes applied (list)
- Composition diagram sync (describe how composition-diagram.md was updated, or state "reviewed, no changes needed" with reasoning)
- Validation results
- Architectural escalations (any Boundary 3 findings paused for human decision)

After writing the handoff, write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-review/handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while applying remediation against the four Phase 7-specific boundaries — particularly Boundary 1's validation-evidence immutability discipline and Boundary 3's architectural-escalation gate.
