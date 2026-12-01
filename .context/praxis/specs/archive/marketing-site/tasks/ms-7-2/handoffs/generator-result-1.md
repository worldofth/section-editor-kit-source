# Generator Result — ms-7-2

## What was implemented

Four deploy-readiness artefacts for the marketing-site, all deploy-ready with no live
accounts/secrets wired, as scoped by the task prompt:

1. **`@astrojs/sitemap` wired** into `astro.config.mjs`'s `integrations` array alongside
   the existing `buildKitZipIntegration` (not replacing it). The integration's `filter`
   option excludes any page whose URL contains `/article` from the emitted sitemap, so the
   hidden, unlinked, `noindex` Article route stays reachable by direct URL but is never
   advertised to crawlers. The option name/shape (`filter?(page: string): boolean`) was
   verified against the installed package's `node_modules/@astrojs/sitemap/dist/index.d.ts`
   and `schema.d.ts` before authoring — not assumed from memory, per
   `verify-framework-specifics-against-installed-source`.

2. **Per-page OG share images.** Five hand-authored 1200x630 SVGs live at
   `marketing-site/scripts/og-source/*.svg` (one per live marketing page — `home`,
   `starter-kit`, `how-it-works`, `compare` — plus one shared `default` for the legal
   pages). Each SVG uses the exact `--sek-*` hex values from
   `src/styles/tokens.generated.css` (brand-anchor `#1B3629` background, green-90
   `#CBEAD7` eyebrow, primary `#486455` accent rule/chip, neutral-95 `#F4F0E9`
   title/wordmark, neutral-variant-80 `#CEC5B6` subtitle) and references the Bitter/Manrope
   font families by name, mirroring BaseLayout's self-hosted brand faces. A new one-shot
   script, `marketing-site/scripts/build-og-images.mjs`, reads every `og-source/*.svg`,
   asserts each declares exactly 1200x630, and rasterizes it via `sharp` to
   `marketing-site/public/og/<name>.png`. The script is NOT wired into `astro build` (no
   `astro:build:*` hook) — it is a manual, re-runnable `npm run build:og`, matching the
   plan's "no build-time OG generator" constraint; the five committed PNGs are the static
   deploy artefact.

   Each live page now passes `ogImage="/og/<page>.png"` to `BaseLayout` from its own
   frontmatter (`index.astro` → `home.png`, `starter-kit.astro` → `starter-kit.png`,
   `how-it-works.astro` → `how-it-works.png`, `compare.astro` → `compare.png`); the two
   legal pages (`privacy.astro`, `terms.astro`) pass the shared `ogImage="/og/default.png"`.
   `article.astro` is untouched — it gets no `ogImage` prop and therefore no `og:image`
   meta tag at all, consistent with "the hidden `/article` page gets no custom OG."
   BaseLayout's existing `ogImage`/`Astro.site` plumbing (unchanged) resolves each to an
   absolute URL.

3. **`robots.txt` endpoint** at `marketing-site/src/pages/robots.txt.ts` (an Astro
   `APIRoute`, not a static `public/robots.txt` file — see Deviations). It derives the
   `Sitemap:` directive's absolute URL from `Astro.site` (the same single-swap-point source
   BaseLayout.astro already derives canonical/OG URLs from), returns `Content-Type:
   text/plain`, allows everything (`Allow: /`), and does not disallow `/article` (already
   `noindex` + sitemap-excluded, so no need to also block crawling).

4. **`netlify.toml`** at the marketing-site repo root (`marketing-site/netlify.toml`) for a
   static Astro deploy: `command = "npm run build"`, `publish = "dist"`, no `base` key (the
   deploy model is marketing-site-as-its-own-repo at Phase 8, so this file already sits at
   the Netlify repo root), no adapter, no redirects/headers/plugins, no secrets or account
   IDs.

