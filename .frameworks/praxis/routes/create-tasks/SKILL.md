---
name: create-tasks
description: Transform plan into a task index with phase definitions, task IDs, dependencies, and metadata. Use after plan is created, or when the user says "create tasks", "generate tasks from the plan", "set up the task list", or wants to turn an implementation plan into actionable tasks with pipeline structure, validation requirements, and advisory template patterns.
user-invocable: true
argument-hint: <plan-path>
model: opus
effort: max
---

Transform an implementation plan into a structured task index. The index captures all task metadata, dependencies, phases, validations, and advisory template patterns. Task folder creation (prompt files, manifests, handoff indexes) is the responsibility of `create-next-tasks`, which reads this index at execution time.

**Philosophy**: Tasks as enacted potentials, not fixed steps. Tasks can evolve and be restructured as learning reveals better approaches.

## Context Loading on Startup

1. Read `project-plan.md` from spec folder
2. Read `spec.md` (understand requirements and phases)
3. Read `.context/praxis/lessons/index.yaml` (lesson summaries), then Glob `.context/praxis/lessons/*.md` and Read all detail files (understand what typically needs review -- full context needed to cite lessons in task briefs)
4. Read `.context/praxis/config/commands.json` (validation commands)
5. Read `.context/praxis/templates/composition-diagram.md` (template catalogue patterns -- used for advisory suggestions in index entries)
6. Read `.context/praxis/templates/tasks-index.yaml` (index output format template)

## Primary Tools

- **Read** -- understand plan structure, requirements, composition diagram, and templates
- **Write** -- create the global task index and progress index

## Process

### Phase 1: Plan Analysis

1. **Read project-plan.md** to understand the implementation approach, paying attention to the "Diagram Impact" section which maps existing diagrams to the tasks that affect them, and the "Lesson Suggestions" section which identifies lesson-task pairings.

2. **Build a flat task list with phase grouping**: Every task is a leaf task at the same level -- no parent tasks, no children nesting. Each task has a `phase` integer field grouping it with related tasks. Phase numbers correspond to the spec's implementation phases. Dependencies between tasks handle ordering, not hierarchy. The `meta.phases` array provides phase numbers and titles for display.

3. **Mark complexity** from planning stage (15min, 30min, 1hr, 2hr, 4hr, 8hr, 16hr).

4. **Identify dependencies** between tasks.

5. **Assign diagram paths** from the plan's "Diagram Impact" section. For each task that the plan identifies as affecting a diagram, set the `diagrams` array to the list of diagram file paths (relative to `.context/praxis/diagrams/`, e.g. `["feature/auth-flow.md"]`). Tasks with no diagram impact get an empty array. **Only reference a diagram file that already exists.** If the plan calls for a diagram that has not been authored yet, either author (or stub) it at the referenced path as part of task creation, or leave the reference out until it exists — never populate a `diagrams` array with an unauthored file. A dangling reference makes every affected task's documentation-step diagram-evaluation a guaranteed no-op (the agent re-discovers the absent file and burns a read confirming it every phase), and no diagram is ever produced. When in doubt, prefer an empty `diagrams` array over a reference to a file that is not on disk.

6. **Assign lesson IDs** from the plan's "Lesson Suggestions" section. For each task that the plan identifies as benefiting from specific lesson context, set the `lessons` array to the list of lesson IDs (e.g., `[refactors-replace, barrel-files]`). Not every task gets lessons -- only where the plan identified a genuine risk that a specific lesson could prevent a known mistake. Tasks with no lesson suggestions get an empty array.

7. **Mark human review flags** for tasks involving database schema changes, authentication or authorization logic, security-sensitive operations, external API integrations, payment or billing logic, high complexity (8hr+ estimates), phase completion boundaries, or any situation where human judgment is needed.

8. **Note advisory template patterns**: For each task, note which template catalogue patterns from `.context/praxis/templates/composition-diagram.md` are likely relevant. Record these as an `advisory_template` field in the index entry. This is advisory only -- `create-next-tasks` uses the composition diagram to make the final selection at execution time. Common patterns:
   - `generator/skill-implementation.md` -- task creates or modifies praxis infrastructure (skills, agents, templates, reference docs under `.frameworks/praxis/`)
   - `generator/react-component.md` -- task touches React components, hooks, or JSX
   - `generator/refactor.md` -- task explicitly says "refactor", "migrate", "replace", or "restructure"
   - `generator/general.md` -- everything that does not match the above categories

