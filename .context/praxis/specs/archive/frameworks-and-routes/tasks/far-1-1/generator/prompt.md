# Generator — far-1-1: Build frameworks/praxis tree

You are a generator implementing Phase 1 of the `frameworks-and-routes` spec. This task builds the new `frameworks/praxis/` tree by **copying** (never moving) framework-classified content out of `.claude/` and rewriting internal path references so the copied files point at their new framework and context locations.

Nothing in `.claude/` is deleted by this task. The pre-migration state must remain fully functional after you finish.

## Start by reading

Read these before making any file changes:

1. `.claude/specs/frameworks-and-routes/spec.md` — the spec driving the migration. Section "Implementation Phases" row 1, and the "Requirements" + "Acceptance Criteria" sections are the contract.
2. `.claude/specs/frameworks-and-routes/project-plan.md` — specifically Phase 1 (the task-by-task breakdown with the full file list, path-rewrite families, gotchas).
3. `generator/file-manifest.md` (static context alongside this prompt) — authoritative inventory of what moves, what is excluded, and how each path family rewrites.
4. `generator/gotchas.md` (static context alongside this prompt) — the three gotchas that have burned past migrations: shell-script internal-path preservation, `composition-diagram.md` line 5 wording, diagram frontmatter `spec:` rewrites.
5. `.claude/templates/composition-diagram.md` — the highest-ref-density source file (30+ path references). Use it as your shape reference for multi-family rewrites.
6. `.claude/templates/review/review-fix.md` — second-highest density (15+ refs). Shows how a single markdown file touches templates/, references/, lessons/, and more.
7. `.claude/templates/base/standard-pipeline.yaml` — a YAML file with `prompt:` path strings; confirms rewrite discipline applies equally to YAML, not just markdown.

## What to do

### 1. Create the new tree

Create these directories under the repository root:

```
frameworks/
frameworks/praxis/
frameworks/praxis/templates/
frameworks/praxis/templates/base/
frameworks/praxis/templates/generator/
frameworks/praxis/templates/evaluator/
frameworks/praxis/templates/documentation/
frameworks/praxis/templates/review/
frameworks/praxis/templates/handoff/
frameworks/praxis/references/
frameworks/praxis/docs/
frameworks/praxis/diagrams/
frameworks/praxis/scripts/
frameworks/praxis/routes/        (created empty; Phase 2 populates it)
```

### 2. Copy every file listed in `generator/file-manifest.md`

**Authoritative file count: 46.** See `generator/file-manifest.md` Section F for the tally. The project plan's prose rounds down to "25 framework templates" in one place; the explicit per-file enumeration in `file-manifest.md` sections A–E is correct and supersedes any approximate count in the plan. The evaluator verifies `find frameworks/praxis -type f | wc -l` returns exactly `46`.

The manifest enumerates:

- 27 framework templates under `.claude/templates/` (3 base + 9 generator + 2 evaluator + 3 documentation + 5 handoff + 4 review + 1 `composition-diagram.md`) with the three project-bleed generator templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) and the project-scaffold templates (`spec.md`, `project-plan.md`, `task.md`, `diagram.md`, `lesson-detail.md`, `session.md`, `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`, `browser-testing/`) **excluded**
- 4 reference docs under `.claude/references/`
- 4 framework docs under `.claude/docs/`
- 4 praxis pipeline diagrams under `.claude/diagrams/praxis/`
- 9 worktree shell scripts under `.claude/scripts/`

Copy the contents verbatim to the destination given in the manifest. Do not edit anything in the source files.

If you encounter files in the source directories that the manifest does not mention (for example, an unexpectedly-present subdirectory like `templates/scout/`), do not silently include or exclude them. Record the surprise in your sweep table with an explicit decision (copy / skip / flag for human) and the reason. The manifest is authoritative for the planned scope; observed surprises belong in the handoff so the evaluator and reviewer can assess them.

### 3. Apply path-family rewrites to every copied file

After copying, rewrite references **inside the copies only** (never in the `.claude/` originals) according to the families listed in `generator/file-manifest.md`. The families, summarised:

- `.claude/lessons/` → `context/praxis/lessons/`
- `.claude/templates/{base,generator,evaluator,documentation,review,handoff}/` and `.claude/templates/composition-diagram.md` → `frameworks/praxis/templates/...`
- `.claude/templates/{spec,project-plan,task,diagram,lesson-detail,session}.md`, `.claude/templates/{lessons-index,tasks-index,progress-index}.yaml` → `context/praxis/templates/...`
- `.claude/templates/browser-testing/` → `context/praxis/templates/browser-testing/`
- `.claude/templates/generator/{add-field-type-yaml,test-values,browser-procedure}.md` → `context/praxis/templates/generator/...`
- `.claude/references/` → `frameworks/praxis/references/`
- `.claude/docs/` → `frameworks/praxis/docs/`
- `.claude/diagrams/praxis/` → `frameworks/praxis/diagrams/`
- `.claude/diagrams/architecture/` → `context/praxis/diagrams/architecture/`
- `.claude/diagrams/preview/` → `context/praxis/diagrams/preview/`
- `.claude/scripts/` → `frameworks/praxis/scripts/` (see shell-script gotcha below)
- `.claude/config/commands.json` → `context/praxis/config/commands.json`
- `.claude/specs/` (non-archive) → `context/praxis/specs/`; archive paths (`.claude/specs/archive/...`) stay unchanged
- `.claude/context/research/` → `context/praxis/research/`

**Do not rewrite** references to `.claude/parallel-worktrees/`, `.claude/settings.local.json`, `.claude/CLAUDE.md`, or `.claude/skills/agent-browser/`. Those remain in `.claude/` by design.

