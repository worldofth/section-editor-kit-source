# Task Creation Result — ds-9.5-7

## Task overview

ds-9.5-7 replaces the `index.mdx` stub ("Real content is authored in later docs-site
tasks") with a real docs-home landing page: a hero with an install CTA, the seven-part
spine, and the dev/editor fork entry points. It is the orientation surface a reader hits
first — routing them into the IA the earlier phases built. The gap it fills: the docs
site has had a placeholder home since scaffolding, so the site's front door is empty.

## Template catalogue patterns referenced

Backbone: `generator/general.md` as a Starlight landing-page authoring brief. Two
disciplines are load-bearing: `verify-framework-specifics-against-installed-source` for
the splash/hero + Card/CardGrid/LinkCard component API (verified against installed
`@astrojs/starlight` source, not memory), and `spec-assumption-verification` for the
routes — every linked slug is verified against the live sidebar config so the page links
only to pages that exist. The evaluator uses the Isolated Sub-Package Profile plus a
link-resolution and content-presence check.

## Validations rationale

`validations: [docs-build]`. `docs-build` compiles the MDX, validates the component
props and the hero block, and fails on a broken internal link — the right and sufficient
gate for a single authored page (root tokens N/A). No `browser` gate: the page is
static and docs-build plus the link-resolution audit cover it; a render road-test would
be disproportionate for one orientation page.

## Prompt design choices

The prompt pins the page's identity hard — a docs-home orientation surface, NOT
marketing — because the spec's Out-of-scope list names a docs landing page and the risk
is drifting into website-style marketing copy; the generator is told to keep it
orienting and to record the spec-vs-phase-9.5 supersession as a finding. It sources the
seven-part spine and every route from `astro.config.mjs` (the authoritative sidebar) so
the links resolve, and verifies the Starlight splash/Card API against installed source.
Context is declined (empty `context[]`) — index.mdx, the config, the component source,
and destination pages are read live.

## Concerns and risks

- Register drift (marketing vs orientation) is the main quality risk; the prompt and
  evaluator both pin the orientation register and product-tier-label-only premium
  mentions.
- Starlight splash/hero frontmatter and Card props vary by version; the verify-against-
  installed-source discipline plus docs-build catch a version mismatch.
- The page links into pages authored/edited by other phase-9.5 tasks (e.g. the CLI
  pages, getting-started); links target routes (stable slugs), not content, so ordering
  is not a hard dependency — but the generator confirms each route resolves.
