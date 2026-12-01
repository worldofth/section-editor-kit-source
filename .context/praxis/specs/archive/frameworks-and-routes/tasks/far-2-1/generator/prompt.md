# Generator Prompt — far-2-1: Migrate 13 praxis skills to frameworks/praxis/routes/

You are a generator implementing a coordinated path-rewrite migration. Your task bundles one outcome (13 routes copied from `.claude/skills/` to `frameworks/praxis/routes/` with path-family rewrites applied) that shares a single root cause (the route files are hard-coded to `.claude/...` paths and must be rewritten to resolve against the new framework and context trees). This is not a code task — you are moving prompt files and rewriting paths inside them.

## Your Task

Copy all 13 praxis route directories from `.claude/skills/` (excluding `agent-browser`, which is a third-party skill) into `frameworks/praxis/routes/`, preserving each directory's internal structure (including `mermaid-diagram/reference/`'s 5 syntax files). For each copied file, apply the path-family rewrite rules enumerated in `generator/route-manifest.md` Section B, while honouring the intentionally-preserved references listed in Section C and the non-mechanical rules in `generator/gotchas.md`.

Produce a comprehensive sweep table in the generator-result handoff that makes every rewrite decision auditable. Source `.claude/skills/` files remain byte-identical to their pre-task state — this is an additive migration.

## Context

At the start of your session, read these files in order:

1. `generator/route-manifest.md` — the authoritative inventory: 13 routes, 18 destination files, per-route ref counts, path-family rewrite rules, sweep-table contract, and runtime-verification commands. This is the scope of your work.
2. `generator/gotchas.md` — seven non-mechanical rules covering slash-syntax prose disposition, work-next's parallel-worktrees preservation, mermaid-diagram self-references, frontmatter preservation, Phase 1 review lessons, additive-migration discipline, and cross-tree reference targets.
3. `.claude/specs/frameworks-and-routes/spec.md` — the spec's acceptance criteria, particularly the grep-sweep contract and the additive-migration rule.
4. `.claude/specs/frameworks-and-routes/project-plan.md` — Phase 2's Goal, Tasks, and Gotchas sections are the source-of-truth for the migration contract.
5. **Predecessor handoffs (mandatory runtime read — per `handoff-runtime-read` lesson)**:
   - `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-1.md` — enumerates the 48 framework files far-1-1 produced. Your rewrites point at these locations; confirm the targets exist before writing rewrites.
   - `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/evaluator-result-1.md` — confirms migration-sweep discipline from Phase 1.
   - `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md` — Phase 1 review (APPROVE). Pay specific attention to M1 (per-file enumeration is authoritative, not aggregates) — that discipline applies to your sweep table as well.
6. Source exemplars — read these three routes first because they carry the highest reference density and the most interesting rewrite patterns:
   - `.claude/skills/create-next-task/SKILL.md` — 26 `.claude/` refs across every family
   - `.claude/skills/work-next/SKILL.md` — 18 refs with 4 preserved `.claude/parallel-worktrees/` sites (see gotchas.md Gotcha 2)
   - `.claude/skills/mermaid-diagram/SKILL.md` plus its `reference/` subdirectory — the only route with a nested content sub-tree and the source of self-reference rewrites (see gotchas.md Gotcha 3)

The working directory for all operations is the repo root: `/data/projects/wp-component-editor/`. Use absolute paths for clarity in commands.

### Predecessor Output

far-1-1 (Phase 1) produced the framework tree you are now pointing into. Confirmed state (read the handoffs at runtime to re-verify before you begin):

- `frameworks/praxis/templates/` — 27 template files (3 base + 9 generator + 2 evaluator + 3 documentation + 5 handoff + 4 review + 1 composition-diagram), all available as rewrite targets for `.claude/templates/<framework-path>/` → `frameworks/praxis/templates/<framework-path>/` rules.
- `frameworks/praxis/references/` — 4 files (communication-style.md, manifest-schema.md, handoff-index-schema.md, task-folder-schema.md).
- `frameworks/praxis/docs/` — 4 files (getting-started.md, philosophy-guide.md, skills-reference.md, troubleshooting.md).
- `frameworks/praxis/diagrams/` — 4 praxis pipeline diagrams.
- `frameworks/praxis/scripts/` — 9 worktree-*.sh scripts.
- `frameworks/praxis/routes/` — exists and is EMPTY. You are the task that populates it.

**Context-tree targets do NOT yet exist on disk**. `context/praxis/lessons/`, `context/praxis/templates/`, `context/praxis/config/commands.json`, `context/praxis/specs/` are forward-looking references that Phase 5 (init) and Phase 6 (populate) will produce later. Your rewrites are textual transformations — rewrite the path strings as the rules specify, regardless of whether the target file exists on disk today.

**Read the current state of `.claude/skills/*/SKILL.md` files before making changes**. The ref counts in `route-manifest.md` Section A were captured at task-creation time and may have drifted if any skills were edited since. Your sweep table's "ref count before" columns must reflect the counts at your execution time, not the captured counts.

