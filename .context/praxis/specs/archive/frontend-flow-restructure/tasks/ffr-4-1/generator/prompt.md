# Generator — ffr-4-1: Author the content-hierarchy route SKILL (text-only, page-only) and register it in routes.md

You are a generator authoring a new praxis route SKILL for the `frontend` framework. You are extracting the **content half** of the existing `wireframe` route — its taste-free Priority-Guide content stage — into a standalone route named `content-hierarchy` that is **text-only and page-only**, and registering it in the route catalogue. This is the first stage of the restructured three-stage pipeline (`content-hierarchy` → `wireframe` → `design`), and it is the *sole* text-only stage: it sorts grounded copy by hierarchy, top to bottom, with no colour, type, layout, or component decisions of any kind.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base. This is a markdown deliverable — there is no code to build, test, or run; a structural/qualitative review plus a portability grep is the gate.

`grep` is aliased to `rp` in this shell — use the Grep tool, or call `rg` directly; use `rg -F` for literal-brace/metacharacter matches, and drop `-E` (use literal anchors like `rg -n '^## '`).

## What you deliver (exactly two files)

1. **NEW** `.frameworks/frontend/routes/content-hierarchy/SKILL.md` — the new route SKILL, mirroring the conversational, phase-gated shape of its siblings.
2. **EDIT** `.frameworks/frontend/routes.md` — register the new route under `## Planning` and reconcile the `## Status` count.

You do **not** create any other file, and you do not edit any file outside these two. See Boundaries.

## The scope line: text-only AND page-only (the load-bearing contract)

The whole reason this route exists is to hold a clean boundary the current `wireframe` route blurs. State it plainly and hold it throughout the SKILL:

- **Text-only.** The route produces hierarchy-sorted content blocks with grounded copy and *nothing else*. No colour, no type, no layout, no component choices, no spacing — and, unlike the wireframe route's later stage, **no layout notes at all** (not even "two-column at the md breakpoint"). Layout is the `wireframe` route's job now; visual style is the `design` route's job. If the conversation starts reaching for how the page *looks* or how blocks *group*, that is the exact failure this route exists to prevent — name it and steer back to what the page *says and in what order*. If it starts looking designed, stop.
- **Page-only.** The route works one page at a time for one target. It authors nothing below the page altitude — no sections, no elements, no rendered artefacts.

This is the sharpened form of the wireframe route's "taste-free content-first discipline" (its Element 3): wireframe allowed structural layout notes in its second stage; content-hierarchy allows *zero* layout, because it stops at the content boundary and hands the rendered layout exploration to `wireframe`.

## What to lift from the wireframe route, and what to drop

