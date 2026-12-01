# Feature: Praxis v3

## Problem Statement

The praxis system (v2) works but has accumulated operational friction now visible across multiple projects (wp-component-editor, quiz-widget). The pipeline architecture is linear when it should be iterative — validation only reports pass/fail without qualitative feedback, leading to issues that persist until phase review. Custom worktree scripts duplicate functionality now available natively in Claude Code. All agents default to opus regardless of task complexity, hitting usage limits unnecessarily. Commit messages are inconsistent across tasks. Context monitoring uses percentages that are meaningless at 1M token windows. The `/review` skill is a redundant dispatcher that interrupts the natural task flow. There is no mechanism for agents to report process friction, so prompt quality issues go undetected until a human notices patterns.

This spec addresses all of these as a single coordinated refactor, removing old approaches and replacing them with cleaner alternatives.

## Epistemic Humility

### What We Know (HIGH confidence)

- The Task tool accepts `isolation: "worktree"` as an inline parameter, creating worktrees under `.claude/worktrees/` with automatic cleanup for unchanged worktrees and persistence for changed ones
- The existing `next_step` signaling mechanism in handoff artifacts supports the evaluator-to-generator loop without changes to the orchestrator's core control flow
- The `/review` skill is purely a dispatcher — review tasks are already authored by `create-tasks` at phase boundaries and can be picked up by the orchestrator's next-pending logic
- Commit message format is a template-level change enforced in documentation templates
- The quiz-widget project uses identical praxis templates, confirming changes here apply universally

### What We're Assuming (MEDIUM confidence)

- That `isolation: "worktree"` worktrees persist their changes in a way the merge script can access — the branch name and path need to be discoverable by the orchestrator after the Task tool call returns
- That sonnet is capable enough for the evaluator role, providing qualitative code feedback beyond mechanical pass/fail
- That the slim browser-site registry is sufficient — we may find we need more worktree metadata than just "has browser site"
- That process reflections will produce actionable prompt improvements worth the token cost of generating them on every step
- That `.claude/worktrees/` paths remain stable through multi-step pipelines (worktree created, browser site provisioned, used across multiple evaluator iterations, cleaned up after documentation)

### What We Don't Know (Questions to resolve)

- Exactly how the orchestrator discovers the worktree path and branch after a Task tool call with `isolation: "worktree"` completes — does the Task tool return this metadata in its result?
- How extended thinking is configured for skills — is it a setting, a flag, or something in the skill's YAML frontmatter?
- Whether Claude's worktree auto-cleanup can be deferred until after the merge script runs (we need changes to persist through commit and rebase, then clean up)

### How We'll Learn

- Phase 1 focuses on worktree migration — we discover the isolation parameter's behavior in practice, validating A1 and A5
- Phase 2 tests the evaluator feedback loop on real tasks — we learn whether sonnet's qualitative feedback is actionable (A2)
- Process reflections are evaluated after one full phase of tasks to decide if they're worth the cost (A3)
- Extended thinking configuration is researched and tested during Phase 4 (A4)

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Task tool isolation: "worktree" returns worktree path/branch metadata | Assumed (medium) | Pending | - | Phase 1 implementation | - |
| A2 | Sonnet provides useful qualitative code feedback as evaluator | Assumed (medium) | Pending | - | Phase 2 real-task testing | - |
| A3 | Process reflections produce actionable prompt improvements | Assumed (medium) | Pending | - | After first full phase review | - |
| A4 | Extended thinking can be enabled per-skill via configuration | Assumed (medium) | Pending | - | Phase 4 implementation | - |
| A5 | .claude/worktrees/ paths remain stable through multi-step pipelines | Assumed (medium) | Pending | - | Phase 1 parallel execution test | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Bootstrap | Create `.claude-v3/` directory structure and copy unchanged assets (config, lessons, docs, architecture diagrams, completed specs) | planned | - | project-plan.md |
| 2 | Templates and handoff formats | Build all new templates in `.claude-v3/templates/`: generator templates, evaluator template, documentation with new commit format, all handoff formats including process reflection, base pipelines with model fields, updated review templates with process observations, updated composition diagram | planned | 1 | project-plan.md |
| 3 | Schemas and references | Build updated schema reference docs in `.claude-v3/references/`: task-folder-schema with generator/evaluator naming and model fields, handoff-index-schema with token-based thresholds, manifest-schema with updated step mappings | planned | 2 | project-plan.md |
| 4 | Scripts | Copy and update retained WordPress provisioning scripts with `.claude/worktrees/` paths, update merge script, omit deprecated worktree lifecycle scripts | planned | 1 | project-plan.md |
| 5 | Skills | Build all skills in `.claude-v3/skills/`: work-next orchestrator with generator/evaluator loop and isolation:worktree, planning skills with opus+extended-thinking, management skills adapted for v3, no review skill | planned | 2,3,4 | project-plan.md |
| 6 | Diagrams | Build updated praxis diagrams in `.claude-v3/diagrams/praxis/` reflecting new pipeline, worktree, and feedback architecture | planned | 5 | project-plan.md |
| 7 | Cutover | Pre-cutover verification, rename ceremony (`.claude` → `.claude-old`, `.claude-v3` → `.claude`), post-cutover verification and cleanup | planned | 1-6 | project-plan.md |

