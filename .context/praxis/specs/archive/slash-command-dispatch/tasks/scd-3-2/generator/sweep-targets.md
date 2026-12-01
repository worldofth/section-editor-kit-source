# Sweep Targets and Lesson Authoring Targets

scd-3-2 has two coupled deliverables: (a) a mechanical sweep of stale bare backtick-anchored slash-command references inside four praxis route SKILL.md files, and (b) the authoring of a new lesson at `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` plus registration in `.context/praxis/lessons/index.yaml`.

## Sweep Targets (current hit counts at task-creation time)

| File | Hits |
|------|------|
| `.frameworks/praxis/routes/generate-diagram/SKILL.md` | 3 |
| `.frameworks/praxis/routes/work-next/SKILL.md` | 2 |
| `.frameworks/praxis/routes/create-tasks/SKILL.md` | 1 |
| `.frameworks/praxis/routes/review-spec/SKILL.md` | 2 |

**Total: 8 backtick-anchored bare-form references** (verified at task-creation time; the plan's reference counts were taken at planning time and remain accurate for this file set).

Hits by line (at task-creation time):

- `generate-diagram/SKILL.md:6` — `/mermaid-diagram` (inline)
- `generate-diagram/SKILL.md:87` — `/mermaid-diagram` (inline)
- `generate-diagram/SKILL.md:137` — `/create-spec` (inline)
- `work-next/SKILL.md:281` — `/work-next` (prose)
- `work-next/SKILL.md:304` — `/work-next` (inline, list step)
- `create-tasks/SKILL.md:245` — `/create-next-task` (inline)
- `review-spec/SKILL.md:76` — `/create-plan` and `/create-tasks` (two on one line)
- `review-spec/SKILL.md:77` — `/mermaid-diagram` (inline)

Drift between task-creation and execution is acceptable as long as the post-sweep grep returns zero hits inside `.frameworks/praxis/routes/`. If new references appear, rewrite them per the same rule.

## Lesson Targets

Two files are produced/modified for the lesson authoring:

- **NEW**: `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` — lesson detail file, follows the shape in `.context/praxis/templates/lesson-detail.md`. Body content is in `generator/lesson-body.md`.
- **MODIFIED**: `.context/praxis/lessons/index.yaml` — append a new entry under `lessons:` and increment `total_lessons` from 57 to 58.

The new lesson entry shape (placed in alphabetical/logical position within the existing `lessons:` array — chronological-by-recurrence is the existing convention, so append at the end of the array unless review observation says otherwise):

```yaml
  - id: deterministic-dispatch-vs-dynamic-execution
    weight: 3
    category: platform
    summary: "Slash-command dispatch is deterministic; route execution is dynamic. Use the slash-command surface for dispatch and reserve route-file logic for dynamic execution."
    file: deterministic-dispatch-vs-dynamic-execution.md
```

Verify the index increment with:

```
cd /data/projects/wp-component-editor/ && rg -n '^total_lessons:' .context/praxis/lessons/index.yaml
```

Expected: `total_lessons: 58` (single match).

## Out of Scope

- `.frameworks/praxis/docs/*` and `.frameworks/praxis/diagrams/*` — scd-3-1's scope
- `.frameworks/discovery/*` — scd-3-3's scope
- Any praxis route SKILL.md not listed above — if a fresh grep surfaces additional route SKILL.md files with bare references, sweep them too and note the addition in your handoff
- Other lessons in `.context/praxis/lessons/` — do not edit existing lesson files

## Verification Grep (sweep portion)

```
cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/routes/
```

Expected: zero hits after the sweep.

## Verification (lesson portion)

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
cd /data/projects/wp-component-editor/ && rg -n 'deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
```

Expected: file exists; lesson id matches in index; `total_lessons: 58` present.
