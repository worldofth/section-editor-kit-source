# Route Manifest — far-2-1

This file is the authoritative inventory for the Phase 2 route migration. The generator uses this file (not the task prompt's prose and not the project-plan's approximations) as the source of scope.

## Lesson from Phase 1: per-file enumeration is authoritative

Phase 1's review (Medium finding M1) established that when a manifest has both a per-file enumeration and an aggregate tally, the per-file enumeration is authoritative and aggregates can drift. Apply that here: the enumerated list in Section A below is the scope. Any aggregate counts elsewhere (in this file, in project-plan.md, in spec.md) are summaries and may be off by one or two — trust the enumeration.

## Section A: The 13 routes

Each row is one route directory to copy. Source is `.claude/skills/<name>/`, destination is `frameworks/praxis/routes/<name>/`.

| Route | Source | Destination | Extra structure | `.claude/` ref count (SKILL.md) | Preserved `.claude/parallel-worktrees/` |
|---|---|---|---|---|---|
| create-spec | `.claude/skills/create-spec/` | `frameworks/praxis/routes/create-spec/` | — | 12 | 0 |
| create-plan | `.claude/skills/create-plan/` | `frameworks/praxis/routes/create-plan/` | — | 11 | 0 |
| create-tasks | `.claude/skills/create-tasks/` | `frameworks/praxis/routes/create-tasks/` | — | 13 | 0 |
| create-next-task | `.claude/skills/create-next-task/` | `frameworks/praxis/routes/create-next-task/` | — | 26 | 0 |
| work-next | `.claude/skills/work-next/` | `frameworks/praxis/routes/work-next/` | — | 18 | 4 (must be preserved) |
| review-spec | `.claude/skills/review-spec/` | `frameworks/praxis/routes/review-spec/` | — | 3 | 0 |
| review-progress | `.claude/skills/review-progress/` | `frameworks/praxis/routes/review-progress/` | — | 5 | 0 |
| manage-progress | `.claude/skills/manage-progress/` | `frameworks/praxis/routes/manage-progress/` | — | 1 | 0 |
| manage-tasks | `.claude/skills/manage-tasks/` | `frameworks/praxis/routes/manage-tasks/` | — | 0 | 0 |
| compact-lessons | `.claude/skills/compact-lessons/` | `frameworks/praxis/routes/compact-lessons/` | — | 12 | 0 |
| mermaid-diagram | `.claude/skills/mermaid-diagram/` | `frameworks/praxis/routes/mermaid-diagram/` | **has `reference/` sub-directory with 5 .md files** | 5 | 0 |
| generate-diagram | `.claude/skills/generate-diagram/` | `frameworks/praxis/routes/generate-diagram/` | — | 3 | 0 |
| pause | `.claude/skills/pause/` | `frameworks/praxis/routes/pause/` | — | 2 | 0 |

**Total routes**: 13.
**Total SKILL.md files**: 13.
**Additional content files**: 5 — `mermaid-diagram/reference/classDiagram.md`, `mermaid-diagram/reference/flowchart.md`, `mermaid-diagram/reference/requirementDiagram.md`, `mermaid-diagram/reference/sequenceDiagram.md`, `mermaid-diagram/reference/userJourney.md`.
**Total destination files to produce**: 18 (13 SKILL.md + 5 reference files).

Verify these counts against disk at runtime — ref counts were captured at task-creation time and may have drifted slightly if any skills were edited since. The per-route rows are authoritative; aggregate counts are derived.

**Explicitly excluded**: `.claude/skills/agent-browser/` is a third-party skill, not a praxis route. It stays in `.claude/skills/` and is NOT copied.

## Section B: Path-family rewrite rules

Apply these mechanically to every copied file. Rules are drawn verbatim from project-plan.md Phase 2.

| Source family | Destination |
|---|---|
| `.claude/lessons/` | `context/praxis/lessons/` |
| `.claude/templates/<framework-path>/` (base/, generator/, evaluator/, documentation/, review/, handoff/) | `frameworks/praxis/templates/<framework-path>/` |
| `.claude/templates/<scaffold>` (spec.md, project-plan.md, task.md, diagram.md, session.md, lesson-detail.md, lessons-index.yaml, tasks-index.yaml, progress-index.yaml) | `context/praxis/templates/<scaffold>` |
| `.claude/templates/browser-testing/` | `context/praxis/templates/browser-testing/` |
| `.claude/templates/generator/add-field-type-yaml.md` | `context/praxis/templates/generator/add-field-type-yaml.md` |
| `.claude/templates/generator/test-values.md` | `context/praxis/templates/generator/test-values.md` |
| `.claude/templates/generator/browser-procedure.md` | `context/praxis/templates/generator/browser-procedure.md` |
| `.claude/templates/composition-diagram.md` | `frameworks/praxis/templates/composition-diagram.md` |
| `.claude/references/` | `frameworks/praxis/references/` |
| `.claude/docs/` | `frameworks/praxis/docs/` |
| `.claude/diagrams/praxis/` | `frameworks/praxis/diagrams/` |
| `.claude/diagrams/architecture/` | `context/praxis/diagrams/architecture/` |
| `.claude/diagrams/preview/` | `context/praxis/diagrams/preview/` |
| `.claude/scripts/` | `frameworks/praxis/scripts/` |
| `.claude/config/commands.json` | `context/praxis/config/commands.json` |
| `.claude/specs/` (non-archive) | `context/praxis/specs/` |
| `.claude/specs/archive/...` | **unchanged** — archived specs stay in `.claude/` |
| `.claude/context/research/` | `context/praxis/research/` |
| `.claude/skills/<name>/` (self-reference from within mermaid-diagram or generate-diagram) | `frameworks/praxis/routes/<name>/` |

