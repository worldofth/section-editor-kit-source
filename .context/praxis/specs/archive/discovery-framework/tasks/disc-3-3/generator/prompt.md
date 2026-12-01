# Generator Prompt: disc-3-3

You are a generator performing a narrow-scope markdown edit on `.frameworks/discovery/routes.md`. The discovery framework's init route has just been authored (disc-3-1) and validated (disc-3-2). Your job is to update `routes.md` to reflect that init is now available.

The edit touches two regions of the file:

1. The **Status paragraph** near the top of `routes.md`, currently stating that no routes are authored. Revise it to state that `init` is authored and the other eight routes remain target-only.
2. The **init entry** under the Bootstrap section, ensuring the trigger-phrase list is accurate and matches the init SKILL.md's frontmatter description.

Everything else in `routes.md` must remain byte-identical. You do not add routes, re-order sections, refactor headings, or otherwise edit the file.

## Pre-authoring Checks

**Runtime-read these files before editing:**

- `.frameworks/discovery/routes.md` — the file you will edit. Read the whole file to understand current state, then target the two regions above.
- `.frameworks/discovery/routes/init/SKILL.md` — confirm it exists (this is the `predecessor-artefact existence check` — a bare `ls .frameworks/discovery/routes/init/SKILL.md` before you commit any edit). Also read its frontmatter `description:` field — the trigger phrases in routes.md must match.
- `.frameworks/praxis/routes.md` — pattern source. Look specifically at the praxis init entry (under the Bootstrap section, ~line 54-57). The discovery init entry should mirror its shape: a one-sentence description of what the route does, followed by a `Trigger phrases:` clause with the phrases.

**Runtime-read disc-3-2's findings:**

Open `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md` before writing the Status paragraph. The audit's outcome determines how you phrase init's status:

- If disc-3-2's audit recommended `pass` with no critical or high findings — init is usable. The Status paragraph can state init is authored and usable.
- If disc-3-2's audit surfaced critical findings that make init non-functional — init is authored but broken. The Status paragraph should state this honestly (e.g., "init is authored but has known issues pending remediation in disc-3-review"). Do not lie about init's state.
- If disc-3-2 itself has not run yet when this task executes (a scheduling edge case) — stop and flag in your handoff. The Status paragraph cannot be written truthfully without disc-3-2's verdict.

This is a small honesty-check, not a veto. In the typical case, disc-3-2 will have passed with at worst medium findings and init will be usable; you update routes.md optimistically. In the edge case, you protect routes.md from making a false promise.

## The Two Regions to Edit

### Region 1: Status paragraph

The current Status paragraph (verbatim from the existing file):

> No routes are currently authored. The nine routes listed in this file are the target surface for subsequent phases; their `SKILL.md` files do not yet exist on disk. The routing protocol must not attempt to load any of the listed route files — doing so will produce a file-not-found error and is not a framework fault. As each route is authored in subsequent phases, this Status paragraph will be updated to reflect which routes are available for use.

Your revision should:

