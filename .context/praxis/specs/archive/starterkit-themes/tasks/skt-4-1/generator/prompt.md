# Generator — skt-4-1: Formalize the twelve-section Fieldwork vocabulary + demo content

You are a generator authoring the **canonical section vocabulary** for the starter-kit themes: one reference document that pins, for each of the twelve showcase sections, its fields, their stored `_sek_data` shapes, and its Fieldwork demo content. This is a markdown deliverable — no source code, no `.php`, no `.tsx`. This template adapts `generator/general.md` for structured-reference authoring.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

Phases 5 and 6 build two themes (Sage/Blade and classic PHP) that render the **same** twelve-section "Fieldwork studio" showcase through different engines. The spec's Architecture Overview is explicit: the two themes "share identical field definitions, identical data-shape documentation in their comments, and identical Tailwind markup; they differ only in render syntax." Parity of those shared surfaces is the drift defense. This document is that shared source of truth — every Phase 5/6 section template will thread the fields and data shapes you pin here. If a field's stored shape is wrong or a section's field set drifts here, both themes inherit the error.

Your deliverable is a reference doc, not a template. You define the vocabulary; you do not write any Blade or PHP.

## Deliverable

Create exactly one file:

```
.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md
```

(Create the `vocabulary/` directory.) This is the only file you create. Do not touch source, themes, configs, or the plugin.

## The three inputs — read all three before writing

1. **`.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`** — the field-to-section map and the Fieldwork demo copy (eyebrow/headline/intro strings, the team members, the pricing tiers, the FAQ tabs, the address, etc.). This is your source for *which fields each section renders* and *what the demo content says*. Note its closing `Field-output coverage` HTML comment maps every field type to the block(s) that render it.

2. **The twelve `playground/src/components/sections/starterkit/*.astro` designs** — `Hero.astro`, `FeatureHighlights.astro`, `Showreel.astro`, `Testimonial.astro`, `Team.astro`, `Pricing.astro`, `JobListing.astro`, `Event.astro`, `Faq.astro`, `RelatedArticles.astro`, `FindUs.astro`, `Callout.astro`. These are the pinned, brand-aligned appearance (settled, out of scope to re-decide). Read them to confirm *which field values actually surface in the rendered output* and how (e.g. a `range` dual is rendered as a band of two numbers, a `switch` as a badge). You are not porting their markup — you are recording what data each section consumes.

3. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`** — the AUTHORITATIVE stored `_sek_data` shape for every field type. This block documents, per handle, exactly how each field type is stored: scalars keyed by handle; `link` as `{label, type, url, page, pageTitle, anchor, target}`; `image` as an attachment id; `gallery` as `[{id, url, alt, thumbnail}]`; `file` as `{id, url, filename, mime}`; `address`/`location` as `{formatted, lat, lng, placeId}`; `map` as `{lat, lng, address}`; `block-padding` as `[{breakpoint, start, end}]`; `range` (dual) as `"min,max"`; `date-range` as `"start,end"`; `children` as `Section[]` each carrying `values`; `sections` as an array of section instances (each `{handle, values}`); `tabs` with inner fields nested under tab-handle keys (`$data['tabs']['tabHandle']['fieldHandle']`). **When content-hierarchy.md and kitchen-sink.blade.php disagree on a shape, kitchen-sink.blade.php wins** — it is the round-trip-verified source of truth. Cross-reference the spec's own "Data Models" section (`.context/praxis/specs/starterkit-themes/spec.md`) which restates these shapes; use it as a check, not the primary source.

## The block-12 rework — the one deliberate divergence from the source

`content-hierarchy.md`'s block 12 ("Reusable callout") lists four field types: `global-section`, `sections`, `shortcode`, and `link`. Its closing coverage comment also maps `global-section` to block 12.

**`global-section` stays premium and is NOT in this free kit.** The starter kit requires only the free plugin, and `global-section` is genuinely entangled (custom DB table, seven REST routes, a repository; the free `ConfigLoader` rejects nested global-section). Per the plan and spec assumption **A8**, you rework block 12 to drop `global-section` and hold **`sections` + `shortcode` + `link`** (see `Callout.astro`, whose rendered output is the closing CTA + newsletter-signup band — a `sections`-embedded CTA, a `shortcode` newsletter form, and a `link` primary action; the "global" reference is a design annotation, not a rendered free field).

Concretely, in the vocabulary doc you must:

- Define block 12's field set as `sections`, `shortcode`, `link` — NOT `global-section`.
- Record explicitly, in a short note on block 12 AND in the coverage summary, that `global-section` is **intentionally excluded** because it remains premium — so the free kit showcases **35** non-`password` field types, not the 36 that `content-hierarchy.md`'s comment counts. State the count honestly.
- Do NOT silently copy content-hierarchy.md's block-12 field list or its coverage comment. This divergence is the task's load-bearing decision.

This is a pre-approved design decision (assumption A8 was flagged at plan time as low-confidence and its empirical test is Phase 5, where block 12 is browser-built). If, while working the twelve designs, you find block 12's remaining three-field set cannot carry a believable closing-CTA showcase, record that as a deviation with rationale rather than forcing it — but the default is the three-field rework above.

## Document structure

Author the doc so a Phase 5/6 template writer can build a section from a single read. Suggested shape (adapt as the content needs — this is authoring, not a fill-in-the-blank form):

- A short preamble: what this doc is, that it is the shared source of truth for both themes, and the parity contract (fields + data shapes + demo content are shared; only render idiom differs).
- One section per block, numbered 1–12, each with: the section label + intended `handle` + `templatePath` (Blade dotted form `blocks.<name>` and its classic `.php` mapping `blocks/<name>.php`); a **fields table** (columns: field handle, field type, stored `_sek_data` shape, what it renders as in the output); and the **Fieldwork demo content** for that section (the concrete strings/values from content-hierarchy.md, structured to the shapes).
- A closing **coverage summary**: the field-type → block(s) map (like content-hierarchy.md's comment but corrected for the block-12 rework), the 35-type count, and the explicit `global-section` exclusion note.

Keep data shapes terse and exact — a Phase 5/6 author will `@foreach` against them, so a wrong nesting level (e.g. `children` → `$child['values']['itemTitle']`, not `$child['itemTitle']`) is a real defect. Where a field's stored shape is subtle (compound objects, the tabs nesting, sections instances), show the shape inline as it appears in kitchen-sink.blade.php.

## Boundaries

You author one markdown file. You do NOT create or edit any theme, config, `.astro`, `.php`, `.tsx`, or plugin file. You do NOT create the section YAML configs or Blade/PHP templates — those are Phase 5/6. You do NOT invent stored-data shapes; every shape traces to kitchen-sink.blade.php (or the spec's Data Models restatement). You do not run tests. You do not `git commit` (the orchestrator commits; your file write stages the change). You do not spawn sub-agents.

Read before writing (a `cat`/`rg` inspection does not satisfy the Read precondition for Write). `grep` is aliased to `rp`; use the Grep tool or `rg`.

## Process reflection

After authoring, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only). This is a dependency-free task — record `predecessor_reads: none`.

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the canonical vocabulary doc: twelve sections with fields, data shapes, and demo content, plus the coverage summary.
2. **Files changed** — the absolute path of the one file you created.
3. **Deviations** — the block-12 `global-section` removal, framed as pre-approved (A8): `pre_approved: true`, `budget_counted: false`. Any further departure (e.g. a block-12 field-set change beyond the planned three) framed separately with rationale. "none beyond the planned block-12 rework" if you followed the default.
4. **Lessons applied** — the task's `lessons` array is empty; state that explicitly.
5. **Data-shape provenance note** — confirm each stored-data shape traces to kitchen-sink.blade.php (name any shape you had to infer where kitchen-sink did not cover it), so the evaluator and the Phase 5/6 consumers can trust the parity source.
