# Review Fix — ftc-5-review: Phase 5 review (Migrate Premium YAMLs Free → Pro)

You are remediating findings from the Phase 5 review report. The base methodology is `templates/review/review-fix.md`; this prompt is the per-task instance.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering.

## Your Task

Read the review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-5-review.md` (or `phase-5-re-review.md` if this is a re-review), read the human-decision handoff, and execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Scoping Already Decided

The human-decision step has already recorded the human's scoping decisions for:

- Code findings (which findings to fix, which to skip / defer)
- Lesson recommendations (which to apply, which to modify, which to skip)
- Template catalogue recommendations (which to apply, which to modify, which to skip)

The orchestrator passes the human-decision handoff to you at dispatch time as a dynamic context. **Read it first.** Do NOT re-ask the human about scoping — the decisions are recorded. If a finding's scope is ambiguous in the human-decision handoff, treat it as in-scope (the human said "fix all" or named it explicitly) rather than re-prompting.

## Context Loading

Load context in this order:

1. **Review report**: Read `.context/praxis/specs/field-type-coverage-audit/reviews/phase-5-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 for lesson recommendations and Section 3 for template catalogue recommendations.

2. **Human-decision handoff**: Read the handoff path provided by the orchestrator. Extract the human's verdicts for Decision 1 (code findings — APPROVE / REQUEST_CHANGES / BLOCK plus per-finding scoping), Decision 2 (lessons — Approve / Modify / Skip per recommendation), Decision 3 (template catalogue — Approve / Modify / Skip per recommendation).

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state.

4. **Task index**: Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Step 1: Assess Complexity

Per the base methodology, evaluate each scoped finding and recommend one of three paths:

**Inline fix** (default for small, contained changes):
- 5 or fewer files affected
- No tests need to be rewritten
- No architectural changes
- 1–3 findings in scope

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, OR findings collectively affect 6+ files
- At least one finding requires rewriting tests or adding new test coverage
- At least one finding requires an architectural change
- Inline fix would exceed reasonable context window budget

**Sub-phase creation** (default when work is too large for a single task):
- Findings decompose into multiple interdependent tasks that must execute in order
- Work spans genuinely new functionality beyond the original spec
- Set of tasks warrants its own review cycle