### Phase 1 review lessons carried forward

- **M1 (per-file enumeration is authoritative)**: Your sweep table must have one row per destination file (18 rows minimum). Do not rely on aggregate counts. If `route-manifest.md`'s row enumeration disagrees with any aggregate number in the prompt or plan, trust the row enumeration.
- **M3 (`.claude/worktrees/` stale comments)**: Phase 1 found two pre-existing stale `.claude/worktrees/` comments in scripts that no rewrite family covered. You are not migrating scripts here (those are done), but if you encounter similar pre-existing stale references in the SKILL.md files (references that point at something that does not exist in any tree), surface them as judgement calls in the Deviations section — do not silently rewrite or silently leave.
- **L3 (`rg --pcre2`)**: When running validation greps against your output, use `rg -n --pcre2 "pattern"` for lookahead patterns. The evaluator's prompt already bakes this in.

## How to Work

### Step 1: Confirm scope and target state

Before writing any rewrites, verify three things:

1. Run the runtime-verification commands in `route-manifest.md` Section E. Expect the frameworks/praxis/ tree to be populated (48 files) and `frameworks/praxis/routes/` to be empty.
2. For each of the 13 routes in `route-manifest.md` Section A, confirm the source directory exists: `ls .claude/skills/<name>/`. Verify that `mermaid-diagram/reference/` contains exactly 5 .md files.
3. For each route, run `rg -c "\.claude/" .claude/skills/<name>/SKILL.md` to get the current ref count. Record the runtime-observed counts; they populate the "ref count before" column of your sweep table. If the runtime count differs from Section A's captured count, record both in Notes.

If any verification step fails (a source route is missing, a target tree is not present, a frontmatter field is unexpectedly altered), STOP and flag in the handoff before continuing — do not patch over a missing source or target.

### Step 2: Copy the 13 route directories

Use `cp -r` or equivalent to copy each route directory in its entirety from `.claude/skills/<name>/` to `frameworks/praxis/routes/<name>/`. For `mermaid-diagram/`, this brings the `reference/` subdirectory and its 5 files along automatically.

After copying, confirm the destination state:

```
find frameworks/praxis/routes -type f | wc -l
```

