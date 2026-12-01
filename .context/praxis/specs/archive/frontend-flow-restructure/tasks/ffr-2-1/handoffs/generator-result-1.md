# Generator Result — ffr-2-1: Author the composition-model reference doc

## What was implemented

I authored a new frontend-framework reference document,
`.frameworks/frontend/references/composition-model.md`, that codifies the composition-and-reference
conventions this spec introduces, and I added one light cross-link to it from the sibling reference
`.frameworks/frontend/references/context-consumption.md`. The new doc is markdown-only prose modelled on
its sibling: flowing sentences per `communication-style.md` (markdown reserved for inline code and simple
`##` headings, no heavy bold/italics, no gratuitous lists), a closing "Runtime re-read instruction"
section, and a closing "What this reference does NOT do" section, at a paragraph density comparable to
`context-consumption.md`.

The doc carries, in order: an opening framing of what the reference is and who reads it plus an immediate
statement of the schema boundary; "Composition as the exploration mechanism" (page → section → element
through swappable, re-pointable Astro slots, with extraction reframed as "give this section its own
isolated space to explore variants," not finality); "The reference entity" (`{ altitude, id, variant }`
described conceptually and as re-pointable, explicitly not a locked schema); "Restyle-propagates-by-
reference" (the whole recomposition story, no separate move-back-up machinery); "Altitude as a folder
dimension" (`pages/` / `sections/` / `elements/` siblings, pages and sections carry `wireframes/` +
`design/` while elements carry only `design/`, altitude honestly described as unbounded/config-driven per
ffr-1-2's recursive nav scanner, and altitude grounded as a first-class `meta.yaml` scalar today with the
folder-encoding-and-`pin-id` reconciliation explicitly deferred to Phase 3); "The two-tree split and its
link key" (rendered `.astro` in the Astro tree, durable `content-hierarchy .md` / `rationale.md` /
`meta.yaml` / `content.md` in `.context/`, bound by a link key whose field name is left unlocked); "The
Astro static-subset conventions" (build-then-serve, plain `class`, real `<slot>`, no
`className`/`class:list`/`{expr}`/`client:*`, the frontmatter-`import`-plus-`<slot>`-projection mechanism
grounded in the live `placeholder-variant.astro` + `PlaceholderCard.astro`, named/re-pointable slots
framed as the Phase-2 extension being proven by ffr-2-2, and the 1:1 served-URL→on-disk `.html` map);
then the two closing sections.

