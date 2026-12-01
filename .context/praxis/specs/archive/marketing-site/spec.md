# Feature: Marketing Site (SEK brochureware on Astro)

## Problem Statement

Section Editor Kit has a documentation site and a design playground, but no marketing
website. The design work exists — a decomposed Astro component library and five composed
pages (Home, Starter kit, How it works, Compare, Article) — but it was authored inside the
playground's deliberately constrained "static subset": plain `class=""`, no `client:*`
islands, no `{expr}`, fonts pulled via a Google Fonts `@import`, and CSS-only checkbox-hack
interactions, all so the design gate could capture deterministic screenshots. That subset
is correct for a design source and wrong for a deployable product.

This spec is a translation, not a port. It stands up a new standalone Astro brochureware
site at `./marketing-site`, built the way `docs-site` was built (its own project, its own
tests, its own nested git repo), and does the real work of turning the quick-and-dirty
design into a shippable site: a shared layout, self-hosted fonts, hardened and accessible
interactivity, brand-conformant copy, a legal/policy layer, and a first-party starter-kit
download. The playground is a disposable source we pull from once and leave untouched; it
is not a source of truth to keep in sync.

The site is brochureware: it captures no emails, has no forms, needs no server runtime, and
links out for everything except one download. Its primary conversion is the first-party
starter-kit ZIP, whose install is the developer's install of the plugin. It ships
deploy-ready — the live wiring of PostHog, Cloudflare, and Netlify (accounts, DNS, keys) is
a follow-up spec; this spec builds the site so that follow-up is pure plumbing.

Consolidated research (seven passes, verified against source):
`.context/praxis/research/marketing-site-research.md`. Design work:
`.context/frontend/subjects/wp-component-editor/targets/website` and
`playground/src/pages/website`. The docs-site precedent: `./docs-site`.

## Epistemic Humility

### What We Know (HIGH confidence)

