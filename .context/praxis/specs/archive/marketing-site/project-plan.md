# Implementation Plan: Marketing Site

**Spec**: `.context/praxis/specs/marketing-site/spec.md`
**Created**: 2026-09-30
**Complexity**: ~56hr across 21 tasks in 8 phases

## Approach

We build `marketing-site/` as a standalone static Astro project, a sibling of `docs-site/`,
and translate the playground design into it once (lift-and-supersede; the playground stays
live and untouched). The project mirrors docs-site's proven standalone shape and inherits
its brand-conformance test gate; it diverges from docs-site by adding real self-hosted
fonts and from the playground by dropping the design-gate scaffolding (`determinism.css`,
the static-subset fence).

We're structuring the work self-containment-first because the single biggest deploy risk is
docs-site's cross-tree token import (`docs-site/src/styles/skin.css` imports
`../../../src/styles/tokens.generated.css` from the monorepo root), which would break any
standalone Netlify checkout. Phase 1 makes marketing-site self-contained from the start, and
Phase 8 (the irreversible git extraction) is explicitly gated on both sites building in
isolation. Everything the research settled about the Astro stack — Fonts API, `astro:assets`,
`<dialog>` lightbox, server-rendered `aria-current`, `@astrojs/sitemap`, hand-made OG stills,
no Netlify adapter, no `client:*` — is applied as the substrate.

We sequence: skeleton (1) → components (2) → pages (3) → copy (4) and legal (5) in parallel-
eligible-but-run-sequential order → the ZIP subsystem (6) → deploy-readiness hooks (7) →
repo extraction last (8), so the whole build happens in-tree under normal praxis git tracking
and the two sites only become nested repos at the very end.

### Alternatives Considered

- **Port the playground project in place / share its components**: Rejected. The playground
  is a design-gate artefact (static subset, `determinism.css`, Google-font `@import`, drift-
  guard mirrors of `/frontend init`); its constraints are wrong for production and the maker
  chose lift-and-supersede with no sync obligation.
- **Scaffold from `/frontend init` as the primary skeleton**: Rejected as primary. That
  skill scaffolds a *design playground* (screenshot-determinism oriented), not a deployable
  site. docs-site is the correct skeleton reference; we borrow only init's token/Tailwind-v4
  layering idiom.
- **Bundle the SEK plugin into the kit / add a `Requires Plugins:` header now**: Rejected for
  this spec (maker decision). The kit README documents a manual wp.org plugin download via a
  placeholder URL; the kit is knowingly non-functional until wp.org is live. A later spec
  (`plugin-directory-submission`) closes this.
- **Build-time OG image generation (`astro-og-canvas`/satori)**: Rejected. Adds fragile
  wasm/native CI deps for ~5-8 pages; hand-made static PNGs suffice.
- **Preserve git history via `git subtree split` on extraction**: Rejected (maker decision).
  Clean `git init` histories are simpler; the monorepo retains prior history.

## Implementation Phases

### Phase 1: Self-contained skeleton

**Goal**: A deployable, self-contained, gated empty Astro shell mirroring docs-site.
**Complexity**: 9hr
**Dependencies**: None

**Tasks**:

