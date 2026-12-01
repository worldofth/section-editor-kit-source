# Generator — ffr-2-1: Author the composition-model reference doc

You are a generator authoring a new frontend-framework reference document. Your deliverable is a new file, `.frameworks/frontend/references/composition-model.md`, that codifies the composition-and-reference conventions this spec introduces: page → section → element through swappable, re-pointable Astro slots; the altitude folder structure; the two-tree split and its link key; and restyle-propagates-by-reference. You also add a single cross-link to the new doc from the sibling reference `.frameworks/frontend/references/context-consumption.md`.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

This is a from-scratch reference-doc authoring task, mirroring the prose conventions of its sibling `context-consumption.md`. It is markdown only — there is no code to run.

## The load-bearing boundary: describe the model, do NOT lock the pin schema

This is the single most important constraint on this task. The composition model introduces a **reference** entity and a **link key**, and it promotes **altitude** to a folder dimension. You must describe all of these as **architecture and conventions** — what they are, how they relate, why they exist — but you must **NOT** author a byte-exact pin field schema for them.

Phase 3 (`ffr-3-1`) owns the pin-schema migration: it adds the reference and link keys and reconciles altitude-as-folder with the `pin-id` scheme in a single lockstep change that stays byte-symmetric across all six parity sources (both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs). If this reference doc freezes concrete field names, YAML shapes, or a definitive key list, it becomes a rogue seventh source of truth that Phase 3's byte-symmetric audit will then have to reconcile or fight. Describe the reference as `{ altitude, id, variant }` at the conceptual level (that triple is the spec's Data Models framing and is safe to name), describe the link key by its job (binding the durable `.context/` half of a pin to its rendered Astro half), and state explicitly in the doc that the exact pin field shapes are pinned in Phase 3 against both specs' Data Models and both pin templates. Do not enumerate a locked field list; do not write example `meta.yaml` blocks that read as the canonical schema.