- The Astro production stack is research-settled: a single `BaseLayout.astro` with typed
  SEO props and canonical/OG URLs from `Astro.site`; self-hosted Bitter+Manrope via the
  Astro Fonts API (Fontsource provider); `astro:assets` `<Image>` at build with sharp and
  no Netlify adapter; `@astrojs/sitemap` + a static `robots.txt`; hand-made static OG
  images; the native `<dialog>.showModal()` lightbox; server-rendered `aria-current`
  active-route with zero JS; Tailwind v4 via `@tailwindcss/vite`. Pin `astro@^7.3.2`
  (docs-site's line), on which every one of these is stable.
- `docs-site` is the copyable standalone skeleton (package.json scripts, strict tsconfig,
  Vitest node env, `.gitignore`, the `__smoke__` + `__checks__/no-emdash` tests, the
  dependency-free lightbox integration). The `/frontend init` skill is the canonical source
  of the skeleton.
- The playground design decomposes to ~15 shared sections + 5 elements composing five
  pages; the canonical live variant of each page and the full per-component hardening
  backlog are enumerated in the research artefact.
- The copy is a validated first draft with concrete brand gates: no em dashes (U+2014), a
  ~19-term banned-word list, sentence-case headings, no italics-for-emphasis, exact
  proper-noun casing. The lead message is concern-unification, not data-loss; no
  manufactured social proof (pre-launch); category noun is "section editor for WordPress".
- The cookieless-PostHog path removes any consent-banner obligation; the policy layer is a
  Privacy Notice + a Terms/Legal notice + a footer identity line + a cookieless statement.
- Both starter-kit themes exist (`site/web/app/themes/starterkit` Sage,
  `site/web/app/themes/starterkit-classic` classic); no packaging script exists; the two
  package differently (Sage needs its build included, classic ships assets).

### What We're Assuming (MEDIUM confidence)

- Pre-building Sage's `public/build/` and shipping it yields a theme that renders on
  activation without a build step (research-supported; build-then-verify in a real WP
  install).
- The Astro Fonts API on the 7.x line behaves as documented; docs-site does not exercise
  it, so marketing-site is the first user in this repo.
- The widened banned-word Vitest gate will not over-trigger on legitimate copy; an
  allowlist (as docs-site's gate carries) may be needed.
- Internalizing tokens by copying `tokens.generated.css` into each site (rather than a
  build-time sync from the monorepo source) is the right call; it accepts possible drift if
  the monorepo tokens change later.
- Lifting the components once and re-deriving the drift-guard scaffolding (rather than
  copying `playground.css`/`determinism.css` verbatim) reproduces the design faithfully.

### What We Don't Know (Questions to resolve)

- Whether any page copy needs deeper rewriting than an editorial pass assumes (the lead-
  message and parallel-doors reshaping may touch structure, not just words).
- The eventual real domain and the real wp.org / freemium / docs URLs — all stay swappable
  placeholders behind one config surface until purchased/published.
- Whether the pre-built Sage kit is genuinely self-sufficient across PHP/WordPress versions
  a downloader might run (verified against the docker WP env, not exhaustively).

### How We'll Learn

- Each build phase carries a browser road-test via `agent-browser` against the built
  output.
- The copy gate (em-dash + banned-word) runs in CI from Phase 1 onward, so drift is caught
  continuously rather than at a final audit.
- Phase 6 unzips the kit and activates each theme in the docker WP install to confirm the
  pre-built Sage theme renders and the classic theme runs as-is.
- Phase 8's isolated-build check (`build` + `type-check` + `test` in a clean checkout)
  proves self-containment before the git extraction makes it irreversible.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Pre-built Sage `public/build/` renders on activation with build optional | Assumed (medium) | Confirmed | Phase 6 (ms-6-1) | Both themes activated in docker WP; Sage rendered from pre-built `public/build/` after manual Composer install (throwaway copy only, ZIP itself correctly excludes `vendor/`); classic rendered from committed assets; both asset URLs returned HTTP 200 and CSS content confirmed as real Tailwind build output (`/*! tailwindcss v4.3.3 ... */`). | Pre-built Sage `public/build/` (7 assets) renders on activation post-Composer; classic assets render as-is; both themes package lean with correct exclude-set (`node_modules`, `vendor`, `.env`, debug logs all absent from unzipped tree). |
| A2 | Astro Fonts API (7.x, Fontsource) self-hosts Bitter+Manrope cleanly | Assumed (medium) | Confirmed | Phase 1 (ms-1-3) | Built site emits three self-hosted `.woff2` files under `dist/_astro/fonts/` with zero Google Fonts requests (negative sweep: `rg 'fonts.googleapis.com\|fonts.gstatic.com' dist/` returns zero matches). Inline `<style>` blocks contain `@font-face` rules for each family/style; `:root` custom properties chain through `--sek-font-family-display`/`--sek-font-family-body` token overrides. Preload correctly scoped to hero-relevant `style: 'normal'` only (two `<link rel="preload">` tags emitted, Bitter italic absent). | The Fonts API (Fontsource provider on astro@7.3.5) self-hosts both typefaces cleanly end-to-end with no fallback dependency. Chain from API registration through CSS compilation confirmed. |
| A3 | Widened banned-word gate does not over-trigger legitimate copy | Assumed (medium) | Confirmed | Phase 3 (ms-3-2) | Generator performed an upstream `rg` sweep of all three new-page design sources against all 19 banned terms before authoring; reconciled every hit (all in header comments or the one `&mdash;` entity pair). Post-authoring sweep of the three new page files confirmed zero residue beyond the expected three file-discovery test assertions (one per new page). Evaluator confirmed zero new `BANNED_TERM_ALLOWLIST` entries were needed (vs. ms-2-4/ms-2-5's multiple allowlist entries), proving no over-trigger on Phase 3 content volume. One mechanical fix: `&mdash;` entity → ASCII ` - ` in how-it-works prose, following ms-2-5 precedent. | The widened gate (19 terms + em-dash) does not over-trigger on legitimate copy at the Phase 3 content volume; no allowlist expansion was required. Over-trigger risk was real (ms-2-4/ms-2-5 each needed allowlist entries) but controlled by pattern design; Phase 3 content passed cleanly, confirming the gate's structural soundness. Phase 4 (ms-4-1) full-site editorial sweep corroborated: gate held across all five pages and all shared components with zero new allowlist entries required, validating the gate's sustained structural soundness across the complete deployed content volume. |
| A4 | Copy-by-copy token internalization is right vs a sync step | Assumed (medium) | Confirmed | Phase 8 (ms-8-1, ms-8-2): isolated clones; terminal state set at the ms-8-review human gate (Decision 1 sign-off) | Phase 1 (ms-1-2): Generator created `marketing-site/src/styles/tokens.generated.css` via `cp`; evaluator confirmed byte-identical. Phase 8 (ms-8-1): docs-site's token and schema reads internalized as `cp` copies, both `diff`-empty against their canonical sources, `SCHEMA_LABEL` byte-unchanged so no `_generated/` fragment churned. Phase 8 (ms-8-2): Both nested repos built cleanly from fresh clones after extraction — docs-site's internalized token+schema, marketing-site's internalized token+committed ZIP — with zero re-sync calls and all build gates green (type-check 0 errors, builds complete, tests pass, ZIP hash match). Two `npm ci` paths (registry for both) and two `npm run build` commands (docs-site 32 pages, marketing-site 7 pages) both returned exit 0 with no fallback node_modules copies needed. ms-8-review independently re-ran both fresh-clone gate sets green and re-verified all three copies `diff`-empty against their sources (docs-site token + schema, marketing-site token). | **Confirmed** (ms-8-review human gate, Decision 1 sign-off), with silent copy drift accepted as a known limitation. Copy mechanism proves fidelity-safe and deployment-ready at scaled scope; copy-by-copy approach landed in both generators without hand-editing. Fresh-clone builds from extracted repos confirm both sites self-contained and independently buildable. The sources churn little (tokens last changed 2026-07-11, schema 2026-07-10). A refresh procedure (regenerate upstream with `npm run generate:tokens` / `npm run generate:schema`, re-copy with `cp`, then `npm run generate:field-reference` for the schema) is documented beside every copy's read (docs-site `skin.css` + `generate.mjs`; marketing-site `global.css` via ms-8-review L7) and in the monorepo `README.md` Nested Repos section. Accepted limitation: there is no automatic drift detector, so a copy goes stale silently until someone re-copies it after `generate:tokens` or `generate:schema`. An optional monorepo-side `check:site-copies` script that `diff`s the three copies is a possible follow-up and is not required for Confirmed. |
| A5 | Cookieless PostHog config truly stores/reads nothing on-device (no banner) | Assumed (medium) | Confirmed (code-side); closed-with-deferral (live key → follow-up.md) | Phase 5 (ms-5-1): intent; Phase 7 (ms-7-1): code-side confirmed; live-key dimension closed-with-deferral at ms-review-full (follow-up.md) | Privacy Notice authored + live code-side reconciliation + browser verification (dummy test key; real CDN-loaded PostHog library; no live project) | Privacy Notice documents the cookieless posture. Code-side reconciliation (Phase 7, ms-7-1): analytics module implements `cookieless_mode: 'always'` (PostHog's dedicated server-side rotating-salt feature, no client ID) + `persistence: 'memory'` belt-and-braces; verified at two layers — static guard + build-time dead-code elimination with no key, then live browser verification with test key shows zero cookies/localStorage/sessionStorage written and `get_distinct_id()` returns PostHog's own cookieless sentinel `"$posthog_cookieless"`. Code-side inert-without-key + cookieless-verified posture is confirmed. **Live key + runtime data wiring deferred to follow-up spec**: closed-with-deferral at ms-review-full. The live-key re-verification (zero cookies, localStorage and sessionStorage with the real key and the then-current CDN-loaded array.js, which the vendored snippet does not pin) is carried in follow-up.md. COORDINATION-NOTE (open): [ms-7-1] analytics-posture code-side cookieless config reconciled against Privacy Notice in ms-7-1; live key + runtime data wiring still owned by follow-up spec (deferred: live-key wiring requires account provisioning and cross-infrastructure coordination, outside ms-7-1 scope). |
| A6 | Kit is knowingly non-functional until wp.org is live (accepted) | Confirmed (maker) | Confirmed | Spec authoring | Maker decision | Accepted |

## Implementation Phases

Planning complete: see `project-plan.md` (21 tasks, ~56hr). The Plan column reads `planned`
once a phase's tasks are broken down there.

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Self-contained skeleton | Scaffold `marketing-site/` as a standalone Astro 7 project mirroring docs-site (from `/frontend init` conventions): package.json scripts (`build`/`dev`/`preview`/`test`/`type-check`), strict tsconfig, Vitest node env, `.gitignore`, `astro.config.mjs`. Internalize the design tokens (copy `tokens.generated.css` into the tree, repoint the import) so a lone checkout builds. Tailwind v4 global layer with the `@theme` token→utility map. Self-host Bitter+Manrope via the Fonts API. `BaseLayout.astro` with typed SEO props + canonical/OG from `Astro.site`. One external-URL config module (domain, docs, wp.org, freemium — all env-driven placeholders in one place). Inherit `__smoke__` + the no-emdash gate, widening the banned-term set to the full brand list with an allowlist. (general TS/astro-config; lightweight eval) | pending | - | planned |
| 2 | Component lift + hardening | Re-derive the ~15 sections + 5 elements from the playground (not the drift-guard scaffolding). Harden the static subset: one shared accessible `<dialog>` lightbox replacing both checkbox hacks; mobile-nav a11y + server-rendered `aria-current` active-route in `SiteHeader`; per-component `prefers-reduced-motion` (drop `determinism.css`); product screenshots via `astro:assets`; icon sprite build; thread every `href="#"`/image placeholder through the config module. (astro/general component work; full + browser eval) | pending | 1 | planned |
| 3 | Page assembly + routing | Compose Home, Starter kit, How it works, Compare from the hardened library on real routes, plus each page's inline page-owned parts (heroes). Wire nav, footer links, and CTAs to the config URLs. Build the Article route/template AND the article-referencing surfaces (Home `ArticlesTeaser`, How-it-works article links) but keep them hidden/unlinked at launch, ready for a later content spec. (astro; full + browser eval) | pending | 2 | planned |
| 4 | Copy conformance + editorial | Drive the automated gate green, then a human editorial pass against `voice.yaml`/`messaging-hierarchy-v1.md`: lead with concern-unification (not data-loss), parallel-doors CTAs, sentence case, italics→weight, category noun "section editor", strip any manufactured social proof. (content-authoring; lightweight eval) | pending | 3 | planned |
| 5 | Legal / policy layer | Privacy Notice + Terms/Legal notice pages on `BaseLayout`; footer identity + contact line; cookieless-analytics statement; external-link disclaimer; download license stated as MIT (kit) with the GPL-for-plugin distinction noted. Flag the license/no-warranty clauses for human legal review. (content-authoring; lightweight eval) | pending | 3 | planned |
| 6 | Starter-kit ZIP subsystem | Greenfield `git ls-files`-driven packaging script: per-theme copy, exclude `node_modules`/`vendor`/`.git`/logs/`.env`; pre-build Sage `public/build/` and include it; classic ships its committed assets. Fresh top-level README (Sage-vs-classic choice, per-theme install steps, the manual wp.org plugin prerequisite via the placeholder URL, demo-importer pointer). Emit one lean two-theme zip to the site's download path; wire the starter-kit Download CTA to it; regenerate on build. Unzip-and-activate both themes in the docker WP install to verify. (general script + content; full eval) | pending | 1, 3 | planned |
| 7 | Instrumentation + deploy-readiness | PostHog event hooks behind the config surface (page-view, kit download, outbound wp.org click) that no-op without a key; hand-made static OG images per page; `@astrojs/sitemap` + `robots.txt`; `netlify.toml`. Deploy-ready, no accounts wired. (astro-config; lightweight eval) | pending | 3, 6 | planned |
| 8 | Repo extraction | Make docs-site self-contained (internalize its monorepo-root token import, mirroring Phase 1), then extract both: `git rm -r --cached docs-site marketing-site`, add both to the root `.gitignore`, `git init` + initial commit inside each (clean-slate history), and verify each `build`/`type-check`/`test` in an isolated checkout. (process/git; orchestrator owns all commits) | pending | 1, 7 | planned |

## Requirements

The site ships five designed pages plus a legal layer. Home, Starter kit, How it works, and
Compare are fully live at launch. The Article route and every article-referencing surface
(the Home articles teaser, the How-it-works article links) are built and hardened but
hidden/unlinked, so a later content spec un-hides them once the first article is written.
Legal adds a Privacy Notice and a Terms/Legal notice, plus a footer identity+contact line.

The site is static and links out. It hosts exactly one download — the starter-kit ZIP —
and hosts no plugin files; wp.org and freemium are outbound links. Every external URL (the
unbought domain, the docs subdomain, wp.org, freemium) resolves through one env-driven
config module so the eventual swaps are single edits; nothing hardcodes a URL.

Interactivity is limited to what the design needs, implemented natively: an accessible
screenshot lightbox (`<dialog>.showModal()`), a hardened mobile nav, and server-rendered
active-route highlighting. No UI framework, no `client:*` islands, no jQuery. All motion is
gated behind `prefers-reduced-motion` per component; the playground's `determinism.css`
capture artefact is not carried over.

Copy is brand-conformant: it passes the automated em-dash and banned-word gates and an
editorial pass that leads with concern-unification, uses the parallel-doors CTA model,
carries no manufactured social proof, and uses "section editor for WordPress" as the
category noun.

Analytics and deploy artefacts are present but inert: PostHog event hooks are config-gated
and no-op without a key; OG images, sitemap, robots, and `netlify.toml` are in place. No
live account wiring happens in this spec.

Both `docs-site` and `marketing-site` end the spec as self-contained, independent nested
git repos (gitignored by the monorepo) that build in isolation.

## Architecture Overview

The site is a standalone Astro static project, a sibling of `docs-site`, scaffolded from the
`/frontend init` conventions and mirroring docs-site's project shape (scripts, strict
tsconfig, Vitest node env, the inherited `__smoke__` + no-emdash/banned-word gate, the
dependency-free lightbox integration). It is not part of the monorepo's build; it has its
own `package.json` and, by the end, its own git repo.

The single most load-bearing architectural decision is self-containment. docs-site's brand
skin imports its design tokens from the monorepo root, which works only because the working
tree contains the monorepo and would break a standalone Netlify checkout. Both sites must
internalize their token import (a copied `tokens.generated.css` inside the tree) before
extraction; this is why the self-contained skeleton is Phase 1 and the extraction that
depends on it is Phase 8.

Rendering is a shared `BaseLayout.astro` owning the page shell and `<head>` (SEO, fonts,
global CSS), with pages composing hardened section/element components between its slots.
Design tokens reach components as `--sek-*` custom properties through the global Tailwind v4
layer; fonts are self-hosted via the Astro Fonts API and wired into those tokens. All
absolute URLs derive from a single `Astro.site` value read from an env var, so the
placeholder domain swaps in one place.

Interactivity is native and minimal: a single `<dialog>`-based lightbox component, a
hardened pure-CSS-plus-progressive-enhancement mobile nav, and server-rendered
`aria-current` active-route state. The starter-kit ZIP is a build artefact produced by a
greenfield packaging script driven off `git ls-files` per theme, emitted into the site's
static output and served for download; it bundles both themes lean (no `node_modules` /
`vendor`), with Sage pre-built for run-on-activation and classic shipping its committed
assets, plus a README carrying the manual wp.org plugin prerequisite.

This site consumes no WordPress section data and defines no section-scoped feature, so the
`reconcileFields` recursive-descent contract does not apply. The only WordPress artefacts it
touches are the two starter-kit themes, which it packages as opaque file trees (via
`git ls-files`), not by walking any section/field config.

## Data Models

The site has no runtime data model; it is static pages. Two build-time artefacts are worth
naming. First, the external-URL config module — a single record of named placeholder URLs
(`siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl`) sourced from env with placeholder
defaults, consumed by the layout (canonical/OG), the nav/footer/CTAs, the sitemap, and the
robots reference. Second, the starter-kit ZIP — a single generated download bundling the
two theme trees; its manifest of included/excluded paths is derived per theme from
`git ls-files` at build time (not a hand-maintained list), plus the pre-built Sage
`public/build/` and a generated top-level README. Neither artefact is per-page; each is a
single site-root-level artefact spanning the whole build.

## Testing Strategy

Type-checking via `astro check` and linting run on every phase. The inherited Vitest suite
carries the `__smoke__` non-empty guard and the `__checks__` gate (em-dash by U+2014
Unicode escape, plus the widened banned-word set with an allowlist) over all site content —
this is the brand-conformance regression net and runs in CI from Phase 1.

User-facing behaviour is validated with `agent-browser` against the built output (never the
`.astro` source, which is inert until `astro build`): the lightbox dialog (open, focus
trap, Escape, backdrop, focus restore), the mobile nav (open/close, keyboard, active-route
`aria-current`), reduced-motion behaviour (capture with `set media reduced-motion` first),
and per-page visual checks. Screenshots use absolute output paths.

The starter-kit ZIP is validated end-to-end in Phase 6: build the zip, unzip it, and
activate each theme in the docker WP install — the classic theme must render as-is, the
Sage theme must render on activation from its pre-built assets, and the README's manual
plugin-install steps are followed to confirm they are accurate (the site itself is knowingly
non-functional end-to-end until wp.org is live, which is accepted).

Phase 8 runs `build` + `type-check` + `test` in an isolated checkout of each extracted repo
to prove self-containment before extraction is irreversible.

## Acceptance Criteria

- `marketing-site` builds standalone (`npm run build`) with no reference outside its own
  tree; `type-check` and the Vitest gate pass.
- Home, Starter kit, How it works, and Compare render on real routes with the design faithfully
  reproduced; the Article route and all article-referencing surfaces exist but are
  hidden/unlinked.
- The lightbox, mobile nav, and active-route highlighting work and are accessible; all
  motion respects `prefers-reduced-motion`; `determinism.css` is absent.
- Fonts are self-hosted (no Google request); every absolute URL derives from the single
  `Astro.site`/config surface; sitemap, robots, and per-page OG images are present.
- Copy passes the em-dash and banned-word gates and the editorial pass; no manufactured
  social proof; category noun is "section editor for WordPress".
- The Privacy Notice and Terms/Legal notice pages exist, the footer carries maker identity +
  contact, the cookieless statement is present, and the kit download license reads MIT.
- The starter-kit ZIP builds lean (no `node_modules`/`vendor`), bundles both themes with
  Sage pre-built, carries the README with the manual wp.org prerequisite, and is wired to
  the starter-kit Download CTA; both themes verified in a real WP install.
- PostHog hooks are present and no-op without a key; `netlify.toml` is present; no live
  account wiring.
- `docs-site` and `marketing-site` are self-contained nested git repos gitignored by the
  monorepo, each building in isolation.

## Review Triggers

- After Phase 1 (reality-test the skeleton, fonts, and token internalization before the
  bulk of the build depends on them).
- After Phase 3 (the site is assembled — reality-test the lift/hardening and the hidden-
  article approach).
- Before Phase 8 (extraction is irreversible — confirm self-containment).
- When 3+ tasks deviate from plan.
- User request.
