# Feature: Review-Fix Skill & Lesson Lifecycle

## Problem Statement

Two related gaps in the praxis framework compound each other. First, after a review produces findings, the fix cycle is entirely unstructured — fixes happen ad-hoc in conversation, progress entries are missed, lessons aren't extracted, and re-review doesn't happen. The framework has a review skill but no structured remediation skill to close the loop. Second, lessons are passive reference material with no prescription mechanism, no usage tracking, and no feedback loop. The coding-agent sees only one-line summaries, tasks don't specify which lessons matter, and compact-lessons operates without usage data. The sections-field spec is the cautionary example: it was clearly a refactor, but coding agents kept creating backwards compatibility because no one prescribed the `refactors-replace` lesson explicitly for those tasks.

These problems reinforce each other. Structured review remediation creates a natural point to evaluate and update lessons. Lesson prescription creates a natural thing for reviews to check. Solving them together creates a closed loop: lessons are prescribed at planning time, applied during coding, self-reported in progress, evaluated during review, and updated during review-fix.

## Epistemic Humility

### What We Know (HIGH confidence)

The current review-fix workflow is unstructured and loses information — fixes, progress entries, and lesson opportunities disappear into conversation history. The task-level `lessons` field is a simple additive change to the data model that doesn't break existing tasks (absent field = empty list). The coding-agent self-reporting pattern follows the same approach used for deviations — narrative prose in a structured section. The review-agent already reads all lesson detail files, so cross-referencing prescribed vs applied vs outcome is an extension of its existing analysis. The review-fix skill follows the established conversational-with-agents pattern from `/work-next` (orchestration in skill, agents as first-level Task calls), which is proven to work.

### What We're Assuming (MEDIUM confidence)

The coding-agent will self-report lesson application accurately. It's possible agents will list all prescribed lessons as "applied" without genuinely engaging with them. The review-agent can catch this by checking whether the code actually follows the lesson's guidance, but that relies on the review-agent understanding the lesson well enough to verify compliance. `/create-plan` can make useful lesson suggestions — the planner reads full lesson detail so it has enough context, but matching lessons to phases requires judgment about what risks each phase carries. This might need iteration over a few specs to calibrate. The "do inline vs create tasks" complexity assessment in review-fix will broadly align with human intuition. The skill presents its assessment but the human decides, so misalignment is recoverable.

### What We Don't Know (Questions to resolve)

How much full lesson detail is too much in a coding-agent brief. If a task has three prescribed lessons with detailed origin stories and counter-examples, that could be 500+ words of lesson context. We'll learn whether this helps or bloats the brief. Whether lesson self-reporting produces genuinely useful data or becomes formulaic boilerplate that doesn't inform compact-lessons meaningfully. Whether the review-agent's lesson recommendations will be calibrated well — overly aggressive weight changes or premature deprecation suggestions could erode lesson quality.

### How We'll Learn

The first spec that uses lesson prescription will test whether the plan-to-task-to-brief-to-progress-to-review loop actually works end-to-end. After the first few tasks with prescribed lessons, review the self-reporting quality and adjust coding-agent instructions if reports are too shallow or formulaic. After the first review-fix cycle, assess whether the inline-vs-tasks complexity assessment matches human judgment. After compact-lessons runs with usage data for the first time, evaluate whether the data actually improved consolidation decisions.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Coding-agent self-reports accurately enough for usage tracking | Assumed (medium confidence) | Pending | - | Review-agent cross-references reports against code reality | - |
| A2 | /create-plan can usefully suggest lessons per phase | Assumed (medium confidence) | Pending | - | First spec with lesson prescription | - |
| A3 | Full lesson detail in briefs helps without bloating context | Assumed (medium confidence) | Pending | - | Coding-agent output quality with prescribed lessons | - |
| A4 | Review-agent lesson recommendations are well-calibrated | Assumed (medium confidence) | Pending | - | Human assessment of first few recommendation sets | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Data model & templates | Add `lessons` field to task index structure, `lessons_applied` to progress session template and index entry, update session .md template with Lessons Applied section | pending | - | - |
| 2 | Lesson prescription pipeline | Update `/create-plan` to suggest lessons per phase, `/create-tasks` to assign lesson IDs to tasks, `/work-next` to read full lesson detail for prescribed lessons and include in brief | pending | 1 | - |
| 3 | Coding & documentation agents | Update coding-agent to self-report lesson application, documentation-agent to capture and record lesson usage in sessions and progress index | pending | 2 | - |
| 4 | Review-agent lesson analysis | Add lesson recommendation section to review reports — cross-reference task `lessons` field (prescribed) vs progress entry `lessons_applied` (self-reported) vs actual code (reality), generate weight/summary/deprecation/new-lesson recommendations | pending | 3 | - |
| 5 | Review-fix skill | Create `/review-fix` skill — find review report (unstaged git first, then active spec phase lookup), present code findings and lesson recommendations, get human decisions on scope, assess inline vs task complexity, execute fixes via coding/validation/documentation agents, apply lesson index changes, create new lessons, record progress session, recommend running /review | pending | 4 | - |
| 6 | Compact-lessons update | Update `/compact-lessons` to read `lessons_applied` from progress indexes across completed specs for usage-informed consolidation | pending | 5 | - |

