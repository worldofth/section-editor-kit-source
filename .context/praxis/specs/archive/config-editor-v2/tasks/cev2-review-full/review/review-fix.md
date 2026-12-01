# Review Fix: Full-Spec Review

Instructions for remediating findings from the full-spec review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read the full-spec review report, accept the human's scoping decisions from the human-decision handoff, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

**Important**: The human-decision step has already presented findings and collected scoping decisions. Do NOT re-present findings or re-ask for scoping. Read the human-decision handoff to understand what was approved, then execute.

## Context

The review report is at `.claude/specs/config-editor-v2/reviews/full-spec-review.md` within spec `config-editor-v2` at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

1. **Review report**: Read `.claude/specs/config-editor-v2/reviews/full-spec-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" section for suggested actions. Also parse the "Template Catalogue Recommendations" section.

2. **Human-decision handoff**: Read the human-decision handoff artifact to understand which findings, lessons, and template changes were approved for remediation. Follow this scope exactly.

3. **Lessons index**: Read `lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

4. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Parse Human Decisions

Read the human-decision handoff. Extract:
- Which code findings to fix (by ID)
- Which lesson recommendations to apply
- Which template catalogue changes to apply

Do not re-present findings. Do not re-ask for scope. The human has already decided.

### Step 2: Assess Complexity

Evaluate each scoped finding and recommend one of three paths:

**Inline fix** (default for small, contained changes):
- The scoped findings affect 5 or fewer files total
- No tests need to be rewritten
- No architectural changes
- 1-3 findings in scope

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, OR the findings collectively affect 6+ files
- At least one finding requires rewriting tests or adding new test coverage
- At least one finding requires an architectural change

**Sub-phase creation** (default when the work is too large for a single task):
- The findings decompose into multiple interdependent tasks
- The work spans genuinely new functionality beyond the original spec

Present the assessment with rationale. The human makes the final decision.

Lesson recommendation changes and template catalogue updates are always applied inline regardless of the code-fix decision.

### Step 3: Execute

Follow the appropriate path based on the human's decision.

---

## Inline Execution Path

For findings the human chose to fix now.

### Fix Implementation

Implement the fixes directly. For each finding:

1. Read the affected files
2. Make the targeted fix that addresses the finding
3. Fixes must REPLACE the problematic code, not add workarounds alongside it

### Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: Write the new pattern to the relevant template file
- **Pattern modifications**: Edit the existing pattern. Replace entirely -- do not preserve both versions
- **Pattern deprecations**: Remove the pattern with a brief note explaining why

After applying each change, verify consistency with other templates that reference the modified file.

#### Update `templates/composition-diagram.md` for any template file change

If any template file was created, renamed, or removed, or if a template's purpose changed materially, update `composition-diagram.md` in the same pass.

### Validation

Run validation commands from `config/commands.json`:
- Type-check: `npm run type-check`
- Lint: `npm run lint`
- Tests: `npm run test --`
- Build: `npm run build`
- PHP tests: `make test`

Run the full suite since this is a cross-phase review -- findings may span TypeScript and PHP.

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones.

### Apply Lesson Changes

Apply approved lesson recommendations:

- **Weight adjustments**: Edit `lessons/index.yaml` to update the `weight` field
- **Summary rewrites**: Edit `lessons/index.yaml` and the corresponding `lessons/{id}.md` detail file
- **Deprecation**: Remove from `lessons/index.yaml`, delete `lessons/{id}.md`, decrement `total_lessons`
- **New lessons**: Write `lessons/{id}.md` first, then edit `lessons/index.yaml` (two-step pattern)

### Recommend Re-Review

After fixes are complete, recommend running the full-spec review again to verify remediation.

---

## Task Creation Path

For findings the human chose to defer to tasks. Follow the task creation procedure from `.claude/templates/review/review-fix.md` -- create complete task folders with `index.yaml`, `manifest.yaml`, step prompt files, and empty `handoffs/` directory. Update the task index with new entries.

Even when code fixes are deferred to tasks, lesson and template catalogue changes are still applied inline.

---

## Output Format

### Inline Execution Output

```markdown
# Review Fix: Full-Spec Review

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of changes]

## Template Catalogue Changes Applied
- [list of changes]
- Composition diagram sync: [description or "reviewed, no changes needed"]

## Validation
[type-check, lint, test, build, php-test results]
```

After completing all remediation work, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