Read `.frameworks/frontend/routes/wireframe/SKILL.md` at runtime. Its **Phase 2 (Priority-Guide content stage)**, its **Element 2 (sibling-context ingestion + derived messaging + runtime re-read)**, its **Element 3 (taste-free discipline)**, its **Context Loading** sibling-context machinery, and the **priority-guide half of its Element 4 artefact format** are the material you lift into content-hierarchy. What you **drop**: the entire layout / grouping-variant stage (wireframe's Phase 3), the page-scaffold half of the artefact, and the `page-scaffold.md` template reference. content-hierarchy is a strictly simpler route — it is the content stage standing on its own.

Do **not** copy the wireframe SKILL verbatim and trim it. Author content-hierarchy freshly against the sibling conventions so its prose is about *this* route's single clean job, not a wireframe with a stage removed. Mirror `sitemap/SKILL.md` for the overall conversational route shape (Philosophy/Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, the Four-Element Contract, Boundaries, What This Route Does NOT Do) since it is the cleanest single-artefact conversational-route exemplar.

**Author exactly three phases** in the Phase-Gated Session Flow, each closing with an explicit user-approval gate (mirror the sitemap route's four-phase structure minus its per-page loop's separate layout concern): **Phase 1 — Page Load and Re-entry Check** (confirm target/page/subject, surface the sitemap grounding, run the re-entry probe); **Phase 2 — Content-Hierarchy Stage** (derive the page's messaging, sort content and elements by hierarchy top to bottom as numbered blocks, draft grounded copy, hold the taste-free line); **Phase 3 — Artefact Close** (synthesise into `content-hierarchy.md`, confirm it is on disk and its YAML block is well-formed, leave the commit to the user). There is deliberately no fourth (layout) phase — that is the whole point of the extraction. State this three-phase count plainly so it is not left to inference.

## The write path (pinned — human-confirmed at task creation)

content-hierarchy writes exactly one durable-text artefact per page:

```
.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md
```

This is the **altitude `pages/` folder** from the composition model (read `.frameworks/frontend/references/composition-model.md` § "Altitude as a folder dimension" and § "The two-tree split and its link key"): under a target, `pages/` / `sections/` / `elements/` are siblings, and the page's content-hierarchy `.md` is durable text that lives under `.context/`. Do NOT use the current wireframe route's flat `wireframes/{page}.md` shape — that is the wireframe artefact, and content-hierarchy is a distinct upstream stage with its own file.

Two consequences you must handle in the SKILL prose:

- **`init` does not scaffold `pages/{page}/` yet.** Phase 7 (ffr-7-1) reworks `init` to scaffold the altitude structure; until then, the target tree that `init` guarantees does not contain `pages/`. So the content-hierarchy route **creates its own `pages/{page}/` directory** under an existing target tree when it writes, exactly as a page-scoped mkdir-then-write. It still performs a **Pre-init Refusal** when the *target* tree itself is absent (mirror sitemap/wireframe: probe `.context/frontend/subjects/{subject}/targets/{target}/` and refuse if absent, writing nothing) — a missing target tree means `init` has not run; a missing `pages/{page}/` inside an existing target tree is not a refusal, the route creates it.
- **content-hierarchy's output is pure durable text with no rendered half.** Unlike a pin, the content-hierarchy `.md` has no `.astro` counterpart and no `render-link` — it is the text-only stage that *precedes* any rendering. Do not give it a link key or a two-tree binding; those are pin-level concerns the schema (Phase 3) owns for rendered artefacts, and this route authors none.

## The artefact format — mirror priority-guide.md (owned here now)

The content-hierarchy artefact mirrors `.frameworks/frontend/templates/priority-guide.md` byte-for-byte in schema. Read that template live at Context Loading and mirror it — do not re-derive the shape from this prose. It carries: an H1, an opening `yaml` block with `page` / `sitemap-ref` / `grounded-in`, and numbered `## 1. {block}` / `## 2. {block}` content blocks whose numbering IS the hierarchy. The three cross-reference keys are load-bearing: `page` is the page id, `sitemap-ref` equals the matching `page` id in `sitemap.md` (or a clearly-marked no-sitemap-entry value), and `grounded-in` names the voice/foundation/marketing artefacts the copy draws from. This route **owns** `priority-guide.md` going forward (the plan transfers ownership here) — but you do NOT edit the template in this task; you reference it as the artefact schema and mirror it.

The template's H1 reads `# Priority Guide — {page}`. **Resolve the route-name-vs-artefact-name question deterministically, do not leave it to judgement**: the written file is `content-hierarchy.md` (the route/stage name), and its H1 mirrors the live template's `# Priority Guide — {page}` verbatim (the artefact name) — do NOT invent a new H1 to match the filename, because `priority-guide.md` is the canonical artefact schema and re-titling it would re-open the artefact-weight question fr-1-3 settled. Add exactly one clarifying sentence in the SKILL's artefact-format element naming this relationship: the `content-hierarchy` route is the stage; the *priority guide* is the artefact it produces (exactly as the `sitemap` route's stage produces a `sitemap.md` artefact). Keep the rest of the template's shape (light Markdown + the small `page`/`sitemap-ref`/`grounded-in` YAML block + numbered blocks whose numbering carries hierarchy). Any divergence between the SKILL's artefact-format element and the live `priority-guide.md` is a finding — resolve by aligning to the template.

## Sibling-context grounding (lift from wireframe's content stage)

The content stage grounds its copy exactly as wireframe's Phase 2 does. Read `.frameworks/frontend/references/context-consumption.md` at runtime and follow its resolution rules. The two-input job: brand `voice.yaml` for how the copy *sounds* (voice-signature, tone-by-context, preferred/banned vocabulary, do/don't pairs), and a **derived** per-page messaging framework for what each block *says* — derived from marketing's `pillar-cluster-architecture` and `conversion-hub` sessions and discovery's `foundation.md`, not consumed as a ready-made pillar map. The target's `sitemap.md` grounds the page's purpose/intent/primary-cta where one exists (a soft input — degrade gracefully with a no-sitemap-entry path if absent). StoryBrand SB7 is the default pushable section skeleton. Carry the **runtime re-read discipline** verbatim in spirit: every sibling artefact and the sitemap are re-read live at run time and the live file wins over any paraphrase.

