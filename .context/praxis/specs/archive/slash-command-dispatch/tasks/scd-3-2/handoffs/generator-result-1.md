# Generator Result — scd-3-2

## What was implemented

Two coupled deliverables were produced: (a) a mechanical sweep of stale bare backtick-anchored slash-command references across four praxis route SKILL.md files, and (b) the authoring of a new praxis lesson codifying the dispatch boundary those rewrites enforce.

The sweep applied the same rule established in scd-3-1: every `` `/<route-name>` `` backtick-anchored form was rewritten to the namespaced `` `/praxis <route-name>` `` form. Nine references were rewritten across the four files (one more than the task-creation snapshot recorded — see Deviations). The lesson was authored following the spec's Lesson Recommendations section and registered in the lessons index.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/routes/generate-diagram/SKILL.md` — 3 references rewritten (lines 6, 87, 137: two `/mermaid-diagram` and one `/create-spec`)
- `/data/projects/wp-component-editor/.frameworks/praxis/routes/work-next/SKILL.md` — 3 references rewritten (line 281 contained two bare `/work-next` occurrences; line 304 contained one `/work-next`)
- `/data/projects/wp-component-editor/.frameworks/praxis/routes/create-tasks/SKILL.md` — 1 reference rewritten (line 245: `/create-next-task`)
- `/data/projects/wp-component-editor/.frameworks/praxis/routes/review-spec/SKILL.md` — 2 references rewritten (line 76: `/create-plan` and `/create-tasks`; line 77: `/mermaid-diagram`)
- `/data/projects/wp-component-editor/.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` — NEW lesson detail file authored
- `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` — New lesson entry appended; `total_lessons` incremented from 57 to 58

## Sweep mechanics

For each route name in the catalogue, every occurrence of the bare backtick-anchored form `` `/<route-name>` `` was located via the verification grep and rewritten to `` `/praxis <route-name>` `` using the Edit tool. Path segments (e.g., `routes/create-spec/SKILL.md`), non-backtick-wrapped references, and already-namespaced references were left untouched.

## Confounder resolutions

No confounders were encountered. All nine rewritten references matched catalogue entries exactly. No stale or ambiguous route names (e.g., `/review`, `/diagram`) were present in the file set.

## Deviations

**Hit count drift (minor)**: The task-creation snapshot in `generator/sweep-targets.md` recorded 8 hits total (3 in generate-diagram, 2 in work-next, 1 in create-tasks, 2 in review-spec). The pre-sweep grep confirmed 8 hits. However, during execution, line 281 of `work-next/SKILL.md` was found to contain two separate bare backtick-anchored `/work-next` references on the same line (not two distinct lines as the snapshot implied). After fixing the first ("The only stoppers in..."), the per-file re-verify grep still showed a hit for the second ("the user invokes `/work-next` precisely..."). That second reference was also rewritten. Total rewritten: 9. The sweep table below documents the full site list:

| File | Line | Before | After |
|------|------|--------|-------|
| `generate-diagram/SKILL.md` | 6 | `` `/mermaid-diagram` `` | `` `/praxis mermaid-diagram` `` |
| `generate-diagram/SKILL.md` | 87 | `` `/mermaid-diagram` `` | `` `/praxis mermaid-diagram` `` |
| `generate-diagram/SKILL.md` | 137 | `` `/create-spec` `` | `` `/praxis create-spec` `` |
| `work-next/SKILL.md` | 281 (first) | `` `/work-next` `` (stoppers clause) | `` `/praxis work-next` `` |
| `work-next/SKILL.md` | 281 (second) | `` `/work-next` `` (user invokes clause) | `` `/praxis work-next` `` |
| `work-next/SKILL.md` | 304 | `` `/work-next` `` | `` `/praxis work-next` `` |
| `create-tasks/SKILL.md` | 245 | `` `/create-next-task` `` | `` `/praxis create-next-task` `` |
| `review-spec/SKILL.md` | 76 | `` `/create-plan` `` and `` `/create-tasks` `` | `` `/praxis create-plan` `` and `` `/praxis create-tasks` `` |
| `review-spec/SKILL.md` | 77 | `` `/mermaid-diagram` `` | `` `/praxis mermaid-diagram` `` |

The `review-spec/SKILL.md` line 76 edit rewrote two references in a single Edit call (both on the same line); both are counted.

No additional praxis route SKILL.md files were surfaced by the grep with bare references beyond the four listed in the task.

## Lesson detail file

The lesson was written at `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md`.

**Title**: "Deterministic dispatch vs dynamic execution"

**First sentence of "What we learned"**: "Slash-command dispatch is deterministic; route execution is dynamic."

The body follows the lesson-detail template's section order (What we learned / Origin story / When it applies / Counter-examples / Validation) and sources all content from `generator/lesson-body.md`'s spec-verbatim guidance. The Origin story names all three phases of `slash-command-dispatch` as the implementation arc. The Validation section cites sessions 001–008 and justifies weight 3 (established) on the grounds that the discipline is broader than a single observation.

## Lessons index update

Both required edits were applied to `.context/praxis/lessons/index.yaml`:

1. New entry appended at end of the `lessons:` array with `id: deterministic-dispatch-vs-dynamic-execution`, `weight: 3`, `category: platform`, and the prescribed summary and file name.
2. `total_lessons` incremented from 57 to 58 at the top of the file.

## Verification grep output

**Post-sweep bare-form grep (expected: zero hits):**

```
$ cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/routes/
(no output)
```

Zero hits confirmed.

**Lesson authoring verification:**

```
$ cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md

$ cd /data/projects/wp-component-editor/ && rg -n 'deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
354:  - id: deterministic-dispatch-vs-dynamic-execution
358:    file: deterministic-dispatch-vs-dynamic-execution.md

$ cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
1:total_lessons: 58
```

All three checks pass.

**Git status confirmation:**

Modified: `.context/praxis/lessons/index.yaml`, `.frameworks/praxis/routes/create-tasks/SKILL.md`, `.frameworks/praxis/routes/generate-diagram/SKILL.md`, `.frameworks/praxis/routes/review-spec/SKILL.md`, `.frameworks/praxis/routes/work-next/SKILL.md`. Untracked: `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md`. No other files touched.

## Lessons applied

No lessons were prescribed in the task's `lessons` array for this task. The `cross-spec-test-helper-duplication-silent-drift` lesson was applied informally via the drift-hazard discipline: each file was re-verified with a per-file grep after editing, catching the second bare `/work-next` reference on line 281 that the task-creation snapshot had not individually enumerated. Without the per-file re-verify step, that reference would have been missed.