## Requirements

### Review-Fix Skill (`/review-fix`)

The skill is conversational with orchestration logic embedded directly (same pattern as `/work-next`). Agents are spawned as first-level Task calls.

**Finding the review report**: The skill first runs `git diff --name-only` to check for unstaged review report files matching the pattern `reviews/phase-*-review.md`. If found, it reads that file. If not found, it reads the active spec from `.claude/specs/active.yaml`, determines the current phase from the spec's `tasks/index.yaml`, and looks for `reviews/phase-N-review.md` in the spec's reviews directory. If neither approach finds a report, it asks the user to provide a path.

**Presenting findings**: The skill parses all findings from the report (identified by severity prefix: C1, H1, M1, L1 etc) and any lesson recommendations. It presents both to the user and asks what they want to fix.

**Getting human decisions**: The user responds with their scope — "fix all", specific finding IDs, exclusions ("fix all except L3"), or per-finding instructions ("H1 — fix but use approach X"). The skill accepts these as the work scope.

**Complexity assessment**: The skill assesses whether the scoped work is small enough to execute inline or complex enough to warrant creating tasks for `/work-next`. It presents its assessment with rationale and the human makes the final decision.

**Inline execution path**: Spawn coding-agent with review report context, human decisions, and specific findings to address. Spawn validation-agent to verify fixes. If validation passes, spawn documentation-agent to write a progress session with `type: review-fix`. Apply any approved lesson index changes (weight adjustments, summary rewrites, deprecation). Create any new lessons approved by the human. End by recommending the user run `/review` to verify the fixes.

**Task creation path**: Write task `.md` files with fix context. Edit `tasks/index.yaml` to add new fix tasks with `status: pending`. The user picks them up with `/work-next`.

**Lesson management**: The skill handles both updating existing lessons (weight changes, summary rewrites, deprecation) and creating new lessons. New lessons follow the established two-step pattern: write `.claude/lessons/{id}.md`, then edit `.claude/lessons/index.yaml` to append the entry and increment `total_lessons`. All lesson changes require human approval before applying.

### Task-Level Lesson Prescription

The task entry in `tasks/index.yaml` gains a new optional field: `lessons: []`. This is a list of lesson ID strings from `lessons/index.yaml`. When absent or empty, the task has no prescribed lessons — the coding-agent still receives the usual index summaries.

`/create-plan` reviews `lessons/index.yaml` (full detail access) during planning and identifies which lessons are relevant to each phase. It notes these in the plan output per phase. Not every phase needs lessons — only where there's a genuine risk that the coding-agent would make a mistake the lesson could prevent.

`/create-tasks` reads the plan's lesson suggestions and assigns specific lesson IDs to individual tasks via the `lessons` field. Inherits phase-level suggestions but can adjust per task.

`/work-next` checks the task's `lessons` field during brief-building. If present, it reads the corresponding `.claude/lessons/{id}.md` files and includes their full content in the coding-agent brief. The index summaries continue to be included as before — prescribed lessons add full detail on top of the summaries, they don't replace them.

### Lesson Usage Tracking

The coding-agent self-reports which prescribed lessons it applied. When a task has lessons prescribed (the `lessons` field is populated), the coding-agent includes a "Lessons Applied" section in its output. For each prescribed lesson, it notes whether it was applied and a brief description of how it influenced the implementation. If a prescribed lesson wasn't relevant to the actual work, it says so.

The documentation-agent captures the "Lessons Applied" section from the coding-agent output and includes it in the progress session `.md` file. It also adds a `lessons_applied: []` field to the session entry in `progress/index.yaml` — a list of lesson IDs that were reported as applied. This makes lesson usage queryable from the index without reading full session files.

### Review-Agent Lesson Analysis

The review-agent's report gains a new section: "Lesson Recommendations." The agent has three data sources forming a triangle of verification: the task definition's `lessons` field says which lessons should have been applied, the progress entry's `lessons_applied` and the session's "Lessons Applied" narrative say which lessons the coding-agent claimed to apply and how, and the actual code shows whether the lessons were genuinely followed.

The review-agent cross-references all three to produce recommendations. If a task prescribed `refactors-replace` and the progress entry says it was applied, but the code still has backwards-compatibility shims, that's both a code finding and a signal that the lesson may need a clearer summary. If a non-prescribed lesson was violated (e.g., `barrel-files` wasn't prescribed but a barrel file was created), that's a recommendation to prescribe it for similar tasks in the future.

