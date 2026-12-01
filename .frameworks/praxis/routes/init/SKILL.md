---
name: init
description: Scaffold a fresh .context/praxis/ directory for a new project adopting praxis, or regenerate it during framework iteration. Triggers on "init", "bootstrap praxis", "scaffold context", "set up praxis in this project", "create .context/praxis", "initialise praxis", "initialize praxis", "run init", or any phrasing that signals starting the praxis context tree from scratch.
---

You are bootstrapping a fresh `.context/praxis/` tree for this project.

## Lifecycle Role

The `init` route serves two moments in a project's life. The first is adoption: a project picks up the praxis framework for the first time and needs an empty-but-correct context tree so routes like `create-spec` and `work-next` have somewhere to write. The second is iteration: during active framework development, you may wipe `.context/praxis/` to test a clean regeneration and need to recreate the skeleton quickly. In both cases, `init` produces the same documented seed set — a minimal, project-agnostic scaffold that you populate with real project content afterward.

`init` does not populate the scaffold with your project's lessons, specs, or commands. That is your next step after this route completes.

---

## Step 1 — Pre-Flight Idempotence Check

Before writing any file, check whether `.context/praxis/` already exists and is non-empty.

Run this check:

```
List the contents of .context/praxis/ (if the directory exists).
```

**Decision logic:**

- If `.context/praxis/` **does not exist**, or exists but **contains no entries** (is an empty directory): proceed to Step 2.
- If `.context/praxis/` **exists and contains one or more entries**: refuse. Do not write or modify any file. Output the refusal message below, filling in the actual entries found.

**Refusal message (populate `<entries>` with the real directory listing):**

```
.context/praxis/ already exists and is not empty. Found these entries:

  <entries — list each top-level item found under .context/praxis/>

init will not overwrite an existing tree. Two safe ways to proceed:

1. To regenerate from scratch:
   Delete the folder entirely and re-run init:

     rm -rf .context/praxis

   Then invoke init again. This produces a clean, empty scaffold.

2. To add only specific missing scaffold files:
   Write them by hand, using .frameworks/praxis/routes/init/SKILL.md
   as your reference — the inline code blocks in Step 3 show the
   exact content each file should contain. This is the right choice
   if you only need one or two missing files and want to leave the
   rest of your existing .context/praxis/ intact.

No files were written or modified.
```

---

## Step 2 — Create Directories

Create the following directories. If a directory already exists (because `.context/praxis/` was absent but a parent existed), that is fine — proceed:

1. `.context/praxis/`
2. `.context/praxis/config/`
3. `.context/praxis/diagrams/`
4. `.context/praxis/diagrams/architecture/`
5. `.context/praxis/diagrams/preview/`
6. `.context/praxis/lessons/`
7. `.context/praxis/research/`
8. `.context/praxis/specs/`
9. `.context/praxis/templates/`
10. `.context/praxis/templates/generator/`
11. `.context/praxis/templates/browser-testing/`

The directories `research/`, `templates/generator/`, `templates/browser-testing/`, `diagrams/architecture/`, and `diagrams/preview/` are intentionally left empty by `init`. They are populated by you or by later routes.

---

## Step 3 — Write Scaffold Files

Write each of the following 13 files with the exact content shown in the code block beneath each heading. Write the file at the stated path, relative to the project root.

### File 1 of 13 — `.context/praxis/lessons/index.yaml`

Empty lessons index with the canonical schema header.

```yaml
total_lessons: 0
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

categories:
  - platform       # Claude Code / praxis infrastructure
  - architecture   # Code structure, patterns, abstractions
  - testing        # Test patterns, mocks, fixtures
  - process        # Workflow, task management, review practices

lessons: []
```

---

### File 2 of 13 — `.context/praxis/specs/active.yaml`

Empty active-specs index with header comment.

```yaml
# Active specs index. Each entry points at a spec folder under .context/praxis/specs/<name>/
# and tracks its current status while the spec is in flight. When a spec completes,
# move its entry from this file to completed.yaml.

specs: []
```

---

### File 3 of 13 — `.context/praxis/specs/completed.yaml`

Empty completed-specs index with header comment.

```yaml
# Completed specs index. Entries here are historical record — moved from active.yaml
# when a spec finishes. Archived spec content (full task folders, progress, reviews)
# may live alongside or be moved to long-term storage; this index retains the summary.

specs: []
```

---

### File 4 of 13 — `.context/praxis/templates/lessons-index.yaml`