## Requirements

### Pipeline Architecture

The pipeline changes from a linear chain to an iterative loop embedded within the chain. The full flow is: scout (optional) then generator then evaluator, with evaluator able to send back to generator up to 3 times (4 total generator calls), then documentation.

The evaluator is a single integrated assessment step that replaces both the old validation step and the old browser-testing step. When the task's `validations` array includes `browser`, the evaluator runs browser tests as part of its checks. The evaluator's internal sequence is: type-check, lint, test, build, browser tests (if applicable), qualitative code review, verdict.

The evaluator produces a handoff with three sections: mechanical results (pass/fail per check with full error output), qualitative feedback (targeted issues with what/why/suggestion in plain English), and a verdict (pass or iterate). When the verdict is "iterate", the evaluator writes `next_step: generator` in its handoff. On the final iteration (3rd evaluator call), if issues remain, the verdict is "fail" — it does not send back to the generator.

The generator on retry receives: original task context, the evaluator's feedback handoff, and the current state of changed files via git diff.

### Worktree System

Parallel task execution uses `isolation: "worktree"` on Task tool calls instead of custom shell scripts. Claude creates worktrees under `.claude/worktrees/` and manages their git lifecycle. The orchestrator still handles sequential merging via `worktree-merge.sh` (updated for new paths) because Claude's worktree system does not perform rebasing onto main.

WordPress browser-site provisioning scripts (worktree-wp-setup.sh, worktree-nginx.sh, worktree-hosts.sh, worktree-db.sh) are retained but updated to work with `.claude/worktrees/` paths instead of `<project>-worktrees/wt-<task-id>` paths.

A slim registry replaces the full worktree registry. It tracks only which worktrees have browser sites provisioned, so the orchestrator knows what Docker resources to tear down. It no longer tracks worktree paths, branches, or creation timestamps.

The following are removed: `worktree-setup.sh`, `worktree-cleanup.sh`, `worktree-cleanup-all.sh`, `worktree-registry.sh`, stale worktree detection logic (step 0 of orchestrator session start), sibling `<project>-worktrees/` directories, and `additionalDirectories` settings entries referencing them.

### Model Assignment

Each pipeline step in a task folder's `index.yaml` carries a `model` field specifying which model to use. Each task entry in the global `tasks/index.yaml` carries a `default_model` field. Step-level model overrides the task-level default. The orchestrator reads the model field and passes it when spawning subagents via the Task tool.

Default assignments set by `create-tasks`: generator=sonnet, evaluator=sonnet, scout=haiku, documentation=haiku, review=opus. These defaults can be overridden per-task or per-step during the composition dialogue or by editing the task index directly.

The create-spec, create-plan, and create-tasks skills are configured to use opus with extended thinking enabled.

### Process Reflection

Every agent (generator, evaluator, scout, documentation) produces a process reflection handoff alongside its functional handoff. The format is lightweight: what went well, what went wrong, friction encountered, and suggestions for prompt improvement.

Phase review tasks read all process reflections from the phase and aggregate patterns. The review report includes a "Process Observations" section with friction patterns and prompt improvement suggestions. The human confirms which suggestions to act on before the review-fix step makes changes.

### Commit Messages

All commits follow the format `[task-id]: type - message` where type is one of: `feat`, `fix`, `refactor`, `review`, `chore`. The first line stays under 72 characters. The body is flowing prose describing what changed and why. The trailer is `Co-Authored-By: <model name> <noreply@anthropic.com>` preserving the current model attribution.

### Context Monitoring

Context monitoring uses absolute token counts instead of percentages. Agents report `tokens_used` in their handoff context stats. The orchestrator issues an advisory at 250k tokens ("consider stopping at next natural break") and a strong recommendation at 300k tokens ("strongly recommend starting fresh session"). The `window_percentage` field is removed from handoff schemas.

## Architecture Overview

The system retains its orchestrator-dispatches-subagents architecture. The orchestrator (work-next skill) reads task pipeline definitions and spawns agents via the Task tool. The key architectural changes are:

