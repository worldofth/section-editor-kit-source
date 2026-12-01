# Review Fix: Phase 7 — .wce.yml Onboarding

Instructions for remediating findings from the Phase 7 review report.

## Your Task

Read the review report, apply the scoped remediation decisions from the human-decision step, then execute the approved fixes. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `.claude/specs/config-editor-v2/reviews/phase-7-review.md` within spec `config-editor-v2` at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

1. **Review report**: Read `.claude/specs/config-editor-v2/reviews/phase-7-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse lesson and template catalogue recommendations.

2. **Human-decision handoff**: Read the human-decision handoff artifact. This contains the scoped decisions — which findings to fix, which lessons to apply, which template changes to make. **Follow these decisions exactly. Do not re-ask the human for scoping — it has already been decided.**

3. **Lessons index**: Read `lessons/index.yaml` for current lesson state.

4. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml` for current state.

5. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Present Scope Summary

Summarise the human-decision handoff's scoping decisions:
- Which code findings are approved for fixing
- Which lesson changes are approved
- Which template catalogue changes are approved

Confirm the scope and proceed.

### Step 2: Assess Complexity

Evaluate each scoped finding:

**Inline fix** (default for small, contained changes):
- Affects 5 or fewer files total
- No tests need rewriting

**Task creation** (for complex or cross-cutting fixes):
- Affects 6+ files
- Requires new test infrastructure
- Would take more than ~30 minutes of focused work

### Step 3: Execute Fixes

**For inline fixes:**
1. Make the code changes
2. Run validation commands from `config/commands.json` to verify
3. Record what was changed and why

**For lesson changes:**
1. Read `lessons/index.yaml`
2. Apply weight adjustments, summary rewrites, new lessons, or deprecations as scoped
3. For new lessons: write `lessons/{id}.md` first, then edit `lessons/index.yaml`

**For template catalogue changes:**
1. Read the relevant template file
2. Apply the modification as scoped
3. Update `templates/composition-diagram.md` if the change affects pattern descriptions

### Step 4: Validate

Run all validation commands to confirm fixes don't introduce regressions:
- `make test` (PHP tests)
- `npm run type-check` (if TypeScript was touched)
- `npm run lint` (if TypeScript was touched)
- `npm run build` (if TypeScript was touched)

### Step 5: Write Handoff

Write the review-fix result handoff recording:
- Which findings were fixed and how
- Which findings were deferred to new tasks (with task IDs)
- Validation results after fixes
- Any unexpected issues encountered

## Boundaries

- Follow the human-decision scoping exactly — do not fix findings that were not approved
- Do not re-scope or re-negotiate with the human
- Do not modify the review report
- Do not update task status or progress index — the documentation step handles that

## Output Format

Write the review-fix result to the handoff file path provided by the orchestrator.