When the doc needs to reference the current pin shape for grounding, read the live templates (`.frameworks/frontend/templates/pin-meta.yaml`, `.frameworks/frontend/templates/pin-rationale.md`) and speak about the model in terms of what those carry today (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`) plus what the graph model *adds* — without redrawing the schema.

## What the doc must cover

Draw the content from the spec's Architecture Overview, Data Models, and Requirements sections (read them live — see the runtime-read list). The doc should carry, as flowing prose with `##` section headings in the style of `context-consumption.md`:

- **Composition as the exploration mechanism.** A page references sections; a section references elements. Each reference targets a specific, re-pointable child variant through an Astro slot, so any child variant can be viewed in its parent's context without copying, and re-pointing a slot swaps which variant renders. Extraction means "give this section its own isolated space to explore variants, with the tooling to view any variant back in the parent's context," not "this section is final."

- **The reference entity.** `{ altitude, id, variant }` names a specific child pin and which of its variants fills a slot. It is re-pointable — aiming a parent's slot at a different child variant is a first-class operation. (Conceptual description, not a locked schema — see the boundary above.)

- **Restyle-propagates-by-reference.** Restyling a referenced child propagates to its parents automatically by reference; recomposition needs no separate "move back up" machinery. This is the whole recomposition story.

- **Altitude as a folder dimension.** `pages/`, `sections/`, and `elements/` are siblings under a target. Pages and sections each carry `wireframes/` and `design/`; elements carry only `design/` (an element like a button needs no layout wireframing). Altitude today is a `meta.yaml` scalar (also echoed in the `pin-id`); under the graph model it becomes partly encoded by folder location and reconciled with the `pin-id` scheme — note that the reconciliation itself is Phase 3's work. (Read `pin-meta.yaml` and describe altitude as it actually exists there today — a first-class `meta.yaml` key, not something living only in the `pin-id`.)

- **The two-tree split and its link key.** Rendered artefacts (the `.astro` page/component in the Astro tree) live in the Astro project; durable text — the page's content-hierarchy `.md`, and each pin's `rationale.md` / `meta.yaml` / `content.md` — lives in `.context/`. A link key binds the two halves. Describe the split and the binding; do not lock the link key's field name.

- **The Astro static-subset conventions.** Ground these in what Phase 1 actually built (see Predecessor Output). The render surface is Astro in build-then-serve mode, fenced to the static subset: plain `class="..."` (never `className`), real `<slot>`, no `class:list`, no `{expr}` interpolation, no `client:*` islands. Describe the concrete mechanism by which a page fills a slot with a specific, re-pointable child variant — the frontmatter `import` convention plus `<slot>` projection — as it exists in the current tree, and note that named/re-pointable slots are the Phase-2 extension proven live by ffr-2-2.

- **A "Runtime re-read instruction" section and a "What this reference does NOT do" section**, mirroring `context-consumption.md`. The runtime section must instruct any route that consumes this reference to re-read the live Astro tree and live pin templates at the moment it runs, treating what it finds on disk as authoritative over anything this doc paraphrases — the two-level runtime-reverification discipline. The NOT-do section should make clear this reference describes conventions, not the pin field schema (which the templates and Phase 3 own) and not sibling write access.

## Predecessor Output (read the current state before drafting)

Phase 1 migrated `playground/` to an Astro build-then-serve project. The Astro conventions this doc describes must match what was actually built, not the plan's prediction. Read the current state:

- `playground/astro.config.mjs` — `outDir: './dist'`, `build.format: 'file'`, `server.port: 5173`. Built output is static HTML with zero client JS.
- `playground/src/components/PlaceholderCard.astro` — the only `.astro` component with a `<slot>` today: a single default (unnamed) `<slot />`. Named / re-pointable slots are introduced by ffr-2-2 (which runs after you); describe the mechanism, and frame re-pointable named slots as the Phase-2 extension being proven, not as already-present in the tree.
- `playground/src/pages/website/placeholder-page/placeholder-variant.astro` — the one real page today, at `src/pages/<target>/<page>/<variant>.astro`. It pulls in the token layer and a component via frontmatter relative imports (`import '../../../../playground.css'`; `import PlaceholderCard from '../../../components/PlaceholderCard.astro'`) and projects children into the slot with `<PlaceholderCard>…</PlaceholderCard>`.
- **Served-URL → on-disk mapping:** `src/pages/<t>/<p>/<v>.astro` builds to `dist/<t>/<p>/<v>.html`, served at `http://localhost:5173/<t>/<p>/<v>.html` (a 1:1 direct-URL map the gate scripts depend on).
- **Altitude depth today** is only three levels (`website/placeholder-page/placeholder-variant`), but ffr-1-2's nav scanner already recurses the built `dist/` tree to arbitrary depth — altitude is config-driven and unbounded, not a fixed `page/section/element` vocabulary. Describe altitude honestly as unbounded/config-driven.

Read the current state of these files before writing — do not assume their contents from this description.

## Pattern source and prose conventions

Mirror `.frameworks/frontend/references/context-consumption.md`: flowing prose (per `.frameworks/frontend/references/communication-style.md` — reserve markdown for inline code, code blocks, and simple `##` headings; avoid heavy bold/italics and gratuitous lists), `## ` section headings, a closing "Runtime re-read instruction" section, and a "What this reference does NOT do" section. Keep paragraph length comparable to the sibling doc.

After writing the reference doc, add one cross-link to it from `context-consumption.md` — a light reference so a reader of the context-consumption doc can find the composition model, placed where it fits the existing prose (do not restructure that file; add a sentence or a short cross-reference only).

## Self-contained prompt with runtime-read list (empty context array)

The `context` array for this step is intentionally empty. Read every file below at the start of your session and treat the live file as authoritative over any excerpt in this prompt:

- `.frameworks/frontend/references/context-consumption.md` — the sibling reference-doc pattern to mirror (prose shape, section conventions, the runtime-re-read and NOT-do closing sections). You also edit this file to add the cross-link.
- `.frameworks/frontend/references/communication-style.md` — the frontend prose conventions.
- `.context/praxis/specs/frontend-flow-restructure/spec.md` — Architecture Overview, Data Models, and Requirements: the source of the composition/reference/altitude/two-tree narrative and the AVL rows (A2, A6) this phase validates.
- `.frameworks/frontend/templates/pin-meta.yaml` and `.frameworks/frontend/templates/pin-rationale.md` — the current pin shape, for grounding the reference/link-key description without locking Phase 3's schema.
- `playground/astro.config.mjs`, `playground/src/components/PlaceholderCard.astro`, `playground/src/pages/website/placeholder-page/placeholder-variant.astro`, `playground/playground.css` — the live Astro tree whose conventions the doc describes.

You do not need staged snapshots; the runtime-read list is complete by design.

## Boundaries

You do not run tests, validation, or git staging/commits (there is nothing to build — the deliverable is markdown; a separate evaluator reviews it; the orchestrator commits). You may run `git diff` / `git log` to understand current state. You do not touch the pin templates, the two governing specs (ffr-2-3 records the architecture narrative into those), the pin schema, or the `init/SKILL.md` mirrors. You do not spawn sub-agents.

## Lessons to apply

The task's `lessons` array is empty. State that explicitly in your handoff's Lessons-applied section. Note there that the two disciplines most load-bearing here — describing the graph model without locking the Phase-3 schema, and embedding a runtime-re-read instruction in a template-shaped deliverable — are applied by construction even though no lesson id was prescribed.

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what was implemented and why, files changed (the new `composition-model.md` and the one-line cross-link edit to `context-consumption.md`), Deviations (any departure from the plan's predicted section shape — expected for a from-scratch authoring), and the Lessons-applied section (state the array is empty per the discipline above). Include an Acceptance Reasoning note confirming the Phase-3 boundary held: name where the doc defers the pin field schema to Phase 3 and confirm it locks no schema.

After completing all authoring, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not what you authored.
