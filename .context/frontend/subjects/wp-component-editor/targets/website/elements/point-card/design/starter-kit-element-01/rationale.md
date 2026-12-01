# Pin Rationale — starter-kit-element-01

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. `meta.yaml` also carries the graph
edges in its `child-references` key (a page pin references its section pins, a section pin its
element pins), plus `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and
`budget-profile` — eight keys in all.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

This file is durable in a way the rest of the pin isn't: it travels with the component into the
production theme even after the rendered `.astro` is translated to the project's production templating language,
because the reasoning captured here
— why this variant won, and which decisions it embodies — stays true regardless of templating
language. Write it for a reader encountering this pin months later with no memory of the session that
produced it.

## Why this one won

The **unified card element** (`Card`), extracted from the pinned starter-kit page design
(`starter-kit-page-01`) and then abstracted. It began as a light-fill variant of the E1 point-card, and
was collapsed — at the human's direction — with the numbered warm card into ONE element whose variants
are supplied as **data**, so the exploration mirrors production: in the real theme this is a single card
component filled with data, not a family of near-duplicate components. It is the one card the whole
starter-kit page uses — nine times across the three grids — differing only by data.

## Tokens and decisions it embodies

`variant-basis: in-box` — a system-consistent card, its variants expressed as data within convention.
Identical chrome to the original E1 `PointCard` (a `4px` bordered card, `outline-variant` border,
`shadow-sm`, `p-7`, `hover:-translate-y-1 hover:shadow-md` on the `250ms` `ease-out` token), Bitter `lg`
title, Manrope `sm` body in `on-surface-variant`. Two things are **data**, not separate components:

- **Fill.** The card reads `--sek-card-surface` (defaulting to the light `surface`); the composing band
  supplies it via a `[--sek-card-surface:...]` utility — the light `surface` for cards on a tinted band,
  `surface-variant` for cards on the light band. This is the load-bearing abstraction decision: making
  the fill a cascading CSS custom property keeps the whole thing inside the **static subset** (no
  props, no `{expr}`, no `class:list`) — every class stays a complete literal string and the built HTML
  is fully static and deterministic — while still modelling the "one component filled with data"
  production reality.
- **Badge.** An optional `badge` slot renders a numbered/marker chip at the top (present for the numbered
  install-steps grid and home's mechanism cards, absent for the plain grids). Absent, it renders nothing.
- **Link.** An optional `link` slot at the foot (present for home's mechanism cards, absent for the
  starter-kit grids). Added during the point-card → card migration so the one card serves home's linked
  mechanism cards too.

**Grid-agnostic, alignment lives on the grid.** The card has two direct groups — badge+title, and
body+link — but carries *no* subgrid classes itself. In a plain grid (home's 2-up mechanism grid) the two
groups stack and cards stretch to equal height per row (home's original behaviour); in the `CardGrid`
3-up base, `CardGrid`'s own CSS makes each card a subgrid so title and body bands align. Moving the
subgrid mechanics onto `CardGrid` is what lets this one card serve both grids unchanged. Budget:
`color-strategy` restrained (neutral surfaces; the fill is a neutral either way), `typographic-expression`
/ `depth-materiality` considered, `motion` restrained (hover only — any staggered reveal is applied by the
composing grid), `delight` restrained.

**Supersession note.** This unified `Card` is now the single card element across the target. It superseded
the interim `PointCardLight`, and home's former `PointCard` (`home-element-02`, now retired) was migrated
onto it — home's `MechanismGrid` composes this `Card` (warm fill supplied as data), and the home
mechanism-grid section pin (`home-section-04`) now references this element. `home-element-02` was deleted
as part of the migration.

## Interactivity carried forward

None. `interactivity-flags` is empty — a static card with a CSS hover transition, no client JS.

## Provenance

- **`.context/brand/subjects/wp-component-editor/system/tokens.json`** — the `--sek-*` surface, outline,
  radius, and type tokens the card is built from, and the surface families the fill data draws from.
- **`.context/brand/subjects/wp-component-editor/system/rules.json`** — the `section-card` rule (border
  plus 4px grouping, no shadow-heavy elevation) the card chrome honours.
- **`.context/frontend/subjects/wp-component-editor/design-contract.md`** — the compiled craft floor and
  radius grid the card conforms to.
- **`.context/frontend/subjects/wp-component-editor/targets/website/section-families.md`** — the E1
  point-card family this unifies.
- **`.context/frontend/subjects/wp-component-editor/targets/website/pages/starter-kit/content-hierarchy.md`**
  — the grid content the card carries on the starter-kit page.