Also declared `sharp` (`^0.35.5`, matching the version already resolved transitively via
astro in `node_modules/sharp/package.json`) as an explicit `devDependency` in
`marketing-site/package.json`, and added a `"build:og": "node scripts/build-og-images.mjs"`
npm script alongside the existing `build:icons`/`build:kit` one-shot script pattern.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/astro.config.mjs` — imported
  `@astrojs/sitemap`; added `sitemap({ filter: (page) => !page.includes('/article') })` to
  `integrations`, alongside `buildKitZipIntegration`.
- `/data/projects/wp-component-editor/marketing-site/package.json` — added `sharp` as a
  `devDependency`; added the `build:og` script.
- `/data/projects/wp-component-editor/marketing-site/scripts/og-source/home.svg` — new;
  Home's 1200x630 OG source SVG.
- `/data/projects/wp-component-editor/marketing-site/scripts/og-source/starter-kit.svg` —
  new; Starter kit's OG source SVG.
- `/data/projects/wp-component-editor/marketing-site/scripts/og-source/how-it-works.svg` —
  new; How it works' OG source SVG.
- `/data/projects/wp-component-editor/marketing-site/scripts/og-source/compare.svg` — new;
  Compare's OG source SVG.
- `/data/projects/wp-component-editor/marketing-site/scripts/og-source/default.svg` — new;
  shared default OG source SVG (legal pages + any future page without its own).
- `/data/projects/wp-component-editor/marketing-site/scripts/build-og-images.mjs` — new;
  one-shot sharp rasterizer, `og-source/*.svg` → `public/og/*.png`, asserts 1200x630.
- `/data/projects/wp-component-editor/marketing-site/public/og/home.png` — new; generated,
  1200x630, confirmed via `sharp().metadata()`.
- `/data/projects/wp-component-editor/marketing-site/public/og/starter-kit.png` — new;
  generated, 1200x630.
- `/data/projects/wp-component-editor/marketing-site/public/og/how-it-works.png` — new;
  generated, 1200x630.
- `/data/projects/wp-component-editor/marketing-site/public/og/compare.png` — new;
  generated, 1200x630.
- `/data/projects/wp-component-editor/marketing-site/public/og/default.png` — new;
  generated, 1200x630.
- `/data/projects/wp-component-editor/marketing-site/src/pages/index.astro` — added
  `ogImage="/og/home.png"` to the `BaseLayout` call.
- `/data/projects/wp-component-editor/marketing-site/src/pages/starter-kit.astro` — added
  `ogImage="/og/starter-kit.png"`.
- `/data/projects/wp-component-editor/marketing-site/src/pages/how-it-works.astro` — added
  `ogImage="/og/how-it-works.png"`.
- `/data/projects/wp-component-editor/marketing-site/src/pages/compare.astro` — added
  `ogImage="/og/compare.png"`.
- `/data/projects/wp-component-editor/marketing-site/src/pages/privacy.astro` — added
  `ogImage="/og/default.png"`.
- `/data/projects/wp-component-editor/marketing-site/src/pages/terms.astro` — added
  `ogImage="/og/default.png"`.
- `/data/projects/wp-component-editor/marketing-site/src/pages/robots.txt.ts` — new;
  the `robots.txt` endpoint.
- `/data/projects/wp-component-editor/marketing-site/netlify.toml` — new; static-Astro
  Netlify build config.

`src/pages/article.astro` was read (per the runtime-read list) but intentionally NOT
edited — it gets no `ogImage` prop, per the task's explicit instruction.

## Sitemap confirmation

- `sitemap({ filter: ... })` is wired alongside `buildKitZipIntegration` in the same
  `integrations` array (neither replaces the other); `site` was already resolving via
  `SITE_URL ?? PLACEHOLDER_SITE_URL`, so the integration does not silently no-op.
- Ran `npm run build`. Output confirmed:
  `18:55:37 [@astrojs/sitemap] \`sitemap-index.xml\` created at \`dist\``.
- `dist/sitemap-index.xml` exists: `<sitemapindex>…<loc>https://example.invalid/sitemap-0.xml</loc>…</sitemapindex>`.
- `dist/sitemap-0.xml` lists exactly six URLs: `/`, `/compare/`, `/how-it-works/`,
  `/privacy/`, `/starter-kit/`, `/terms/`. `grep -c "/article" dist/sitemap-0.xml` returns
  `0` — `/article` is confirmed excluded.

## OG-image manifest

| Page | `ogImage` prop | Committed PNG | Dimensions (confirmed via `sharp().metadata()`) |
|---|---|---|---|
| Home (`/`) | `/og/home.png` | `marketing-site/public/og/home.png` | 1200x630 |
| Starter kit (`/starter-kit`) | `/og/starter-kit.png` | `marketing-site/public/og/starter-kit.png` | 1200x630 |
| How it works (`/how-it-works`) | `/og/how-it-works.png` | `marketing-site/public/og/how-it-works.png` | 1200x630 |
| Compare (`/compare`) | `/og/compare.png` | `marketing-site/public/og/compare.png` | 1200x630 |
| Privacy (`/privacy`) | `/og/default.png` | `marketing-site/public/og/default.png` (shared) | 1200x630 |
| Terms (`/terms`) | `/og/default.png` | `marketing-site/public/og/default.png` (shared) | 1200x630 |
| Article (`/article`) | none (no prop passed) | none | n/a — no custom OG, by design |

Post-build, every live page's built HTML carries the expected `<meta property="og:image">`
pointing at an absolute URL under the configured placeholder domain, e.g.
`dist/index.html` → `<meta property="og:image" content="https://example.invalid/og/home.png">`;
`dist/article/index.html` carries no `og:image` meta tag at all. Verified by grepping all
seven built pages' output.

**Production-method deviation from the plan's literal "hand-made" wording**: the plan calls
for "hand-made static PNGs." The production method actually used is SVG-authored →
`sharp`-rasterized, exactly as the task prompt's own Deliverable 2 section prescribes (the
task prompt itself already anticipates and names this as the approved shape, distinct from
a *build-time* generator like satori/og-canvas). Recorded here per the prompt's explicit
request to record it as a deviation from the plan.md's original phrasing.

**Font-fidelity note (new finding, not in the prompt)**: SVG `<text>` has no equivalent of
the Astro Fonts API's self-hosting — `font-family="Bitter"`/`"Manrope"` in the source SVGs
resolve against whatever fonts are installed in the environment the rasterizer (`sharp` →
libvips → librsvg → Pango/fontconfig) runs in, not against the project's own font files.
Neither font was present as a system font in this sandbox initially (`fc-list` had no
Bitter/Manrope entries). To render the committed PNGs with the real brand faces rather than
a generic serif/sans-serif substitution, this session downloaded the two families' variable
TTFs from the upstream Google Fonts OFL source (`google/fonts` GitHub `ofl/bitter` and
`ofl/manrope`, both OFL-licensed) and installed them into `~/.local/share/fonts` +
`fc-cache -f` before running `build-og-images.mjs`; fontconfig's named-instance support
(confirmed via `fc-list`) correctly exposed both variable fonts' named weight instances
(`Bitter`/`Bold`, `Manrope`/`ExtraBold`, etc.) to Pango, and the rendered PNGs (visually
inspected) show the correct brand typefaces. This is an environment-setup side effect, not
a repo change — nothing under `marketing-site/` depends on it, and `build-og-images.mjs`'s
header comment documents the caveat: re-running the script in an environment without those
fonts installed will not fail, but will silently substitute a generic fallback face. This
is a reasonable bound given the "one-shot, run at authoring time" contract; flagging it so
a future re-run (e.g., after editing an `og-source/*.svg`) in a fresh environment knows to
either install the same fonts first or accept the fallback.

## Robots endpoint output

`marketing-site/src/pages/robots.txt.ts` exports a typed `GET: APIRoute` that reads `site`
from the Astro API context and derives the `Sitemap:` line via
`new URL('sitemap-index.xml', site)`. Built output (`dist/robots.txt`):

```
User-agent: *
Allow: /

Sitemap: https://example.invalid/sitemap-index.xml
```

**Deviation from the plan's literal wording**: the plan's research doc (§7) names a
"static `public/robots.txt` (or a `robots.txt.ts` endpoint for zero hardcoded domain)" —
offering both as options. This task's prompt explicitly directs the endpoint form ("Author
a `robots.txt` **endpoint** (not a static `public/robots.txt` file)") for the
single-swap-point rationale: a static file would have to hardcode the absolute `Sitemap:`
URL, which would drift from `SITE_URL`/`Astro.site` the moment the domain is bought and the
env var set. The endpoint derives the URL live from the same `Astro.site` value every other
absolute URL on the site derives from, so there is exactly one place (the `SITE_URL` env
var) to change when the domain is bought — nothing in `robots.txt` needs a parallel edit.
Recorded here as instructed, even though the task prompt itself (not just the plan) already
names and justifies this choice.

## netlify.toml shape

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

No `base` key (confirmed absent via `grep -n "^\s*base\s*=" netlify.toml` — only mentioned
in the file's own explanatory comment, not as an active key). Parsed successfully with
Python's `tomllib` to confirm well-formedness: `{'build': {'command': 'npm run build',
'publish': 'dist'}}`. No adapter, no redirects/headers/plugins blocks, no secrets or
account IDs — matches the "deploy-ready with no accounts wired" contract.

## `sharp` devDependency declaration

Added to `marketing-site/package.json`'s `devDependencies`: `"sharp": "^0.35.5"` — the
exact version already resolved transitively (verified via
`marketing-site/node_modules/sharp/package.json`'s `"version"` field before pinning, per
`verify-framework-specifics-against-installed-source`).

## Deviations

1. **OG production method** (SVG → `sharp` one-shot, not literally "hand-made" in an image
   editor) — see OG-image manifest section above; this is the task prompt's own prescribed
   shape, recorded as a deviation from the plan.md's original phrasing per the prompt's
   explicit instruction.
2. **`robots.txt` as an endpoint, not a static file** — see Robots endpoint output section
   above; this is the task prompt's own prescribed shape (offered as an option in the
   research doc, mandated by this task's prompt), recorded as a deviation from the plan's
   literal "static `public/robots.txt`" wording per the prompt's explicit instruction.
3. **Font installation as a one-time environment-setup step** (not a repo change) to get
   real Bitter/Manrope rendering in the committed PNGs rather than a generic fallback — see
   the Font-fidelity note above. Not prescribed by the task prompt; surfaced as a new
   finding during implementation. No repo file depends on the fonts being installed on this
   machine; the risk is scoped entirely to "a future re-run of `build-og-images.mjs` on a
   machine without Bitter/Manrope installed will produce an off-brand-but-not-broken PNG,"
   which is documented inline in the script's header comment for the next person who edits
   an `og-source/*.svg`.

## Lessons applied

- **`handoff-runtime-read`** (weight 5): re-read every file in the prompt's "Read first"
  list live before authoring (astro.config.mjs, BaseLayout.astro, features.ts, urls.ts,
  placeholder-hosts.ts, all seven page files, global.css/tokens.generated.css,
  docs-site/astro.config.mjs, the research doc §7) rather than trusting the prompt's
  inline excerpts, consistent with the Mode-B self-contained-astro-subpackage profile this
  task declared.
- **`test-failures-never-out-of-scope`** (weight 5): ran `type-check`, `build`, and `test`
  to green before considering the task done; the `double-hyphen-in-XML-comment` bug the
  build surfaced (sharp/librsvg rejected a `--sek-*` literal inside an SVG `<!-- -->`
  comment as an invalid XML comment) was fixed in scope rather than worked around.
- **`subprocess-injection-via-args-array`**: not directly applicable — `build-og-images.mjs`
  makes no subprocess calls at all (sharp is a pure library call, as the task prompt
  anticipated: "sharp is a library call, so no shell-out is expected"). Confirmed by
  inspection — no `child_process` import in the script.
- **`schema-generation-invariant`**: `public/og/*.png` are documented (in
  `build-og-images.mjs`'s header comment) as a generated artefact that only the script
  produces — never hand-edited — mirroring the existing `build-icons.mjs`/icon-sprite and
  `build-kit-zip.mjs`/ZIP precedents in this same `scripts/` directory.
- **`spec-assumption-verification`**: verified the `@astrojs/sitemap` `filter` option name
  and signature against the installed package's `.d.ts` files before writing the config,
  per the prompt's explicit instruction not to trust memory for the config shape.
