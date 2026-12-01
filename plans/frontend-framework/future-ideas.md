## section families

have the process to be creating the page wireframes in one go, allowing for a rough idea of consilidating potential section families, allowing for as few sections as needed. While trying to keep it open to allow for variants or new sections to be created that serve the individual pages better.

This also doesn't mean the wireframes are set in stone and can still change during the design phase if needs.

## playground / nav folder structure mirrors altitude

**Goal.** The playground render tree (and the nav index it generates) should mirror the altitudes we
actually work at — pages, sections, elements — so the structure itself highlights *what altitude you're
working on* rather than dumping every render flat under a page. The `.context` durable tree already uses
altitude as a folder dimension (`pages/`, `sections/`, `elements/` as siblings under the target); the
render tree should match it, so both trees read the same way and the nav becomes a legible map of the
altitude graph.

This was set up ad hoc during the home design session (2026-08-25). It works and is proven, but it
**diverges from what the framework currently documents**, so it needs to be reconciled and baked in
before the next target/page is built — otherwise the `design`/`wireframe` routes will scaffold the old
flat layout again (they lean on "live file wins," but the SKILL prose still says the old paths).

### Target convention (what to bake in)

Render tree under `playground/src/pages/{target}/`:

```
{target}/
  pages/
    {page}/
      wireframes/ → grayscale wireframe variants
      designs/    → styled design variants
      archive/    → superseded renders (kept as provenance)
  sections/
    {section}.astro   ← flat, design-only
  elements/
    {element}.astro   ← flat, design-only
```

- **Pages** carry the full lifecycle: `wireframes/` + `designs/` + `archive/`. This is the only altitude
  with a wireframe stage.
- **Sections and elements are flat** and **design-only** — no wireframes (a section/element has no page
  layout to sketch; decided this session, overriding the older "sections carry wireframes too" line).
- **`archive/`** is a new first-class per-item concept: superseded renders live here, with the "what was
  chosen and why" history in the matching `.context` archive (e.g. `pages/home/archive/EVOLUTION.md`).
- Served URLs and pin `render-link`s follow the same paths (`/{target}/pages/{page}/designs/{variant}.html`,
  `/{target}/sections/{name}.html`, `/{target}/elements/{name}.html`).
- The nav generator needs no logic change — it recurses folders and turns names into headings, so the
  folder layout *is* the nav grouping (the Pages/Sections/Elements titles + Wireframes/Designs/Archive
  subtitles emerge for free). Its cosmetic styling (tight headings, `li + li` spacing) is already baked
  into `generate-playground-nav.mjs` + its `init/SKILL.md` mirror.

### Divergences from current docs (to reconcile)

1. **Render path.** `design`/`wireframe` SKILLs say variants go flat under `playground/src/pages/{target}/{page}/`
   → change to the altitude-mirrored paths above.
2. **Sections + wireframes.** `composition-model.md` says "pages **and sections** each carry `wireframes/`"
   → sections/elements are design-only; only pages wireframe.
3. **Archive folders.** Not a concept in the framework yet → add `archive/` as a per-item sibling of
   `design/` in `.context` and `archive/` in the render tree, plus the history-doc convention.
4. **Direct-URL contract.** `/{target}/{page}/{variant}.html` is referenced pervasively → becomes
   `/{target}/{altitude}/…/{variant}.html`.

### Files to touch

- `.frameworks/frontend/references/composition-model.md` — the governing altitude/folder model (highest
  leverage; routes re-read it live).
- `.frameworks/frontend/routes/design/SKILL.md` — Phase 2 authoring path, Context Loading, Element 4,
  boundaries, the direct-URL references.
- `.frameworks/frontend/routes/wireframe/SKILL.md` — render path + notes-folder references.
- `.frameworks/frontend/routes/init/SKILL.md` — scaffold the altitude render folders (nav-generator
  mirror already updated).
- `.frameworks/frontend/routes/library/SKILL.md` — check browse conventions are path-agnostic (reads
  `render-link`, should be fine).
- Pin templates / Element-4 render-link examples — values change, schema doesn't; keep the six-source
  parity audit in mind.

### How to do it

This is a load-bearing convention change across a governing reference + two route SKILLs + the pervasive
direct-URL contract, and the framework enforces cross-source parity + drift-guards — so it's **spec-worthy**
(the same footing as `frontend-flow-restructure`). Run it through the praxis pipeline
(`create-spec` → `create-plan` → `create-tasks` → work + review) rather than an ad-hoc multi-file edit,
so the parity/consistency checks catch drift. The already-reorganised `website` target is the live
reference implementation to mirror the docs onto.