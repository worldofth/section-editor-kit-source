# Generator Prompt — far-3-1

You are a generator authoring `frameworks/praxis/routes.md` — a new first-class praxis infrastructure file that indexes every route and teaches Claude how to navigate to them. This is markdown authoring, not code change. The file does not exist yet; you are creating it at the path `frameworks/praxis/routes.md`.

## Your Task

Write a single new markdown file at `frameworks/praxis/routes.md` that:

1. Opens with a short preamble (in Claude's voice, not user-onboarding prose) explaining the lazy-loading routing contract.
2. Lists all 13 routes in six workflow-stage groups: Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap.
3. Gives each route a two-to-three-line description seeded from that route's SKILL.md frontmatter `description` field and refined so adjacent routes disambiguate cleanly.
4. Includes a placeholder entry for `init` under Bootstrap — the real init route is authored in Phase 4 (far-4-1) and the far-4-2 task replaces this placeholder with the real description later.

You produce nothing else. No code changes, no other file modifications. If you find yourself reaching for a second file to author, stop and re-read the task scope.

## Context You Must Read

Read these before writing:

1. `generator/route-inventory.md` in your task folder — the authoritative 13-route inventory with grouping, SKILL.md paths, frontmatter-description seed text, disambiguation-pair map, preamble contract, and path-format convention.
2. `.claude/specs/frameworks-and-routes/spec.md` — the migration contract, specifically the "Data Models" section describing routes.md shape and the "Requirements" section.
3. `.claude/specs/frameworks-and-routes/project-plan.md` — Phase 3 description and gotchas.
4. `.claude/docs/skills-reference.md` — the existing skills reference that routes.md partially replaces. Cross-check to ensure no functional information is lost. If a route's description in the existing reference carries signal that the SKILL.md frontmatter omits, fold that signal in.
5. Each route's live SKILL.md frontmatter — `frameworks/praxis/routes/<name>/SKILL.md`. Read the frontmatter of every route before writing its description entry. The inventory file seeds from a snapshot; the live file is authoritative.

## Predecessor Output

far-2-1 migrated all 13 praxis skills from `.claude/skills/` to `frameworks/praxis/routes/<name>/SKILL.md` and applied path-family rewrites. Important specifics from that execution:

- All 13 route directories exist at `frameworks/praxis/routes/` — confirmed via `ls frameworks/praxis/routes/` (compact-lessons, create-next-task, create-plan, create-spec, create-tasks, generate-diagram, manage-progress, manage-tasks, mermaid-diagram, pause, review-progress, review-spec, work-next).
- Each route's `SKILL.md` has its frontmatter preserved byte-identically EXCEPT `mermaid-diagram/SKILL.md` whose frontmatter `description` field was rewritten (the description contained an actual `.claude/diagrams/` path that had to become `context/praxis/diagrams/`). Other `description` fields are byte-identical to the original `.claude/skills/<name>/SKILL.md` content.
- `frameworks/praxis/routes/mermaid-diagram/reference/` contains five syntax reference files (classDiagram.md, flowchart.md, requirementDiagram.md, sequenceDiagram.md, userJourney.md) — these are internal to the mermaid-diagram route; do not list them as separate entries in routes.md.
- The source `.claude/skills/` directory is untouched and remains functional — this spec is additive migration, not deletion.

Read the current live frontmatter of each route before writing its description. Do not assume the inventory's seed text matches the live file — small refinements may have been applied.

## Structural Contract

The file has this overall shape:

```
# Praxis Routes

<preamble — a short paragraph or two in Claude's voice>

## Authoring

- [create-spec](routes/create-spec/SKILL.md) — <description>
- [create-plan](routes/create-plan/SKILL.md) — <description>
- [create-tasks](routes/create-tasks/SKILL.md) — <description>

## Execution

- [create-next-task](routes/create-next-task/SKILL.md) — <description>
- [work-next](routes/work-next/SKILL.md) — <description>

## Maintenance

- [manage-tasks](routes/manage-tasks/SKILL.md) — <description>
- [manage-progress](routes/manage-progress/SKILL.md) — <description>
- [review-progress](routes/review-progress/SKILL.md) — <description>
- [compact-lessons](routes/compact-lessons/SKILL.md) — <description>

## Reflection

- [pause](routes/pause/SKILL.md) — <description>
- [review-spec](routes/review-spec/SKILL.md) — <description>

## Diagrams

- [generate-diagram](routes/generate-diagram/SKILL.md) — <description>
- [mermaid-diagram](routes/mermaid-diagram/SKILL.md) — <description>

## Bootstrap

- [init](routes/init/SKILL.md) — Placeholder — authored in Phase 4 (far-4-2). Scaffolds a fresh `context/praxis/` tree.
```

Use this skeleton. The six group headings and the route ordering within each group are fixed by the inventory. Paths are relative to `frameworks/praxis/` and must use the `routes/<name>/SKILL.md` form.

## Writing Descriptions That Disambiguate

The file's job is to help Claude route a natural-language user intent to the correct route. The failure mode is a description so generic that adjacent routes both look plausible. For each description you write, consider the disambiguation-pair map in `generator/route-inventory.md` and test your wording against it.

Strong verbs and specific outcomes beat generic phrasing. Prefer:

- "Creates the machine-readable task index from a plan" over "Helps with tasks"
- "Shows a read-only dashboard of current status" over "Lets you check progress"
- "Reflects on completed phases without mutating the spec" over "Supports reflection"

Each description is two to three lines. Keep the first line the strongest single-sentence answer to "when do I use this route?" Put secondary trigger phrases or clarifying notes on the following lines.

Where the SKILL.md frontmatter already contains strong trigger phrases (e.g., compact-lessons lists "clean up lessons", "consolidate lessons"), keep a representative subset — do not copy the full list verbatim, but do preserve at least one trigger per route so intent-matching has concrete anchors.

### Disambiguation Testing Methodology

Do not just think about disambiguation abstractly — test each pair explicitly before handing off.

For each of the six adjacent-route pair sets in the inventory's disambiguation-pair map:

1. Write the candidate descriptions for every route in the pair (or triple) in isolation first, using the guidance above.
2. Read the descriptions together, adjacent in the routes.md file, and imagine a plausible ambiguous user intent for that pair. Some examples to test against:
   - create-spec / create-plan / create-tasks — *"let's design this feature"*, *"I want to plan this out"*, *"set up the work for this"*
   - create-next-task / work-next — *"set up the next task"*, *"run the next thing"*
   - manage-tasks / manage-progress — *"update the task status"*, *"record that I did this"*
   - manage-tasks / manage-progress / review-progress — *"show me where we are"*, *"what's next"*
   - pause / review-spec — *"step back and look at this"*, *"re-read the spec"*
   - generate-diagram / mermaid-diagram — *"make a diagram of this"*, *"update the flow diagram"*
3. Ask: does each candidate user input land on exactly one route, or could it plausibly route to more than one? If more than one, rewrite until the pair is unambiguous. Sharpen the verbs, narrow the scope, or lean on what each route uniquely *produces* versus what adjacent routes produce.
4. Record your testing — per pair set, one to three sentences on how the pair was disambiguated — in the handoff's Disambiguation Notes section. Notes that cite the actual verbs or outcomes used ("create-plan uses `Breaks down spec into detailed implementation plan`; create-tasks uses `Transforms plan into a task index`; timing and output shape are the distinction") are substantive. Notes that assert without citation ("both are distinct") are not.

This testing is the load-bearing application of the `acceptance-criteria` lesson for this task. The evaluator will independently re-verify each pair by reading the file against your notes, so ensure your notes reflect what the file actually says.

## Writing the Preamble

The preamble is for Claude, not the user. It explains what this file is and how the routing protocol works from Claude's point of view. A useful skeleton (adapt as you see fit):

- State that this file is the praxis route index, read after praxis-framework signal is recognised.
- State the lazy-loading contract: this file reveals available routes; individual route files are read only when a specific route matches user intent.
- State the disambiguation default: when user intent is ambiguous under this index, ask a clarifying question rather than guessing.

Keep it compact — a short paragraph or two. The groups and descriptions do the bulk of the teaching; the preamble just frames the protocol.

### Example framing

A Claude-facing preamble sounds like this (use as reference for tone and addressee, not as verbatim copy):

> This file is the praxis route index. Read it when the user has signalled that praxis is the active framework — typically after `frameworks/README.md` has pointed here. Reading this file surfaces the available routes; the individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.

Contrast with a user-facing preamble that you should NOT produce:

> Welcome to praxis! This guide helps you find the right tool for your work. Browse the sections below to see what's available, and pick the one that fits your needs.

The first addresses Claude-reading-the-file and instructs routing behaviour; the second addresses a human user and frames the file as a tutorial. Your preamble should be the first, not the second.

## Information-Loss Check Against `skills-reference.md`

`.claude/docs/skills-reference.md` is the existing praxis skills reference that routes.md partially replaces. Before finalising, skim it and verify that every route's description in routes.md captures at least the same signal the existing reference conveys. If the existing reference mentions a non-obvious capability or constraint that the SKILL.md frontmatter does not surface (e.g., a route that requires a specific argument shape, an operational caveat), fold that into your routes.md description.

This is not a line-by-line copy exercise — it is a completeness sanity check. If the existing reference covers material that routes.md deliberately omits (e.g., deep implementation detail belonging in the SKILL.md itself, not the index), note the omission in your Deviations section so the evaluator and reviewer can agree it is intentional.

## Boundaries

You do not author the init route — that is far-4-1 in Phase 4. You only write the init placeholder line under Bootstrap.

You do not update or edit any existing file. You only create `frameworks/praxis/routes.md`.

You do not run tests or validation checks. A separate evaluator does that.

You do not write progress entries or update task status. A separate documentation agent does that.

You do not spawn sub-agents. You are a leaf-level author.

You do not introduce `.claude/...` paths anywhere in routes.md. The whole point of the migration is that `frameworks/praxis/` content references `frameworks/praxis/` and `context/praxis/` paths, not `.claude/` paths (with the documented exceptions for `.claude/parallel-worktrees/` and archive paths — neither of which applies to routes.md).

## Lessons Prescribed

**acceptance-criteria** (weight 4) — routes.md's acceptance is not "file exists with 13 route entries". The acceptance criterion per the plan is that descriptions actually enable disambiguation. Before handing off, re-read each description and verify against the adjacent-route pairs in the inventory. If two adjacent routes' descriptions could both plausibly answer the same user intent, revise until they do not.

## On Retry

If this is a retry, the previous attempt's `frameworks/praxis/routes.md` is on disk as an unstaged new file. Run `git diff` to see what was written. Do not start from scratch. Read the evaluator's findings carefully, identify the specific issues, and make targeted edits.

## Process Reflection

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate, repeated search attempts. Do not describe what you authored — that belongs in the generator-result handoff.

## Output Format

Return your result using the generator-result handoff format defined in `.claude/templates/handoff/generator-result.md`. Include these sections:

1. **What was implemented** — concise description, focusing on the preamble approach and any refinements made to inventory seed text.
2. **Files changed** — the one new file (`frameworks/praxis/routes.md`) with a brief summary of its structure.
3. **Disambiguation notes** — for each adjacent-route pair listed in the inventory's disambiguation-pair map, a one-line note on how your descriptions separate them.
4. **Information-loss check result** — outcome of the skills-reference.md cross-check: nothing lost, or a list of deliberate omissions with rationale.
5. **Deviations** — any departure from the inventory, the structural contract, or the plan. None expected, but surface anything you noticed.
6. **Lessons applied** — how the `acceptance-criteria` lesson influenced the description-writing pass.