9. **Determine validations**: For each task, determine the `validations` array based on what the task produces. Use validation command names from `.context/praxis/config/commands.json`. Typical values: `type-check`, `lint`, `test`, `build`, `browser`. Tasks that only modify praxis infrastructure (skills, templates, reference docs) often need no automated validation (`validations: []`). Tasks modifying TypeScript source always need `type-check`. Tasks with business logic need `test`. Tasks with UI changes need `browser`.

10. **Build-profile-vs-spec parity check**: Before finalising the task list for any phase whose tasks touch field types, field components, or any feature gated by a build profile, confirm the spec's free/premium split paragraph matches the actual `build-profiles/free.yaml` and `build-profiles/premium.yaml` content. The check is mechanical: read both build-profile YAMLs, list every flag and field type the relevant phase touches, and confirm each appears in the build profile the spec claims gates it. Mismatch (e.g., spec says "Phase 5 lands in free" but `build-profiles/free.yaml` does not enable the relevant field group) is a Phase 0 finding that MUST be surfaced at task-creation time, not deferred to browser-test iteration. Record any mismatch in the Composition Dialogue (Phase 2 below) as an explicit item for the human to resolve before the index is committed. Reference: wpi-5-4 iter-1 (wordpress-integrations Phase 5) surfaced a free-vs-premium mismatch only at browser-test time after the mismatch had been silently in place since spec authoring; promoted to task-creation-time check in the full-spec review (Section 3 Recommendation 4).

### Phase 2: Composition Dialogue

Present the full task index to the human for review. This is where the index structure gets validated before `create-next-tasks` consumes it.

For each phase's tasks, present a concise summary:

```
Task [id]: [title]
  Phase: [N]
  Complexity: [estimate]
  Dependencies: [list or none]
  Validations: [list]
  Advisory template: [generator template suggestion]
  Lessons: [list or none]
  Requires human review: [yes/no]
```

Then ask:

> This is the proposed index structure for Phase [N]. Any adjustments needed?
> Options: change task breakdown, adjust dependencies, update validations, change complexity estimates, adjust template suggestions, modify lesson assignments, add or remove human review flags.

When the human confirms (or says "looks good", "proceed", etc.), lock in the structure. When they request changes, apply them and re-present the affected tasks for confirmation.

Group similar tasks within a phase for efficiency. Only present individually when a task has unusual characteristics (mixed technology, complex context, multiple validation types).

### Phase 3: Review Task Auto-Creation

At the end of each phase, automatically add a review task using `templates/base/review-pipeline.yaml`. The review task's review step uses `templates/review/phase-review.md`.

For each phase in the plan:

1. Create a review task with id `{spec-prefix}-{phase}-review` (e.g., `auth-1-review`, `auth-2-review`).
2. Set its dependencies to all task IDs in that phase (so it runs only after the phase is complete).
3. Set `requires_human_review: true`.
4. Set `validations: []` (review tasks do not run automated validation).
5. Set `complexity: 1hr`.
6. Set `advisory_template: review/phase-review.md`.

Review tasks are index entries only -- `create-next-tasks` creates the folder structure when the review task is executed.

### Phase 4: Final Tasks Auto-Creation

After all phase review tasks have been created, automatically add two final tasks that ensure every spec gets a holistic review and clean admin closure.

#### 1. Full-Spec Review Task

- **id**: `{spec-prefix}-review-full`
- **title**: "Full-spec review"
- **phase**: 999
- **complexity**: 2hr
- **requires_human_review**: true
- **validations**: []
- **dependencies**: all phase review task IDs (e.g., `[auth-1-review, auth-2-review, auth-3-review]`) -- so it runs only after every phase has been individually reviewed
- **default_model**: opus
- **advisory_template**: review/full-spec-review.md

#### 2. Spec Completion Admin Task

- **id**: `{spec-prefix}-final`
- **title**: "Spec completion — remove from active, add to completed"
- **phase**: 999
- **complexity**: 15min
- **requires_human_review**: false
- **validations**: []
- **dependencies**: `[{spec-prefix}-review-full]`
- **default_model**: sonnet
- **advisory_template**: generator/general.md
- **Also sets the phases-table Status column.** Besides moving the spec from `active.yaml` to `completed.yaml`, the task sets the Status cell of every row in `spec.md`'s Implementation Phases table to `complete` or `superseded (<successor>)`, so a closed spec's table is never left reading `pending`. `create-next-tasks` writes this into the `-final` task's generator prompt. Origin: plugin-directory-submission pds-review-full Section 3 Rec 5 (that spec, docs-site and marketing-site all closed with their planned phases still `pending`).

Both tasks go in phase 999, which sorts after all implementation phases. This ensures every spec gets a final holistic review and clean admin closure without the user having to remember to add them manually.