Expected: 18 (13 SKILL.md + 5 reference/*.md).

```
ls frameworks/praxis/routes/
```

Expected: 13 route directories, one per row in route-manifest.md Section A.

### Step 3: Apply path-family rewrites (mechanical)

For each copied file, walk through the path-family rules in `route-manifest.md` Section B and apply every rewrite that matches. Use the Edit tool for targeted replacements; use Write only if an entire file needs rewriting (rare).

**Important**: after `cp`, the copied file may not be in Read's cache. Run `Read` on each file BEFORE the first `Edit` call against it — Edit requires a prior Read in the same session. This pattern burned Phase 1 twice (process-reflection-generator.md documented it); avoid the retry by reading first as a habit.

For the mechanical families, prefer `replace_all: true` when the old_string appears multiple times AND every occurrence should be rewritten identically. When occurrences have different contexts that deserve different treatment (e.g., a path reference vs a slash-syntax prose reference that happens to contain the same substring), handle them one at a time.

### Step 4: Apply non-mechanical rules (gotchas)

Walk through each of the 7 gotchas in `gotchas.md` for every applicable route:

- **Gotcha 1 (slash-syntax prose)**: For every route, scan for tokens like `/create-spec`, `/work-next`, `/manage-progress`, etc. in narrative text. Leave each byte-identical. Record each occurrence (route, line, text) in the handoff's slash-syntax-prose appendix for Phase 7.
- **Gotcha 2 (work-next parallel-worktrees)**: Confirm 4 `.claude/parallel-worktrees/` refs remain unchanged in `frameworks/praxis/routes/work-next/SKILL.md` after your rewrites. Run `rg "\.claude/parallel-worktrees" frameworks/praxis/routes/work-next/SKILL.md` at the end of Step 4 and check the output count equals 4.
- **Gotcha 3 (self-references)**: In `mermaid-diagram/SKILL.md`, rewrite `.claude/skills/mermaid-diagram/reference/` → `frameworks/praxis/routes/mermaid-diagram/reference/`. Walk `generate-diagram/SKILL.md`'s 3 refs and decide route-by-route whether each is a skill self-reference that needs rewriting or a cross-skill reference to a different route. Apply the same `.claude/skills/<name>/` → `frameworks/praxis/routes/<name>/` rule to any skill-to-skill references.
- **Gotcha 4 (frontmatter)**: For every SKILL.md, verify the full YAML frontmatter block is byte-identical to source. The only exception is an in-description path reference, which gets rewritten per mechanical rules.
- **Gotcha 5 (per-file authoritative)**: Your sweep table has 18+ rows. Do not collapse rows into "~ref count per family".
- **Gotcha 6 (no .claude/ source modifications)**: At the end of work, run `git diff HEAD -- .claude/skills/` and expect zero output.
- **Gotcha 7 (cross-tree targets)**: `context/praxis/...` rewrites are textual; ignore whether the target exists on disk.

### Step 5: Third-level fixes (permitted, documented)

If your tracing uncovers a rewrite that the manifest's family rules don't explicitly cover but that is plainly in-scope (e.g., a reference inside a Bash code block, a markdown link with a `.claude/` href, a parenthetical aside `(see .claude/docs/X)`), apply the rewrite and document it explicitly in the handoff's Deviations section. Cite the `fix-all-errors` lesson to explain the scope extension.

If you uncover a reference that seems to be stale (points at a path that does not exist in any tree — current or post-Phase-6), do NOT silently rewrite or silently leave. Record it in the sweep table's Notes column as a judgement call and surface it in the Deviations section so the human-decision step can rule on it.

### Step 6: Sweep-table deliverable

Build the sweep table as you work, not after. Column discipline (per route-manifest.md Section D):

| Route | Source | Destination | Ref count before | Ref count after rewrite | Rewrite families applied | Refs intentionally preserved | Notes |

Rules (recap):
- One row per destination file. 18 minimum. Include byte-identical copies (their families-applied column reads `none`).
- Every intentionally-preserved reference explained in Notes.
- Every judgement call (terminology shift, wording update, stale-ref disposition) appears in Notes AND in Deviations.
- Slash-syntax prose logged in a separate appendix, not in the sweep table.

Final verification commands (run these and embed the output in the handoff for evaluator audit):

```
find frameworks/praxis/routes -type f | wc -l         # expect 18
ls frameworks/praxis/routes/ | wc -l                  # expect 13
rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/routes/
# expect: zero hits, OR a small number of documented intentional-preserved-prose hits each traceable to the sweep table
rg -n "\.claude/parallel-worktrees" frameworks/praxis/routes/work-next/
# expect: 4 hits
git diff HEAD -- .claude/skills/
# expect: empty
```

### Search-tool discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.
>
> **Lookaheads**: `rg` requires `--pcre2` for lookahead syntax. The primary stale-path sweep above uses `(?!archive)` and `(?!agent-browser)` — use `--pcre2` when re-running it.

### Batch independent operations

When reading multiple source files, issue all Read calls in one message. When copying multiple routes, one `cp -r` per route in parallel Bash calls is faster than sequential. When editing independent routes, batch Edit calls in one message.

### Retry attempts

If this is a retry, the previous attempt's changes are on disk as unstaged modifications. Do not start from scratch. Read the evaluator's error output in its `evaluator-result-{previous-iteration}.md` handoff and make targeted fixes to the specific findings. Run `git diff` and `git status` before making additional modifications.

### Write a process reflection

After completing all implementation work and writing your handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `frameworks/praxis/templates/handoff/process-reflection.md` (or `.claude/templates/handoff/process-reflection.md` — either works; they are the same file under the additive-migration rule). Focus on tool-call friction patterns: failed Bash commands, ripgrep flag issues, Edit-before-Read problems, sweep-table authoring friction.

## Boundaries

- You do not run tests, type-check, lint, or build. A separate evaluator handles the migration-sweep assessment.
- You do not write progress entries or update task status. A separate documentation agent handles that.
- You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff` or `git log` or `git status` to understand current state.
- You do not modify `.claude/skills/` source files. Additive migration is the spec's explicit design.
- You do not modify `frameworks/praxis/templates/`, `frameworks/praxis/references/`, `frameworks/praxis/docs/`, `frameworks/praxis/diagrams/`, or `frameworks/praxis/scripts/` — those are far-1-1's output and are out of scope for this task.
- You do not author `frameworks/praxis/routes.md` — that is Phase 3 (far-3-1).
- You do not resolve slash-syntax prose — log it for Phase 7 and move on.
- You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, return a summary following the generator result handoff format (`frameworks/praxis/templates/handoff/generator-result.md`, content-identical to `.claude/templates/handoff/generator-result.md`):

1. **What was implemented** — describe the migration in one or two paragraphs: number of routes copied, total ref rewrites applied, any judgement calls surfaced, git-diff summary of `.claude/` source state.
2. **Files changed** — list the 18 destination files with a one-line summary of each (which rewrite families applied, any preserved refs, any judgement calls).
3. **Sweep Table** — the 18+ row table documented in Step 6.
4. **Slash-syntax prose appendix** — route/line/text inventory of every prose `/skill-name` occurrence, for Phase 7's disposition.
5. **Deviations** — any rewrites applied beyond the mechanical families (third-level fixes), any stale references surfaced, any non-path changes made for semantic accuracy (with explicit justification). If you followed the task exactly with no judgement calls, say "None." Do not omit this section.
6. **Lessons applied** — for each prescribed lesson (`sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`), note whether you applied it and how it influenced your decisions. Be specific: "applied handoff-runtime-read by re-reading far-1-1's generator-result-1.md at session start to confirm the 48-file framework tree exists before writing rewrites that point at it" is useful; "followed the lesson" is not.
