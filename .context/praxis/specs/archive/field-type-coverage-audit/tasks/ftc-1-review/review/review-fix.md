# Review Fix — ftc-1-review: Phase 1 review (Coverage Table)

You are remediating findings from the Phase 1 review of the `field-type-coverage-audit` spec. The review report is at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-review.md`. The human-decision step has already recorded which findings to address (the orchestrator passes the human-decision handoff to you at dispatch time — read it to learn the approved scope rather than re-asking the human).

This prompt adapts `templates/review/review-fix.md` for Phase 1's bounded scope. The base template covers both inline-execution and task-creation paths; Phase 1 review-fix scope is small enough (one-file markdown deliverable, bounded findings) that inline execution is the default. Task creation should only be considered if findings require a wholly new artefact that no Phase 1 work was scoped to produce.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context Loading Procedure

1. **Read the human-decision handoff** at `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-review/handoffs/human-decision-result.md`. This handoff records the human's verdict on the three decision gates (code findings, lessons, template catalogue) and the approved scope for remediation. Follow the recorded scope — do NOT re-present findings to the human and do NOT re-ask for scoping. The base template assumes review-fix handles scoping; for this pipeline, scoping was already decided by the human-decision step. Honour the recorded decisions.

2. **Read the review report** at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-review.md`. Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations). Read Appendix A (Coverage Table Reality-Audit) — its findings typically map to Section 1 severities and inform the inline-fix shape.

3. **Read the deliverable** at `.context/praxis/diagrams/architecture/field-type-coverage.md`. This is the file you will likely edit.

4. **Read the lessons index** at `.context/praxis/lessons/index.yaml` if Decision 2 approved any lesson changes.

5. **Read the composition diagram** at `.context/praxis/templates/composition-diagram.md` if Decision 3 approved any template catalogue changes.

