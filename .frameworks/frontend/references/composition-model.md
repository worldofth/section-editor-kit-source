# Composition Model

This reference documents the composition-and-reference conventions the `frontend` framework explores
designs through: how a page composes from sections and a section from elements, how those relationships
are expressed as re-pointable references into Astro slots, how altitude becomes a folder dimension, and
how a pin's rendered half and durable half split across two trees bound by a link key. Every route that
renders or re-points variants (`wireframe`, `design`, `library`, and the `init` scaffold that lays the
structure down) reads it to ground its mental model of what composition is for — an exploration
mechanism, not a convergent afterthought.

This file describes conventions and architecture, not the pin field schema. The pin templates under
`.frameworks/frontend/templates/` and the byte-symmetric parity audit in Phase 3 own the exact field
shapes; where this reference names a field or a triple it does so to describe the model, and the live
templates and specs remain authoritative over anything paraphrased here. The load-bearing boundary is
stated plainly in the closing sections and observed throughout: this doc locks no schema.

## Composition as the exploration mechanism

Composition is how the pipeline explores, not a step that happens once the design is settled. A page
references sections; a section references elements. Each reference targets a specific, re-pointable
child variant through an Astro slot, so any child variant can be viewed inside its parent's context
without copying anything, and re-pointing a slot swaps which child variant renders in that context. The
point of extraction, then, is not finality. Extracting a section means "we want a section here — give it
its own isolated space to explore its own variants, with the tooling to view any of those variants back
in the parent's context," not "this section is now locked." A section under active exploration and a
section that has settled use the same mechanism; the difference is only how much its slot is still being
re-pointed.

## The reference entity

The reference is the core entity the composition model introduces. Conceptually it is the triple
`{ altitude, id, variant }`: it names a specific child pin (by its altitude and id) and which of that
child's variants fills the slot. A reference is re-pointable — aiming a parent's slot at a different
child variant is a first-class operation, not a rebuild. When a page's slot points at section `foo`'s
variant `a` and you re-point it at variant `b`, the page now renders `b` in that slot; nothing about the
page pin is rewritten except which variant its reference names. This is a conceptual description of the
entity, deliberately not a locked field schema — the exact keys the pin carries to express a reference
are pinned in Phase 3 (see the boundary note in the closing sections).

## Restyle-propagates-by-reference

Because a parent holds a reference to a child rather than a copy of it, restyling the child propagates to
every parent that references it automatically. If a section pin's element reference points at button
variant `a`, and button variant `a` is restyled, the section renders the restyled button the next time it
is built — no "move the change back up into the section" step exists, because there is nothing to move.
This is the whole recomposition story: recomposition needs no separate machinery beyond the reference
itself. A change made at any altitude flows outward through the references that point at it, which is why
a section can be explored in isolation and still be seen, current, in its page's context.

## Altitude as a folder dimension

Altitude is promoted to a folder dimension. Under a target, `pages/`, `sections/`, and `elements/` sit as
siblings. Pages and sections each carry `wireframes/` and `design/` subfolders; elements carry only
`design/`, because an element like a button needs no layout wireframing — there is no layout to sketch,
only a rendered thing to style. Altitude is not a fixed three-rung vocabulary despite those three folder
names: the current playground is only three levels deep (`website/placeholder-page/placeholder-variant`),
but ffr-1-2's nav scanner already recurses the built tree to arbitrary depth, so altitude is
config-driven and unbounded rather than a hardcoded `page/section/element` ladder. Read altitude as
"how deep in the composition this pin sits," expressed by where it lives, not as a closed enum.

Altitude also exists in the pin's durable text today. In the live `meta.yaml` template it is a
first-class scalar key (`altitude`), sitting alongside `page`, `variant-basis`, `interactivity-flags`,
`provenance`, and the `budget-profile` map — it is not something that lives only inside the `pin-id`.
Under the graph model, altitude becomes partly encoded by folder location (`pages/` / `sections/` /
`elements/`) as well, and that folder-encoded altitude has to be reconciled against the existing `pin-id`
scheme and the `meta.yaml` scalar. That reconciliation — deciding exactly how the folder, the scalar, and
the `pin-id` agree — is Phase 3's work, not this doc's; this reference describes altitude as it exists in
the templates today and names the folder dimension the graph model adds, without freezing how the three
representations resolve against each other.

## The two-tree split and its link key

