# Marketing Site — consolidated research

Research supporting the `marketing-site` spec: build the SEK marketing website as a
standalone, deployable Astro brochureware site, translating the playground design work
into production. Seven research passes fed this document — brand voice, the 2026-h2
marketing cycle, starter-kit packaging, legal/policy, the docs-site template + git
extraction, Astro production idioms, and the playground→production lift inventory. Each
section below records the load-bearing conclusions; where a finding corrects an
assumption the site's design or the maker's mental model carried, it is flagged.

Primary source trees: design work at
`.context/frontend/subjects/wp-component-editor/targets/website` and
`playground/src/pages/website` (+ `playground/src/components`); brand at
`.context/brand/subjects/wp-component-editor/system`; marketing at
`.context/marketing/subjects/wp-component-editor/cycles/2026-h2`; the docs-site precedent
at `./docs-site`; the starter-kit themes at `site/web/app/themes/starterkit` and
`site/web/app/themes/starterkit-classic`.

## 1. Scope shape (settled with the maker)

The site is static brochureware that links out and hosts one first-party download. It
captures no emails, has no forms, and needs no server runtime, which is why Netlify free
plus Cloudflare caching is sufficient. The five sitemap pages are Home, Starter kit, How
it works, Compare, and Article; Docs is the already-built external Starlight `docs-site`
on a subdomain. Deferred or out by maker decision: the launch article and all
article-referencing surfaces (built but hidden for a later content spec), a demo/"watch"
page (the demo is the download itself), a pricing page (pricing lives on Freemius), email
capture, SEO/keyword work (reach is emergent by design; only OG/share-card metadata is
kept as a low-cost hedge), and live PostHog/Cloudflare/Netlify account wiring (a follow-up
spec — this spec ships deploy-ready with config-gated hooks only).

The playground is a disposable design source, not a source of truth: components are lifted
once into `marketing-site` and hardened; the playground stays live and untouched, and
there is no sync obligation. Both `docs-site` and `marketing-site` become their own nested
git repos (gitignored by the monorepo, each with its own `git init`) so push-to-main
deploys to Netlify, while the working tree stays in the monorepo for AI context.

## 2. Brand voice — gates and revisions for the copy

The verbal brand is unusually well-specified. Authoritative sources: `system/voice.yaml`
(canonical), `system/voice-rulebook.md` (greppable digest), `system/prompts/*.md`,
`sessions/messaging-hierarchy-v1.md`. Persona is Creator-primary, Caregiver-secondary —
care means equipping toward action, never reassurance. Tone leans serious, respectful,
matter-of-fact; the load-bearing rule is "idea-led and grounded; no hype-lift; the hype
belongs to the reader and is produced by comprehension."

Hard mechanical rules that become automated or editorial gates on the site copy: no em
dashes ever (U+2014 and ` -- ` — an AI-writing tell to this audience; this is why the
docs-site no-emdash test exists, and it is brand-level not docs-specific); sentence-case
headings (proper nouns and genuine UI labels like `Inactive Fields` excepted); serial
comma; monospace for technical identifiers; no italics for emphasis (use weight); exact
proper-noun casing (`SEK`, `WordPress`, `Roots`, `Sage`); no exclamation marks or
superlatives.

The banned-word list (greppable, ~19 terms) covers `solution`, `page builder`,
`component`, `block`, `custom`/`custom fields`, `content type`, `seamless`, `frictionless`,
`effortless`, `easy`/`simple` (as claims), `powerful`, `robust`, `disrupt`,
`revolutionary`, `game-changing`, `innovative`, `smart`, `clever`, plus unearned-trust
bans (`safe`, `future-proof`, `trusted` — show the mechanism instead). React code
identifiers are exempt (code surface is not brand surface).

Revisions the first-draft copy likely needs: lead with concern-unification ("one place to
build a section, with the whole thing in view, so meaning carries through to the editor"),
NOT data-loss — reconciliation/lost-values is a proof point, not the headline; the
umbrella line is "sections, first-class in WordPress"; the category noun is "section
editor for WordPress" (supersedes the older "section system"; note `voice.yaml` ddp-01 is
stale on this); remove any manufactured social proof (SEK is pre-launch — no testimonials,
logos, or adoption numbers may be invented); CTAs follow a parallel-doors model
(read / watch / browse docs / install-free), not a single forced funnel.

