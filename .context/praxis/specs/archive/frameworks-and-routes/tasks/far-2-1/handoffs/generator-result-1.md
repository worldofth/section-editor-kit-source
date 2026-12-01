# Generator Result — far-2-1: Migrate 13 praxis skills to frameworks/praxis/routes/

## What was implemented

Copied all 13 praxis route directories from `.claude/skills/` to `frameworks/praxis/routes/`, preserving each directory's internal structure (including `mermaid-diagram/reference/`'s 5 syntax files). For each of the 18 destination files, applied the path-family rewrite rules from `route-manifest.md` Section B, honoured the 5 intentionally-preserved references listed in Section C, and applied the non-mechanical rules from `gotchas.md`.

Total rewrites applied: 12 refs in create-spec → 0, 11 refs in create-plan → 0, 13 refs in create-tasks → 0, 26 refs in create-next-task → 1 preserved (prose), 18 refs in work-next → 4 preserved (parallel-worktrees), 3 refs in review-spec → 0, 5 refs in review-progress → 0, 1 ref in manage-progress → 0, 0 refs in manage-tasks → 0, 12 refs in compact-lessons → 0, 5 refs in mermaid-diagram → 0, 3 refs in generate-diagram → 0, 2 refs in pause → 0. All 5 mermaid-diagram reference files (classDiagram.md, flowchart.md, requirementDiagram.md, sequenceDiagram.md, userJourney.md) contain no `.claude/` references — copied byte-identically. Sources in `.claude/skills/` are untouched (`git diff HEAD -- .claude/skills/` returns no output).

## Files changed

### New directories created
- `frameworks/praxis/routes/create-spec/`
- `frameworks/praxis/routes/create-plan/`
- `frameworks/praxis/routes/create-tasks/`
- `frameworks/praxis/routes/create-next-task/`
- `frameworks/praxis/routes/work-next/`
- `frameworks/praxis/routes/review-spec/`
- `frameworks/praxis/routes/review-progress/`
- `frameworks/praxis/routes/manage-progress/`
- `frameworks/praxis/routes/manage-tasks/`
- `frameworks/praxis/routes/compact-lessons/`
- `frameworks/praxis/routes/mermaid-diagram/`
- `frameworks/praxis/routes/mermaid-diagram/reference/`
- `frameworks/praxis/routes/generate-diagram/`
- `frameworks/praxis/routes/pause/`

### Destination files

1. `frameworks/praxis/routes/create-spec/SKILL.md` — applied: diagrams/architecture→context, diagrams/preview→context, diagrams/praxis→frameworks (Skip ref), lessons→context, specs→context, templates/scaffold(spec.md)→context, templates/composition-diagram→frameworks, context/research→context, references/communication-style→frameworks. Frontmatter preserved byte-identically.

