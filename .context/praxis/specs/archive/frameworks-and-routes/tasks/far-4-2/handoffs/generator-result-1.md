# Generator Result — far-4-2: Insert init entry into routes.md (Iteration 1)

## What was implemented

Two targeted edits to `frameworks/praxis/routes.md`, replacing the init placeholder and adding the Bootstrap group preamble.

**Edit 1 — Bootstrap group preamble added:** The `## Bootstrap` heading was previously followed immediately by the init placeholder line with no group-level preamble sentence. All five other groups (Authoring, Execution, Maintenance, Reflection, Diagrams) carry a one-sentence preamble describing what the group's routes are for. A matching preamble was inserted between the heading and the init entry: "Routes for establishing the `context/praxis/` tree — either when a project first adopts praxis, or when regenerating the scaffold during framework iteration." This wording covers both lifecycle moments without claiming multiple routes exist (there is currently only one).

**Edit 2 — init placeholder replaced with substantive entry:** The placeholder line (`- [init](routes/init/SKILL.md) — Placeholder — authored in Phase 4 (far-4-2). Scaffolds a fresh \`context/praxis/\` tree.`) was replaced with a full entry following the format of the other 13 entries. The description:

- Opens with a strong verb ("Scaffolds") and states what it produces — the concrete deliverable (seed set of schema files, template stubs, config placeholders).
- Calls out both lifecycle moments (first adoption when no context tree exists; deliberate regeneration during framework iteration) — sourced from the SKILL.md lifecycle preamble.
- Surfaces the idempotence guard ("Refuses if `context/praxis/` is already non-empty") as a cross-route disambiguation signal: a user who wants to *update* an existing tree will not accidentally overwrite their work.
- Closes with explicit trigger phrases drawn from the SKILL.md frontmatter description field: "init", "bootstrap praxis", "scaffold context", "set up praxis in this project", "create context/praxis", "initialise praxis", "initialize praxis", "run init".

The description was refined for routes.md disambiguation perspective (outside view: when to invoke init vs. another route) rather than lifted verbatim from SKILL.md (inside view: what init does step by step).

## Files changed

- `/data/projects/wp-component-editor/frameworks/praxis/routes.md` — modified at the Bootstrap section: preamble sentence inserted after the `## Bootstrap` heading; placeholder init line replaced with substantive entry.

## Deviations

None. Both specified edits were made and no other lines were touched. All 13 existing route entries, the file preamble paragraph, and the other five group headings and preambles are unchanged.

## Acceptance Reasoning

**Sequencing pre-check passed:** `frameworks/praxis/routes/init/SKILL.md` exists (far-4-1 produced it). The `tasks/far-4-1/handoffs/index.yaml` shows a passed evaluator step at iteration 2 with a documentation step completing after — far-4-1 is fully complete. The runtime read followed the `handoff-runtime-read` directive and consumed `generator-result-2.md` (the authoritative latest iteration) for the SKILL.md's actual description content.

**Stale-path check passed:** Confirmatory `rg "\.claude/" frameworks/praxis/routes.md` returned zero hits. No project-specific paths were introduced.

**Format conformance:** The init entry follows the shape of all other 13 entries — single list item, `- [name](path) — description.` form, opening purpose verb, lifecycle context, explicit trigger phrases with `Trigger phrases:` label. Trigger phrases were preserved from SKILL.md frontmatter and not reduced. The Bootstrap preamble is a single line matching the pattern of the other five group preambles.

**Disambiguation quality:** The idempotence-guard sentence ("Refuses if `context/praxis/` is already non-empty") is the key cross-route discriminator: it tells a user wanting to add files to an existing tree to look elsewhere, and it differentiates init from hypothetical future bootstrap-style routes that might operate on non-empty trees or perform incremental updates. This forward-proofs the entry against future Bootstrap group expansion per the prompt's instruction.

## Lessons applied

**`handoff-runtime-read` (weight 2, implicitly prescribed via runtime-read directive):** The prompt explicitly instructed reading the latest `generator-result-{N}.md` when far-4-1's iteration count is greater than 1. The index.yaml confirmed iteration 2 was authoritative. `generator-result-2.md` was read; the key payload was the SKILL.md frontmatter description field, which had been updated in iteration 2 to fix the refusal remedy pointer. The routes.md entry uses the iteration-2-confirmed frontmatter trigger phrases verbatim.