Audience: primary is the AI-skeptical Roots/Sage developer (and their agency teams); the
content editor is a register constraint, not a conversion target ("site editor-legible,
docs dev-deep"). Canonical do-side exemplars safe to quote/adapt: ddp-01, ddp-02, ddp-04,
ddp-09, ddp-11 in `voice.yaml`.

## 3. Marketing cycle — conversion intent

The 2026-h2 cycle was run before the site existed, deliberately, as its build-spec; the
load-bearing files are `sessions/conversion-hub-v1.md` and `plan.md`. The primary
conversion is installation of the free plugin, and the primary *path* is the first-party
starter-kit download (installing the kit is installing the plugin, and because the kit is
hosted first-party the convert event is measured on a surface SEK owns). Hard routing
rule: the site must never host plugin files — it links out to wp.org and observes the
outbound click.

The true competitor is ACF/SCF, not page builders; differentiation is architecture over
fields (co-located config, source-of-truth in version control, schema-evolution safety,
data/frontend separation, unified by the sections mental model). The cycle lead facet is
source-of-truth in version control. Premium is the operational/agency-scale layer only
(mass migration, section usage, global sections, Yoast, white-label) and routes to
Freemius; it is non-demo-able and deprioritised this cycle.

The starter-kit page is the primary *marketing/campaign* landing, not the website's own
home entry — the maker confirmed Home remains the website's organic entry and the two are
not rebalanced. Analytics intent (for the follow-up wiring spec, but shaping the hooks
built here): PostHog captures page views, starter-kit-page visits, the starter-kit
download (a first-party counter, the primary KPI), and outbound wp.org clicks. There is no
SEO play; OG/share-card metadata is a build-side hedge marketing did not request but that
the social-driven reach model warrants.

## 4. Legal / policy — the compliance layer

Assume a UK-based maker with UK + EU visitors, static site, PostHog analytics behind
Cloudflare, no accounts/forms, one ZIP download, outbound links.

Verdict on the banner: a cookie-consent banner is avoidable if and only if PostHog runs in
true cookieless mode — `cookieless_mode: 'always'` plus `person_profiles: 'never'`, with
no `identify()`/`alias()` calls, so nothing is written to or read from the device and the
UK PECR / EU ePrivacy "storage or access" trigger is never pulled. The persistent
`distinct_id` is the trap that undoes this; the running config must be verified (a
follow-up-spec concern). Recommend PostHog Cloud EU region and IP capture off. Cookieless
removes the ePrivacy consent hurdle but not UK GDPR obligations — a privacy notice is still
required, on a legitimate-interests basis.

Recommended pages (three pieces, two of them pages): a Privacy Notice (legally required
the moment analytics run or Cloudflare/Netlify log an IP; names PostHog/Netlify/Cloudflare
as processors, legal basis, retention, ICO complaint rights, no international transfer if
EU region); a cookie/storage statement that can fold into the privacy notice as a short
"we set no cookies, analytics use a server-side rotating hash" paragraph (disclose
Cloudflare's strictly-necessary security cookies like `__cf_bm`); and a Terms / Legal
notice bundling the download license, a no-warranty/limitation clause, an external-link
disclaimer, and the maker's identity + a contact method (the UK Electronic Commerce
Regulations 2002 impressum-equivalent, satisfiable via the footer plus the legal page). No
EULA/ToS-with-acceptance is needed since the site sells nothing.

Get human legal eyes on the download license + no-warranty clauses specifically; templates
suffice for the rest. The ICO/PECR position is changing (DUAA 2025 low-risk-analytics
exception under consultation) — build cookieless and do not rely on the forthcoming
exception.

## 5. Starter-kit packaging — the ZIP subsystem and the plugin-distribution gap

Headline correction: the "download = install, pulls SEK in as a Composer dependency" model
does NOT exist in the repo. Neither theme declares SEK anywhere — not in Composer, not in
npm, not via a `Requires Plugins:` header. SEK is a separately-installed WordPress plugin
that discovers the active theme's `.sek.yml` and renders through it. The free plugin is not
on wp.org/packagist/wpackagist and resolves its own `sek-core` via a local symlink, so it
is not Composer-installable by an end user. Maker decision: for this spec the kit READMEs
document a manual "download the SEK plugin from wp.org" prerequisite, with the wp.org URL
as a placeholder constant; the kit is knowingly non-functional until wp.org is live, which
is accepted. A later spec adds a `Requires Plugins:` header once the plugin is published.

The two themes package differently. `starterkit` (Sage/Blade) requires Composer
(`functions.php` `wp_die`s without `vendor/autoload.php`) and its `public/build/` is
gitignored and required to render — so a lean zip omitting `node_modules` and
`public/build/` yields an unstyled theme until built. `starterkit-classic` (plain PHP, no
Composer, no Acorn) ships pre-compiled assets and runs as-is. Maker decision: pre-build
Sage's `public/build/` and INCLUDE it so both themes work on activation with the build
step optional.

No packaging script exists — the completed `starterkit-themes` spec delivered the themes
and calls them "downloadable" but defined no zip contract. The script is greenfield;
recommend driving it off `git ls-files` per theme (70 tracked files Sage / 50 classic) so
the exclude set stays honest. Always exclude `node_modules`, `vendor`, `.git`, debug logs,
`.env`. Include `composer.json`/`composer.lock` (Sage), `package.json`/lockfiles,
`.sek.yml`, `theme.json`, config, source; plus Sage's pre-built `public/build/` and
classic's committed `public/`.

Neither theme has a README — greenfield. The zip needs a top-level README (Sage-vs-classic
choice narrative, per-theme install steps, the manual wp.org plugin prerequisite, and a
pointer to the plugin-side demo-content importer — `DemoImporter.php`, an admin action —
for making content real; the demo images live in the plugin, not the themes, so they stay
out of the zip). The docs-site "your first section" walkthrough is good source material for
the install prose.

License: MIT for the starter-kit download (permissive, matches Sage, best for a kit meant
to be remade and referenced into client work); GPL is for the plugin (a wp.org
requirement, separate from this download).

## 6. docs-site template + git extraction

The standalone skeleton to mirror: `package.json` (private, `type: module`, `astro@^7.3.2`,
scripts `build`/`dev`/`preview`/`test`=`vitest run`/`type-check`=`astro check`);
`tsconfig.json` = `{ "extends": "astro/tsconfigs/strict" }`; `vitest.config.ts` with the
node environment; a 10-line `.gitignore`; `astro.config.mjs` with local integrations first
then the renderer, brand CSS via `customCss`; `src/styles/skin.css` as a thin token
re-point layer; `src/lib/lightbox/` (a dependency-free Astro-core `injectScript`
integration + a vanilla client script — ports to a non-Starlight site by repointing the
content selector); and the test scaffolding.

The two inherited tests: `__smoke__/smoke.test.ts` (a trivial non-empty suite so CI never
reports "no tests"), and `__checks__/no-emdash.test.ts` — which recursively collects
`.mdx`, guards with `length > 0` sanity assertions, reads once into a shared cache, matches
U+2014 by Unicode escape (never a literal glyph, so it cannot self-trip), deliberately
spares ASCII hyphen / en-dash / minus, and carries a bonus banned-term gate (currently
`solution`, `component`, `page builder`, `content type`) with a per-(file,line,term)
allowlist. For marketing-site: inherit both, repoint the content root, and widen the
banned-term set to the full brand list (§2) with an allowlist for legitimate hits.

Fonts are a gap, not a convention: docs-site never actually loads Bitter/Manrope — it names
the families in tokens and relies on the OS. A marketing site must add real font loading.

Self-containment blocker (top risk): `docs-site/src/styles/skin.css` imports its tokens
from the monorepo root (`../../../src/styles/tokens.generated.css`), a file outside its own
tree. That works only because the working tree contains the monorepo; a standalone Netlify
checkout would fail the build. Extraction is gated on internalizing this import (copy the
tokens into the site tree and repoint — maker chose copy over a sync step, accepting
possible drift). The same decision applies up-front to marketing-site.

Extraction mechanics (docs-site is fully monorepo-tracked today, not ignored, no nested
`.git`): once self-contained, `git rm -r --cached docs-site`, add `docs-site/` (and
`marketing-site/`) to the root `.gitignore`, then `git init` inside each with a clean-slate
history (maker chose clean `git init` over `git subtree split` preservation). Plain nested
repos, not submodules. AI tooling and agent-browser read the working tree, so gitignoring
hides nothing from tooling — only monorepo git operations change. The `/frontend init`
skill is the canonical source of the standalone Astro skeleton (playground's `.gitignore`,
`playground.css`, `determinism.css`, and `PlaceholderCard.astro` are drift-guard mirrors of
it) — scaffold from it rather than hand-copying.

## 7. Astro production idioms (committable choices)

Version baseline: `astro@^7.3.2` (docs-site's line), on which every API below is stable.

Layout: one `BaseLayout.astro` owning the shell (`<!doctype>`, `<head>`, `<body>`) with a
default `<slot />` for body and a named `<slot name="head" />` for per-page extras; typed
`Astro.props` for `title`/`description`/`ogImage`/`noindex`; canonical and OG URLs derived
from `Astro.site`. Hand-rolled head is sufficient for ~5-8 pages (no `astro-seo`
dependency). This replaces the playground's per-page inline `<!doctype>`.

Fonts: Astro's built-in Fonts API with the Fontsource provider, variable Bitter + Manrope,
self-hosted at build time (no runtime Google request — privacy-aligned and eliminates the
`@import`). Wire the API's `cssVariable`s into the existing `--sek-*` tokens and Tailwind
v4 `@theme`. Preload only the above-the-fold faces. Tailwind must be the v4 Vite plugin
(`@tailwindcss/vite`), not the deprecated `@astrojs/tailwind`.

Images: `astro:assets` `<Image>`/`<Picture>`, build-time, sharp default, NO Netlify adapter
(the adapter is only for runtime Image-CDN/SSR, unneeded for static). Responsive via
`layout`/`widths`/`sizes`. The product screenshots are final PNGs imported as assets.

Sitemap + robots: `@astrojs/sitemap` (requires `site` set, or it silently emits nothing);
a static `public/robots.txt` (or a `robots.txt.ts` endpoint for zero hardcoded domain)
referencing `sitemap-index.xml`. The domain is unbought, so `site` is the single swap point
— read it from an env var (`import.meta.env.SITE_URL ?? placeholder`) so the swap is a
Netlify env change; every absolute URL derives from `Astro.site`, nothing hardcodes the
domain.

OG images: hand-made static PNGs in `public/og/` (1200x630, referenced via the layout's
`ogImage` prop). Build-time generation (`astro-og-canvas`, satori) adds fragile wasm/native
CI deps and is unjustified for a handful of pages — defer.

Client islands: no UI framework, no `client:*`. The screenshot lightbox uses the native
`<dialog>.showModal()` (free focus-trap, Escape, `::backdrop`, focus-restore) driven by a
tiny vanilla `<script>`; triggers are real `<button>`s. Active-route highlighting is
server-rendered `aria-current="page"` in the nav component, zero JS. Gate any motion behind
`prefers-reduced-motion`.

View transitions: skip `<ClientRouter>` (unnecessary weight); use native
`@view-transition { navigation: auto }` only if page-fade polish is wanted, gated on
`prefers-reduced-motion`. Optional.

## 8. Playground → production lift inventory

Two distinct playground surfaces exist: the 5-page website
(`playground/src/pages/website/`, the lift target) and a separate WordPress-theme showcase
(`playground/src/pages/starterkit/` consuming `components/sections/starterkit/*`). No
marketing page imports the showcase set — it is OUT of the lift surface (maker confirmed).

Canonical page variants (one live variant per page; others archived): Home
`pages/home/designs/design-c.astro` (home-page-02); Starter kit
`pages/starter-kit/designs/variant-c.astro`; How it works
`pages/how-it-works/designs/variant-c.astro`; Compare
`pages/compare/designs/variant-b.astro`; Article `pages/article/designs/variant-c.astro`.

Per-page composition (shared components from `components/sections` + `components/elements`):
Home = SiteHeader, ArrowLink, CtaBand, ProseBand, MechanismGrid, ProseCardDark,
ArticlesTeaser, Footer, ProductShowcase, plus the inline asymmetric hero and an inline
hero lightbox. Starter kit = SiteHeader, ArrowLink, StarterKitHero, CardGrid (×3), Card,
ConvertBand, Footer, LivePreview. How it works = SiteHeader, MechanismSpine, CtaBand,
Footer. Compare = SiteHeader, ProseBand, CompareMatrix, CtaBand, Card, Footer. Article =
SiteHeader, ArticleHero, ArticleReadingBody, CtaBand, ContentCard, Footer.

Component catalogue (marketing set): sections — SiteHeader (F0, also defines the site-wide
vertical-rhythm stylesheet via `is:global`), Footer (F1), CtaBand (F2), ConvertBand (F2
variant), ProseBand (F3), ProseCardDark (F3 dark), CardGrid (F4), MechanismGrid (F4 home),
ArticlesTeaser (F4 variant), ProductShowcase (inline lightbox), LivePreview,
StarterKitHero (F5), ArticleHero (F5 editorial), ArticleReadingBody (S3, drop-cap +
pull-quote), MechanismSpine (S2, how-it-works signature), CompareMatrix (S1, compare
signature). Elements — Button (E3, `--sek-btn-*` cascade), Card (E1, `--sek-card-surface`),
ContentCard (E2, whole-card link), ArrowLink (E6, sanctioned `{expr}`), Icon (E4, external
sprite via `<use>`, sanctioned `{expr}`).

Production-hardening backlog (from component annotations, grouped): SiteHeader — real
active-route state (the static primary underline is a stand-in), production visible-focus
treatment, and the mobile nav's pure-CSS peer/peer-checked disclosure hardened (currently
non-modal by design, no focus-trap/scroll-lock). Both lightboxes (home hero inline +
ProductShowcase) — replace the checkbox hack with an accessible `<dialog>`. Button/ArrowLink
/ContentCard `href="#"` placeholders — wire per instance via the config. ContentCard/
ArticleHero image placeholders — real `<img>` per instance. ArticleHero/ArticleReadingBody
— baked launch-instance content (per-article at production). All motion components bake
their own `prefers-reduced-motion` collapse — that per-component handling is what ports;
`determinism.css` (the capture artefact that blanket-kills motion under reduced-motion) is
NOT carried to production.

Shared infra: `playground/playground.css` imports `tailwindcss` + `determinism.css` +
`../src/styles/tokens.generated.css`, plus a small `@theme` map exposing `--sek-*` as
Tailwind utilities. Tokens (86 values incl. colour ramps, typography, radii, and motion
tokens `--sek-ease-*`/`--sek-duration-*`/`--sek-motion-stagger-*`) come from
`scripts/generate-tokens.mjs` (`npm run generate:tokens`). Fonts load via a head
`@import` of Google Fonts (a design-tooling constraint — replace at port). `playground.css`,
`determinism.css`, and `PlaceholderCard.astro` are drift-guard mirrors of `/frontend init`
— re-derive for production, drop `determinism.css`.

Assets: product screenshots in `playground/public/screenshots/`
(`editor-live-preview-split-pane.png`, `editor-fullscreen-midedit.png`,
`editor-live-preview-midedit.png`), referenced by absolute `/screenshots/...` path; icon
sprite at `playground/public/icons/sprite.svg` built by `scripts/build-icons.mjs`, 12
icons, manifest at `playground/src/icons/manifest.json`. Per-page design provenance
(content-hierarchy, wireframe notes, design pins) lives under
`.context/frontend/subjects/wp-component-editor/targets/website/pages/<page>/` and drives
the copy/layout intent, not lifted code.

Static-subset hacks needing real implementation: the two checkbox-hack lightboxes, the
checkbox-hack mobile nav, the `sek-in`/`sek-d*` entrance animations (CSS-only fade-ups,
render on load, no scroll trigger), and the static active-route underline stand-in.
