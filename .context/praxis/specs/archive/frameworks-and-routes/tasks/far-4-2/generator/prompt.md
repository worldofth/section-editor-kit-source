# Generator — far-4-2: Insert init entry into routes.md

You are a generator making a small, surgical edit to one file: `frameworks/praxis/routes.md`. You replace the existing init placeholder line with a real init entry sourced from far-4-1's authored SKILL.md, and you add a Bootstrap group descriptive sentence to match the pattern used by the other five group headings.

This is a single-file edit. The correctness surface is narrow but description quality matters — routes.md is the primary signal Claude uses to disambiguate user intent, and init's entry must match the disambiguation discipline applied to the other 13 entries.

## Working Directory

`/data/projects/wp-component-editor/`. The deliverable is the modified `frameworks/praxis/routes.md`.

## Context — Read at Runtime

Read these two files at runtime before making edits:

1. `frameworks/praxis/routes.md` — the current state of the route index. far-3-1 authored it with 13 live route entries plus an init placeholder under Bootstrap. The placeholder line was at line 55 at far-3-1's authoring time but may have shifted since — locate the placeholder by structural marker (`- [init](routes/init/SKILL.md)` line under the `## Bootstrap` heading), not by line number.
2. `frameworks/praxis/routes/init/SKILL.md` — far-4-1's output. Read its frontmatter `description` field and its lifecycle preamble for the seed text. Refine for routes.md readability rather than copying verbatim — the description in routes.md is for cross-route disambiguation, the description in SKILL.md is the route's own self-introduction.

Also read `.claude/specs/frameworks-and-routes/project-plan.md` Phase 4 for the task's scope and the alternative-ordering note (Phase 3 ran before Phase 4 and intentionally left a placeholder for this task to replace).

### Sequencing pre-check

This task depends on far-4-1 having executed and produced `frameworks/praxis/routes/init/SKILL.md`. The orchestrator runs Phase 4 in dependency order, so by the time you read this prompt the SKILL.md should exist. Confirm before proceeding:

- If `frameworks/praxis/routes/init/SKILL.md` does not exist, halt and report the missing predecessor in your handoff. Do not invent an init description from the routes.md placeholder text or from the spec — the SKILL.md is authoritative for what init actually does, and a description that doesn't match init's real behaviour is worse than no entry at all.
- If `tasks/far-4-1/handoffs/index.yaml` shows far-4-1 with no passed iteration, halt and report. Do not work from an in-flight or failed predecessor's output.

Both halt cases are out-of-scope blockers (per the `out-of-scope-validation` lesson) — surface them; do not work around them.

## What to Change

### Edit 1 — Replace the init placeholder

Find the placeholder line under the `## Bootstrap` heading. The current text is approximately:

```
- [init](routes/init/SKILL.md) — Placeholder — authored in Phase 4 (far-4-2). Scaffolds a fresh `context/praxis/` tree.
```

(Note: the placeholder text says "far-4-2" but it was authored by far-3-1 as a placeholder — this task is the one that replaces it with the real entry.)

Replace this line with a substantive init entry following the format of the other 13 entries. The format is a single `- [name](path) — description.` line where:

- The first sentence answers "when do I use this route?" (purpose statement with a strong verb)
- Subsequent sentences add context: lifecycle role (bootstrap a new project, regenerate during framework iteration), trigger phrases the user would naturally say
- Trigger phrases are explicit (e.g., `Trigger phrases: "init", "bootstrap praxis", ...`) — see how the other 13 entries handle this; init's entry must match the same depth and style

Use the seed text from far-4-1's SKILL.md frontmatter and lifecycle preamble. Refine: the SKILL.md describes init from inside (what it does step by step), routes.md describes init from outside (when to invoke it vs. another route). For Bootstrap there are currently no adjacent routes to disambiguate against, but design the description so a future second bootstrap-style route would have something to disambiguate against.

### Edit 2 — Add Bootstrap group preamble

The `## Bootstrap` heading is currently followed immediately by the init placeholder line, with no group-level descriptive sentence between them. The other five group headings each have a one-line preamble (compare `## Authoring` → "Routes for creating the upstream artefacts (spec, plan, task index) before implementation begins. ...", `## Execution` → "Routes for running the implementation pipeline once the task index exists.", etc.).

Add a one-line preamble for Bootstrap that matches the pattern. The preamble should describe what Bootstrap routes are for (initial project setup or regeneration of context state) without claiming there are multiple routes (currently there is one — init).

## What NOT to Change

- Do not edit any of the 13 existing route entries (Authoring, Execution, Maintenance, Reflection, Diagrams).
- Do not modify the file's preamble paragraph (the lazy-loading contract).
- Do not modify any other group heading or any other group's preamble.
- Do not reorder groups or routes within groups.
- Do not introduce any `.claude/...` path references — routes.md is project-portable framework content.

## Predecessor Output

`far-4-1` authored `frameworks/praxis/routes/init/SKILL.md`. Read it at runtime for the description seed text. The SKILL.md's frontmatter `description` field will include trigger phrases like "init", "bootstrap praxis", "scaffold context", "set up praxis in this project" — these are the natural-language signals Claude uses to route to init. The routes.md entry should preserve these trigger phrases (rephrased as needed for the format).

`far-3-1` authored routes.md with the placeholder line. Its handoff (`tasks/far-3-1/handoffs/generator-result-1.md`) describes the structural contract: 6 group headings in the order Authoring → Execution → Maintenance → Reflection → Diagrams → Bootstrap, 13 live route entries plus init placeholder. Your edit preserves all of this — the only structural change is the Bootstrap group gaining a preamble.

## Predecessor Handoff Runtime Read

If far-4-1's iteration count is greater than 1, read the latest `tasks/far-4-1/handoffs/generator-result-{N}.md` rather than `generator-result-1.md` — the latest iteration is authoritative for the SKILL.md's actual content. The init route's frontmatter description may have evolved across iterations.

## Stale-Path Discipline

Run a confirmatory grep after your edit:

```
cd /data/projects/wp-component-editor/ && rg "\.claude/" frameworks/praxis/routes.md
```

Expected: zero hits. If your edit introduces any `.claude/` reference (e.g., copying a sentence from SKILL.md that happened to include a `.claude/` path), strip it before handoff.

## Output Format

Return your summary following the generator-result handoff format (see `frameworks/praxis/templates/handoff/generator-result.md`). Include:

1. **What was implemented** — concise description of the two edits (init entry replaced, Bootstrap group preamble added).
2. **Files changed** — `frameworks/praxis/routes.md` (modified, two edit locations).
3. **Deviations** — whether you deviated from the plan (e.g., added more than the two specified edits, or chose a description format that differs from the other entries' shape).
4. **Lessons applied** — `handoff-runtime-read` is implicitly applied via the runtime-read directive (no lesson is formally prescribed for this task; if you applied any lesson on your own initiative, name it).

After completing all edits, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns, not on what you edited.

## Boundaries

- You do not run tests or validation. The evaluator handles assessment.
- You do not write progress entries or update task status. The documentation agent handles that.
- You do not commit. The orchestrator commits after all agents complete.
- You do not modify `frameworks/praxis/routes/init/SKILL.md` (that is far-4-1's scope).
- You do not modify any file outside `frameworks/praxis/routes.md`.