### Phase 5: Global Index Creation

Create the global `tasks/index.yaml` in the spec folder. Use `.context/praxis/templates/tasks-index.yaml` as the structural template. The index includes the `next_task` field (set to the first pending task ID after creation).

Each task entry in the global index includes:

- `id`: unique identifier (e.g., "auth-1-1", "auth-1-2", "auth-2-1")
- `title`: clear description of what needs to be done
- `phase`: integer (or fractional for sub-phases, e.g., 5.5, 5.7) identifying the implementation phase
- `default_model`: default model for all steps in this task (e.g., "sonnet"); step-level `model` overrides this
- `complexity`: from planning (15min to 16hr)
- `status`: "pending"
- `dependencies`: array of task IDs that must complete first
- `validations`: array from ["type-check", "lint", "test", "build", "browser"]
- `advisory_template`: suggested generator template path (advisory -- `create-next-tasks` makes the final selection)
- `requires_human_review`: boolean
- `failure_count`: 0
- `last_failure_reason`: empty
- `diagrams`: array of diagram file paths this task may affect
- `lessons`: array of lesson IDs relevant to this task
- `deviations`: empty array
- `folder`: empty (null) -- task folders do not exist yet; `create-next-tasks` creates them just-in-time and fills in this field when a task is about to execute

### Phase 6: Progress Tracking Initialization

Create `progress/` directory and empty `progress/index.yaml` using `.context/praxis/templates/progress-index.yaml` template.

## Downstream Consumer

`create-next-tasks` is the downstream consumer of this index. When `work-next` selects a task for execution, it calls `create-next-tasks` to:

1. Read the task's index entry (including `advisory_template`, `validations`, `lessons`, `diagrams`)
2. Apply the composition diagram to finalize template selection
3. Create the task folder with `generator/prompt.md`, `evaluator/prompt.md`, `documentation/prompt.md`, `manifest.yaml`, and `handoffs/index.yaml`
4. Hand off to the pipeline executor

This split means `create-tasks` is the architect (structure and metadata) and `create-next-tasks` is the builder (folder creation and template composition).

## Fractional Phase Numbers

Support fractional phase numbers (5.5, 5.7) for sub-phases created by review-fix. When a review identifies issues that need new tasks rather than inline fixes, those tasks get fractional phase numbers to insert them after the current phase without renumbering existing phases. The `phase` field in both the global index accepts integers and floats. The `meta.phases` array also accepts fractional entries.

When creating the initial task list, use integer phase numbers. Fractional phases are created later by review-fix or manual task insertion. The skill should understand that sub-phases can be inserted after initial task creation and the index format supports this.

## No Standalone Test Tasks

Do not create separate tasks for writing tests (e.g., "Write unit tests for auth service", "Add test coverage for API endpoints"). The work-next execution cycle already requires the generator agent to write tests as part of each implementation task so that the evaluator agent can run them. A task with `"test"` in its `validations` array will not pass unless the generator agent produces working tests. Creating standalone test tasks leads to redundant work since the tests already exist by the time that task would execute. Instead, note testing considerations in the `lessons` field or the task title.

## File-Count References in Task Titles and Briefs (ftc-3-review T3)

When authoring task titles, task summaries, or any prompt content that names a file-count (e.g., "23 existing field-type YAMLs", "the 11 premium plugin files", "all 37 templates under `templates/generator/`"), prefer non-numeric phrases that describe the set rather than asserting a count — OR perform a live-read of the directory at task-authoring time and embed the verified count.

The two acceptable shapes:

- **Non-numeric set-reference**: "all existing field-type YAMLs in `configs/field-types/`", "every premium plugin entry under `site/web/app/plugins/wp-component-editor-pro/`", "the templates under `templates/generator/`". This shape stays correct regardless of how many files the directory contains at execution time.
- **Live-read-and-cite**: run `ls <directory> | wc -l` (or the equivalent Glob count) at task-authoring time and write the verified count into the brief. This shape pins a specific number but documents it as the snapshot value, so a generator who finds a different count at runtime can flag the drift cleanly.

The shape to avoid is the unverified-number quote — citing "23 existing YAMLs" without a current-state check produces a stale assertion the moment the directory grows or shrinks, and the generator burns reasoning cycles reconciling the prompt against reality. Reference: ftc-3-1 prompt cited "23 existing field-type YAMLs"; the actual directory contained 37 at task-execution time. The generator surfaced the discrepancy in Acceptance Reasoning and the work landed cleanly, but the friction was avoidable.