The single most important design decision was honouring the load-bearing boundary: describe the graph
model as architecture and conventions but author no byte-exact pin field schema. I named the
`{ altitude, id, variant }` triple (safe per the spec's Data Models framing), described the link key by
its job (binding the durable `.context/` half to the rendered Astro half), and grounded the pin's current
shape by naming the keys the live `meta.yaml` template carries today (`page`, `altitude`, `variant-basis`,
`interactivity-flags`, `provenance`, `budget-profile`) without redrawing the schema or writing an example
`meta.yaml` block. The doc states in three places — the opening, the Altitude section, the two-tree
section, and the NOT-do section — that the exact field shapes, the link key's field name, and the
altitude/folder/`pin-id` reconciliation are pinned in Phase 3 against both specs' Data Models and both pin
templates.

The cross-link from `context-consumption.md` was placed in that file's existing "What this reference does
NOT do" paragraph, which already points routes to `.frameworks/frontend/templates/` for the pin shape; I
extended that same sentence with a short clause noting that how a route composes and re-points pins into
rendered variants is documented in `composition-model.md`. No restructuring of the sibling file — one
clause added where the prose already discusses the frontend-side model.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/references/composition-model.md` — New
  reference document (created). Codifies composition-as-exploration, the reference entity, restyle-
  propagates-by-reference, altitude-as-folder-dimension, the two-tree split and its link key, the Astro
  static-subset conventions, and the two closing sections (Runtime re-read + NOT-do).
- `/data/projects/wp-component-editor/.frameworks/frontend/references/context-consumption.md` — One-clause
  cross-link added to the existing "What this reference does NOT do" paragraph, pointing readers to
  `composition-model.md` for how routes compose and re-point pins into rendered variants. No restructure.

## Deviations

None material. As expected for a from-scratch authoring task, the section shape is my own drafting rather
than a plan-predicted structure; the prompt anticipated this ("any departure from the plan's predicted
section shape — expected for a from-scratch authoring"). Two small drafting choices worth naming: I gave
the opening two paragraphs (framing + boundary) rather than a single lead paragraph, mirroring
`context-consumption.md`'s two-paragraph opening; and I state the Phase-3-defers-the-schema boundary in
four places rather than once, because the boundary is the task's central constraint and distributing it
across the sections where a reader might otherwise infer a locked schema is the more robust guard against
becoming a rogue seventh source of truth.

## Coordination notes

The doc's Astro-conventions section is deliberately coupled to ffr-2-2's forthcoming work: it frames
named, re-pointable slots as the Phase-2 extension being proven live by ffr-2-2 (which runs after this
task), not as already present in the tree. Today's tree carries only a single default (unnamed) `<slot />`
in `PlaceholderCard.astro`, and the doc says so. When ffr-2-2 lands named/re-pointable slots, the
runtime-re-read instruction in this doc already directs consuming routes to re-read the live tree over the
doc's paraphrase, so no edit to this reference is forced by ffr-2-2's landing — but a reviewer confirming
ffr-2-2 should note the doc's framing shifts from "extension being proven" to "present" only in the live
tree, not in this convention doc.

The pin field schema, the link key's field name, and the altitude/folder/`pin-id` reconciliation are all
routed to Phase 3 (ffr-3-1) explicitly in the doc's prose. This reference must remain a non-authoritative
paraphrase of that schema; if Phase 3's audit finds this doc naming a locked field list, that is a finding
against this doc, and the doc's own NOT-do section pre-declares that it holds no schema of record.

## Acceptance Reasoning

The Phase-3 boundary held: the doc locks no pin field schema. It defers the schema to Phase 3 explicitly
in four places — (1) the opening paragraph ("The pin templates under `.frameworks/frontend/templates/` and
the byte-symmetric parity audit in Phase 3 own the exact field shapes"); (2) "The reference entity"
section ("deliberately not a locked field schema — the exact keys the pin carries to express a reference
are pinned in Phase 3"); (3) "Altitude as a folder dimension" ("That reconciliation … is Phase 3's work,
not this doc's … without freezing how the three representations resolve"); (4) "The two-tree split and its
link key" ("it does not lock the link key's field name or shape — that is Phase 3's, pinned against both
specs' Data Models and both pin templates"), reinforced by the closing "What this reference does NOT do"
section which names all six parity sources and states the doc "locks no schema of record." No enumerated
field list is authored; no example `meta.yaml` block is written; the current pin shape is described only
by naming the keys the live template already carries (`page`, `altitude`, `variant-basis`,
`interactivity-flags`, `provenance`, `budget-profile`), grounded by reading the live
`pin-meta.yaml`/`pin-rationale.md`, not by redrawing them. The `{ altitude, id, variant }` triple and the
retained-keys mention are present only as conceptual/descriptive references, which the prompt explicitly
permits ("that triple is the spec's Data Models framing and is safe to name"). The doc therefore describes
the model without becoming a seventh source of truth for Phase 3's byte-symmetric audit to reconcile.

The two-level runtime-reverification discipline is embedded: the "Runtime re-read instruction" section
directs any consuming route to re-read both the live Astro tree (pages, components, slots, imports,
served-URL map) and the live pin templates (and the specs' Data Models the templates anchor to) at the
moment it runs, treating on-disk state as authoritative over the doc's paraphrase — the two levels named
explicitly ("re-check the tree, and re-check the schema, every run").

## Lessons applied

The task's `lessons` array is empty; no lesson id was prescribed. The two disciplines most load-bearing
here were applied by construction rather than by prescription. First, describing the graph model without
locking the Phase-3 schema — applied throughout by naming the reference triple and retained keys only
conceptually, writing no example schema block, and deferring the exact field shapes / link key name /
altitude reconciliation to Phase 3 in four distinct places. Second, embedding a runtime-re-read
instruction in a template-shaped deliverable (the two-level facet of `spec-assumption-verification`:
verify at authoring time by reading the live tree and templates, and embed a re-verification instruction
so the future consuming agent re-checks live source over the frozen snapshot) — applied by grounding every
Astro-convention and pin-shape claim in a live-file read at authoring time and by authoring a Runtime
re-read section that makes the two-level re-check (tree + schema) an explicit standing instruction for
consuming routes. Both are noted here per the discipline even though no lesson id was assigned.