## Non-enforced bidirectional movement (spec acceptance criterion)

The SKILL must document that movement between the three stages is **non-enforced and bidirectional**: a `content-hierarchy` session is the natural first stage, `wireframe` descends from it, and a `wireframe` or `design` session may drop back to `content-hierarchy` when exploration demands it. Nothing forces the sequence and nothing gates it — a page may be re-entered at the content stage at any time. State this plainly (a short section or a paragraph in Philosophy/Lifecycle Role); it is one of the spec's acceptance criteria that the three routes document the non-enforced content ⇄ wireframe ⇄ design movement.

## Registering in routes.md (two surfaces — both required)

Read `.frameworks/frontend/routes.md` live, then make two edits:

1. **Add the route entry under `## Planning`.** Place it **between the `sitemap` and `wireframe` entries** so the catalogue reads in pipeline order (sitemap = whole-site map, content-hierarchy = per-page content, wireframe = per-page render). Mirror the sibling entries' shape exactly: an `### [content-hierarchy](routes/content-hierarchy/SKILL.md)` heading (markdown link to the SKILL — this catalogue uses markdown-link H3s, not backtick-path H3s), one description paragraph of comparable length to its siblings, and a "This is a conversational route: …" sentence plus trigger phrases, matching the sibling entries' form.
2. **Reconcile the `## Status` section.** It currently says "All **five** routes the frontend framework surfaces are shipped" and groups them "`sitemap` and `wireframe` (planning)". Adding content-hierarchy makes **six** routes — update the count, and add content-hierarchy to the planning group (e.g. "`sitemap`, `content-hierarchy`, and `wireframe` (planning)"). Count from the actual route directories, not from the heading's prior number.

**Do NOT reword the `wireframe` catalogue entry.** It still describes a "taste-free Priority-Guide content stage … before fanning out layout" — content-hierarchy now owns that content stage, but the wireframe entry's rewrite belongs to Phase 5 (ffr-5-1), which rewrites the wireframe route to render. Leaving the wireframe entry as-is creates a deliberate, tracked interim catalogue overlap — flag it in your handoff as a `COORDINATION-NOTE (open)` toward ffr-5-1 (see Coordination notes below), do not fix it here.

**Pre-edit existence check.** Before editing routes.md, run `ls .frameworks/frontend/routes.md` to confirm the target exists at the expected path (it is authored; this is the backstop). Use the Anchor-Block discipline for the `## Status` edit: grep the live "five routes" line first (`rg -n 'five routes' .frameworks/frontend/routes.md`) and match its exact bytes.

## Predecessor Output — the current state (read the live files before drafting)

- **ffr-2-1** authored `.frameworks/frontend/references/composition-model.md` — the altitude folder dimension (`pages`/`sections`/`elements`), the two-tree split, and the Astro conventions. It fixes content-hierarchy's write path (`pages/{page}/content-hierarchy.md`). It locks no schema; do not edit it. Read § "Altitude as a folder dimension" and § "The two-tree split and its link key".
- **ffr-2-2 / ffr-3-1** validated and locked the pin schema graph model. content-hierarchy does not consume the pin schema (it authors no pins) — its output is pre-rendering durable text. You do not read or touch the pin templates.
- The current `wireframe/SKILL.md` still carries BOTH the content stage (Phase 2, your extraction source) and the layout stage (Phase 3, which content-hierarchy drops). It is untouched by this task — Phase 5 rewrites it. Do not edit it; read it only as the extraction source.
- `.frameworks/frontend/templates/priority-guide.md` is the artefact template content-hierarchy mirrors (and owns going forward). It is unchanged and you do not edit it.
- `.frameworks/frontend/routes.md` lists five shipped routes (init, sitemap, wireframe, design, library) and a `## Status` block asserting "five routes".

