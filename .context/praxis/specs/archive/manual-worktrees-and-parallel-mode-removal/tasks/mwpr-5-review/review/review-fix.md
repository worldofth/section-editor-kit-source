# Review Fix Prompt — mwpr-5-review

Adapted from `templates/review/review-fix.md`. Standard template; no phase-specific adaptations.

## Scoping Note

The human-decision step has ALREADY made the scoping decisions before you run. The orchestrator passes the `human-decision-result.md` handoff to you as additional dynamic context. **Honour the recorded decisions; do not re-ask the human.**

The standard template's procedure (present findings → ask "what to fix" → accept scoping) is historical — the human-decision step now owns that gate. Your job is to execute the remediation according to the recorded scope.

## Your Task

Read a review report, read the human-decision handoff for the recorded scope, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

- Review report: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-5-review.md`
- Human-decision handoff: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-5-review/handoffs/human-decision-result.md`
- Spec path: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`

### Context Loading Procedure

1. **Review report**: Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse "Section 2: Lesson Recommendations" and "Section 3: Template Catalogue Recommendations". Parse the "Phase 5-Specific Analyses" appendix for any verification-driven findings.
2. **Human-decision handoff**: Read the recorded scope for Decision 1 (code findings), Decision 2 (lessons), Decision 3 (template catalogue). The handoff lists which findings are in-scope for remediation.
3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state.
4. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`.
5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Step 1 — Assess Complexity

For each in-scope code finding, decide:

- **Inline fix** (default for Phase 5 — small surface): the finding affects MEMORY.md or a memory-tree detail file, OR the in-repo task-folder/index files. 1–3 findings, ≤5 files. Run the fix in this step.
- **Task creation**: only if the remediation is large enough to warrant a separate task (e.g., a 6+ file change discovered late). Phase 5's narrow surface makes this unlikely.
- **Sub-phase creation**: would require fractional phase numbering (5.5). Reserved for genuinely interdependent multi-task work. Even more unlikely.

The likely path for Phase 5 review-fix is inline.

### Step 2 — Execute (Inline Path)

For each in-scope finding, apply the fix directly.

**Memory-tree fixes** (most likely category for Phase 5):

- Over-deletion of a forward-meaningful file (Critical): if the user has a backup of the deleted file's content, restore it via Write to the original path. If no backup exists, this is the unrecoverable case — surface to the human and document the loss; the BLOCK path was the correct response and inline-fix cannot recover.
- Missed deletion (High): delete the file via `rm` and remove its index entry from MEMORY.md if present.
- Partial edit / collateral damage (High): re-apply the Edit with a corrected `old_string` against the live MEMORY.md, or restore the collaterally-damaged H2 section via Edit.
- Mixed-file misclassification (Medium): re-apply the surgical Edit with the corrected scope.
- Pattern-parity violations (Medium): fix the H2 spacing or remove orphan index entries.

**In-repo fixes** (rare for Phase 5):

- Assumption-log row update missed: Edit `spec.md` to update the relevant row.
- Documentation prompt issue: Edit `tasks/mwpr-5-1/documentation/prompt.md` if the issue traces to prompt authoring.

Fixes must REPLACE the problematic content, not add workarounds. When the review identifies an incorrect classification, the fix is the corrected classification — do not preserve the old action as a fallback.

### Step 3 — Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: write the new pattern description to the relevant template file or new section in the catalogue.
- **Pattern modifications**: Edit the existing description; replace entirely.
- **Pattern deprecations**: remove the pattern with a brief note explaining why.

After each change, verify `templates/composition-diagram.md` is updated to match — `composition-diagram.md` is the catalogue that `create-next-task` reads; new/modified/removed templates must flow through. See the standard review-fix template's "Update composition-diagram.md for any template file change" subsection for the procedure.

### Step 4 — Validation

Run validation commands from `commands.json`:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

If validation fails, fix the errors. Per `test-failures-never-out-of-scope`, fix all encountered failures including pre-existing ones not caused by the current fixes.

### Step 5 — Apply Lesson Changes

For each approved lesson recommendation:

- **Weight adjustments**: Edit `lessons/index.yaml` to update `weight`.
- **Summary rewrites**: Edit `lessons/index.yaml` to update `summary`. Edit corresponding `lessons/{id}.md` if the summary section needs updating.
- **Deprecation**: remove the entry from `lessons/index.yaml`, delete `lessons/{id}.md`, decrement `total_lessons`.
- **New lessons**: write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons`.

### Step 6 — Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, and the validation outcome. Use `type: review-fix` for the progress session entry. (The documentation step in the pipeline will handle the index update; you write the session file content into the review-fix-result handoff for the documentation step to consume.)

### Step 7 — Recommend Re-Review

After fixes are complete, recommend running a Phase 5 re-review (`mwpr-5-re-review` invocation) to verify the remediation landed correctly. The orchestrator may dispatch automatically or wait for human direction.

## Worked Example: Over-Deletion Recovery

**Scenario**: The Phase 5 review found C1: "Generator deleted `feedback_sequential_only.md`, which contained forward-meaningful user-preference guidance ('Sequential execution only — `/work-next` always runs single task at a time'). The deletion is unrecoverable; the user's memory tree has no backup."

**Inline fix path**:

1. Read the spec's project memory note (loaded at session start) — it contains the sentence describing the sequential-only preference. This may be the only surviving copy.
2. Reconstruct `feedback_sequential_only.md` content from memory and from any other surviving references in the spec tree or commit history (the spec.md mentions this preference; the project-plan.md gotcha for Phase 5 explicitly warns about this borderline case).
3. Write a new `feedback_sequential_only.md` at the absolute path with the reconstructed content.
4. Edit `MEMORY.md` to re-add the index line that was removed alongside the over-deletion.
5. Re-run the cross-grep sanity gate to confirm reconstruction did not re-introduce parallel-mode content beyond what is forward-meaningful.

In practice, the BLOCK path is the correct human-decision response to this scenario, and inline recovery is only attempted if the human explicitly chooses REQUEST_CHANGES for a Critical finding. Document the reconstruction faithfully in the review-fix-result handoff so the progress session captures the full audit trail.

## Output Format

### Inline Execution Output

Write the handoff to `handoffs/review-fix-result.md` with the structure:

```markdown
# Review Fix: Phase 5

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
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations]
- Composition diagram sync: [describe how composition-diagram.md was updated, or "reviewed, no changes needed"]

## Validation
[type-check, lint, test, build results]

## Recommend Re-Review
[Yes/No with rationale]
```

### Task Creation Output

If task creation was needed (unlikely for Phase 5), follow the standard review-fix template's task-creation procedure: new task folder, index.yaml updates, composition diagram updates.