Phase 5-specific considerations:
- Findings in the 11 migrated YAMLs (file remaining in free dir, content drift, wrong destination) typically warrant inline fix via `git mv` to correct the location or `git checkout` + re-edit to revert content drift.
- Findings in `package.json` (wrong separator, missing directory) are always inline — they're one-line surgical fixes.
- Findings in `AdminPages.php` (out-of-scope edits made by ftc-5-1 that should not have happened) warrant inline fix via revert to the Phase 4 shape — read the Phase 4 task-creation-result and the post-Phase-4 git state to identify the canonical shape, then restore.
- Findings affecting spec.md assumption rows (A4 or A7 still Pending after ftc-5-1's documentation pass) are always inline — one-line markdown-table edits.
- Findings about Playwright spec authoring that leaked into Phase 5 scope require deletion of the leaked spec files (refactors-replace discipline — the spec belongs to Phase 8 or a Phase 8 carve-out, not Phase 5).

### Step 2: Execute (Inline Path)

For findings the human chose to fix now:

1. Read the affected files.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic code, not add workarounds alongside it. When the review identifies a pattern violation, replace it with the correct approach.

**Phase 5-specific replacement discipline**:

- For a file-remaining-in-free finding: `git mv` the file to the pro directory. Do NOT delete the free copy and re-add to pro — that loses rename detection. Use `git mv` even in remediation.
- For a wrong-separator-in-package.json finding (`;` or `&` instead of `&&`): edit the script line to use `&&`. Do not preserve the wrong-separator form as a fallback.
- For an out-of-scope-edit-to-AdminPages.php finding: revert the affected hunks to the post-Phase-4 shape. The simplest mechanical approach is `git diff <phase-4-end-commit>..HEAD -- site/web/app/plugins/wp-component-editor/includes/AdminPages.php` to see what changed, then surgically undo the offending hunks. Confirm via `git diff <phase-4-end-commit>..HEAD -- ...` returns empty after the revert.
- For an out-of-scope-edit-to-scripts/lint-config.js finding: same approach — revert to the pre-Phase-5 shape.
- For a content-drifted-during-move YAML finding: `git checkout <phase-4-end-commit>~1 -- site/web/app/plugins/wp-component-editor/configs/field-types/<basename>.yaml` to get the pre-migration content, then `git mv` to the pro destination. Do NOT edit content during a structural-cut commit.
- For a missing-assumption-row-update finding: edit `.context/praxis/specs/field-type-coverage-audit/spec.md` to update rows A4 and A7 with `Current Status: Confirmed/Refined`, `Validated When: Phase 5 (ftc-5-1)`, `Validation Method:` (cite the rg command from ftc-5-1's handoff), and `Outcome:` (one-sentence confirmation).
- For a leaked-Playwright-spec finding: `git rm` the leaked spec file. Do not "scope-down" the spec — delete it entirely. Phase 8 will author the kitchen-sink spec extensions; Phase 9 will author the spot-check. Phase 5 should have authored zero Playwright artefacts.

### Step 3: Apply Template Catalogue Changes

For each approved template catalogue recommendation from the human-decision handoff:

- **Pattern additions**: Write the new pattern description to the relevant template file, or create a new section in the catalogue as appropriate.
- **Pattern modifications**: Edit the existing pattern description. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note in the surrounding text explaining why.

After applying each change, verify it is consistent with other templates that reference or depend on the modified file.

#### Update `templates/composition-diagram.md` for any template file change

Per the base methodology, if any template file is created, renamed, removed, or has its purpose materially changed, `templates/composition-diagram.md` must be updated in the same review-fix pass — otherwise the new/changed template will never be selected by `create-next-tasks`. The base methodology's verification checklist applies:

- Every file under `templates/` tracked in git has a subsection in `composition-diagram.md` (or is a sub-component of a documented template).
- Every subsection in `composition-diagram.md` points to a file that exists.
- The `Template Reference` list and per-category subsections agree on which templates exist.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

### Step 4: Apply Lesson Changes

For each approved lesson recommendation from the human-decision handoff:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry (e.g., `refactors-replace` weight 4 → 5 if Phase 5 evidence supports the bump after another clean cross-task application).
- **Summary rewrites**: Edit `lessons/index.yaml`'s `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).

### Step 5: Validation

Run validation commands from `.context/praxis/config/commands.json`:

- `cd /data/projects/wp-component-editor/ && npm run type-check`
- `cd /data/projects/wp-component-editor/ && npm run lint`
- `cd /data/projects/wp-component-editor/ && npm run test --`
- `cd /data/projects/wp-component-editor/ && npm run build`
- `cd /data/projects/wp-component-editor/ && npm run lint:config:field-types` — re-run independently; confirm BOTH directory scans appear in the output

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes. The goal is a clean validation pass per `test-failures-never-out-of-scope` (weight 5).

### Step 6: Recommend Re-Review

After fixes are complete, recommend running a phase review re-dispatch to verify the remediation. The orchestrator handles re-dispatch; your handoff names the recommendation.

## Task Creation Path

If the human chose to defer findings to follow-up tasks (rather than inline fix), follow the base methodology's task creation procedure. For Phase 5, the most likely sub-phase candidate is `5.5` — used only if the findings decompose into 3+ interdependent tasks. For a single follow-up task, append a `ftc-5-fix-1` (or similar) entry to `tasks/index.yaml` at the end of Phase 5.

Use the composition diagram to select templates:
- Generator: `generator/refactor.md` if the fix replaces an old approach (likely for any remediation involving the 11 YAMLs); `generator/general.md` for spec.md or package.json patches.
- Evaluator: `evaluator/prompt.md` (always).
- Documentation: `documentation/standard.md` (default).

## Boundaries

- You do not run git commands that modify state (`git add`, `git commit`, `git push`, `git reset`, `git rebase`). The orchestrator handles commits after you return. You DO run `git mv` and `git rm` as part of execution — those are implementation operations, not staging/committing operations.
- You do not spawn sub-agents.
- You do not modify the original review report (it is audit trail). If you discover a finding mid-fix that the review missed, surface it in your handoff under "New findings discovered during remediation"; do NOT silently add it to the review report.

## Output Format

Write your handoff per the base methodology's output format:

### Inline Execution Output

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
- [list of lesson index changes — weight adjustments, new lessons, deprecations, etc.]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated, or state "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test, build, lint:config:field-types results]

## New Findings Discovered During Remediation
[Findings the original review missed that surfaced during fix work — if none, write "None."]
```

### Task Creation Output

If the deferred path was chosen, report:
- Number of tasks created
- Task IDs and titles
- Phase assignment (Phase 5 or sub-phase 5.5)
- Whether a sub-phase was created
- Lesson changes applied (inline regardless of code-fix path)
- Template catalogue changes applied (inline regardless of code-fix path)

**Write a process reflection.** After completing all remediation work, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format from `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, the dance between reading the review report and the human-decision handoff, repeated search attempts, any difficulty applying `git mv` in remediation. Do not describe what you fixed — that belongs in the handoff result.
