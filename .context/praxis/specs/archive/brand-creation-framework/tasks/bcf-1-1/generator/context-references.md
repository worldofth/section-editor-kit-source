# Context References — bcf-1-1

## Runtime reads (open before drafting)

These files are required reading before authoring the four deliverables. The first six are reading-list discovery context for the brand framework's dispatch shape; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — the spec being implemented. The **Requirements / Routes (8 total)** section names every route the catalogue must list. The **Architecture Overview** section confirms the framework-context split (portable infrastructure at `.frameworks/brand/`, project state at `.context/brand/`). The **Acceptance Criteria** AC2 names the eight routes the dispatch surface must reach.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 1 section names each deliverable file, its source pattern, and the validation shape. Treat the **Files** list per task and the **Pattern** prose as the structural contract.
3. `.claude/skills/discovery/SKILL.md` — canonical dispatch SKILL reference (the `/discovery <route>` skill). The new `/brand <route>` dispatch SKILL mirrors this exactly, varying only the framework name in the description, the resolved route path, and the empty-arg / unknown-route catalogue path (`.frameworks/brand/routes.md`).
4. `.claude/skills/praxis/SKILL.md` — second dispatch SKILL example confirming the convention is stable (frontmatter `name`/`description` only; H2 sections `Dispatch` / `Empty Arg` / `Unknown Route`; the three-bullet "do not preload / do not summarise / do not insert clarifying questions" discipline).
5. `.frameworks/discovery/routes.md` — canonical reference for the route catalogue shape. Six H3 entries grouped under H2 category headers (Bootstrap / Workshop / Evolution / Synthesis). Each entry: bracketed-link to the route file, em-dash description, "Use when …" sentence, "Trigger phrases:" clause. The new brand `routes.md` mirrors this shape with **eight** entries.
6. `.frameworks/discovery/docs/README.md` — README shape reference. Roughly ten lines: what the framework does, the route index pointer, where state lives (`.context/<framework>/`), the framework-context split note.
7. `.frameworks/discovery/references/communication-style.md` — the verbatim-copy source. The brand framework's `communication-style.md` must be a **byte-identical** copy of this file; the convention applies uniformly across praxis, discovery, and brand. Do not paraphrase or edit.
8. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
9. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## What the predecessor reads tell you (anchor facts)

- **Eight routes** — the spec's Requirements section names: `init`, `brand`, `brand-framework`, `category-retrospective`, `review-questions`, `synthesise-system`, `check`, `foundation-impact`. Each must appear as an H3 entry in `routes.md` grouped by lifecycle role.
- **Lifecycle groupings** — the project plan groups the routes as: Bootstrap (`init`); Workshop (`brand`, `brand-framework`); Evolution (`category-retrospective`, `review-questions`); Synthesis (`synthesise-system`); Ad-hoc (`check`, `foundation-impact`). These are the H2 headers in `routes.md`.
- **Dispatch SKILL shape** — frontmatter has exactly two fields (`name`, `description`). Body has three H2 sections in order: `## Dispatch` / `## Empty Arg` / `## Unknown Route`. The three-bullet boundary block ("Do not preload additional context. Do not summarise the route file. Do not insert clarifying questions between dispatch and route execution.") sits inside `## Dispatch` after the five numbered steps.
- **Slug-on-disk** — the dispatch SKILL lives at `.claude/skills/brand/SKILL.md` (a directory with a single `SKILL.md` file, mirroring discovery's and praxis's on-disk layout). The skill `name:` field is `brand`.
- **Routes-md status paragraph** — `routes.md` opens with a one-paragraph status note describing the catalogue's role and the lazy-loading principle. After Phase 1, no route files exist yet (they land in Phases 2–6); the status paragraph should be written to reflect Phase 1's reality — the catalogue is authored but the route directories are not yet populated. See discovery's `routes.md` Status section for the shape; substitute the brand-specific facts.
- **communication-style.md is verbatim copy** — the file is identical across praxis, discovery, and brand by design. Do not edit. The byte-equality is the discipline; the evaluator's Phase P P3 sub-check will `diff` against discovery's source.

## What the new deliverables must contain (per-file structural contract)

### `.claude/skills/brand/SKILL.md`

- Frontmatter: `name: brand` and a one-paragraph `description:` that matches the praxis/discovery shape ("Brand framework dispatch skill. Resolves `/brand <route> [args]` to the route file at `.frameworks/brand/routes/<route>/SKILL.md` and executes it. On empty-arg invocation, presents the route catalogue and asks which route to invoke. On unknown-route invocation, fails fast with the route catalogue.").
- H2 sections in order: `## Dispatch` / `## Empty Arg` / `## Unknown Route`.
- `## Dispatch` carries five numbered steps (resolve route path → existence check → read route file directly → relay remaining positional args → execute) and the three-bullet boundary block.
- `## Empty Arg` reads `.frameworks/brand/routes.md` and presents the catalogue.
- `## Unknown Route` reads `.frameworks/brand/routes.md`, presents the catalogue, reports the named route does not exist, stops.

### `.frameworks/brand/routes.md`

- H1 title.
- Opening paragraph naming the route index role and the lazy-loading discipline ("Route files are lazily loaded. Do not pre-load them. Read a route file only when you have identified which route the user is invoking.").
- `## Status` paragraph reflecting Phase 1's reality: catalogue authored, route directories not yet populated (Phases 2–6 author them).
- Five H2 lifecycle groupings: `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis`, `## Ad-hoc`.
- Eight H3 route entries distributed across the groupings exactly as the spec names them. Each entry: a bracketed link to the route file (e.g., `[init](routes/init/SKILL.md)`), an em-dash description sentence, a "Use when …" sentence naming the entry condition, and a final "Trigger phrases:" clause listing the discriminating short phrases. Discovery's `routes.md` is the precedent — mirror entry length and structure.

### `.frameworks/brand/docs/README.md`

- H1 title.
- One opening paragraph naming what the brand framework does (workshop facilitation across the verbal / visual / system categories producing artefacts a designer, copywriter, and AI agent can consume).
- One paragraph naming the route index pointer (`routes.md` in the parent directory) and where project state lives (`.context/brand/`).
- One short paragraph naming the framework-context split convention (portable infrastructure at `.frameworks/brand/`; project state at `.context/brand/`; the tree copies cleanly to another project).
- Roughly ten lines total; mirror discovery's README length and tone.

### `.frameworks/brand/references/communication-style.md`

- Byte-identical copy of `.frameworks/discovery/references/communication-style.md`. The H1 is `# Communication Style`. The content is the prose-over-lists convention. Do not modify.

## What the new deliverables must NOT contain

- No fifth, sixth, or extra dispatch H2 inside the SKILL — the three-section shape is fixed.
- No route entries beyond the eight named in the spec; no aliases or shorthand names. Each entry maps to exactly one slug under `.frameworks/brand/routes/<slug>/SKILL.md`.
- No README content beyond the framework's role, route-index pointer, state location, and framework-context split. The README is a thin landing page, not a tutorial.
- No edits to `communication-style.md`. The file is a verbatim copy.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff so the spec or briefing can be reconciled.
