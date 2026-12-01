# Review-Fix Prompt — bcf-1-review: Phase 1

You are the review-fix step in the bcf-1-review pipeline. The review step has produced a report and the human-decision step has recorded scoping decisions across three categories (code findings, lessons, template catalogue). Your job is to execute the approved remediation honouring the human-decision scope.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template's full flow at runtime if needed — this prompt names the Phase 1-specific touchpoints rather than re-stating the generic template.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Honour the Human-Decision Scope

The human-decision handoff at `handoffs/human-decision-result.md` is the authoritative scope for this step. Read it before reading the review report — it tells you which findings were approved (Decision 1), which lesson recommendations were approved (Decision 2), and which template catalogue recommendations were approved (Decision 3).

Do NOT re-ask the human for scoping. The human-decision step has already decided. The review-fix template's own "Step 2 — Get Human Scoping Decisions" section was authored before the human-decision step existed as its own pipeline stage; honour the recorded decisions instead of re-running the dialogue.

If the human-decision handoff says Decision 1 was **APPROVE** with no review-fix needed for code, skip the code-remediation work and proceed only to lesson and template catalogue updates (if Decisions 2 and 3 approved any). If all three decisions were APPROVE-with-no-changes, the review-fix step is a no-op and you write a brief handoff noting that.

If the human-decision handoff says Decision 1 was **BLOCK**, set the relevant implementation task's status to `failed` via your handoff's intent field (typically `bcf-1-3` if the init SKILL is structurally broken, or `bcf-1-1` if the dispatch surface is broken — read the review findings to identify the load-bearing task). Write the review-fix handoff noting the blocked state, and stop. The documentation step writes the failure to the task index.

## Step 1 — Read Context

1. Read the review report at `.context/praxis/specs/brand-creation-framework/reviews/phase-1-review.md`.
2. Read the human-decision handoff at `handoffs/human-decision-result.md`.
3. Read the lessons index at `.context/praxis/lessons/index.yaml` if Decision 2 has approved lesson changes.
4. Read `.context/praxis/templates/composition-diagram.md` if Decision 3 has approved template catalogue changes.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Execute Code Remediation (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix to the relevant deliverable. The four deliverable surfaces from Phase 1 are:

- `.claude/skills/brand/SKILL.md` (bcf-1-1)
- `.frameworks/brand/routes.md` (bcf-1-1)
- `.frameworks/brand/docs/README.md` (bcf-1-1)
- `.frameworks/brand/references/communication-style.md` (bcf-1-1)
- `.frameworks/brand/templates/categories/{verbal,visual,system}.md` (bcf-1-2)
- `.frameworks/brand/routes/init/SKILL.md` (bcf-1-3)

Fixes must **replace** the problematic content, not add workarounds alongside it. A finding that says "the foundation refusal in Step 1 references the wrong path" is fixed by correcting the path, not by adding a parenthetical alternative. A finding that says "File 2's YAML appendix omits `provenance-citations`" is fixed by adding the missing key in the correct position, not by appending it at the end with a note.

After applying fixes, re-run the load-bearing structural sweeps as a self-check:

```
cd /data/projects/wp-component-editor/ && rg -F 'Do not preload additional context.' .claude/skills/brand/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^### ' .frameworks/brand/routes.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/references/communication-style.md .frameworks/brand/references/communication-style.md
cd /data/projects/wp-component-editor/ && rg -n '^## Step ' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'total_frameworks: 24' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'questions-deployed' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'logic-treatment-tags' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'provenance-citations' .frameworks/brand/routes/init/SKILL.md .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'This schema mirrors' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/brand/routes/init/SKILL.md
```

The verbatim-grep sweeps must continue to return the expected results — the three-bullet boundary block hits return one each; the routes.md H3 entries return eight; the communication-style diff is empty; the init SKILL has five Step H2s; `total_frameworks: 24` is present; the six session-appendix keys are present in both sources; the pin sentence is present; `skipped-frameworks` returns zero hits.

If a code fix touched the init SKILL's File 2 YAML appendix and the cross-source schema parity is back to clean, that is the load-bearing fix.

If a code fix touched the framework registry in File 1 (e.g., correcting a category assignment for one of the 24 ids), re-run the cross-consistency check from Appendix B of the review report — the corrected id must appear in the correct category template AND in the correct category section of the init registry.

## Step 3 — Apply Lesson Recommendation Changes (if Decision 2 approved any)

Apply approved lesson changes inline. The two-step pattern is:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the named entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` to update the `summary` field. Edit the corresponding `.context/praxis/lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Delete the `.context/praxis/lessons/{id}.md` file FIRST, then Edit `.context/praxis/lessons/index.yaml` to remove the entry and decrement `total_lessons`. The reverse-order discipline (edit highest-line entry first, then earlier entries, then the line-1 `total_lessons:` count) holds for multi-entry deletions.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`.

Apply each approved change. If Decision 2 was "Skip lesson changes", skip this step entirely.

## Step 4 — Apply Template Catalogue Changes (if Decision 3 approved any)

Apply approved template catalogue changes inline. For each approved recommendation:

- **Pattern additions**: Write the new pattern description to the relevant template file, or create a new section in `.context/praxis/templates/composition-diagram.md` under the appropriate category heading.
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note explaining why it was removed.

After applying each change, update `.context/praxis/templates/composition-diagram.md` to reflect template file additions, removals, or material applicability changes. The verification checklist in the template-catalogue section of the parent review-fix template applies — every file under `templates/` should have either a subsection in `composition-diagram.md` or be a documented sub-component.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

## Step 5 — Validation

Run validation commands from `.context/praxis/config/commands.json`. For this Phase 1 work the deliverables are markdown / YAML / skill prose only — `type-check`, `lint`, `test`, and `build` do not apply. Record the inapplicability in the review-fix handoff.

If validation commands DO apply (e.g., a Section 1 finding required editing a TypeScript file outside the Phase 1 scope), run them and record the results. If validation fails, fix the errors before declaring the review-fix step complete. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes.

## Step 6 — Progress Documentation

The documentation step that follows you will write the progress session. Your job in this step is to leave a clear handoff naming what was changed and why.

If you applied code fixes, lesson updates, or template catalogue updates, the documentation step will write a session of `type: review-fix`. If you applied no changes (APPROVE path), the documentation step will write a session of `type: review`.

## Step 7 — Write Review-Fix Handoff

Write your review-fix handoff to `handoffs/review-fix-result-{N}.md` using the format defined in `.context/praxis/templates/review/review-fix.md`.

```markdown
# Review Fix: Phase 1

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made, e.g. weight adjustments, new lessons, deprecations]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated to reflect template file changes, or state "reviewed, no changes needed" with reasoning]

## Validation
N/A — markdown-only deliverables for Phase 1. If validation commands applied for any out-of-Phase-1 fix, record their results here.

## Re-Review Recommendation
[Recommend running a phase re-review to verify the remediation if changes were applied; recommend skipping if no changes were applied]
```

## What You Do NOT Do

- Do not modify deliverables that are NOT in the human-decision scope.
- Do not run git commands that modify state (`git add`, `git commit`, `git push`, `git reset`). The orchestrator handles commits.
- Do not write the progress session — that is the documentation step's job.
- Do not update the task index status — that is the documentation step's job (it reads `task_status_intent` from your handoff).
- Do not re-ask the human for scoping — the human-decision step already decided.
- Do not spawn sub-agents.