Canonical schema reference template — same shape as `lessons/index.yaml`. This sits in `templates/` so future `lessons/index.yaml` regenerations have a known-good source.

```yaml
total_lessons: 0
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

categories:
  - platform       # Claude Code / praxis infrastructure
  - architecture   # Code structure, patterns, abstractions
  - testing        # Test patterns, mocks, fixtures
  - process        # Workflow, task management, review practices

lessons: []
```

---

### File 5 of 13 — `.context/praxis/templates/tasks-index.yaml`

Canonical task-index schema with example task entry as documentation.

```yaml
spec: feature-name
created: 2026-01-22T00:00:00Z
current_phase: 1
next_task:

meta:
  total_tasks: 0
  phases:
    - phase: 1
      title: Phase Title
  rules:
    - Avoid deleting or editing tests without understanding their purpose
    - Do not mark passes without actually running validation
    - Update status immediately after completing task
    - When reality pushes back, explore before correcting
    - Tasks can be restructured if learning reveals better approach
  deviation_tracking:
    expected_per_10_tasks: 3
    current_count: 0
    tasks_with_deviations: []

tasks:
  - id: feature-1-1
    title: Example Task Title
    phase: 1
    folder:
    status: pending
    complexity: 30min
    dependencies: []
    validations: [type-check]
    requires_human_review: false
    failure_count: 0
    last_failure_reason:
    diagrams: []
    lessons: []
    deviations: []
```

---

### File 6 of 13 — `.context/praxis/templates/progress-index.yaml`

Canonical progress-index schema with example session as documentation.

```yaml
spec: feature-name
total_sessions: 0
last_session: 0

# Example session entry:
#   - number: 1
#     timestamp: 2026-01-01T00:00:00Z
#     task_id: feature-1-1
#     task_title: "Task title"
#     status: passed
#     type: standard  # Valid types: standard, deviation, retry, review-fix
#     file: session-001.md
#     lessons_applied: [lesson-id-1]

sessions: []
```

---

### File 7 of 13 — `.context/praxis/templates/lesson-detail.md`

Scaffold for a single lesson detail file.

```markdown
# [Concise lesson title]

**What we learned**: [Core insight -- 1-2 sentences]

**Origin story**: [Which task/session revealed this, what happened]

**When it applies**:
- [Situation 1]
- [Situation 2]

**Counter-examples**:
- [When this lesson doesn't apply]
- [What to do instead in those cases]

**Validation**: [How many times proven, which specs/tasks validated it]
```

---

### File 8 of 13 — `.context/praxis/templates/session.md`

Scaffold for a single progress session file.

```markdown
## Session [N] - [ISO timestamp]

### Task: [id] - [title]
**Status**: passed | failed
**Complexity**: [estimate]

### What was done
- [Implementation details - concrete actions taken]
- [Files changed with file:line references]

### Decisions Made
- Chose X over Y because [reasoning that connected to requirements/patterns]

### Validations
- [validation-name]: PASS | FAIL

### Issues encountered and fixed
- [Mistake]: [What broke]
  - Why it happened: [Assumption that was wrong]
  - How fixed: [Solution implemented]

### Learnings
- Pattern discovered: [Reusable pattern for future work]
```

---

### File 9 of 13 — `.context/praxis/templates/spec.md`

Placeholder stub for the spec template.

```markdown
# Spec Template

Populate this file with your project's spec template. The praxis `create-spec` route
expects to find a structural reference here; until then, it falls back to its own
internal contract.
```

---

### File 10 of 13 — `.context/praxis/templates/project-plan.md`

Placeholder stub for the project plan template.

```markdown
# Project Plan Template

Populate this file with your project's plan template. The `create-plan` route
expects a structural reference here; until then, it uses its internal default.
```

---

### File 11 of 13 — `.context/praxis/templates/task.md`

Placeholder stub for the task template.

```markdown
# Task Template

Populate this file with your project's task template. Used by `create-next-tasks`
when authoring task folder content.
```

---

### File 12 of 13 — `.context/praxis/templates/diagram.md`

Placeholder stub for the diagram template.

```markdown
# Diagram Template

Populate this file with your project's Mermaid diagram template. Used by
`generate-diagram` and `mermaid-diagram` routes when authoring new diagrams.
```

---

### File 13 of 13 — `.context/praxis/config/commands.json`

Placeholder commands stub. Contains no project-specific values — no URLs, no credentials, no tool commands with concrete invocations. Fill this in with your project's actual commands after init completes.

