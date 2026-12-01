# Review Fix: Phase 3 — Multi-Select Modal

Instructions for remediating findings from the Phase 3 review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read the Phase 3 review report, apply the scoping decisions from the human-decision handoff, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `.claude/specs/config-editor-v2/reviews/phase-3-review.md` within spec `config-editor-v2` at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

1. **Review report**: Read `.claude/specs/config-editor-v2/reviews/phase-3-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" and "Template Catalogue Recommendations" sections.

2. **Human-decision handoff**: Read the human-decision handoff artifact from `tasks/cev2-3-review/handoffs/`. This contains the scoping decisions — which findings to fix, which lessons to apply, which template changes to make. **Follow the human-decision handoff's scope rather than re-asking the human.** The scoping is already decided.

3. **Lessons index**: Read `lessons/index.yaml` for current lesson state.

4. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml` for current task state and `meta.total_tasks`.

5. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Read Scoping Decisions

Read the human-decision handoff to understand what was approved. Do NOT re-present findings to the human or re-ask for scoping decisions. The human-decision step has already handled this. Proceed directly to assessment and execution based on the recorded decisions.

### Step 2: Assess Complexity

Evaluate each scoped finding and recommend one of three paths:

**Inline fix** (default for small, contained changes): scoped findings affect 5 or fewer files, no test rewrites needed, no architectural changes, 1-3 findings in scope.

**Task creation** (default when inline would be risky or large): 4+ findings, 6+ files affected, requires rewriting tests or adding new test coverage, requires architectural changes.

**Sub-phase creation** (default when too large for a single task): multiple interdependent tasks, genuinely new functionality beyond corrections, warrants its own review cycle.

Present the assessment with rationale. The human makes the final decision.

Lesson and template catalogue changes are always applied inline regardless of the code-fix decision.

### Step 3: Execute

Follow the inline execution path or task creation path based on the human's decision.

**Inline fixes**: Implement directly. Fixes must REPLACE the problematic code, not add workarounds alongside it. Run validation from `config/commands.json` after fixes. Fix all validation errors encountered, including pre-existing ones.

**Apply lesson changes**: Weight adjustments, summary rewrites, new lessons, deprecations — edit `lessons/index.yaml` and detail files as needed.

**Apply template catalogue changes**: Pattern additions, modifications, deprecations to template files. After any template file change, update `templates/composition-diagram.md` to reflect the change.

### Step 4: Record Progress

Record a progress session documenting what was fixed, which findings were addressed, and the validation outcome. Use `type: review-fix` for the session entry.

### Recommend Re-Review

After fixes are complete, recommend running a phase review to verify the remediation.

## Output Format

### Inline Execution Output

```markdown
# Review Fix: Phase 3

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|

## Lesson Changes Applied
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern changes]
- Composition diagram sync: [description or "reviewed, no changes needed"]

## Validation
[type-check, lint, test results]
```
