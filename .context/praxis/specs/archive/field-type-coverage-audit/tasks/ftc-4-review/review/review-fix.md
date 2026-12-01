# Review Fix — ftc-4-review: Phase 4 review (Loader Error Surfacing)

You are remediating findings from the Phase 4 review report. The base methodology is `templates/review/review-fix.md`; this prompt is the per-task instance.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering.

## Your Task

Read the review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-4-review.md` (or `phase-4-re-review.md` if this is a re-review), read the human-decision handoff, and execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Scoping Already Decided

The human-decision step has already recorded the human's scoping decisions for:

- Code findings (which findings to fix, which to skip / defer)
- Lesson recommendations (which to apply, which to modify, which to skip)
- Template catalogue recommendations (which to apply, which to modify, which to skip)

The orchestrator passes the human-decision handoff to you at dispatch time as a dynamic context. **Read it first.** Do NOT re-ask the human about scoping — the decisions are recorded. If a finding's scope is ambiguous in the human-decision handoff, treat it as in-scope (the human said "fix all" or named it explicitly) rather than re-prompting.

## Context Loading

Load context in this order:

1. **Review report**: Read `.context/praxis/specs/field-type-coverage-audit/reviews/phase-4-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 for lesson recommendations and Section 3 for template catalogue recommendations.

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

Phase 4-specific considerations:
- Findings in `AdminPages.php` (the load-bearing file for Phase 4) typically warrant inline fix — the file is contained and the changes are surgical.
- Findings in the new `AdminPagesFieldTypeLoaderTest.php` warrant inline fix unless they require restructuring the test class architecture.
- Findings affecting cross-plugin contract surfaces (the existing collision-warning emission) warrant inline fix with extra care — preserve the existing path verbatim.
- XSS hardening findings (missing `esc_html()`) are always inline — they are one-line surgical fixes.
- Screen-gating findings are always inline — they are surgical fixes to the gate predicate.

Present the assessment with rationale for the human to confirm or override. The human's confirmation is recorded in the dispatch context; if absent, proceed with the recommended path.

### Step 2: Execute (Inline Path)

For findings the human chose to fix now:

1. Read the affected files.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic code, not add workarounds alongside it. When the review identifies a pattern violation, replace it with the correct approach.

**Phase 4-specific replacement discipline**:

- For a missing `esc_html()` finding: edit the bare `echo $value` line to wrap with `esc_html(...)`. Do not preserve the unwrapped form as a fallback.
- For an envelope shape mismatch: edit the construction site to use the documented shape verbatim. Do not preserve the divergent shape with a "compatibility shim".
- For a screen-gating mismatch with `ConfigFormHandler::renderAdminNotice()`: edit the gate predicate to match the canonical pattern byte-for-byte. Do not leave a "near-mirror" — the discipline is byte-for-byte alignment for this codebase's two admin-notice handlers.
- For a cross-plugin contract preservation finding (a removed pre-existing emission): restore the emission verbatim alongside the new error stream addition.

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

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry (e.g., `wp-cross-plugin-hook-contract` weight 3 → 4 if Phase 4 evidence supports the bump).
- **Summary rewrites**: Edit `lessons/index.yaml`'s `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).

### Step 5: Validation

Run validation commands from `.context/praxis/config/commands.json`:

- `cd /data/projects/wp-component-editor/ && npm run type-check`
- `cd /data/projects/wp-component-editor/ && npm run lint`
- `cd /data/projects/wp-component-editor/ && npm run test --`
- `cd /data/projects/wp-component-editor/ && make test` (if Phase 4 PHP changes were touched)

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes. The goal is a clean validation pass per `test-failures-never-out-of-scope` (weight 5).

### Step 6: Recommend Re-Review

After fixes are complete, recommend running a phase review re-dispatch to verify the remediation. The orchestrator handles re-dispatch; your handoff names the recommendation.

## Task Creation Path

If the human chose to defer findings to follow-up tasks (rather than inline fix), follow the base methodology's task creation procedure. For Phase 4, the most likely sub-phase candidate is `4.5` — used only if the findings decompose into 3+ interdependent tasks. For a single follow-up task, append a `ftc-4-fix-1` (or similar) entry to `tasks/index.yaml` at the end of Phase 4.

Use the composition diagram to select templates:
- Generator: `generator/general.md` for PHP-only fix tasks; `generator/refactor.md` if the fix replaces an old approach.
- Evaluator: `evaluator/prompt.md` (always).
- Documentation: `documentation/standard.md` (default).

## Boundaries

- You do not run git commands that modify state (`git add`, `git commit`, `git push`, `git reset`, `git rebase`). The orchestrator handles commits after you return.
- You do not spawn sub-agents.
- You do not modify the original review report (it is audit trail). If you discover a finding mid-fix that the review missed, surface it in your handoff under "New findings discovered during remediation"; do NOT silently add it to the review report.

## Output Format

Write your handoff per the base methodology's output format:

### Inline Execution Output

```markdown
# Review Fix: Phase 4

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
[type-check, lint, test, php-test results]

## New Findings Discovered During Remediation
[Findings the original review missed that surfaced during fix work — if none, write "None."]
```

### Task Creation Output

If the deferred path was chosen, report:
- Number of tasks created
- Task IDs and titles
- Phase assignment (Phase 4 or sub-phase 4.5)
- Whether a sub-phase was created
- Lesson changes applied (inline regardless of code-fix path)
- Template catalogue changes applied (inline regardless of code-fix path)

**Write a process reflection.** After completing all remediation work, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format from `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, the dance between reading the review report and the human-decision handoff, repeated search attempts. Do not describe what you fixed — that belongs in the handoff result.