## Section C: What stays unchanged

These references are intentionally preserved. Do NOT rewrite them.

- `.claude/parallel-worktrees/` and `${MAIN_WORKTREE}/.claude/parallel-worktrees` — the parallel-worktrees directory stays in `.claude/` by design (spec Architecture Overview). Only `work-next/SKILL.md` references this (4 sites at the time of authoring).
- `.claude/settings.local.json` — Claude Code harness state; stays in `.claude/`.
- `.claude/CLAUDE.md` — Claude Code auto-loaded path; stays in `.claude/` (Phase 7 rewrites its content but not its location).
- `.claude/specs/archive/...` — archived specs remain in `.claude/` per spec.

## Section D: Sweep-table contract (Lessons prescribed: sweep-table-in-handoff, fix-all-errors)

The generator's handoff MUST include a sweep table with one row per destination file (18 minimum). Required columns:

| Route | Source | Destination | Ref count before | Ref count after rewrite | Rewrite families applied | Refs intentionally preserved | Notes |

Rules:

1. Every destination file gets a row, including files with zero `.claude/` refs (those rows have `none` in the rewrite-families column and document that the copy is byte-identical).
2. Every intentionally-preserved reference must be called out with an explicit reason in the Notes column (e.g., "line 209 preserves `.claude/parallel-worktrees/` per spec Architecture Overview").
3. Judgement calls that extend beyond mechanical family rules (e.g., wording updates, semantic terminology shifts) must have their own Notes entry and must also appear in the Deviations section of the handoff.
4. Slash-syntax prose (see `gotchas.md`) is NOT counted as a `.claude/` ref and does not appear in the sweep table — but ANY slash-syntax prose encountered should be logged in an appendix section of the handoff (route, line, text) so the Phase 7 CLAUDE.md rewrite task has the inventory it needs.

## Section E: Runtime-read predecessors (Lesson: handoff-runtime-read)

The only predecessor is far-1-1 (Phase 1). Before starting work, read these files to ground your edits in reality:

- `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-1.md` — lists the 48 framework files now present under `frameworks/praxis/templates/`, `frameworks/praxis/references/`, etc. Your route rewrites point at these new locations; confirm they exist before writing the rewrites.
- `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/evaluator-result-1.md` — confirms 48 files copied, primary sweep clean except for one intentionally-preserved host-layer prose reference.
- `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md` — Phase 1 review (APPROVE). Three medium findings flagged: M1 (file-count contract — per-file enumeration is authoritative, not aggregates), M2 (scout/ rationale), M3 (`.claude/worktrees/` stale comments). M1's discipline applies directly to this task — do not trust aggregate counts, work from per-route rows.

Runtime verification commands to run once at the start of work:

```
ls -la frameworks/praxis/templates/base/ frameworks/praxis/templates/generator/ frameworks/praxis/templates/evaluator/ frameworks/praxis/templates/documentation/ frameworks/praxis/templates/review/ frameworks/praxis/templates/handoff/
ls -la frameworks/praxis/references/ frameworks/praxis/docs/ frameworks/praxis/diagrams/ frameworks/praxis/scripts/
ls -la frameworks/praxis/routes/
```

Expect:
- Templates, references, docs, diagrams, scripts populated per far-1-1's output (48 files).
- `frameworks/praxis/routes/` exists and is empty (you will populate it).

## Section F: Do NOT rewrite frontmatter fields

Preserve the full YAML frontmatter of each SKILL.md byte-identically. Fields like `argument-hint`, `user-invocable`, `model`, `effort`, `description`, `name` remain as-is. They become inert once the file sits outside `.claude/skills/` (Claude Code's auto-discovery does not scan `frameworks/`), but they preserve the route author's intent as documentation. The `description` field is the seed that Phase 3's `routes.md` authoring will draw from — it must stay intact.