Recommendation types: weight adjustments (increase or decrease by 1, with rationale), summary rewrites (if the one-liner isn't clear enough), deprecation suggestions (lesson hasn't been prescribed or violated in a long time), merge suggestions (two lessons cover overlapping ground), and new lesson suggestions (patterns observed in the review that aren't captured by any existing lesson).

### Compact-Lessons Enhancement

`/compact-lessons` gains access to usage data. It reads `lessons_applied` fields from `progress/index.yaml` across completed specs (listed in `.claude/specs/completed.yaml`) to build a usage profile per lesson: how often prescribed, how often applied, how often cited in review recommendations. This data informs consolidation decisions — a lesson that's been prescribed 20 times and applied 18 times is more valuable than one that's never been prescribed.

## Architecture Overview

All changes are to markdown skill/agent definition files and YAML data formats. No application code changes. The review-fix skill follows the established conversational-with-agents pattern from `/work-next`: orchestration logic embedded in the skill, coding/validation/documentation agents spawned as first-level Task calls (per `conversational-vs-autonomous` lesson — agent depth stays at one level).

The lesson prescription flow is additive to existing structures — a new optional field on tasks, a new optional section in progress sessions, a new section in review reports. Existing tasks without a `lessons` field continue to work unchanged.

## Data Models

### Task Entry (addition to `tasks/index.yaml`)

```yaml
- id: xx-1-1
  title: Task title
  # ... existing fields ...
  lessons: [refactors-replace, barrel-files]  # NEW — optional, list of lesson IDs
```

### Progress Session Entry (addition to `progress/index.yaml`)

```yaml
- number: 1
  timestamp: 2026-03-16T00:00:00Z
  task_id: xx-1-1
  task_title: "Task title"
  status: passed
  type: standard  # or "review-fix" for review remediation sessions
  file: session-001.md
  lessons_applied: [refactors-replace]  # NEW — optional, list of lesson IDs applied
```

### Progress Session .md (new section)

```markdown
### Lessons Applied
`refactors-replace` — Removed the legacy config path entirely rather than maintaining a fallback.
The spec calls for migration to theme-based config, so the old plugin-directory resolution was deleted
instead of kept as a secondary path.

`barrel-files` — Not applicable to this task's changes (no new module exports were created).
```

### Review Report (new section)

```markdown
## Lesson Recommendations

### Prescribed vs Applied Analysis
Task xx-1-1 prescribed `refactors-replace`. The progress entry reports it was applied:
"removed legacy config path entirely." Code review confirms this — no backwards-compatibility
shims found. Lesson was effective.

Task xx-1-2 prescribed `barrel-files`. The progress entry reports it was not applicable.
Code review confirms — no barrel exports created. Prescription was unnecessary for this task.

### Recommendations
- `refactors-replace`: Increase weight from 2 to 3. Applied successfully in two tasks this phase.
  The lesson prevented the same backwards-compatibility mistake seen in sections-field.
- `acceptance-criteria`: Suggest prescribing for Phase 2 tasks. The acceptance criteria for xx-2-1
  don't fully capture the stated goal in the task notes.
- NEW LESSON: Consider creating a lesson about [pattern observed]. Seen in xx-1-3 where [description].
```

## Testing Strategy

This is a praxis infrastructure change — all modifications are to skill/agent markdown definitions and YAML data formats. Validation is functional: the updated skills and agents work correctly when invoked in practice.

Phase-level validation through manual testing of each workflow: verify `/create-plan` suggests lessons, `/create-tasks` assigns them, `/work-next` includes full detail in briefs, coding-agent self-reports, documentation-agent records usage, review-agent cross-references and recommends, and `/review-fix` handles the full remediation cycle.

The first real spec that uses the updated framework serves as the end-to-end reality test for assumption validation (A1-A4).

## Acceptance Criteria

The `/review-fix` skill finds review reports from unstaged git changes (primary) or active spec phase lookup (fallback). It presents code findings and lesson recommendations from the report, accepts human decisions on scope, assesses inline vs task complexity with human final decision, executes inline fixes via coding/validation/documentation agents, creates tasks for complex fixes, applies approved lesson index changes, creates new lessons, records a `type: review-fix` progress session, and ends by recommending the user run `/review`.

Tasks carry an optional `lessons` field with lesson IDs. `/work-next` reads full lesson detail for prescribed lessons and includes it in the coding-agent brief alongside index summaries.

The coding-agent self-reports lesson application with per-lesson narrative. The documentation-agent records lesson usage in both the session `.md` (prose section) and the progress index entry (`lessons_applied` field).

The review-agent cross-references the task `lessons` field (prescribed), progress `lessons_applied` (self-reported), and actual code (reality) to produce a Lesson Recommendations section in the review report with weight adjustments, summary rewrites, deprecation suggestions, and new lesson proposals.

`/compact-lessons` reads `lessons_applied` from progress indexes across completed specs to inform consolidation with real usage data.

## Review Triggers

- After Phase 2 (prescription pipeline complete — reality-test the plan→task→brief flow before building on it)
- After Phase 5 (review-fix skill complete — test the full review→fix→re-review cycle)
- When 3+ tasks deviate from plan
- User request