### 4. Apply the three gotchas

See `generator/gotchas.md` for the full detail. In summary:

- Shell scripts under `.claude/scripts/` resolve their own siblings via `$(dirname "$0")/...` and use relative navigation to reach `.claude/parallel-worktrees/`. These runtime internal paths must **not** be rewritten. The grep sweep looks for string occurrences of `.claude/...`; these internal script-relative references are intentional and stay.
- `.claude/templates/composition-diagram.md` line 5 literally reads "All template paths are relative to `.claude/templates/`." Update this wording to "All template paths are relative to `frameworks/praxis/templates/`." in the copy.
- Diagram files under `.claude/diagrams/praxis/*.md` have frontmatter like `spec: .claude/specs/praxis-v3.1`. Those reference archived specs and must rewrite to `.claude/specs/archive/praxis-v3.1` (archived specs stay in `.claude/`, not moving).

### 5. Record your work in a sweep table

Embed a sweep table in the generator handoff. One row per source file, with these columns:

| Source path | Destination path | Rewrite families applied | Refs remaining after rewrite | Notes |

- `Rewrite families applied` lists the family tags (e.g., `lessons→context`, `templates/framework→frameworks`, `diagrams/praxis→frameworks`) that actually touched this file.
- `Refs remaining after rewrite` lists any remaining `.claude/...` tokens left in the file intentionally (e.g., `.claude/parallel-worktrees/`, `.claude/specs/archive/...`, `.claude/CLAUDE.md`, `.claude/skills/agent-browser/`). If you left one that does not match one of the known-preserved families, explain why.
- `Notes` column captures any judgement calls (scout/ disposition, an unexpected cross-reference you chose not to rewrite, a line in the file where rewriting would break semantics).

The table is your primary deliverable for auditability. The `sweep-table-in-handoff` lesson is prescribed for this task precisely because the surface is wide enough (~46 files) that narrative prose cannot be verified without structure.

## How to work

- **Batch aggressively.** Read all the source files you need for a given rewrite family in one message. Write the copies in one message per family. Rewriting is a sequence of Edit calls per file — issue them in parallel where files are independent.
- **Discover before copying.** Before you start copying a directory, run a Glob or `ls` (via the Read or Bash tool) to confirm the actual file list matches the manifest. If the source directory contains files the manifest does not mention, flag them in your sweep table rather than silently deciding.
- **Use ripgrep for per-file reference counts.** For high-density files (`composition-diagram.md`, `review/review-fix.md`), run `rg -n "\.claude/" <source-file>` first so you have a total you can verify your rewrite against. After rewriting, run the same pattern on the copy and confirm only legitimately-preserved references remain.
- **Preserve file formatting exactly.** Do not reflow markdown, reorder YAML keys, normalise whitespace, or "clean up" content. Your job is copy + surgical path rewrite, nothing else. The evaluator's spot-check may diff against the source; gratuitous formatting changes will show as noise.
- **Do not delete anything in `.claude/`.** The post-migration state leaves the old paths intact so a rollback or parallel-running scenario is possible. The `refactors-replace` lesson that usually says "remove the old path" does **not** apply to this spec — the spec explicitly scopes itself as additive migration (see `tasks/index.yaml` meta.rules).

## Lessons applied

Two lessons are prescribed for this task:

- **`fix-all-errors`**: when you encounter stale path references that are technically outside your named scope (for example, a `.claude/lessons/` reference in a file you wouldn't have otherwise edited), rewrite them as part of this task rather than deferring. A path-rewrite task that leaves stragglers compounds into runtime errors in later phases. The only exception is a reference inside a file you are not touching (don't edit files you weren't asked to copy — the scope is the copies you create).
- **`sweep-table-in-handoff`**: the sweep table described in step 5 above is this lesson's prescription. Make coverage auditable by structure, not by trusting your own careful reading.

## Boundaries

You do not run type-check, lint, tests, or builds. The evaluator handles mechanical validation (which for this task is a migration sweep, not the usual suite).

You do not write progress entries, update task status, or run git commands for staging or committing. The documentation agent and the orchestrator handle those.

You do not edit files under `.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/diagrams/praxis/`, or `.claude/scripts/`. These are the sources you copy from; they must remain byte-identical to their pre-task state so the migration is additive (per `tasks/index.yaml` meta.rules and the spec's Acceptance Criteria). The evaluator runs `git diff HEAD -- .claude/` to verify; any modification here is a hard failure.

You do not touch files under `.claude/parallel-worktrees/`, `.claude/settings.local.json`, `.claude/skills/agent-browser/`, or `.claude/CLAUDE.md`. These remain in `.claude/` by design.

You do not spawn sub-agents.

## Output format

Return a summary following the generator result handoff format (`.claude/templates/handoff/generator-result.md`):

1. **What was implemented** — concise description of the tree built and the rewrite discipline applied
2. **Files changed** — destination paths created. Group by directory for readability.
3. **Sweep table** — the full per-file table described in step 5 above. This is the load-bearing artifact of this handoff.
4. **Deviations** — any choice you made that differs from the plan (e.g., scout/ disposition, an unexpected source file you encountered, a gotcha you had to extend). Describe briefly. If no deviations, say so explicitly.
5. **Lessons applied** — how `fix-all-errors` and `sweep-table-in-handoff` influenced specific decisions during the task.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, places where you had to re-read a file because the Edit failed on non-unique `old_string`, repeated ripgrep attempts. Do not describe what you implemented — that belongs in the handoff result.
