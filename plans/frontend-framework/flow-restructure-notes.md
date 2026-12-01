# Frontend Framework — Flow Restructure Notes

Status: raw notes for a future praxis change. Not implemented. Captured 2026-08-17 during the first
real run of the frontend framework (init → sitemap → wireframe on the `website` target's `home` page),
where the problem below surfaced in practice.

## The problem

The current framework has three descent routes: `sitemap` (whole-site IA), `wireframe`, and `design`.
The `wireframe` route produces a Markdown artefact that is really a **page specification**: a
priority-guide content stage (content sorted by hierarchy, taste-free, as text) followed by a
page-scaffold stage that groups those blocks into sections and attaches **textual layout notes**
("two-column at the md breakpoint", "four-across at lg").

The flaw: the page-scaffold stage tries to specify layout ideas with **no visual component**. Layout
decisions get written down before anyone can see them. Then the `design` route inherits those
specified-but-never-explored layout decisions and jumps straight to applying *visual style* (real
brand tokens, colour, type, the five expressive-budget axes, the visual gate). There is no cheap,
rendered, low-fidelity stage in between where layout ideas can actually be explored and compared on
screen before style is committed.

Put plainly: a wireframe is by nature a visual artefact — a sketch-like rendering you look at — and
the current "wireframe" route never renders anything. You cannot make meaningful layout or variant
decisions from a text description of a layout. That decision needs HTML on screen.

## Proposed three-stage model

Split the single content-plus-textual-layout "wireframe" into two distinct stages, giving three stages
total:

1. **Content hierarchy** (what the current priority-guide already does, kept as-is). Content and
   elements sorted by hierarchy, top to bottom, taste-free — no colour, type, layout, or components.
   Grounded copy, not placeholder. Output: one content-hierarchy Markdown file per page (e.g.
   `home.md`). This is the only text-only stage.

2. **Wireframe** (NEW — limited rendered HTML). Take the content hierarchy and produce **actual
   rendered HTML** at low fidelity: essentially black-and-white / grayscale, real content, basic
   layouts, no visual style. This is the cheap divergent stage where **many loose layout ideas** are
   explored and compared on screen. Because it renders in the playground, layout and variant decisions
   become real (you see them) instead of specified in prose. Output: many loose wireframe HTML ideas
   in a `wireframes/` folder.

3. **Design** (visual style). Take the wireframe ideas that were selected and start applying visual
   style — brand tokens, colour, type, depth, motion, delight, the expressive-budget axes, the visual
   gate. This is the convergent stage where a few selected ideas get styled and pinned. Output: styled
   outputs in a `design/` folder.

The rhythm is divergent → convergent: `wireframes/` holds many loose ideas, `design/` holds the few
selected ideas with visual style applied.

## Bidirectional flow (design <-> wireframe), not one-way

The current flow is strictly wireframe → design. The new flow must allow **back and forth between
design and wireframe**. If a design isn't working, you transition *back* to wireframe exploration
rather than being stuck refining a styled dead-end. So:

    content hierarchy  ->  wireframe (explore)  <->  design (style)

Content hierarchy is the stable upstream artefact; wireframe and design cycle against each other
below it.

## Altitude as an organizing dimension (page -> section -> element, and back up)

Altitude (page / section / element) becomes a **top-level organizing dimension in the folder
structure**, not just a per-fan-out choice the way `design` currently treats it. The workflow is
top-down decomposition then bottom-up recomposition: start with the **page**, come up with ideas, then
when it's useful **extract into sections**, then extract into **elements**, and then **move back up**
(elements and sections informing the page).

Each altitude carries its own `wireframes/` and `design/` folders — except elements, which are small
enough that they only need `design/` (an element like a button doesn't need layout wireframing, just
design).

## Proposed directory structure

**Correction (2026-08-17):** the rendered-HTML part of this structure belongs under `playground/` — the
served render surface — NOT under `.context/`. The first draft wrongly nested the whole thing under
`.context/frontend/.../targets/`. The split is: **`playground/` holds the rendered HTML** (the wireframe
ideas and the styled designs, organized by altitude); **`.context/` holds the durable non-rendered
artefacts** (the content-hierarchy Markdown, and the pin rationale/metadata that travels with a design
into the production theme).

Playground (rendered HTML — served by vite, ephemeral render surface):

    playground/
      {target}/                         (e.g. website)
        pages/
          {page}/                       (e.g. home)
            wireframes/                 (many loose grayscale rendered-HTML layout ideas — stage 2)
            design/                     (selected ideas with visual style applied — stage 3)
        sections/
          {section}/                    (e.g. hero)
            wireframes/
            design/
        elements/
          {element}/                    (e.g. button)
            design/                     (no wireframes/ — elements don't need layout exploration)

.context (durable artefacts — not served):

    .context/frontend/subjects/{subject}/targets/{target}/
      sitemap.md                        (unchanged — whole-site IA, authored by sitemap route)
      pages/{page}/{page}.md            (content hierarchy — the text-only stage 1 artefact)
      ... durable pin rationale/metadata (OPEN QUESTION: exact location + shape; see open questions)

Notes on the structure:
- `pages/`, `sections/`, and `elements/` are siblings under the target, mirrored across both trees
  where relevant (playground for renders, .context for durable artefacts).
- `wireframes/` is always a playground folder of many loose rendered ideas; select a few to carry into
  the sibling `design/` folder.
- Elements carry only `design/` (no layout wireframing needed at element altitude).
- Sections are extracted from a page; open question whether they need their own content note.
- The content-hierarchy `.md` is durable text, so it lives in `.context/`, not playground — this is the
  one place a page's artefact is split across the two trees (open question: acceptable, or co-locate?).

## Impact on existing routes (to work through in praxis)

- **`init`** — must scaffold the new `pages/ sections/ elements/` structure instead of the flat
  `wireframes/` + `library/` pair. The playground subtree relationship needs rethinking too (both
  wireframe HTML and design HTML render in `playground/`).
- **`sitemap`** — largely unchanged; still authors `sitemap.md` at the target level naming pages. Its
  `page` ids still key the `pages/{page}/` directories.
- **`wireframe` (current)** — splits in two. Its priority-guide half becomes the **content-hierarchy**
  route/stage (text-only, writes `{page}.md`). Its page-scaffold (textual-layout) half is **removed
  and replaced** by the new rendered-HTML wireframe route.
- **NEW `wireframe` route** — renders limited (grayscale, layout-only) HTML variants into the
  playground and writes loose ideas into `wireframes/`. Reuses the playground render surface and the
  agent-browser visual mechanism, but at low fidelity and without the expressive-budget / floor /
  motion apparatus (that stays in design).
- **`design`** — takes selected wireframe ideas as its starting variants (instead of a textual
  scaffold) and applies visual style. Must support the bidirectional loop back to wireframe. Its pins
  now land in `design/` folders keyed by altitude, not a single flat `library/`.
- **`library`** — rethink. Reuse-browsing now spans the `design/` folders across pages/sections/
  elements. Elements become the natural reuse primitive (a button design reused across pages).

## Impact on artefacts / templates / playground

- Content-hierarchy artefact = the current priority-guide template, standalone (drop the page-scaffold
  template's textual-layout role; it is superseded by rendered wireframes).
- Wireframe artefact = rendered HTML files (new), plus perhaps a light index/notes file per idea.
- Design artefact = the current pin schema (`index.html` / `rationale.md` / `content.md` /
  `meta.yaml`), but now **split across the two trees**: the rendered `index.html` lives under
  `playground/{target}/{...}/design/`, while the durable `rationale.md` / `meta.yaml` / `content.md`
  live under `.context/`. The `altitude` key becomes partly encoded by the folder location
  (pages/sections/elements) — reconcile that with the pin schema. Reconcile too with the pin currently
  being a single self-contained directory of four files.
- Playground path convention changes shape and **depth**: from today's `playground/{target}/{page}/
  {variant}.html` (target/page/variant, two levels) to `playground/{target}/{pages|sections|elements}/
  {id}/{wireframes|design}/{variant}.html` (deeper, with an altitude segment and a stage segment).
  `scripts/generate-playground-nav.mjs` currently scans exactly two directory levels deep
  (target → page → variant); it must be updated for the added depth and the wireframes-vs-design split.
- The expressive-budget axes, detector floor, motion pass, and adversarial pre-read stay in the
  **design** stage only. The wireframe stage is deliberately style-free and cheap.

## Open questions to resolve in praxis

- Do sections need their own content-hierarchy note, or do they inherit from the page they were
  extracted from?
- How does an extracted section/element stay linked to the page it came from (and to where it's reused)?
- How does "move back up" work concretely — does styling an element propagate up into a page design,
  or is recomposition manual?
- Does the wireframe stage render true grayscale (strip tokens), or render against neutral-only tokens
  (the `restrained` level of every expressive axis)? The latter reuses existing machinery.
- What happens to the existing `home.md` written this session (content hierarchy + textual page
  scaffold)? The content-hierarchy half is salvageable; the page-scaffold half is the part this
  restructure removes.
- How does `library` reuse-browsing change when pins are distributed across altitude folders?
- Exactly which pin files render (→ `playground/`) vs are durable (→ `.context/`): `index.html` clearly
  renders; do `rationale.md` / `meta.yaml` / `content.md` mirror the playground path under `.context/`,
  or does the pin stay one directory somewhere? How do the two halves stay linked?
- Content-hierarchy `.md` in `.context/` (durable, keeps a page's artefact split across trees) vs
  co-located in `playground/` (single location, but a text spec living in the render surface)?
- `scripts/generate-playground-nav.mjs` depth/scan update for the new `{altitude}/{id}/{stage}/`
  nesting, and whether the nav should distinguish wireframe-fidelity from design-fidelity renders.

## Appendix — what exists today vs proposed

Today (flat, per target):

    targets/website/
      sitemap.md
      wireframes/{page}.md      (content hierarchy + textual page-scaffold, no visual)
      library/{pin-id}/         (styled pins, all altitudes flat)

Proposed (altitude-organized, split across two trees): see the directory structure above. Rendered HTML
moves to `playground/{target}/{pages|sections|elements}/{id}/{wireframes|design}/`; durable artefacts
stay in `.context/frontend/.../targets/{target}/` (the `sitemap.md` and the page-level
content-hierarchy `.md`, plus the durable pin rationale/metadata). The key correction over the first
draft: the rendered folders are a **playground** structure, not a `.context` one.
