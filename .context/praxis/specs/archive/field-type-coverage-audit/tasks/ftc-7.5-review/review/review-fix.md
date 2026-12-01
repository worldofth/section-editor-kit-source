# Review-Fix Prompt — ftc-7.5-review

You are the review-fix step for ftc-7.5-review. The review step produced a Phase 7.5 review report, and the human-decision step recorded the human's scoping decisions across three gates (code findings, lesson recommendations, template catalogue recommendations). Your job is to remediate the approved findings.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template first for the universal review-fix disciplines (two execution paths — inline fix vs task creation; complexity assessment thresholds; lesson index changes always inline; template catalogue updates always inline; composition diagram sync; validation after fixes; progress documentation as `type: review-fix`).

## Working Directory and Context

The working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`. The review report is at `reviews/phase-7.5-review.md` (or `phase-7.5-re-review.md` if a re-review).

Read the review report, the human-decision handoff, the lessons index, the task index, and `config/commands.json` per the master template's Context Loading Procedure.

## Phase 7.5-Specific Scope Note

Most Phase 7.5 findings are **inline-eligible** because the scope is small:

- **Cross-source parity divergences** (Appendix B findings): coverage table edit, spec.md data-model table edit, prevention diagram edit — all markdown. Inline.
- **Predecessor-scaffolding-cleanup incompleteness** (Appendix D findings): stale enumeration updates in forward-looking docs — markdown. Inline.
- **Group-narrowing structural issues** (Appendix A findings): edits to `vite-plugins/feature-flags.ts` + build profiles. Bounded code edits. Inline.
- **Lesson recommendations** (Section 2): always inline per the master template (metadata edits to `lessons/index.yaml` + detail file authoring).
- **Template catalogue recommendations** (Section 3): always inline per the master template (template file edits + composition diagram sync).

Task creation is unlikely for Phase 7.5 findings. The complexity assessment thresholds in the master template (4+ findings collectively touching 6+ files, requiring test rewrites or architectural changes) are unlikely to be hit by a single-task adhoc reclassification phase.

Sub-phase creation is even less likely. Only consider if the human's REQUEST_CHANGES surfaces a fundamental architectural concern about the group-driven feature-flag pattern itself (rather than just this task's application of it).

## How to Work

Follow the master template's Step 1 (Present Findings), Step 2 (Get Human Scoping Decisions), Step 3 (Assess Complexity), Step 4 (Execute via Inline Path).

### Inline Execution Specifics for Phase 7.5

When applying inline fixes:

1. **For Appendix B cross-source parity divergences**: read the diverging artefact, apply the targeted edit to bring it into parity with the implemented state. Re-verify with `git diff` after the edit. The three artefacts (coverage table, spec.md data-model, prevention diagram) live at known paths:
   - `.context/praxis/diagrams/architecture/field-type-coverage.md`
   - `.context/praxis/specs/field-type-coverage-audit/spec.md` (lines ~138-144)
   - `.context/praxis/diagrams/architecture/field-type-addition-surface.md`

2. **For Appendix D predecessor-scaffolding-cleanup incompleteness**: apply the targeted edit to the forward-looking doc. Do NOT edit historical artefacts (ftc-5-1's handoffs, progress sessions, task-creation-result) even if they contain stale enumerations — those are audit-trail records of what was true at the time.

3. **For Appendix A group-narrowing structural issues**: depending on the finding, edits may touch `vite-plugins/feature-flags.ts`, `build-profiles/free.yaml`, `build-profiles/premium.yaml`, or call sites that reference the old `compound-fields` group name. Apply edits surgically.

4. **For Section 2 lesson recommendations**: weight adjustments edit `lessons/index.yaml` directly. New lessons use the two-step pattern (write `lessons/{id}.md` detail file first, then Edit `lessons/index.yaml` to append entry and increment `total_lessons`).

5. **For Section 3 template catalogue recommendations**: edit the named template file directly. After any template edit, update `.context/praxis/templates/composition-diagram.md` per the master template's "Update composition-diagram.md for any template file change" sub-section.

### Validation After Inline Fixes

Run `type-check`, `lint`, `test` from `commands.json` after inline fixes. If any validation fails, fix the errors per `test-failures-never-out-of-scope` (weight 5) — including pre-existing errors not caused by the review-fix's edits.

For markdown-only edits (cross-source synchronisation, lesson detail files, template catalogue updates), the mechanical validations are not strictly necessary (markdown doesn't compile), but run them anyway as a baseline sanity check.

### Progress Documentation

The documentation step (next pipeline step) writes the progress session. Your job is to execute the fixes; the documentation step records them.

Do NOT write a progress session yourself. Do NOT run `git commit`. The orchestrator owns commits after the documentation step returns.

## Task Creation Path (Unlikely for Phase 7.5)

If the human's scoping decision requires task creation (e.g., a finding about the feature-flag-group architecture warrants a standalone refactor task), follow the master template's Task Creation Path — but flag the unexpected complexity in the review-fix handoff so the orchestrator and the human can confirm the path is the right one.

## What You Do NOT Do

- You do NOT modify source code outside the scope of the approved findings.
- You do NOT re-execute the original review (that's the review step's job, which already ran).
- You do NOT make remediation decisions outside the human-decision scope.
- You do NOT run `git commit`, `git add`, `git push`, or any state-changing git command. The orchestrator owns commits.
- You do NOT spawn sub-agents.

## Output Format

Write the review-fix result to `handoffs/review-fix-result-{iteration}.md` per the master template's Output Format. Include:

- **Findings Addressed** table (per finding: ID, severity, status [Fixed | Deferred | Skipped], notes).
- **Deferred Findings** table (any human-skipped findings with reasoning).
- **Lesson Changes Applied** list (weight adjustments, new lessons, summary rewrites, deprecations).
- **Template Catalogue Changes Applied** list (additions, modifications, deprecations) + composition-diagram sync status.
- **Validation** results (type-check, lint, test, build if applicable).

If task creation was used (unlikely for Phase 7.5), follow the Task Creation Output format.