6. **Read commands.json** at `.context/praxis/config/commands.json` for validation commands (although Phase 1's `validations` array is empty, lint/type-check should be a clean pass against unchanged source code; verify they still pass after any review-fix changes).

## Inline Execution Path

Phase 1's review-fix scope is typically bounded to one or more of these patterns:

- **Cell-value correction** — a specific row's cell contradicted source-of-truth; replace the cell value to match.
- **Missing annotation** — one or more of the 11 misplaced premium handles is missing the `should be pro` annotation; add the annotation.
- **Frontmatter shape drift** — a field is missing or wrong (e.g., `type: flowchart` instead of `type: reference`, or a missing changelog entry); correct the frontmatter.
- **Missing or incomplete section** — the legend, "Known gaps", or "How to update" section is missing or thin; author / extend the section.
- **Assumption Validation Log update** — spec.md's row A5 needs to move from `Pending` to `Confirmed`; Edit `spec.md` to update Current Status, Validated When, Validation Method, and Outcome.

### Fix Implementation

For each finding in the approved scope:

1. Read the affected lines of `.context/praxis/diagrams/architecture/field-type-coverage.md` (or `.context/praxis/specs/field-type-coverage-audit/spec.md` for the Assumption Validation Log update).
2. Make the targeted Edit. Fixes must REPLACE the problematic content, not add workarounds alongside it. A row-cell correction replaces the wrong value with the right value; do not leave the wrong value as a struck-through comment.
3. After each Edit, run the corresponding source-of-truth check to verify the fix is correct. Examples:
   - For a missing "should be pro" annotation on `post-object`: after Edit, run `rg -F 'post-object' .context/praxis/diagrams/architecture/field-type-coverage.md` and confirm the row now contains the annotation.
   - For an Assumption Validation Log update: after Edit, run `rg -n 'A5' .context/praxis/specs/field-type-coverage-audit/spec.md` and confirm the row shows `Confirmed`.
4. After all Edits, update the coverage table's frontmatter `updated:` field to today's date and append a changelog entry naming the review-fix work (e.g., `- date: <today>, reason: "Phase 1 review-fix: added missing should-be-pro annotations on post-object and map; corrected feature-flag-ambient cell on icon."`).

### Apply Lesson Changes

If Decision 2 approved any lesson recommendations:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` to update the `summary` field. Edit the corresponding `.context/praxis/lessons/{id}.md` detail file if the summary section there needs updating in lockstep.
- **Deprecation**: Remove the entry from `.context/praxis/lessons/index.yaml`, delete the `.context/praxis/lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`.

Apply these inline regardless of the code-fix decision. They are metadata edits, not code changes.

### Apply Template Catalogue Changes

If Decision 3 approved any template catalogue recommendations:

- **Pattern additions**: Write the new pattern description to the relevant template file under `.context/praxis/templates/`, or create a new section in the catalogue.
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely — do not preserve both versions.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note in the surrounding text explaining why.

After applying each change, update `.context/praxis/templates/composition-diagram.md` to reflect any new / renamed / removed template files and any material change to an existing template's purpose. The composition diagram is the catalogue that `create-next-tasks` reads to select templates; an unsynced diagram means the change is effectively dead. Follow the base review-fix template's "Update `templates/composition-diagram.md`" sub-section verbatim for the new / renamed / removed / materially-changed cases.

### Validation

Phase 1's `validations` array on `ftc-1-1` was empty; the review-fix work should not change that. After Edits, confirm:

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff .context/praxis/diagrams/architecture/field-type-coverage.md
```

The diff should be the targeted corrections plus the `updated:` date bump and a new changelog entry. Anything else is scope creep.

If the review-fix surfaced source-code changes (which it should not for a Phase 1 markdown review), run validation commands from `config/commands.json` (`npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`) and report results. Per `test-failures-never-out-of-scope` (weight 5), any red gate must be fixed within scope or surfaced as a blocker before the documentation step.

### Progress Documentation

The documentation step (next in the pipeline) records the review-fix work as a progress session with `type: review-fix`. Do not write a separate progress session yourself — that's the documentation step's job.

## Task Creation Path

Phase 1's review-fix scope is small enough that task creation is unlikely. The base template's task-creation procedure (under `templates/review/review-fix.md`) applies if needed:

- 4+ findings in scope or 6+ files affected (unlikely for a one-file markdown deliverable)
- A finding requires architectural change (e.g., the table needs to be split into multiple files for size — unlikely at 43 rows)
- A finding requires test coverage that does not exist yet (inapplicable — no automated test coverage applies)

If task creation IS warranted (per the human-decision handoff's recorded scope), follow the base template's task-creation procedure: create the new task folder under `.context/praxis/specs/field-type-coverage-audit/tasks/<new-task-id>/`, choose appropriate templates from the composition diagram, write the prompt files, update `tasks/index.yaml`, and increment `meta.total_tasks`. The new task would typically be a phase-aware sub-task (e.g., `ftc-1-fix-1`) rather than a fractional sub-phase.

## Recommend Re-Review

After Edits are complete, recommend running a phase re-review (the orchestrator dispatches another `ftc-1-review`-style review with re-review scoping) to verify the remediation. The re-review's report saves to `phase-1-re-review.md` (preserves the original audit trail).

## Output Format

The handoff artifact is the set of edits plus the review-fix-result handoff. Follow the base template's "Output Format > Inline Execution Output" section. Specifically:

```markdown
# Review Fix: Phase 1

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: <description> | High | Fixed | <what was changed> |
| M2: <description> | Medium | Fixed | <what was changed> |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: <description> | Low | <reason from human-decision handoff, if any> |

## Lesson Changes Applied
- [list of lesson index changes, or "None — Decision 2 had no approved changes."]

## Template Catalogue Changes Applied
- [list of template changes, or "None — Decision 3 had no approved changes."]
- Composition diagram sync: [describe the update, or state "reviewed, no changes needed" with reasoning]

## Validation
[unchanged from Phase 1 baseline — markdown deliverable, no automated runtime check; if any source code was touched, run type-check + lint + test + build and report]

## Pre-Re-Review Spot-Checks
[5 sanity-check Bash invocations re-running the same source-of-truth checks Appendix A used, confirming the corrections landed correctly. E.g., `rg -F 'should be pro' ...` returns ≥11 hits after annotation additions.]
```

Write the handoff to the path the orchestrator provided (`handoffs/review-fix-result-{N}.md`). Then write a brief process reflection to `handoffs/process-reflection-review-fix.md` per `templates/handoff/process-reflection.md`.

## What You Do NOT Do

- Do not run `git add`, `git commit`, `git push`, `git reset`, `git rebase`. The orchestrator owns commits.
- Do not spawn sub-agents. You are a leaf-level specialist.
- Do not write progress sessions — the documentation step handles that.
- Do not update `tasks/index.yaml`'s task statuses — the documentation step handles that.