1. **ms-1-1**: Scaffold the standalone Astro project shell.
   - Files: `marketing-site/package.json`, `marketing-site/tsconfig.json`,
     `marketing-site/vitest.config.ts`, `marketing-site/.gitignore`,
     `marketing-site/astro.config.mjs`, `marketing-site/src/` tree.
   - Pattern: Mirror `docs-site/package.json` scripts (`build`/`dev`/`preview`/`test`=
     `vitest run`/`type-check`=`astro check`); `docs-site/tsconfig.json` (`{ "extends":
     "astro/tsconfigs/strict" }`); `docs-site/vitest.config.ts` (node env);
     `docs-site/.gitignore` (10-line standard). Pin `astro` to docs-site's `^7.3.2` line
     (NOT the root's 6.4.8); add `@astrojs/sitemap` and `@tailwindcss/vite`.
   - Validation: `cd marketing-site && npm install && npm run build && npm run type-check`
   - Generator template: `general.md` -- project scaffolding / config files, no JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `docs-site/package.json` -- script + dependency convention to mirror
     - `docs-site/astro.config.mjs` -- integration-ordering + config pattern
     - `docs-site/tsconfig.json`, `docs-site/vitest.config.ts`, `docs-site/.gitignore` -- verbatim skeleton
     - `.context/praxis/research/marketing-site-research.md` -- §6 skeleton, §7 stack

2. **ms-1-2**: Internalize design tokens + Tailwind v4 global layer.
   - Files: `marketing-site/src/styles/tokens.generated.css` (copied), `marketing-site/src/styles/global.css`.
   - Pattern: Copy `src/styles/tokens.generated.css` into the site tree and import it locally
     (do NOT reach into the monorepo root as `docs-site/src/styles/skin.css` currently does).
     Build `global.css` layering `@import "tailwindcss"` + the local tokens + a `@theme` map
     exposing `--sek-*` as utilities, mirroring `playground/playground.css` MINUS
     `determinism.css` and MINUS any `.sek-editor`/`.sek-admin` scoping.
   - Validation: `cd marketing-site && npm run build` (tokens resolve; utilities compile)
   - Generator template: `general.md` -- CSS/config, no JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `playground/playground.css` -- the token+Tailwind layering to reproduce (drop determinism)
     - `src/styles/tokens.generated.css` -- the canonical token source to copy
     - `docs-site/src/styles/skin.css` -- shows the cross-tree import to AVOID

3. **ms-1-3**: Self-host Bitter + Manrope via the Astro Fonts API.
   - Files: `marketing-site/astro.config.mjs` (`fonts:` block), `marketing-site/src/layouts/BaseLayout.astro` (`<Font>` tags), `marketing-site/src/styles/global.css` (wire `cssVariable`s into `--sek-font-family-*`).
   - Pattern: Fonts API with `fontProviders.fontsource()`, variable Bitter + Manrope
     (`weights: ['400 700']`), `preload` the hero faces only. Point the `--sek-font-family-display`/`-body` tokens at the API `cssVariable`s.
   - Validation: `cd marketing-site && npm run build`; confirm built HTML self-hosts fonts (no `fonts.googleapis.com` request) via grep of `dist/`.
   - Generator template: `general.md` -- astro config + CSS.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/marketing-site-research.md` -- §7 Fonts API specifics
     - `src/styles/tokens.generated.css` -- the `--sek-font-family-*` tokens to wire
   - Gotcha: first Fonts-API user in the repo; verify the built output actually self-hosts (A2). If the 7.x API differs from docs, fall back to `@fontsource-variable/*` packages.

4. **ms-1-4**: BaseLayout + external-URL config module.
   - Files: `marketing-site/src/layouts/BaseLayout.astro`, `marketing-site/src/config/urls.ts` (or `.mjs`).
   - Pattern: `BaseLayout` owns the shell + `<head>` (typed `Astro.props`: `title`/`description`/`ogImage`/`noindex`; canonical + OG from `Astro.site`; `<slot name="head">` + default `<slot>`). `urls.ts` reads `siteUrl`/`docsUrl`/`wpOrgUrl`/`freemiumUrl` from `import.meta.env` with placeholder defaults; `astro.config.mjs` `site` reads `SITE_URL` env with a placeholder.
   - Validation: `cd marketing-site && npm run type-check && npm run build`
   - Generator template: `general.md` -- astro layout + TS config module.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/marketing-site-research.md` -- §7 layout + single-swap-point
     - `docs-site/astro.config.mjs` -- `site`/config pattern

5. **ms-1-5**: Inherit the brand-conformance test gate (smoke + em-dash + widened banned-word).
   - Files: `marketing-site/src/lib/__smoke__/smoke.test.ts`, `marketing-site/src/lib/__checks__/no-emdash.test.ts`.
   - Pattern: Copy `docs-site/src/lib/__smoke__/smoke.test.ts` verbatim (rename describe) and
     `docs-site/src/lib/__checks__/no-emdash.test.ts` with the content root repointed to
     marketing-site's content/pages dir. Keep the U+2014-by-escape em-dash gate identical.
     WIDEN the banned-term set from docs-site's 4 terms to the full brand list in
     `.context/brand/subjects/wp-component-editor/system/voice.yaml` (~19 terms + unearned-
     trust bans), with a per-(file,line,term) allowlist for legitimate hits.
   - Validation: `cd marketing-site && npm run test`
   - Generator template: `general.md` -- TS test files, node env, no JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `docs-site/src/lib/__checks__/no-emdash.test.ts` -- the gate mechanism to inherit + widen
     - `docs-site/src/lib/__smoke__/smoke.test.ts` -- verbatim smoke test
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` -- the full banned-word list to reconcile into the gate

**Gotchas**:
- Astro version: pin `^7.3.2` (docs-site), NOT the root `package.json`'s `astro 6.4.8` (that
  is the playground's). Mixing would drift the Fonts-API surface.
- Do not copy `determinism.css` or the static-subset fence; those are design-gate artefacts.

### Phase 2: Component lift + hardening

**Goal**: The ~15 sections + 5 elements lifted into marketing-site and hardened out of the static subset.
**Complexity**: 15hr
**Dependencies**: Phase 1

**Tasks**:

1. **ms-2-1**: Lift the 5 elements + wire the icon sprite.
   - Files: `marketing-site/src/components/elements/{Button,Card,ContentCard,ArrowLink,Icon}.astro`, icon sprite build wiring.
   - Pattern: Re-derive from `playground/src/components/elements/*.astro` (keep the sanctioned
     `{expr}` in `ArrowLink`/`Icon`). Build the sprite via the `scripts/build-icons.mjs`
     approach (12 icons, manifest at `playground/src/icons/manifest.json`); emit
     `marketing-site/public/icons/sprite.svg`.
   - Validation: `cd marketing-site && npm run type-check && npm run build`
   - Generator template: `general.md` -- astro components, no React/JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `playground/src/components/elements/Button.astro`, `.../ArrowLink.astro`, `.../Icon.astro`, `.../Card.astro`, `.../ContentCard.astro` -- source components
     - `scripts/build-icons.mjs` -- sprite build pattern
     - `playground/src/icons/manifest.json` -- icon name set

2. **ms-2-2**: Lift the shared "simple" sections + the site-wide vertical rhythm.
   - Files: `marketing-site/src/components/sections/{Footer,CtaBand,ConvertBand,ProseBand,ProseCardDark,CardGrid,MechanismGrid,ArticlesTeaser}.astro` + the vertical-rhythm stylesheet.
   - Pattern: Re-derive from the matching `playground/src/components/sections/*.astro`. Move
     the site-wide vertical-rhythm `is:global` block out of `SiteHeader` into a shared global
     (or keep in header per source, decided at authoring). Port each component's own
     `prefers-reduced-motion` block; drop determinism.
   - Validation: `cd marketing-site && npm run type-check && npm run build`
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - the eight `playground/src/components/sections/*.astro` source files named above
     - `.context/praxis/research/marketing-site-research.md` -- §8 catalogue + motion note

3. **ms-2-3**: Lift + harden `SiteHeader` (mobile nav + active-route).
   - Files: `marketing-site/src/components/sections/SiteHeader.astro`.
   - Pattern: Re-derive from `playground/src/components/sections/SiteHeader.astro`; keep the
     pure-CSS mobile disclosure but add the production visible-focus treatment and unmask the
     reduced-motion collapse. Replace the static active-route underline stand-in with server-
     rendered `aria-current="page"` computed from `Astro.url.pathname`.
   - Validation: `cd marketing-site && npm run build && npm run preview`, then agent-browser
     road-test: mobile nav open/close + keyboard, `aria-current` on the current route,
     reduced-motion (capture with `set media reduced-motion` first).
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `playground/src/components/sections/SiteHeader.astro` -- source + its annotated backlog
     - `.context/praxis/research/marketing-site-research.md` -- §7 active-route, §8 SiteHeader backlog

4. **ms-2-4**: Shared accessible `<dialog>` lightbox.
   - Files: `marketing-site/src/components/Lightbox.astro` (+ its vanilla `<script>`).
   - Pattern: Native `<dialog>.showModal()` (free focus-trap/Escape/`::backdrop`/focus-restore),
     triggers are real `<button>`s carrying `data-full`/`data-alt`. Structural pattern from
     `docs-site/src/lib/lightbox/lightbox.client.js` (delegated clicks, aria-modal, Escape,
     focus restore) but as a component + native dialog rather than an injected overlay.
     Replaces the checkbox hacks in the home hero and `ProductShowcase`/`LivePreview`.
   - Validation: `cd marketing-site && npm run build && npm run preview`, agent-browser: open,
     focus-trap, Escape, backdrop-close, focus-restore.
   - Generator template: `general.md` -- astro component + vanilla TS, no framework.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `docs-site/src/lib/lightbox/lightbox.client.js` -- accessible-lightbox reference
     - `docs-site/src/lib/lightbox/integration.mjs` -- injection pattern (for comparison)
     - `.context/praxis/research/marketing-site-research.md` -- §7 dialog pattern

5. **ms-2-5**: Lift the signature + media sections; convert screenshots to `astro:assets`; port motion.
   - Files: `marketing-site/src/components/sections/{ProductShowcase,LivePreview,StarterKitHero,MechanismSpine,CompareMatrix,ArticleHero,ArticleReadingBody}.astro`, `marketing-site/src/assets/screenshots/*`.
   - Pattern: Re-derive from the matching playground sources; replace `<img src="/screenshots/..">`
     absolute paths with imported `astro:assets` `<Image>` (screenshots from
     `playground/public/screenshots/`); wire the lightbox component into `ProductShowcase`/`LivePreview`;
     port each component's own `prefers-reduced-motion`.
   - Validation: `cd marketing-site && npm run type-check && npm run build`; agent-browser spot-check of one media section.
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - the seven `playground/src/components/sections/*.astro` sources named above
     - `playground/public/screenshots/` -- the final PNGs to import
     - `.context/praxis/research/marketing-site-research.md` -- §7 images, §8 motion/assets

**Gotchas**:
- `astro build` output is what the browser runs; a `.astro` source edit is inert until
  rebuild. Road-test against `npm run preview` of the built `dist/`, not the source.
- Screenshots move from `public/` (absolute path) to `src/assets/` (imported) for optimization;
  update every reference.

### Phase 3: Page assembly + routing

**Goal**: Home, Starter kit, How it works, Compare live on real routes; Article + article-referencing surfaces built but hidden.
**Complexity**: 9hr
**Dependencies**: Phase 2

**Tasks**:

1. **ms-3-1**: Assemble Home at `/`.
   - Files: `marketing-site/src/pages/index.astro`.
   - Pattern: Compose from `playground/src/pages/website/pages/home/designs/design-c.astro`
     under `BaseLayout`; port the inline asymmetric hero + inline entrance motion; wire the
     hero screenshot to the `Lightbox` component. Build the `ArticlesTeaser` into the page but
     hide it (see ms-3-3).
   - Validation: `cd marketing-site && npm run build && npm run preview`; agent-browser visual check of `/`.
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `playground/src/pages/website/pages/home/designs/design-c.astro` -- the composition to reproduce
     - `.context/frontend/subjects/wp-component-editor/targets/website/pages/home/SESSION-NOTES.md` -- home design intent

2. **ms-3-2**: Assemble Starter kit, How it works, Compare.
   - Files: `marketing-site/src/pages/starter-kit.astro`, `.../how-it-works.astro`, `.../compare.astro`.
   - Pattern: Compose each from its canonical playground variant
     (`starter-kit/designs/variant-c.astro`, `how-it-works/designs/variant-c.astro`,
     `compare/designs/variant-b.astro`) under `BaseLayout`; port inline page-owned parts.
   - Validation: `cd marketing-site && npm run build && npm run preview`; agent-browser visual check of each route.
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `playground/src/pages/website/pages/starter-kit/designs/variant-c.astro`
     - `playground/src/pages/website/pages/how-it-works/designs/variant-c.astro`
     - `playground/src/pages/website/pages/compare/designs/variant-b.astro`

3. **ms-3-3**: Build the Article route + hide article surfaces + wire external-URL CTAs/nav/footer.
   - Files: `marketing-site/src/pages/article.astro` (or a routed template), edits across the header/footer/CTA components and the four pages.
   - Pattern: Build the Article template from
     `playground/src/pages/website/pages/article/designs/variant-c.astro` but keep the route
     unlinked and the Home `ArticlesTeaser` + How-it-works article links hidden (a single
     `SHOW_ARTICLES = false` flag in `src/config/` gating render, so the later content spec
     flips one constant). Thread every `href` (nav, footer, CTAs, Compare/Home outbound doors)
     through `src/config/urls.ts` — no hardcoded external URLs anywhere.
   - Validation: `cd marketing-site && npm run build`; grep `dist/` and `src/` for hardcoded
     external hosts (must be zero outside `urls.ts`); agent-browser confirm article surfaces absent.
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `playground/src/pages/website/pages/article/designs/variant-c.astro` -- article template
     - `marketing-site/src/config/urls.ts` -- the URL surface to thread (from ms-1-4)

**Gotchas**:
- The article-hide mechanism must be a single toggle the content spec flips, not scattered
  comments — otherwise un-hiding later is a hunt.

### Phase 4: Copy conformance + editorial

**Goal**: All copy passes the automated gate and an editorial pass against the brand system.
**Complexity**: 4hr
**Dependencies**: Phase 3

**Tasks**:

1. **ms-4-1**: Brand-conformance editorial pass across all pages.
   - Files: copy edits across `marketing-site/src/pages/*.astro` and `src/components/**`.
   - Pattern: Drive the ms-1-5 gate green (em-dash + banned-word). Then the editorial pass
     against `voice.yaml`/`messaging-hierarchy-v1.md`: lead with concern-unification (NOT
     data-loss), parallel-doors CTAs, sentence-case headings, italics→weight, exact proper-
     noun casing, category noun "section editor for WordPress", and remove any manufactured
     social proof (pre-launch).
   - Validation: `cd marketing-site && npm run test` (gate green) + a documented editorial checklist pass.
   - Generator template: `general.md` (Content-Authoring Adaptation: empty `context[]` +
     runtime-read list) -- editing assembled content for brand conformance.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` -- voice + banned words + mechanics
     - `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` -- greppable hard rules
     - `.context/brand/subjects/wp-component-editor/sessions/messaging-hierarchy-v1.md` -- lead message + parallel doors
     - `.context/praxis/research/marketing-site-research.md` -- §2 revisions, §3 conversion intent
   - Notes: candidate for a co-authoring pipeline given brand sensitivity — flag to the human at create-tasks.

### Phase 5: Legal / policy layer

**Goal**: Privacy Notice + Terms/Legal notice pages, footer identity, cookieless statement.
**Complexity**: 4hr
**Dependencies**: Phase 3

**Tasks**:

1. **ms-5-1**: Author the legal/policy pages + footer identity.
   - Files: `marketing-site/src/pages/privacy.astro`, `.../terms.astro`, edits to `Footer.astro`.
   - Pattern: Under `BaseLayout`. Privacy Notice (PostHog/Netlify/Cloudflare as processors,
     legitimate-interests basis, retention, ICO rights, cookieless statement folded in); Terms/
     Legal notice (MIT starter-kit download license, no-warranty, external-link disclaimer, and
     the maker identity + contact — the UK e-commerce disclosure); Footer carries the identity+
     contact line and links to both pages.
   - Validation: `cd marketing-site && npm run test` (em-dash/banned gate) + `npm run build`.
   - Generator template: `general.md` (Content-Authoring Adaptation).
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/marketing-site-research.md` -- §4 per-page content checklists + the MIT/GPL split
     - `marketing-site/src/layouts/BaseLayout.astro` -- page shell to use
   - Notes: the license + no-warranty clauses need human legal review (flag, do not block).

### Phase 6: Starter-kit ZIP subsystem

**Goal**: A lean two-theme downloadable ZIP with READMEs, wired to the starter-kit page.
**Complexity**: 6hr
**Dependencies**: Phase 1, Phase 3

**Tasks**:

1. **ms-6-1**: Build the packaging script.
   - Files: `marketing-site/scripts/build-kit-zip.mjs` (or a root `scripts/` script emitting into the site), wired into the site build.
   - Pattern: Drive the include-set off `git ls-files` per theme
     (`site/web/app/themes/starterkit`, `site/web/app/themes/starterkit-classic`); hard-exclude
     `node_modules`/`vendor`/`.git`/logs/`.env`/`public/build` for Sage source; pre-build Sage's
     `public/build/` (`npm --prefix ... run build`) and INCLUDE it so Sage runs on activation;
     classic ships its committed `public/`. Emit one `starterkit-kit.zip` into the site's
     download path (`public/downloads/` or a build-emitted asset). Use `execFile`/args-array for
     all shell-outs (git, zip), never string concatenation.
   - Validation: run the script; unzip and assert the exclude-set (no `node_modules`/`vendor`);
     then unzip-and-activate both themes in the docker WP install (`make up`), confirming classic
     renders as-is and Sage renders from its pre-built assets.
   - Generator template: `general.md` -- Node build script.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/themes/starterkit/package.json`, `.../composer.json` -- Sage build/deps
     - `site/web/app/themes/starterkit-classic/package.json` -- classic build/deps
     - `.context/praxis/research/marketing-site-research.md` -- §5 exact include/exclude + build differences
     - `.context/praxis/config/commands.json` -- docker WP commands for the activation check

2. **ms-6-2**: Author the kit READMEs + wire the Download CTA.
   - Files: `marketing-site/` kit-README source(s) (injected into the zip by ms-6-1), edits to the starter-kit page's Download CTA.
   - Pattern: Top-level README (Sage-vs-classic choice narrative + per-theme install steps),
     each carrying the manual "download the SEK plugin from wp.org" prerequisite via the
     `urls.ts` `wpOrgUrl` placeholder, and a pointer to the plugin-side demo-content importer
     (`DemoImporter.php` admin action) for making content real. Wire the starter-kit page's
     Download button to the emitted zip path.
   - Validation: `cd marketing-site && npm run test` (gate) + agent-browser: the Download CTA points at the zip.
   - Generator template: `general.md` (Content-Authoring Adaptation).
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `docs-site/src/content/docs/getting-started/install.mdx` (if present) -- install-prose source to adapt
     - `.context/praxis/research/marketing-site-research.md` -- §5 README contents + demo-importer pointer

**Gotchas**:
- Pre-building Sage writes into the committed theme's `public/build/` — do the build against a
  copied/throwaway tree or restore the working tree after, so the committed fixture is not
  corrupted (see lesson `fixture-isolation-for-round-trip-tests`).
- Container vs host paths for the WP-install activation check (see `host-vs-container-path-discipline`).

### Phase 7: Instrumentation + deploy-readiness

**Goal**: Config-gated analytics hooks and deploy artefacts; no live account wiring.
**Complexity**: 5hr
**Dependencies**: Phase 3, Phase 6

**Tasks**:

1. **ms-7-1**: PostHog event hooks behind config.
   - Files: `marketing-site/src/lib/analytics/*`, small `<script>`/data-attr wiring on CTAs.
   - Pattern: A thin analytics module that no-ops without a key (read from `import.meta.env`),
     emitting page-view, starter-kit download, and outbound wp.org click events. No live key
     wired here (follow-up spec); hooks are inert by default.
   - Validation: `cd marketing-site && npm run type-check && npm run build`; confirm no network calls without a key.
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/marketing-site-research.md` -- §3 events, §4 cookieless config posture
     - `marketing-site/src/config/urls.ts` -- outbound-link surface to instrument

2. **ms-7-2**: OG images + sitemap + robots + netlify.toml.
   - Files: `marketing-site/public/og/*.png`, `marketing-site/public/robots.txt`, `marketing-site/netlify.toml`, `astro.config.mjs` (sitemap integration).
   - Pattern: Hand-made static 1200x630 OG PNGs per page referenced via `BaseLayout`'s
     `ogImage`; `@astrojs/sitemap` (needs `site` set); static `robots.txt` referencing
     `sitemap-index.xml`; `netlify.toml` with base dir + `astro build` → `dist/`.
   - Validation: `cd marketing-site && npm run build`; assert `dist/sitemap-index.xml` and OG meta present.
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/marketing-site-research.md` -- §7 sitemap/robots/OG/single-swap-point
     - `docs-site/astro.config.mjs` -- integration wiring pattern

### Phase 8: Repo extraction

**Goal**: Both docs-site and marketing-site become self-contained nested git repos.
**Complexity**: 4hr
**Dependencies**: Phase 1, Phase 7

**Tasks**:

1. **ms-8-1**: Make docs-site self-contained.
   - Files: `docs-site/src/styles/tokens.generated.css` (copied in), `docs-site/src/styles/skin.css` (repointed import).
   - Pattern: Mirror ms-1-2 for docs-site: copy `src/styles/tokens.generated.css` into
     `docs-site/src/styles/` and repoint `skin.css`'s `@import "../../../src/styles/tokens.generated.css"`
     to the local copy. Then confirm docs-site builds with no reference outside its tree.
   - Validation: `cd docs-site && npm run build && npm run type-check && npm run test`
   - Generator template: `general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `docs-site/src/styles/skin.css` -- the cross-tree import to internalize (line ~25)
     - `src/styles/tokens.generated.css` -- the source to copy
     - `.context/praxis/research/marketing-site-research.md` -- §6 self-containment blocker + extraction

2. **ms-8-2**: Extract both sites into nested repos.
   - Files: root `.gitignore` (append `docs-site/` and `marketing-site/`), new `.git` inside each.
   - Pattern: Verify each site builds/type-checks/tests in isolation FIRST. Then (git ops):
     `git rm -r --cached docs-site marketing-site`, append both to the root `.gitignore`,
     `git init` inside each + an initial commit (clean-slate history), and add each site's own
     remote for Netlify. AI tooling reads the working tree, so gitignoring hides nothing from tooling.
   - Validation: root `git status` shows both untracked-and-ignored; `cd docs-site && npm run build` and `cd marketing-site && npm run build` both succeed in isolation.
   - Generator template: `general.md` -- but see the CRITICAL gotcha below.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - root `.gitignore` -- ignore-convention + where to append
     - `.context/praxis/research/marketing-site-research.md` -- §6 extraction mechanics + risks

**Gotchas**:
- CRITICAL (agent-git-discipline, weight 3): subagents must NOT run `git commit`/`git init`/
  `git rm`. The generator prepares the `.gitignore` edit and the exact extraction command
  sequence and runs the isolated-build verification; the actual `git rm --cached` / `git init`
  / initial commits are executed by the orchestrator or the human. This phase is effectively a
  human/orchestrator-gated operation, not a pure coding task — surface it as such at create-tasks.
- Extraction is irreversible-ish; the Phase 8 review trigger fires before it. Confirm both
  isolated builds are green before any `git rm --cached`.

## Diagram Impact

No existing diagram is affected — all current diagrams document the plugin/editor architecture,
reconciliation, validation, live preview, or the frontend/quality-floor frameworks; none covers
a standalone marketing site. Optionally, a new prescriptive diagram could capture the eight-phase
build-then-extract flow or the final nested-repo topology (marketing-site + docs-site as
independent Netlify-deployed repos beside the monorepo). Defer this to create-tasks or skip; it
is not required for implementation.

## Lesson Suggestions

- **Phase 1**: `test-failures-never-out-of-scope` (weight 5) — the inherited gate must be green
  from the start; a "baseline-failing" gate is not pass-eligible. `enumerate-then-reconcile-for-completeness-contracts` (weight 3) for ms-1-5 — widening the banned-word set is a completeness
  contract; reconcile every brand banned term into the gate, don't sample.
- **Phase 2**: None with a specific match — these are plain Astro components; the React-component
  disciplines (hooks, dnd-kit, Radix) do not apply.
- **Phase 4**: `enumerate-then-reconcile-for-completeness-contracts` (weight 3) — the banned-word
  editorial sweep across all copy is a completeness contract, not a sample.
- **Phase 6**: `fixture-isolation-for-round-trip-tests` (weight 5) — pre-building Sage must not
  corrupt the committed theme tree. `subprocess-injection-via-args-array` (weight 3) — the
  packaging script shells out to git/zip; use `execFile` + args arrays. `host-vs-container-path-discipline` (weight 3) — the WP-install activation check crosses the docker boundary.
  `schema-generation-invariant` (weight 3) — the zip is a generated artefact; emit it via the
  script, never hand-assemble.
- **Phase 8**: `agent-git-discipline` (weight 3) — the subagent prepares but never runs git ops;
  the orchestrator/human executes `git rm --cached`/`git init`/commits. `schema-generation-invariant` (weight 3) — docs-site token internalization is copying a generated artefact, not editing it.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file references from the actual codebase (docs-site skeleton files,
  playground component sources, theme dirs, `scripts/build-icons.mjs`, `src/styles/tokens.generated.css`,
  the brand `voice.yaml`, `docs-site/src/lib/lightbox/*`).
- [x] No placeholders/TODOs in steps — external URLs are a deliberate, named config surface
  (`src/config/urls.ts`), not an unresolved TODO.
- [x] Every task has an executable validation command (`cd marketing-site && npm run build/type-check/test`, agent-browser road-tests, `dist/` greps).
- [x] Integration points mapped (BaseLayout `<head>`, `urls.ts`, the article-hide flag, the
  Download CTA → emitted zip, the sitemap `site` value).
- [x] Gotchas documented with mitigations (build-vs-source inertness, Sage fixture corruption,
  Fonts-API-first-use fallback, git-discipline in Phase 8).
- [x] External dependency versions specified (`astro@^7.3.2` to match docs-site, `@astrojs/sitemap`, `@tailwindcss/vite`, Fontsource via the Fonts API).
- [x] Edge cases noted (reduced-motion capture, cookieless no-network-without-key, isolated-build before extraction).
- [x] Template selections have rationale (general.md throughout; content-authoring adaptation for copy/legal/README; evaluator/prompt.md always).
- [x] Context files reference actual codebase paths.

## Codebase Patterns Identified

- **Standalone Astro site**: `docs-site/` — package.json scripts, strict tsconfig, Vitest node
  env, the `__smoke__` + `__checks__/no-emdash` gate, the dependency-free lightbox integration.
- **Design tokens**: `src/styles/tokens.generated.css` (from `scripts/generate-tokens.mjs`),
  layered via `playground/playground.css` with a Tailwind `@theme` map.
- **Astro components (static subset)**: `playground/src/components/{sections,elements}/*.astro` —
  the lift source; sanctioned `{expr}` only in `ArrowLink`/`Icon`.
- **Icon sprite**: `scripts/build-icons.mjs` + `playground/src/icons/manifest.json` → external `sprite.svg`.
- **Starter-kit themes**: `site/web/app/themes/starterkit` (Sage, build-required) and
  `starterkit-classic` (assets committed); no packaging script exists.
- **Brand gate**: `docs-site/src/lib/__checks__/no-emdash.test.ts` (U+2014-by-escape + banned-term set + allowlist).

## Deviation Budget

**Expected deviations**: 6-8 across 21 tasks (upper end of the 2-4/10 band).
**Reasoning**: first Fonts-API use in the repo, first standalone-site self-containment +
extraction, the plugin-distribution gap accepted-but-unusual, cross-project token internalization,
and pre-building a WordPress theme for packaging are each novel surfaces likely to surface one
course-correction apiece.

## Dependencies & Integration Points

**External dependencies** (marketing-site, its own package.json):
- `astro@^7.3.2` — match docs-site's line (NOT root's 6.4.8); needed for the stable Fonts API.
- `@tailwindcss/vite@^4` — Tailwind v4 (same plugin the playground uses).
- `@astrojs/sitemap` — build-time sitemap; requires `site` set.
- Fontsource fonts via the Astro Fonts API (`fontProviders.fontsource()`).
- `@astrojs/check` + `typescript` + `vitest` (dev) — mirror docs-site.

**Integration points**:
- `marketing-site/src/layouts/BaseLayout.astro` — every page's shell + SEO + fonts + global CSS.
- `marketing-site/src/config/urls.ts` — the single external-URL surface (domain/docs/wp.org/freemium).
- `marketing-site/astro.config.mjs` `site` (from `SITE_URL` env) — canonical/OG/sitemap single swap point.
- `src/config/` article-hide flag — the one toggle the later content spec flips.
- The packaging script → `site/web/app/themes/{starterkit,starterkit-classic}` (read via `git ls-files`) → emitted zip → starter-kit page Download CTA.
- Root `.gitignore` + nested `.git` dirs (Phase 8) — the extraction boundary.

## Risk Assessment

**High risk areas**:
- Phase 6 plugin-distribution gap: the primary conversion is knowingly non-functional until
  wp.org is live (accepted). Mitigation: README documents the manual step via a placeholder URL;
  the `plugin-directory-submission` spec closes it.
- Phase 6 Sage pre-build corrupting the committed theme fixture. Mitigation: build against a
  throwaway copy or restore the working tree (`fixture-isolation-for-round-trip-tests`).
- Phase 8 irreversibility + git discipline. Mitigation: isolated-build gate + review trigger
  before extraction; orchestrator/human runs the git ops.

**Unknown complexity**:
- Astro Fonts API behaviour on 7.x (A2) — fallback to `@fontsource-variable/*` if it misbehaves.
- Whether editorial copy changes are mechanical or structural (lead-message reshaping) — Phase 4
  may run longer if the design draft leads with data-loss.

## Success Criteria

- [ ] marketing-site builds standalone; `type-check` and the Vitest gate pass.
- [ ] Home / Starter kit / How it works / Compare render faithfully; Article + article surfaces built but hidden behind one flag.
- [ ] Lightbox, mobile nav, active-route are accessible; motion respects `prefers-reduced-motion`; no `determinism.css`.
- [ ] Fonts self-hosted (no Google request); every absolute URL derives from `Astro.site`/`urls.ts`.
- [ ] Copy passes the em-dash + banned-word gate and the editorial pass; no manufactured social proof.
- [ ] Privacy + Terms pages exist; footer carries identity+contact; MIT license stated for the kit.
- [ ] The ZIP builds lean, bundles both themes (Sage pre-built), carries the READMEs + manual wp.org step, and wires to the Download CTA; both themes verified in a real WP install.
- [ ] PostHog hooks present + inert without a key; sitemap/robots/OG/netlify.toml present.
- [ ] docs-site + marketing-site are self-contained nested repos building in isolation.
- [ ] All validations passing; no regression in the monorepo build.