The pipeline step types change from `scout → coding → validation → browser-testing → documentation` to `scout → generator → evaluator → documentation`, with the evaluator subsuming validation and browser testing into a single assessment step with an iterative feedback loop.

Worktree isolation shifts from shell-script-managed to Claude-native, with the orchestrator passing `isolation: "worktree"` on Task tool calls. The merge flow (rebase + fast-forward) remains orchestrator-managed.

Model selection becomes data-driven through task manifest fields rather than implicit (everything defaults to the conversation's model).

## Data Models

### Evaluator Handoff Format

```yaml
# Mechanical Results
status:
  typecheck: passed | failed | skipped
  lint: passed | failed | skipped
  test: passed | failed | skipped
  build: passed | failed | skipped
  browser: passed | failed | skipped | not-applicable
  overall: passed | failed

# Errors (only if any check failed)
errors:
  - check: typecheck
    command: "npm run type-check"
    exit_code: 1
    output: |
      [full unedited error output]

# Qualitative Feedback (only if issues found beyond mechanical failures)
feedback:
  - issue: "Brief description of the problem"
    why: "Why this matters or what it affects"
    suggestion: "What to change and how"
    files: ["src/components/Foo.tsx"]

# Verdict
verdict: pass | iterate | fail
iteration: 1

# Context
context_stats:
  tokens_used: 45000
```

### Process Reflection Format

```yaml
agent_step: generator | evaluator | scout | documentation
went_well:
  - "Description of what worked smoothly"
went_wrong:
  - "Description of friction or failure encountered"
suggestions:
  - "Specific prompt improvement suggestion"
```

### Task Index Model Fields

```yaml
# In tasks/index.yaml per task entry (new field):
- id: spec-1-1
  default_model: sonnet
  # ... existing fields

# In tasks/{id}/index.yaml per pipeline step (new field):
pipeline:
  - step: generator
    model: sonnet
    # ... existing fields
```

### Commit Message Format

```
[task-id]: type - Brief summary under 72 chars total

Flowing prose description of what changed and why.

Co-Authored-By: Claude Opus 4.6 (1M context) <noreply@anthropic.com>
```

## Testing Strategy

This is a refactor of praxis infrastructure — the deliverables are prompt files, YAML schemas, and shell scripts. Testing happens through execution on real tasks.

Unit validation: after each phase, run the modified pipeline on a real task in wp-component-editor or quiz-widget to verify end-to-end behavior. The evaluator feedback loop is testable by intentionally introducing a code issue and verifying the evaluator catches it and the generator fixes it on retry. Worktree changes are testable by running a parallel batch and verifying worktrees appear under `.claude/worktrees/`, merge correctly, and clean up. Model assignment is verifiable by checking the orchestrator's narration for correct model per agent. Commit message format is verifiable by inspecting git log after tasks complete. Browser testing for worktree-provisioned sites validates the updated WordPress scripts work with `.claude/worktrees/` paths.

## Acceptance Criteria

1. The `/review` skill no longer exists. Review tasks are picked up naturally by the orchestrator's next-pending logic without suggesting `/review` at phase boundaries.
2. Running `/work-next` with parallel tasks creates worktrees under `.claude/worktrees/` via `isolation: "worktree"`, not via custom setup scripts. Sibling `<project>-worktrees/` directories are removed.
3. The generator and evaluator iterate up to 3 evaluator calls (4 total generator calls), with targeted qualitative feedback flowing back to the generator alongside mechanical error output.
4. Browser testing runs as part of the evaluator step, not as a separate pipeline step.
5. Each subagent is spawned with the model specified in its pipeline step definition. Default assignments match: generator=sonnet, evaluator=sonnet, scout=haiku, documentation=haiku, review=opus.
6. Every agent produces a process reflection handoff. Phase review tasks consume these and surface aggregated patterns.
7. All commits follow `[task-id]: type - message` format with `Co-Authored-By` trailer preserving model name.
8. Context monitoring uses absolute token counts with advisory at 250k and strong recommendation at 300k. No percentage-based thresholds remain.
9. The create-spec, create-plan, and create-tasks skills use opus with extended thinking enabled.
10. No references to old naming (coding step, validation step) or old worktree paths (sibling directories) remain in templates or orchestrator.

## Review Triggers

- After Phase 1 (worktree migration) — reality-test assumptions A1 and A5 about isolation: "worktree" behavior
- After Phase 2 (evaluator implementation) — reality-test assumption A2 about sonnet's qualitative feedback capability
- After first full phase of tasks using the new system — evaluate process reflections (A3)
- When 3+ tasks deviate from plan
- User request
