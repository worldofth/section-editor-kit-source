# Review Fix: Phase 4 — Section Config Edit Experience

Instructions for remediating findings from the Phase 4 review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read the review report, present its findings and lesson recommendations to the human for scoping decisions, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `{{review_report_path}}` within spec `config-editor-v2` at `{{spec_path}}`.

### Context Loading Procedure

1. **Review report**: Read `{{review_report_path}}`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse "Lesson Recommendations" and "Template Catalogue Recommendations" sections.

2. **Lessons index**: Read `lessons/index.yaml` for current lesson state.

3. **Task index**: Read `{{spec_path}}/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

4. **Config**: Read `config/commands.json` for validation commands.

5. **Human-decision handoff**: If the orchestrator provides a human-decision handoff path, read it. The scoping decisions have already been made — honour those decisions rather than re-asking the human. The human-decision handoff records which findings to fix, which lessons to apply, and which template updates to make.

## How to Work

### Step 1: Present Findings

Present all code findings organized by severity, all lesson recommendations, and all template catalogue recommendations from the review report.

If you have the human-decision handoff, state which decisions were already made and confirm you'll proceed with those.

If no human-decision handoff, ask: "What would you like to fix?"

### Step 2: Get Human Scoping Decisions

If scoping was already provided via the human-decision handoff, skip this step.

Otherwise, accept scope in standard forms:
- "Fix all" — every finding at every severity, plus all lessons and templates
- Specific finding IDs
- Severity-scoped
- Per-finding instructions

### Step 3: Assess Complexity

Evaluate each scoped finding per standard thresholds (inline fix vs task creation vs sub-phase).

### Step 4: Execute

Follow the Inline Execution or Task Creation path as appropriate. See `.claude/templates/review/review-fix.md` for full details on both paths.

### Phase 4 Specific Notes

- Changes to `AdminPages.php` (PHP) require `make test` validation
- Changes to React components require `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`
- If fixes touch the recursive nesting pattern, verify at minimum 2 levels of nesting still work
- Do NOT modify `ConfigTransformer.php` — that is Phase 5 scope
- If a finding involves the round-trip gap, it should have been excluded from the review. Confirm with the human before acting on it.

### Validation

Run all relevant validation commands from `config/commands.json`. Fix all validation errors encountered, including pre-existing ones.

### Apply Lesson Changes and Template Catalogue Changes

Apply inline using the processes in `.claude/templates/review/review-fix.md`.

### Recommend Re-Review

After fixes complete, recommend running a phase review to verify remediation.

## Output Format

Follow the output format in `.claude/templates/review/review-fix.md` — inline execution output or task creation output depending on the path taken.