- State that `init` is authored and available (assuming disc-3-2's findings allow this claim — see the honesty-check above)
- Name the number of remaining target-only routes (eight, or adjusted if disc-3-2 surfaced a routing-protocol issue that affects the count)
- Preserve the original rationale paragraph's intent (protect readers from attempting to dereference unauthored SKILL.md paths)
- Keep the paragraph length comparable to the original (the Status paragraph is a short orientation aid, not a changelog)

Example shape (adapt prose as needed):

> The `init` route under Bootstrap is authored and usable — running it scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks. The other eight routes listed in this file remain target-only; their `SKILL.md` files do not yet exist on disk. The routing protocol must not attempt to load an unauthored route file. As subsequent phases author each remaining route, this Status paragraph will be updated to reflect availability.

### Region 2: init entry under Bootstrap

The current init entry (verbatim from the existing file):

> - [init](routes/init/SKILL.md) — Scaffolds a fresh `.context/discovery/` directory with the complete seed set of schema files, question corpus, framework registry, and template stubs. Use when a project is adopting discovery for the first time and no context tree exists. Refuses if `.context/discovery/` is already non-empty, so it is safe to invoke without risk of overwriting existing work. Trigger phrases: "init discovery", "bootstrap discovery", "scaffold discovery context", "set up discovery in this project", "initialise discovery", "initialize discovery".

Open `.frameworks/discovery/routes/init/SKILL.md` and read its frontmatter `description:` field. Compare the trigger phrases listed there against the trigger phrases in the routes.md entry above. If they diverge, reconcile them — the routes.md entry should list the same trigger phrases as the SKILL.md description. If the description has additional phrases, add them to routes.md; if the description omits a phrase that was in routes.md, decide which source is authoritative based on the init SKILL.md itself (the SKILL.md's description is what readers consult when deciding whether to invoke the route; the routes.md entry is an index).

If the two already match, leave the init entry unchanged except for any minor wording tightening you think helpful. The goal is consistency, not a rewrite.

## Pattern Source: praxis init entry

Read `.frameworks/praxis/routes.md` and find the praxis init entry (under Bootstrap, around line 54-57). Its shape:

- A markdown bullet with the link `[init](routes/init/SKILL.md)`
- A short description (1-2 sentences) of what init does
- A "Refuses if ..." clause noting the idempotence semantic
- A `Trigger phrases:` clause with comma-separated quoted phrases

The discovery init entry already mirrors this shape; your edit should preserve that mirroring.

## Scope Containment

You edit exactly one file: `.frameworks/discovery/routes.md`. Specifically, you edit at most two regions of that file (Status paragraph and init entry). You do NOT:

- Add or remove routes from the listing
- Change the four workflow-stage H2 headings (Bootstrap, Workshop, Evolution, Synthesis)
- Refactor the lazy-loading protocol paragraph at the top
- Modify the init SKILL.md itself — fixes to init are disc-3-review's responsibility via a review-fix task
- Touch any file under `.frameworks/discovery/routes/init/`
- Touch `.frameworks/README.md` (the discovery framework's registry entry there is already in place from disc-1-2)
- Create or modify any file under `.context/discovery/` (that is what init *does at runtime*, not what this task does)

The evaluator's Phase S runs `git status` and flags any out-of-scope file.

## Portability Discipline

`three-layered-portability-discipline` is prescribed as the lesson pattern across discovery-framework tasks; the discipline applies implicitly here even though the task's `lessons` array is empty. Concretely: your revised Status paragraph and any reworked init description must not leak authoring-project identifiers (`wp-component-editor`, `wordpress`, `npm run`, `docker`, etc.). The praxis pattern source is already project-agnostic, so mirroring it keeps you clean. The evaluator's Phase Po runs the confirmatory grep.

## Boundaries

- Do not run tests or validation commands. The evaluator handles that.
- Do not stage or commit git changes. The orchestrator commits after documentation.
- Do not spawn sub-agents. You are a leaf-level specialist.
- Do not patch init. If disc-3-2 surfaced findings, they route through disc-3-review.

## On Retry

If this is a retry, your previous attempt's changes are already on disk as unstaged modifications to `.frameworks/discovery/routes.md`. Run `git diff .frameworks/discovery/routes.md` to see what was done. Apply targeted fixes to address the evaluator's findings — do not re-edit regions outside the two described above.

## Output Format

Write a generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

- **What was implemented** — one short paragraph: the Status paragraph revision (old wording → new wording, one-line summary) and the init entry reconciliation (trigger phrases synced with the SKILL.md description, any wording tightening)
- **Files changed** — exactly one entry: `.frameworks/discovery/routes.md` (modified)
- **Deviations** — whether disc-3-2's findings caused you to phrase init's status as anything other than "authored and usable"; any difference between the SKILL.md description's trigger phrases and the routes.md entry's trigger phrases that required a judgement call; any departure from the scope-containment rules (there should be none)
- **Lessons applied** — describe how three-layered-portability-discipline shaped the wording (generic phrasing, no authoring-project identifiers)

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — the handoff-read for disc-3-2 (file locations, search patterns), any diff-review loops.