A pin splits across two trees. Its rendered artefact — the `.astro` page or component that actually
paints in the browser — lives in the Astro project tree. Its durable text — the page's content-hierarchy
`.md`, and each pin's `rationale.md`, `meta.yaml`, and `content.md` — lives under `.context/`, where it
survives independent of any rendering technology. The durable half is the half that outlasts the render
surface: the `rationale.md` travels with the component into a production theme even after the `.astro` is
translated away, because the reasoning it captures stays true regardless of templating language. A link
key binds the two halves together, so a route holding the `.context/` half can find its rendered
counterpart and vice versa. This reference describes the split and the binding; it does not lock the link
key's field name or shape — that is Phase 3's, pinned against both specs' Data Models and both pin
templates.

## The Astro static-subset conventions

The render surface is Astro, run in build-then-serve mode: `astro build` emits a static `dist/` tree and
`astro preview` serves it, with zero client JavaScript in the built output. The markup is fenced to a
static subset — plain `class="..."` (never `className`), real `<slot>` elements, and no `class:list`, no
`{expr}` interpolation, and no `client:*` islands. That fence is what keeps the markup portable and the
screenshots deterministic for the visual gate.

The mechanism by which a page fills a slot with a specific child variant is the Astro frontmatter
`import` plus `<slot>` projection, and it exists in the tree today. The one real page,
`src/pages/website/placeholder-page/placeholder-variant.astro`, imports the token layer and a component
in its frontmatter (`import '../../../../playground.css'` and
`import PlaceholderCard from '../../../components/PlaceholderCard.astro'`) and projects children into the
component by writing `<PlaceholderCard>…</PlaceholderCard>` — the wrapped children land in the component's
`<slot />`. The one component with a slot today, `PlaceholderCard.astro`, exposes a single default
(unnamed) `<slot />`. Named, re-pointable slots — the mechanism by which a parent aims a labelled slot at
a chosen child variant and re-points it at another — are the Phase-2 extension being proven live by
ffr-2-2, which runs after this doc is authored. Describe them as the extension under proof, not as
already present: the current tree demonstrates the frontmatter-import-plus-default-slot projection, and
Phase 2 extends it to the named, re-pointable slots the reference entity needs.

The served surface maps one-to-one onto disk, and the gate scripts depend on that map. A page authored at
`src/pages/<target>/<page>/<variant>.astro` builds to `dist/<target>/<page>/<variant>.html` and is served
at `http://localhost:5173/<target>/<page>/<variant>.html` — a direct-URL contract with no rewriting,
preserved by `build.format: 'file'` in `astro.config.mjs`. One routing caveat: Astro drops any
`_`-prefixed path segment under `src/pages/` from route generation (a `src/pages/_scratch/…` file or
folder builds zero routes and is served at no URL), so altitude and example folders under `src/pages/`
must avoid a leading underscore; component directories under `src/components/` are unaffected.

## Runtime re-read instruction

This file is a map of the composition model, not a cache of the live tree or the live schema. Two things
it describes drift past the session that authored it, and a consuming route must re-verify both at the
moment it runs. First, the live Astro tree: the set of pages under `src/pages/`, the components and their
slots (default today, named as ffr-2-2 lands them), the import conventions, and the served-URL mapping are
all on disk and authoritative — re-read them and treat what is actually built over anything this
reference paraphrases. Second, the live pin templates: `.frameworks/frontend/templates/pin-meta.yaml` and
`pin-rationale.md` carry the current pin shape, and Phase 3 changes that shape when it migrates the schema
to the graph model. A route must re-read those templates (and, where it needs the canonical schema, the
specs' Data Models the templates anchor to) rather than trusting the field names this doc names in
passing. If either the tree or the templates resolve to something structurally different from what is
described here, trust the live artefact and adapt — this is the two-level runtime-reverification
discipline: re-check the tree, and re-check the schema, every run.

## What this reference does NOT do

It does not define the pin field schema. The exact keys a pin carries to express a reference, the link
key's field name, and how altitude resolves across the folder, the `meta.yaml` scalar, and the `pin-id`
are all owned by the pin templates and pinned in Phase 3's byte-symmetric parity audit across all six
sources (both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs).
Where this doc names the `{ altitude, id, variant }` triple, the retained `meta.yaml` keys, or the
two-tree split, it does so to describe the model — not to freeze a canonical field list, and nothing here
should be read as the schema of record. It also does not grant write access to any sibling tree or to the
pin templates: it describes conventions the render and reference routes follow, not permission to author
the schema those routes consume.
