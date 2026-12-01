# Review Fix — mwpr-3-review: Phase 3 review remediation

This step runs only if the human chose `REQUEST_CHANGES` at Decision 1, or approved at least one entry at Decision 2 or Decision 3. On `APPROVE` (all three decisions clean), the orchestrator skips this step entirely.

You read the review report, honour the human's scoping decisions (already captured in the human-decision handoff), and execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation if the work is too large for a single session).

## Working directory

`/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Honour the human-decision handoff

The orchestrator passes the human-decision handoff (`handoffs/human-decision-result.md`) to this step. Read it first. The handoff records:

- **Decision 1**: code findings the human approved for remediation (or REQUEST_CHANGES with specific scoping, or BLOCK with named blocking findings).
- **Decision 2**: lesson recommendations the human approved (Approve / Modify / Skip per recommendation).
- **Decision 3**: template catalogue recommendations the human approved (Approve / Modify / Skip per recommendation).

**Do NOT re-scope with the human.** The base review-fix template assumes it handles scoping itself, but in this pipeline shape the human-decision step handles scoping separately. Follow the recorded decisions; if a finding was scoped out at Decision 1, do not "fix it anyway"; if a lesson change was skipped at Decision 2, do not apply it.

## Context Loading

1. **Review report**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-3-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`) and all lesson + template recommendations.
2. **Human-decision handoff**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-3-review/handoffs/human-decision-result.md` (or `human-decision-result-{iteration}.md` for re-reviews). The handoff names which findings + recommendations are approved for execution.
3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state (needed for any Decision 2 entries).
4. **Composition diagram**: Read `.context/praxis/templates/composition-diagram.md` for the template catalogue (needed for any Decision 3 entries).
5. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml` for `meta.total_tasks` (needed if the assessment recommends task creation).
6. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## Step 1 — Assess Complexity (Per Approved Finding)

For each Decision 1 finding the human approved, recommend one of three paths. Phase 3's narrow surface makes **inline fix** the overwhelmingly likely outcome, but the path-selection logic remains:

**Inline fix** (default for small contained changes):
- 5 or fewer files affected total.
- No tests need to be rewritten.
- No architectural change — the fix is a correction within the existing design.
- 1–3 findings in scope.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, OR findings collectively affect 6+ files.
- At least one finding requires rewriting tests or adding new test coverage.
- At least one finding requires an architectural change.
- The fix would exceed a reasonable single-session context budget.

**Sub-phase creation** (default when the work is too large for a single task):
- The findings decompose into multiple interdependent tasks that must execute in order.
- The work spans genuinely new functionality beyond the original spec.
- The set of tasks warrants its own review cycle at the end.

For Phase 3, the practical default is **inline fix**: the only plausible findings are Makefile-recipe shape adjustments (single-file, ≤5 lines), Assumption-Log audit updates (single-file, ≤3 lines), or help-string wording tweaks (single-file, ≤2 lines).

Present the assessment with rationale per finding. The orchestrator will not re-ask the human at this step — the human's Decision 1 vote already authorised the scope. The assessment exists so the executor (you) chooses the right path and the documentation step has a record of why.

## Step 2 — Execute the Approved Scope

Lesson recommendations (Decision 2) and template catalogue recommendations (Decision 3) are ALWAYS applied inline regardless of the code-fix path — they are metadata edits, not code changes.

### Inline Execution Path (Code Findings)

For each approved code finding:

1. Read the affected file(s) — typically just `Makefile` or `spec.md`.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic code, not add workarounds alongside it. When the review identifies an idiom deviation or wrong arg shape, replace it with the correct shape — do not preserve the old shape as a fallback.
4. After all approved findings are applied, run the validation commands:
   - `cd /data/projects/wp-component-editor/ && npm run type-check`
   - `cd /data/projects/wp-component-editor/ && npm run lint`
5. If validation fails, fix the errors. The `test-failures-never-out-of-scope` discipline applies: a failed mechanical check is fail-eligible regardless of whether it was caused by the review-fix.

### Apply Lesson Changes

For each approved Decision 2 entry:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` to update the `summary` field. Edit the corresponding `.context/praxis/lessons/{id}.md` detail file if the summary section also needs updating.
- **Deprecation**: Remove the entry from `index.yaml`, delete the `{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then edit `index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then edit index).

### Apply Template Catalogue Changes

For each approved Decision 3 entry:

- **Pattern additions**: Write the new pattern description to the relevant template file, or create a new section in the catalogue as appropriate.
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note explaining why.

After any template-file change, update `.context/praxis/templates/composition-diagram.md` so the catalogue reflects the new state. For new template files: add a descriptive subsection under the appropriate category heading; add a one-line entry to the `Template Reference` list. For renamed/moved files: update the subsection heading and the `Template Reference` entry. For removed files: delete the subsection and remove the `Template Reference` entry.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

## Step 3 — Progress Documentation

Do NOT write a progress session here. The documentation step (next in the pipeline) is the single writer of the progress session for review tasks. Your job ends with the code/metadata changes and the handoff artifact.

## Step 4 — Recommend Re-Review

If you made non-trivial code fixes (anything beyond a single help-string wording tweak or a single-cell Assumption-Log update), recommend running a re-review in your handoff's `re_review_recommended` field. The re-review writes to `reviews/phase-3-re-review.md` and verifies each previous finding's resolution status.

For trivial fixes (single-line metadata edits, help-string wording polish), re-review is optional — the documentation step's audit of `tasks/index.yaml` + `spec.md` provides sufficient verification.

## What You Do NOT Do

- Do NOT re-ask the human for scoping. The human-decision handoff is authoritative.
- Do NOT modify files outside the approved scope. If Decision 1 approved H1 only, do not also fix M2 "while you're in there".
- Do NOT run smoke tests. The Phase 3 smoke-test boundary applies to review-fix too.
- Do NOT modify `./scripts/worktrees/` (Phase 2 frozen), `docker/{premium,free}-site/` (D2/D3 follow-up out-of-scope), `.frameworks/praxis/diagrams/orchestrator-control-flow.md` (Phase 4 owned), or `MEMORY.md` (Phase 5 owned). If a review finding implies a fix in one of those files, it has been mis-routed — surface the misroute as a deviation and stop, do not fix it.
- Do NOT run `git add`, `git commit`, or any state-changing git command. The orchestrator handles the commit after the documentation step completes.

## Output Format

### Inline execution output

Return a structured handoff with:

- **Findings addressed**: a table of which findings were fixed (severity, ID, description, status: Fixed / Skipped-per-human / Deferred-to-future-phase).
- **Lesson changes applied**: list of `index.yaml` and detail-file edits, or "no lesson changes" if Decision 2 was clean.
- **Template catalogue changes applied**: list of template file edits + `composition-diagram.md` sync result, or "no template changes" if Decision 3 was clean.
- **Validation**: type-check and lint outcomes.
- **Re-review recommended**: true / false / optional, with rationale.

### Task creation output

If the assessment recommended task creation (extremely unlikely for Phase 3), return a structured handoff with:

- Number of tasks created.
- Task IDs and titles.
- Phase assignment (typically `3.5` as a sub-phase if the work decomposes; or a follow-on integer phase if it stands alone).
- Lesson changes applied inline.
- Template catalogue changes applied inline.