Read the current state of every one of these files before writing — line numbers and prose drift; the live file wins over this description.

## Runtime-read list (empty context array), live-files-win override

The `context` array for this step is intentionally empty — the sources are live-drifting framework files and a frozen snapshot would go stale by dispatch time. Read every file below at the start of your session and treat the live file as authoritative over any excerpt in this prompt. If a source has drifted, the live source wins — proceed against it.

- `.frameworks/frontend/routes/wireframe/SKILL.md` — the extraction source (Phase 2 content stage, Element 2/3, Context Loading sibling-context machinery, priority-guide half of Element 4). Read; do NOT edit.
- `.frameworks/frontend/routes/sitemap/SKILL.md` — the cleanest single-artefact conversational-route shape to mirror for structure (Philosophy, Context Loading, Pre-init Refusal, phase gates, Four-Element Contract, Boundaries, What This Route Does NOT Do).
- `.frameworks/frontend/templates/priority-guide.md` — the artefact schema to mirror (owned here now; do NOT edit).
- `.frameworks/frontend/references/composition-model.md` — the altitude folder dimension + two-tree split that fixes the write path. Read; do NOT edit.
- `.frameworks/frontend/references/context-consumption.md` — the canonical sibling-context resolution guide the route follows at runtime.
- `.frameworks/frontend/references/communication-style.md` — the framework's prose conventions for the on-page copy the route drafts and for the SKILL's own prose.
- `.frameworks/frontend/routes.md` — the catalogue to register into (two surfaces: the Planning entry and the Status count).
- `.context/praxis/specs/frontend-flow-restructure/spec.md` — Requirements (the three-stage pipeline, content-hierarchy text-only/page-only), Data Models (the page's content-hierarchy `.md` as durable text), Acceptance Criteria (non-enforced bidirectional movement documented in the SKILLs). Read for grounding; do NOT edit.
- `.frameworks/frontend/routes/init/SKILL.md` — read only the "Resolving `{target}` and `{subject}`" section that sitemap/wireframe mirror for subject resolution, so content-hierarchy's Context Loading resolves subject/target identically. Do NOT edit init.

## Frontmatter and self-containment

Read a sibling SKILL's frontmatter (`sitemap/SKILL.md`) to confirm the exact field set before writing. content-hierarchy's frontmatter needs `name`, `description`, `argument-hint: <target> <page>`, `user-invocable: true`, `model:`, `effort:`. Choose the **runtime `model:`** by the runtime workload — this is a reasoning-deep facilitation route drafting grounded copy against brand voice, so `model: opus` / `effort: max` matches its siblings (sitemap and wireframe are both opus/max); do not conflate this with the task's authoring model. The `description` must carry trigger phrases and name the route's text-only/page-only scope so the dispatch skill can route to it.

The SKILL must be self-contained: it names the live artefacts it reads and instructs its future runtime to re-read them, rather than baking their contents in. Apply the two-level `spec-assumption-verification` discipline — verify the sibling conventions and paths yourself while authoring, and embed the runtime re-read instruction in the SKILL so its future runs re-check the live sources.

## Negative-assertion-grep collision (pre-publish reminder)

The evaluator's Phase Po runs a project-identity + tooling ban over the deliverable expecting zero hits. When you author the `## What This Route Does NOT Do` section (and Boundaries), do NOT name a banned surface verbatim to say you avoid it — e.g. do not write "does not touch the `playground/` tree using `npm run`" or name WordPress/`make`/project identifiers even in a negation. Describe the excluded surface indirectly (e.g. "does not render or touch the render surface the `design` route drives"). content-hierarchy legitimately drives NO project infra, so there should be no infra tokens to name at all — keep the whole SKILL free of project-tooling and project-identity tokens (`{subject}`/`{target}`/`{page}` parameters and `.context/frontend/...` framework-standard paths only), so the Po sweep is clean by construction.

## Boundaries

You author exactly `.frameworks/frontend/routes/content-hierarchy/SKILL.md` (new) and edit `.frameworks/frontend/routes.md` (register + Status count). You do NOT edit `wireframe/SKILL.md` (Phase 5 owns its rewrite), the `priority-guide.md` template (referenced, not edited), the pin templates or specs' Data Models (Phase 3 locked them; content-hierarchy authors no pins), `composition-model.md` (conceptual), `init/SKILL.md` (Phase 7 owns the altitude scaffold), the sibling `.context/{brand,marketing,discovery}/` trees, or any `.ts`/`.tsx`/`.php`/playground file. You do not run git staging or commits — the orchestrator commits. You may run read-only `git diff`/`git status`/`git log` to ground yourself. You do not spawn sub-agents — you are a leaf-level specialist authoring a conversational SKILL (the SKILL itself, at its own runtime, is a main-thread facilitator that spawns no subagents; say so in its Boundaries).

If a finding seems to require editing a file outside these two, stop and record it as a `COORDINATION-NOTE (open)` in your handoff for the documentation step to carry forward, rather than expanding scope.

## Coordination notes to surface in your handoff

Name these three forward obligations explicitly in your handoff so the documentation step emits `COORDINATION-NOTE (open):` lines for them:

1. **[ffr-4-1] → ffr-7-1 (Phase 7):** `init` must scaffold the altitude structure (`pages/` / `sections/` / `elements/` under a target, pages carrying `wireframes/` and `design/`) so the `pages/{page}/` directory content-hierarchy writes into is scaffolded by `init` rather than created ad hoc by the route. (Deferred: the `init` rework is Phase 7's scope; content-hierarchy creates its own `pages/{page}/` dir in the interim.)
2. **[ffr-4-1] → ffr-5-1 (Phase 5):** the `wireframe` catalogue entry in `routes.md` still describes a "taste-free Priority-Guide content stage" that content-hierarchy now owns; ffr-5-1's wireframe rewrite must reword that entry to the render-only scope. (Deferred: rewording the wireframe entry belongs to the Phase-5 wireframe rewrite, not this additive registration.)
3. **[ffr-4-1] → ffr-5-1 (Phase 5):** the `priority-guide.md` template's footer comment still points content decisions to the `page-scaffold.md` template, which ffr-5-1 retires. When `page-scaffold.md` is retired, that footer reference dangles and must be updated. (Deferred: `page-scaffold.md` is still a live file until Phase 5 — the footer is not yet stale, so it is premature to edit now; ffr-4-1 mirrors only the template's *schema* and does not edit the template, and the retiring phase owns the footer cleanup. Note content-hierarchy is the going-forward owner of `priority-guide.md`, so if Phase 5 does not absorb it, the owner must.)

## Lessons to apply

The task's `lessons` array is empty. State that explicitly in your handoff's Lessons-applied section, then name any universal disciplines that were genuinely load-bearing with a one-line evidence pointer — at minimum `conversational-vs-autonomous` (content-hierarchy is a conversational route: the facilitation instructions live in the SKILL prose and it spawns no subagents; you did not build it as an autonomous subagent-dispatching route) and `spec-assumption-verification` (two-level: you verified the sibling conventions/paths at authoring time and embedded the runtime re-read instruction in the SKILL). Do not open the section with "No lessons were prescribed" as if that ends it — name the array is empty, then enumerate the universals that fired.

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what was authored and why (the new route's scope and shape); the write-path decision and how the route handles the pre-Phase-7 `pages/{page}/` creation; the routes.md registration (both surfaces — the Planning entry placement and the Status count fix); a **Deviations** section (the concrete phase structure, the artefact-naming reconciliation, and the altitude write-path settlement are pre-approved planner divergences the plan deferred to this task — record them `pre_approved: true, budget_counted: false`; any further runtime departure is `budget_counted: true`); a **Lessons-applied** section per the discipline above; the two **coordination notes** named for the documentation step; and an **Acceptance Reasoning** section enumerating, with `rg -n` line anchors grepped after you write the files: the text-only + page-only boundary statements, the non-enforced bidirectional-movement statement, the artefact-format element mirroring priority-guide.md, the pre-init refusal, the routes.md Planning entry and the reconciled Status count, and confirmation that wireframe/SKILL.md and priority-guide.md are untouched (`git status`).

After completing all authoring, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (failed Edits, Anchor drift, discovery loops), not what you authored.