Apply the rule whenever the prompt cites a count of files in a directory, items in a list, callsites of a function, or members of any other enumerable set whose cardinality can drift between task-creation and task-execution.

## Playwright vs agent-browser — Browser-Gate Pre-Pinning (ifm-7.5-review T1)

When a task's acceptance criterion requires browser validation, pre-pin which tool is the browser-gate at task-creation time rather than letting the generator weigh the choice at iter-1. The pre-pin is a one-line note in the task brief that names the tool and the validation surface; it is also surfaced as a `lesson: live-user-reproductions-belong-to-agent-browser-not-playwright` entry on the task index.

The decision rule:

- **agent-browser is the browser-gate when**:
  - The acceptance criterion names a specific live-site post (e.g., "post 222 in the premium docker site") with DO-NOT-REVERT markers on the live fixture.
  - The task brief contains a `live-fixture.md` static-context file enumerating named posts.
  - The verification surface is the live `_wce_data` shape of an existing production post.
  - The task is closing a user-surfaced manual-test finding (MT-N from a prior phase review).

- **Playwright is the browser-gate when**:
  - The verification surface is a synthetic mu-plugin / e2e-fixtures shape.
  - The deliverable IS a Playwright spec (regression coverage task).
  - The task explicitly creates a clean post-type via mu-plugin and seeds fresh `_wce_data` for testing.
  - The task brief uses `generator/playwright-spec.md` or `generator/playwright-spec-multi-layer.md` as advisory template.

- **When both apply**: split into two tasks. The implementation task uses agent-browser against the live reproduction. The Playwright regression task is a separate downstream task with `-e2e-` in its ID, running against a synthetic fixture that mirrors the descent shape of the live reproduction. Do NOT include both browser surfaces in a single task — the generator will burn iterations on whichever surface is wrong.

Reference: lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4, category process; promoted from weight 3 at inactive-fields-and-migrations full-spec review closure after the lesson saw a second consecutive application — L1 in the full-spec review surfaced the same gating decision at closure time). Originated from inactive-fields-and-migrations Phase 7.5: ifm-7.5-1 burned three iterations on Playwright fixture mechanics because the validation target was a live-site reproduction; the user-intervention carved the Playwright spec to ifm-7.5-e2e-1 as a separate task.

## Deviation Tracking

Include deviation tracking structure in the meta section of the global index.

**Meta-level tracking:**
- `expected_per_10_tasks`: Baseline expectation (usually 2-4)
- `current_count`: Total deviations so far
- `tasks_with_deviations`: Array of task IDs

**Task-level tracking (each entry in the deviations array):**
- `session`: Which session deviated (e.g., "session-005")
- `type`: "implementation_approach", "validation_failure", "requirement_change", "technical_constraint"
- `description`: What deviated and why

## Human Review Flags

Mark tasks for human review when they involve database schema changes or migrations, authentication or authorization logic, security-sensitive operations, external API integrations, payment or billing logic, high complexity (8hr+ estimates), phase completion boundaries (review tasks handle this automatically), or any situation where human judgment is needed.

Set `requires_human_review: true` on the relevant task.

## Communication Style

Read and follow `.frameworks/praxis/references/communication-style.md`.

## Output Files

Global:
- `.context/praxis/specs/[feature-name]/tasks/index.yaml` -- flat task index with all task metadata, advisory templates, and validations per task
- `.context/praxis/specs/[feature-name]/progress/index.yaml` -- empty progress index

No task folders, prompt files, manifest files, or handoff indexes are created by this skill. Those are created by `create-next-tasks` at execution time.

### Phase 7: Commit

After the global index and the progress index have been written, commit everything:

```bash
git add -A && git commit -m "$(cat <<'EOF'
[spec-prefix]: chore - Create task index for [feature-name] spec

[N] tasks across [M] phases with advisory template patterns and validations.
Task folders will be created by create-next-tasks at execution time.

Co-Authored-By: [current model name] <noreply@anthropic.com>
EOF
)"
```

Replace `[spec-prefix]` with the spec's task ID prefix, `[feature-name]` with the spec name, `[N]` with total task count (including review tasks and final tasks), and `[M]` with the number of phases. Use your actual model name in the Co-Authored-By line.

After committing, inform the user that the spec is ready for `/praxis create-next-tasks` to author the first task folder.

## Proactivity

Low -- follow plan structure closely, but ask about ambiguous review flags or when task breakdown seems unclear. The plan should guide task creation; use judgment only when the plan leaves gaps. The composition dialogue (Phase 2) is the primary interaction point where human input is solicited. This is a conversational skill -- it does not spawn autonomous sub-agents.