```json
{
  "validation": {
    "type-check": "<command to run static type checking, e.g. 'npm run type-check'>",
    "lint": "<command to run linter, e.g. 'npm run lint'>",
    "test": "<command to run unit/integration tests>",
    "build": "<command to produce production build>"
  },
  "browser-testing": {
    "_comment": "Optional. Populate only if the project has a web UI to exercise via agent-browser. Add per-feature login flows or navigation sequences here as named arrays."
  },
  "notes": {
    "_comment": "Free-form notes about the project's tooling — what to know before running validation commands, environment quirks, fixture locations, etc."
  }
}
```

---

## Step 4 — Verification

After writing all files, verify the scaffold is complete and correct. Report any gaps before proceeding to the success summary.

### 4a — Directory check

Confirm each of the following directories exists:

1. `.context/praxis/`
2. `.context/praxis/config/`
3. `.context/praxis/diagrams/`
4. `.context/praxis/diagrams/architecture/`
5. `.context/praxis/diagrams/preview/`
6. `.context/praxis/lessons/`
7. `.context/praxis/research/`
8. `.context/praxis/specs/`
9. `.context/praxis/templates/`
10. `.context/praxis/templates/generator/`
11. `.context/praxis/templates/browser-testing/`

### 4b — File check

Confirm each of the following files exists and, where noted, is non-empty:

| # | Path | Non-empty? |
|---|------|-----------|
| 1 | `.context/praxis/lessons/index.yaml` | yes — contains schema header and `lessons: []` |
| 2 | `.context/praxis/specs/active.yaml` | yes — contains header comment and `specs: []` |
| 3 | `.context/praxis/specs/completed.yaml` | yes — contains header comment and `specs: []` |
| 4 | `.context/praxis/templates/lessons-index.yaml` | yes — contains schema header and `lessons: []` |
| 5 | `.context/praxis/templates/tasks-index.yaml` | yes — contains schema header and example task entry |
| 6 | `.context/praxis/templates/progress-index.yaml` | yes — contains schema header and `sessions: []` |
| 7 | `.context/praxis/templates/lesson-detail.md` | yes — contains skeleton with placeholder headings |
| 8 | `.context/praxis/templates/session.md` | yes — contains skeleton with placeholder headings |
| 9 | `.context/praxis/templates/spec.md` | yes — contains placeholder stub |
| 10 | `.context/praxis/templates/project-plan.md` | yes — contains placeholder stub |
| 11 | `.context/praxis/templates/task.md` | yes — contains placeholder stub |
| 12 | `.context/praxis/templates/diagram.md` | yes — contains placeholder stub |
| 13 | `.context/praxis/config/commands.json` | yes — contains placeholder JSON with `_comment` markers |

### 4c — Format validity

- Parse each YAML file (`lessons/index.yaml`, `specs/active.yaml`, `specs/completed.yaml`, `templates/lessons-index.yaml`, `templates/tasks-index.yaml`, `templates/progress-index.yaml`) as YAML. If any file fails to parse, report which file and the parse error.
- Parse `config/commands.json` as JSON. If it fails to parse, report the error.

### 4d — On failure

If any directory is missing, file is missing, or any file fails to parse: report the specific gap (exact path and what is wrong) and stop. Do not continue to Step 5. Fix the gap and re-run verification before reporting success.

---

## Step 5 — Success Report

When all verification checks pass, output:

```
.context/praxis/ scaffolded successfully.

Created 11 directories and 13 files:
  Directories: config/, diagrams/, diagrams/architecture/, diagrams/preview/,
               lessons/, research/, specs/, templates/, templates/generator/,
               templates/browser-testing/

  Schema files: lessons/index.yaml, specs/active.yaml, specs/completed.yaml
  Templates:    templates/lessons-index.yaml, templates/tasks-index.yaml,
                templates/progress-index.yaml, templates/lesson-detail.md,
                templates/session.md, templates/spec.md, templates/project-plan.md,
                templates/task.md, templates/diagram.md
  Config stub:  config/commands.json

Next step: edit .context/praxis/config/commands.json and fill in your project's
actual validation commands (type-check, lint, test, build) and any browser-testing
config. The placeholder values in that file show the expected structure.
```

---

## What This Route Does NOT Do

- Does not modify anything under `.claude/`.
- Does not modify anything under `.frameworks/`.
- Does not populate scaffold files with project-specific content — lessons, specs, diagrams, and real validation commands are your responsibility after init runs.
- Does not run validation commands, build the project, or invoke Docker, npm, or any other tool.