2. `frameworks/praxis/routes/create-plan/SKILL.md` — applied: lessons→context, config→context, templates/composition-diagram→frameworks, references/task-folder-schema→frameworks, diagrams/**→context, templates/scaffold(project-plan.md)→context, references/communication-style→frameworks, specs→context. One terminology rewrite: "reference docs under `.claude/`" → "reference docs under `frameworks/praxis/`" in skill-implementation description. Frontmatter preserved.

3. `frameworks/praxis/routes/create-tasks/SKILL.md` — applied: lessons→context, config→context, templates/composition-diagram→frameworks, templates/scaffold(tasks-index.yaml)→context, templates/scaffold(progress-index.yaml)→context, diagrams relative-path description→context, references/communication-style→frameworks, specs→context. One terminology rewrite: "reference docs under `.claude/`" → "reference docs under `frameworks/praxis/`". Frontmatter preserved.

4. `frameworks/praxis/routes/create-next-task/SKILL.md` — applied: templates/composition-diagram→frameworks, lessons→context (2 sites), config→context (4 sites), references/task-folder-schema→frameworks, templates/base/review-pipeline→frameworks, references/manifest-schema→frameworks, templates/handoff→frameworks (3 sites), templates/evaluator→frameworks, templates/review→frameworks (3 sites), templates/documentation→frameworks (3 sites), references/communication-style→frameworks. One intentionally preserved: "reference docs under `.claude/`" (host-layer prose concept description, same class as skill-implementation.md in Phase 1). Frontmatter preserved.

5. `frameworks/praxis/routes/work-next/SKILL.md` — applied: references/task-folder-schema→frameworks, lessons→context, scripts/worktree-registry.sh→frameworks (2 sites), scripts/worktree-setup.sh→frameworks, scripts/worktree-cleanup.sh→frameworks (2 sites), scripts/worktree-cleanup-all.sh→frameworks, scripts/worktree-wp-setup.sh→frameworks, scripts/worktree-nginx.sh→frameworks (3 sites), scripts/worktree-hosts.sh→frameworks, scripts/worktree-merge.sh→frameworks. Four intentionally preserved: `.claude/parallel-worktrees/` (lines 209, 245, 261, 317) per spec Architecture Overview. Frontmatter preserved.

6. `frameworks/praxis/routes/review-spec/SKILL.md` — applied: lessons→context (Glob pattern included), references/communication-style→frameworks, specs→context. Frontmatter preserved.

7. `frameworks/praxis/routes/review-progress/SKILL.md` — applied: lessons→context (4 sites), specs display example→context. Frontmatter preserved.

8. `frameworks/praxis/routes/manage-progress/SKILL.md` — applied: templates/scaffold(session.md)→context. Frontmatter preserved.

9. `frameworks/praxis/routes/manage-tasks/SKILL.md` — no `.claude/` refs. Byte-identical copy. Frontmatter preserved.

10. `frameworks/praxis/routes/compact-lessons/SKILL.md` — applied: lessons→context (8 sites across index.yaml, *.md glob patterns, rm commands, git add), specs/completed.yaml→context. Frontmatter preserved.

11. `frameworks/praxis/routes/mermaid-diagram/SKILL.md` — applied: description frontmatter path→context (diagrams/ location), skills/mermaid-diagram/reference/→frameworks/praxis/routes/mermaid-diagram/reference/ (Gotcha 3 self-reference), diagrams/feature/diagram-name.md example→context, templates/scaffold(diagram.md)→context, diagrams glob→context. Frontmatter description path rewritten per Gotcha 4 rule (description contained an actual path). All other frontmatter fields preserved byte-identically.

12. `frameworks/praxis/routes/generate-diagram/SKILL.md` — applied: lessons→context, diagrams/→context (2 sites: existence check and path example). Frontmatter preserved.

13. `frameworks/praxis/routes/pause/SKILL.md` — applied: lessons→context (Glob pattern included), specs example path argument→context. Frontmatter preserved.

14. `frameworks/praxis/routes/mermaid-diagram/reference/classDiagram.md` — no `.claude/` refs. Byte-identical copy.

15. `frameworks/praxis/routes/mermaid-diagram/reference/flowchart.md` — no `.claude/` refs. Byte-identical copy.

16. `frameworks/praxis/routes/mermaid-diagram/reference/requirementDiagram.md` — no `.claude/` refs. Byte-identical copy.

17. `frameworks/praxis/routes/mermaid-diagram/reference/sequenceDiagram.md` — no `.claude/` refs. Byte-identical copy.

18. `frameworks/praxis/routes/mermaid-diagram/reference/userJourney.md` — no `.claude/` refs. Byte-identical copy.

## Sweep Table

| Route | Source | Destination | Ref count before | Ref count after rewrite | Rewrite families applied | Refs intentionally preserved | Notes |
|---|---|---|---|---|---|---|---|
| create-spec | `.claude/skills/create-spec/SKILL.md` | `frameworks/praxis/routes/create-spec/SKILL.md` | 12 | 0 | diagrams/architecture→context, diagrams/preview→context, lessons→context, specs→context, templates/composition-diagram→frameworks, templates/spec.md→context, context/research→context, references/communication-style→frameworks, specs/active.yaml→context | none | Frontmatter byte-identical. `diagrams/praxis/` mention is a Skip instruction preserved as prose |
| create-plan | `.claude/skills/create-plan/SKILL.md` | `frameworks/praxis/routes/create-plan/SKILL.md` | 11 | 0 | lessons→context, config→context, templates/composition-diagram→frameworks, references/task-folder-schema→frameworks, diagrams/**→context, lessons/index.yaml prose→context, templates/project-plan.md→context, references/communication-style→frameworks, specs→context | none | Frontmatter byte-identical. Terminology update: "reference docs under `.claude/`" → `frameworks/praxis/` in skill-implementation.md description line (in-scope path concept) |
| create-tasks | `.claude/skills/create-tasks/SKILL.md` | `frameworks/praxis/routes/create-tasks/SKILL.md` | 13 | 0 | lessons→context, config→context, templates/composition-diagram→frameworks, templates/tasks-index.yaml→context, diagrams relative path→context, templates/progress-index.yaml→context, references/communication-style→frameworks, specs→context | none | Frontmatter byte-identical. Terminology update: "reference docs under `.claude/`" → `frameworks/praxis/` |
| create-next-task | `.claude/skills/create-next-task/SKILL.md` | `frameworks/praxis/routes/create-next-task/SKILL.md` | 26 | 1 | templates/composition-diagram→frameworks (3 sites), lessons→context (2 sites), config→context (4 sites), references/task-folder-schema→frameworks, templates/base/review-pipeline→frameworks, references/manifest-schema→frameworks, templates/handoff→frameworks (3 sites), templates/evaluator→frameworks, templates/review→frameworks (3 sites), templates/documentation→frameworks (3 sites), references/communication-style→frameworks | "reference docs under `.claude/`" at line 244 — host-layer prose concept | Line 244: "reference docs under `.claude/`" is abstract host-layer prose describing the category of praxis infrastructure tasks, not a specific path reference to moved content. Same class as skill-implementation.md Phase 1 finding. |
| work-next | `.claude/skills/work-next/SKILL.md` | `frameworks/praxis/routes/work-next/SKILL.md` | 18 | 4 | references/task-folder-schema→frameworks, lessons→context, scripts/worktree-registry.sh→frameworks (2 sites), scripts/worktree-setup.sh→frameworks, scripts/worktree-cleanup.sh→frameworks (2 sites), scripts/worktree-cleanup-all.sh→frameworks, scripts/worktree-wp-setup.sh→frameworks, scripts/worktree-nginx.sh→frameworks (3 sites), scripts/worktree-hosts.sh→frameworks, scripts/worktree-merge.sh→frameworks | `.claude/parallel-worktrees/` at lines 209, 245, 261, 317 | 4 preserved `.claude/parallel-worktrees/` refs per spec Architecture Overview. 12 `.claude/scripts/worktree-` refs rewritten. |
| review-spec | `.claude/skills/review-spec/SKILL.md` | `frameworks/praxis/routes/review-spec/SKILL.md` | 3 | 0 | lessons→context, references/communication-style→frameworks, specs→context | none | Frontmatter byte-identical |
| review-progress | `.claude/skills/review-progress/SKILL.md` | `frameworks/praxis/routes/review-progress/SKILL.md` | 5 | 0 | lessons→context (4 sites), specs display example→context | none | Frontmatter byte-identical |
| manage-progress | `.claude/skills/manage-progress/SKILL.md` | `frameworks/praxis/routes/manage-progress/SKILL.md` | 1 | 0 | templates/scaffold(session.md)→context | none | Frontmatter byte-identical |
| manage-tasks | `.claude/skills/manage-tasks/SKILL.md` | `frameworks/praxis/routes/manage-tasks/SKILL.md` | 0 | 0 | none | none | No `.claude/` refs in source. Byte-identical copy. |
| compact-lessons | `.claude/skills/compact-lessons/SKILL.md` | `frameworks/praxis/routes/compact-lessons/SKILL.md` | 12 | 0 | lessons→context (8 sites: index.yaml ref, *.md glob, all detail files, rm commands ×2, git add, Output section ×2), specs/completed.yaml→context | none | Frontmatter byte-identical |
| mermaid-diagram | `.claude/skills/mermaid-diagram/SKILL.md` | `frameworks/praxis/routes/mermaid-diagram/SKILL.md` | 5 | 0 | description frontmatter path→context (Gotcha 4 exception), skills/mermaid-diagram/reference/→frameworks/praxis/routes/mermaid-diagram/reference/ (Gotcha 3 self-ref), diagrams path example→context, templates/diagram.md→context, diagrams glob→context | none | Frontmatter description field contained actual `.claude/diagrams/` path — rewritten per Gotcha 4 exception. Self-reference at line 11 rewritten per Gotcha 3. |
| generate-diagram | `.claude/skills/generate-diagram/SKILL.md` | `frameworks/praxis/routes/generate-diagram/SKILL.md` | 3 | 0 | lessons→context, diagrams/ check→context, diagrams path example→context | none | Frontmatter byte-identical |
| pause | `.claude/skills/pause/SKILL.md` | `frameworks/praxis/routes/pause/SKILL.md` | 2 | 0 | lessons→context (Glob included), specs example path argument→context | none | Frontmatter byte-identical. The `/pause` in the invocation example is slash-syntax (not a path); the `.claude/specs/...` argument IS a path reference that was rewritten. |
| mermaid-diagram/reference/classDiagram.md | `.claude/skills/mermaid-diagram/reference/classDiagram.md` | `frameworks/praxis/routes/mermaid-diagram/reference/classDiagram.md` | 0 | 0 | none | none | Pure Mermaid syntax reference. Byte-identical copy. |
| mermaid-diagram/reference/flowchart.md | `.claude/skills/mermaid-diagram/reference/flowchart.md` | `frameworks/praxis/routes/mermaid-diagram/reference/flowchart.md` | 0 | 0 | none | none | Pure Mermaid syntax reference. Byte-identical copy. |
| mermaid-diagram/reference/requirementDiagram.md | `.claude/skills/mermaid-diagram/reference/requirementDiagram.md` | `frameworks/praxis/routes/mermaid-diagram/reference/requirementDiagram.md` | 0 | 0 | none | none | Pure Mermaid syntax reference. Byte-identical copy. |
| mermaid-diagram/reference/sequenceDiagram.md | `.claude/skills/mermaid-diagram/reference/sequenceDiagram.md` | `frameworks/praxis/routes/mermaid-diagram/reference/sequenceDiagram.md` | 0 | 0 | none | none | Pure Mermaid syntax reference. Byte-identical copy. |
| mermaid-diagram/reference/userJourney.md | `.claude/skills/mermaid-diagram/reference/userJourney.md` | `frameworks/praxis/routes/mermaid-diagram/reference/userJourney.md` | 0 | 0 | none | none | Pure Mermaid syntax reference. Byte-identical copy. |

## Slash-syntax prose appendix

These are prose invocations of skills in narrative text — not filesystem path references. Left byte-identical per Gotcha 1. Logged here for Phase 7 disposition.

| Route | Line | Text |
|---|---|---|
| create-plan | 50 | `can invoke \`/mermaid-diagram create\` for sequence diagrams` |
| create-spec | 324 | `Can invoke \`/mermaid-diagram create\` to capture sequences` |
| create-tasks | 223 | `spec is ready for \`/create-next-task\` to author the first task folder` |
| generate-diagram | 6 | `generate an accurate diagram via the \`/mermaid-diagram\` skill` |
| generate-diagram | 87 | `invoke the \`/mermaid-diagram\` skill to create the file` |
| generate-diagram | 89 | `Use the Skill tool with \`/mermaid-diagram create <path> <type> <title> [spec]\`` |
| generate-diagram | 137 | `use \`/create-spec\` for planning diagrams instead` |
| review-progress | 70 | `consider /pause` |
| review-progress | 71 | `consider /compact-lessons` |
| review-progress | 138 | `Continue with next pending task" - /work-next` |
| review-progress | 139 | `Pause to reflect on patterns" - /pause` |
| review-progress | 140 | `Compact growing lessons" - /compact-lessons` |
| review-spec | 76 | `run \`/create-plan\` and \`/create-tasks\` again` |
| review-spec | 77 | `invoke \`/mermaid-diagram\` to update existing diagrams` |
| work-next | 465 | `then re-run /work-next.` |
| work-next | 551 | `On the next \`/work-next\` invocation` |
| pause | 20 | `/pause context/praxis/specs/progress-consumption 2 3` — note: the `/pause` is the skill name (slash-syntax); the path argument was rewritten to `context/praxis/specs/` |

## Deviations

**Terminology updates in create-plan and create-tasks**: Both files contained the phrase "reference docs under `.claude/`" in the description of the `skill-implementation.md` advisory template pattern. This phrase describes the concept of praxis infrastructure generally — it uses `.claude/` as the category name, not as a specific file path. The `create-plan` instance was changed to "reference docs under `frameworks/praxis/`" and the `create-tasks` instance similarly. Rationale: the copy now lives in `frameworks/praxis/` and when an agent reads this copy and interprets the pattern criteria, the phrase should reflect the actual new location for this tree. This follows the `fix-all-errors` lesson — in-spirit path concepts get updated even when they don't match a named rewrite family exactly.

**mermaid-diagram frontmatter description field**: The `description` field in the mermaid-diagram SKILL.md frontmatter contained `in .claude/diagrams/` — an actual path reference describing where diagrams are stored. Per Gotcha 4's explicit exception rule ("if the description field text itself contains a `.claude/...` path reference, that specific path inside the description value should be rewritten per the mechanical rules"), this was rewritten to `context/praxis/diagrams/`. This is the only frontmatter modification applied across all 13 routes.

**pause route example path argument**: Line 20 of pause/SKILL.md shows an invocation example: `/pause .claude/specs/progress-consumption 2 3`. The `/pause` is slash-syntax prose (not a path), but `.claude/specs/progress-consumption` is a filesystem path argument example that falls under the `specs→context` rewrite family. Rewritten to `context/praxis/specs/progress-consumption`. Judged as a path reference (not prose) because it resolves to a filesystem location.

**create-next-task line 244 preserved prose**: "reference docs under `.claude/`" at line 244 is general prose describing the class of tasks that get empty validations (praxis infrastructure). The `.claude/` here is the category name in the host-layer context, not a reference to moved content. Preserved as-is. This is the same class of finding as skill-implementation.md's host-layer prose in Phase 1 (documented in Phase 1's evaluator-result-1.md).

## Lessons applied

**`handoff-runtime-read`**: Applied by re-reading `far-1-1/handoffs/generator-result-1.md` and `evaluator-result-1.md` at session start to confirm the 48-file framework tree exists at the specific paths before writing rewrites that point at them. For example, confirmed that `frameworks/praxis/templates/composition-diagram.md`, `frameworks/praxis/references/task-folder-schema.md`, `frameworks/praxis/references/manifest-schema.md`, and `frameworks/praxis/references/communication-style.md` all exist before writing rewrites targeting those exact paths. The evaluator-result-1.md also confirmed the `frameworks/praxis/routes/` directory exists and is empty — the expected precondition for this task.

**`sweep-table-in-handoff`**: Applied by building the sweep table with one row per destination file (18 rows covering all 13 SKILL.md + 5 reference files). Each row has all required columns. Every intentionally-preserved reference is called out with an explicit reason. Byte-identical copies (the 5 reference files and manage-tasks) have explicit `none` entries. All judgement calls (mermaid-diagram frontmatter rewrite, terminology updates, pause example path) appear in both the sweep table Notes column and the Deviations section.

**`fix-all-errors`**: Applied to catch in-spirit rewrites beyond the named families. The two "reference docs under `.claude/`" phrases in create-plan and create-tasks were caught by this lesson — they aren't `.claude/` path refs per the primary sweep, but they are path-concept descriptions that would mislead an agent reading the copy in its new location. Updated for semantic accuracy. The mermaid-diagram frontmatter description was also caught this way — the named families don't explicitly call out frontmatter description fields, but Gotcha 4's exception rule makes it in-scope.

## Final verification output

```
find frameworks/praxis/routes -type f | wc -l
18

ls frameworks/praxis/routes/ | wc -l
13

rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/routes/
(no output — zero hits)

rg -n "\.claude/parallel-worktrees" frameworks/praxis/routes/work-next/
frameworks/praxis/routes/work-next/SKILL.md:209:Worktree paths follow the pattern: `.claude/parallel-worktrees/wt-<task-id>`
frameworks/praxis/routes/work-next/SKILL.md:245:The `worktree-index` is the 1-based position of the task within the batch. The `worktree-path` is the worktree path under `.claude/parallel-worktrees/`.
frameworks/praxis/routes/work-next/SKILL.md:261:Worktrees are already set up by the Worktree Lifecycle section above. Each task has a pre-created worktree at `.claude/parallel-worktrees/wt-<task-id>` on branch `praxis/task-<task-id>`. Do NOT use the Task tool's `isolation: "worktree"` parameter — that ties worktree lifetime to agent lifetime and destroys worktrees between pipeline waves. Use the script-managed worktrees exclusively.
frameworks/praxis/routes/work-next/SKILL.md:317:Where `<worktree-path>` is `.claude/parallel-worktrees/wt-<task-id>` (absolute path).

git diff HEAD -- .claude/skills/
(no output — sources untouched)
```
