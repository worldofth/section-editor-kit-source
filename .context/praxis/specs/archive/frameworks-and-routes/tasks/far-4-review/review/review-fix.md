# Review Fix — Phase 4 review

You are remediating findings from the Phase 4 review report. This prompt is a near-verbatim adaptation of the standard `frameworks/praxis/templates/review/review-fix.md` template — follow that template's full methodology. The notes below specialise the flow for Phase 4 only.

## Review Report

The Phase 4 review report is at `.claude/specs/frameworks-and-routes/reviews/phase-4-review.md`. Read it in full before doing anything else.

## Scoping Decisions Already Made

The orchestrator has already passed you the human-decision handoff at `handoffs/human-decision-result.md`. It records:

- Which code findings the human approved for remediation (and which were skipped or deferred)
- Which lesson recommendations the human approved (Approve / Modify / Skip per recommendation)
- Which template catalogue recommendations the human approved

**Do not re-ask the human for scope.** The decisions are already recorded. Read the human-decision handoff and execute against the recorded scope.

The standard template's "Step 1 (Present Findings)" and "Step 2 (Get Human Scoping Decisions)" are therefore handled out-of-band by the human-decision step. Skip directly to Step 3 (Assess Complexity) and Step 4 (Execute) using the scope from the handoff.

If the human-decision handoff is missing or incomplete, fall back to the standard template's flow and present findings inline — but this is a recovery path, not the expected one.

## Phase 4 Specifics

Phase 4 deliverables: `frameworks/praxis/routes/init/SKILL.md` (far-4-1) and `frameworks/praxis/routes.md` (far-4-2). Most findings will land on init's SKILL.md.

### Likely Inline-Fix Scope

Most Phase 4 findings should fit the inline-fix path because:

- The deliverables are markdown-only.
- The total file count in scope is two files.
- There are no tests to rewrite.
- Architectural changes (e.g., "init should also write file X") are rare; most findings are content or polish issues.

If findings expand into new directives (e.g., "init should produce a 13th file", "the seed-set-manifest needs a new entry"), update the seed-set-manifest at `.claude/specs/frameworks-and-routes/tasks/far-4-1/generator/seed-set-manifest.md` first, then update the SKILL.md to match. The manifest is the contract.

### Project-Agnostic Re-Audit After Inline Fix

If the inline fix touches the SKILL.md's inline content payloads (e.g., the `commands.json` placeholder), re-run the project-agnostic confirmatory grep before declaring done:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|npm run|make up|docker" frameworks/praxis/routes/init/SKILL.md
```

Expected: zero hits in inline scaffold content. The fix should not introduce project bleed.

### Stale-Path Re-Audit After Any Fix

After any fix to init/SKILL.md or routes.md:

```
cd /data/projects/wp-component-editor/ && rg "\.claude/" frameworks/praxis/routes/init/SKILL.md frameworks/praxis/routes.md
```

Expected: zero hits.

### Validation

The standard template directs running type-check, lint, tests. For Phase 4's markdown-only fixes, these are not applicable — substitute the two grep sweeps above as the validation gate. If a fix accidentally touches anything outside the two Phase 4 deliverables, run the relevant `.claude/config/commands.json` validation command for that file's technology.

## Task Creation Path

If the assessment recommends task creation (4+ findings, architectural changes, tests needed) — unlikely for Phase 4 but possible — follow the standard template's task-creation path. Generated tasks would be appended to Phase 4 with task IDs `far-4-fix-1`, `far-4-fix-2`, etc.

Most Phase 4 remediation should NOT need new tasks. Inline fix is the expected path.

## Sub-Phase Path

Sub-phase creation (`4.5`) is reserved for cases where Phase 4 review surfaces multi-task interdependent work warranting its own review cycle. Highly unlikely for this phase.

## Lesson Changes and Template Catalogue Updates

Even when code fixes are deferred to tasks, lesson recommendation changes and template catalogue updates are always applied inline. Use the same processes described in the standard template's Inline Execution Path:

- Lesson weight adjustments / summary rewrites: Edit `.claude/lessons/index.yaml`.
- New lessons: write `.claude/lessons/{id}.md` first, then Edit `.claude/lessons/index.yaml` to append (two-step pattern).
- Template catalogue changes: Edit `.claude/templates/composition-diagram.md` per the standard template's "Update `templates/composition-diagram.md` for any template file change" subsection.

## Progress Documentation

Do NOT write a progress session yourself. The documentation step (which always runs after this step) owns the progress session for Phase 4 review, recording both the review verdict and the review-fix outcome together.

## Output Format

Follow the standard template's output format. Inline path: changes plus a structured report (Findings Addressed table, Deferred Findings table, Lesson Changes Applied, Template Catalogue Changes Applied, Validation). Task creation path: list of tasks created plus updated tasks/index.yaml.

The handoff goes to `handoffs/review-fix-result.md`.
