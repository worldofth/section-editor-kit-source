# Init Route — Seed-Set Manifest

This file is the authoritative inventory of what `init` must produce when it scaffolds a fresh `context/praxis/` tree. The init route's `SKILL.md` instructs Claude to create exactly the directories and files documented here, with the inline content shown for each scaffold file.

This manifest exists so the generator does not need to re-derive the seed-set from the project plan. Embed each scaffold file's content **inline** in the init `SKILL.md` (do not direct Claude to copy from `frameworks/praxis/templates/` — the context-scaffold templates do not exist in the framework tree per far-1-1's classification; they remain only in `.claude/templates/` and would not be present in another project adopting praxis). Embedding inline keeps init self-contained and project-portable.

The evaluator audits the SKILL.md against this manifest: every directory listed below must be in the create list, every file listed below must be in the write list, and the inline content for each scaffold file must match the canonical shape shown here (formatting may vary; field set and structure must match).

## Target Tree

`init` produces the following structure under `context/praxis/`:

```
context/praxis/
├── config/
│   └── commands.json
├── diagrams/
│   ├── architecture/
│   └── preview/
├── lessons/
│   └── index.yaml
├── research/
├── specs/
│   ├── active.yaml
│   └── completed.yaml
└── templates/
    ├── browser-testing/
    ├── diagram.md
    ├── generator/
    ├── lesson-detail.md
    ├── lessons-index.yaml
    ├── progress-index.yaml
    ├── project-plan.md
    ├── session.md
    ├── spec.md
    ├── task.md
    └── tasks-index.yaml
```

## Directories to Create (10)

- `context/praxis/`
- `context/praxis/config/`
- `context/praxis/diagrams/`
- `context/praxis/diagrams/architecture/`
- `context/praxis/diagrams/preview/`
- `context/praxis/lessons/`
- `context/praxis/research/`
- `context/praxis/specs/`
- `context/praxis/templates/`
- `context/praxis/templates/generator/`
- `context/praxis/templates/browser-testing/`

(`research/`, `templates/generator/`, `templates/browser-testing/`, `diagrams/architecture/`, `diagrams/preview/` are created empty — they are populated by the user or by Phase 6.)

## Files to Write (13)

Each entry below names the destination path and the canonical inline content init must instruct Claude to write into it. Content is shown verbatim — when init's SKILL.md emits these as code blocks for Claude to write, the bytes inside the code block should match what is shown here (with placeholder values for project-specific fields where noted).

### `context/praxis/lessons/index.yaml`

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

### `context/praxis/specs/active.yaml`

Empty active-specs index with header comment.

```yaml
# Active specs index. Each entry points at a spec folder under context/praxis/specs/<name>/
# and tracks its current status while the spec is in flight. When a spec completes,
# move its entry from this file to completed.yaml.

specs: []
```

### `context/praxis/specs/completed.yaml`

Empty completed-specs index with header comment.

```yaml
# Completed specs index. Entries here are historical record — moved from active.yaml
# when a spec finishes. Archived spec content (full task folders, progress, reviews)
# may live alongside or be moved to long-term storage; this index retains the summary.

specs: []
```

### `context/praxis/templates/lessons-index.yaml`

Canonical schema reference template — same shape as `lessons/index.yaml` above. This sits in `templates/` so future `lessons/index.yaml` regenerations have a known-good source.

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

### `context/praxis/templates/tasks-index.yaml`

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

### `context/praxis/templates/progress-index.yaml`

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

### `context/praxis/templates/lesson-detail.md`

Scaffold for a single lesson detail file. Init writes the structure shown below (a header skeleton with placeholders). The exact prose can be expanded by the user later.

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

### `context/praxis/templates/session.md`

Scaffold for a single progress session file. The standard variant; users add retry / deviation variants as needed when they learn what their project requires.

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

### `context/praxis/templates/spec.md`

Empty placeholder. The full spec template is populated by the user (or by Phase 6 in this project's case) — init writes a single-line stub so the file exists and can be opened in an editor without confusion.

```markdown
# Spec Template

Populate this file with your project's spec template. The praxis `create-spec` route
expects to find a structural reference here; until then, it falls back to its own
internal contract.
```

### `context/praxis/templates/project-plan.md`

Empty placeholder.

```markdown
# Project Plan Template

Populate this file with your project's plan template. The `create-plan` route
expects a structural reference here; until then, it uses its internal default.
```

### `context/praxis/templates/task.md`

Empty placeholder.

```markdown
# Task Template

Populate this file with your project's task template. Used by `create-next-task`
when authoring task folder content.
```

### `context/praxis/templates/diagram.md`

Empty placeholder.

```markdown
# Diagram Template

Populate this file with your project's Mermaid diagram template. Used by
`generate-diagram` and `mermaid-diagram` routes when authoring new diagrams.
```

### `context/praxis/config/commands.json`

Placeholder commands stub. **Project-agnostic** — no WordPress URLs, no domains, no credentials. The structure shows every supported field with descriptive placeholder values and inline comments explaining what the user should fill in. The user populates this with their project's actual commands and (if applicable) browser-testing config after running init.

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

(The `_comment` keys above are conventional placeholder markers — they survive JSON parsing while signalling to a future reader that the section is empty-but-intentional. The user can replace them with real entries.)

## Idempotence Contract

The init route MUST refuse to run when `context/praxis/` already exists and is non-empty. The refusal message must:

1. Identify what was found (list the existing top-level entries under `context/praxis/`).
2. Explain the safe ways to proceed:
   - To regenerate from scratch, delete `context/praxis/` first (`rm -rf context/praxis`) and re-run init.
   - To add only specific missing scaffold files, write them by hand from this manifest rather than running init partially.
3. Refuse without writing or modifying any file under `context/praxis/`.

A `context/praxis/` directory that exists but is empty (no entries) is treated as absent — init proceeds normally and populates it.

## Project-Agnostic Discipline

`init` runs in any project that adopts praxis, not just wp-component-editor. The scaffolded content must contain **zero** project-specific values:

- No WordPress URLs, domains, credentials, or admin slugs (these belong in the user's hand-edited `commands.json`, not in the scaffold)
- No npm scripts, Docker commands, or PHP test runners with concrete invocations (placeholders only)
- No references to `wce-config`, `wp-component-editor`, or any other artefact specific to this project

If the generator drafts the scaffold by copying from `.claude/config/commands.json`, the WP-specific values must be stripped down to the placeholder shape shown above before embedding.
