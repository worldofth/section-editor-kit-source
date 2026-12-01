# Evaluator Result: ms-7-2

## Mechanical Results

status:
  typecheck: passed  # root token not-applicable; marketing-scoped token below
  lint: not-applicable
  test: passed  # not in validations array; run anyway per prompt as cheap insurance
  build: passed
  browser: not-applicable
  overall: passed

Root-repo `type-check`/`lint`/`test`/`build` tokens: `not-applicable` (Isolated Sub-Package profile; this task only touches `marketing-site/`). `validations: [marketing-type-check, marketing-build]`.

- `marketing-type-check` (`cd marketing-site && npm run type-check`): exit 0. `astro check` — Result (48 files): 0 errors, 0 warnings, 0 hints.
- `marketing-build` (`cd marketing-site && npm run build`): exit 0. 7 pages built in 479ms. Build log confirms `[@astrojs/sitemap] \`sitemap-index.xml\` created at \`dist\`` and the pre-existing `[build-kit-zip]` hook still firing (ZIP freshness check, no regeneration needed) — both integrations ran in the same build.
- `marketing-test` (`cd marketing-site && npm run test`, not in `validations`, run anyway): exit 0. 2 test files, 53/53 tests passed.

All three re-run clean, independently confirming the generator's reported gate results.

## Sitemap Assertions (Phase 2)

- `astro.config.mjs`: `sitemap({ filter: (page) => !page.includes('/article') })` is in the `integrations` array alongside `buildKitZipIntegration` (array index 0 and 1 respectively) — neither replaces the other. `site: process.env.SITE_URL ?? PLACEHOLDER_SITE_URL` resolves to a concrete value (`https://example.invalid` in this environment), so the integration is not silently no-op'd by an unset `site`.
- `dist/sitemap-index.xml` exists post-build: `<sitemapindex>...<loc>https://example.invalid/sitemap-0.xml</loc>...</sitemapindex>`.
- `dist/sitemap-0.xml` lists six URLs: `/`, `/compare/`, `/how-it-works/`, `/privacy/`, `/starter-kit/`, `/terms/`. `rg -n "article" dist/sitemap-0.xml dist/sitemap-index.xml` returned zero matches (exit 1) — `/article` is confirmed excluded from every emitted sitemap file. All four live routes (`/`, `/starter-kit`, `/how-it-works`, `/compare`) are present.

Passed — no finding.

## OG-Image Assertions (Phase 3)

- Built HTML `<meta property="og:image">` confirmed present on all four live pages, each resolving to an absolute URL under the configured `site`:
  - `dist/index.html` → `https://example.invalid/og/home.png`
  - `dist/starter-kit/index.html` → `https://example.invalid/og/starter-kit.png`
  - `dist/how-it-works/index.html` → `https://example.invalid/og/how-it-works.png`
  - `dist/compare/index.html` → `https://example.invalid/og/compare.png`
  - (Bonus, not required by Phase 3 but consistent with the manifest: `privacy`/`terms` both carry `og:image` → `.../og/default.png`.)
  - `dist/article/index.html` → no `og:image` meta tag at all (`rg` exit 1) — correctly carries no custom OG, consistent with the hidden/`noindex` route.
- Every referenced PNG exists under `marketing-site/public/og/`: `compare.png`, `default.png`, `home.png`, `how-it-works.png`, `starter-kit.png`. `file` on each confirms `PNG image data, 1200 x 630, 8-bit/color RGBA, non-interlaced` for all five — exact dimensions match.
- Production method: confirmed `marketing-site/scripts/build-og-images.mjs` is a standalone Node script (`npm run build:og`) with no wiring into `astro.config.mjs`'s `integrations` array or any `astro:build:*` hook — the only hook present is `buildKitZipIntegration`'s `astro:build:start`, which calls `buildKitZip()`, not the OG rasterizer. The five PNGs under `public/og/` are therefore committed static artefacts, not build-time-generated. `sharp` (`^0.35.5`) is declared under `devDependencies` in `marketing-site/package.json`. The hidden `/article` page carries no custom OG, confirmed above.

Passed — no finding.

## Robots + Netlify Assertions (Phase 4)

- `marketing-site/src/pages/robots.txt.ts` exists as an Astro `APIRoute`. Built output `dist/robots.txt`:
  ```
  User-agent: *
  Allow: /

  Sitemap: https://example.invalid/sitemap-index.xml
  ```
  Carries `User-agent: *`, an `Allow` line, and a `Sitemap:` line whose host (`example.invalid`) matches the configured `site`. The `Sitemap:` URL is derived via `new URL('sitemap-index.xml', site)` where `site` is destructured from the Astro API context (i.e. `Astro.site`) — not a hardcoded literal. No hardcoded domain anywhere in the file.
- `marketing-site/netlify.toml` exists with `[build]` carrying `command = "npm run build"` and `publish = "dist"`. Confirmed **no `base` key**: `rg -n "^\s*base\s*=" netlify.toml` returned zero matches (exit 1) — the file only *discusses* `base` in an explanatory comment, never sets it. Confirmed no Netlify adapter anywhere in `astro.config.mjs`/`package.json` (`rg -ni "adapter|netlify/node|@astrojs/netlify"` → no matches), no SSR runtime (`astro build` output is `output: "static"` per the build log), and no secrets/account IDs (`rg -ni "account_id|site_id|netlify_auth|token"` on `netlify.toml` → no matches).

Passed — no finding.

## Verdict

verdict: pass
iteration: 1

All validations-array gates are green (marketing-type-check, marketing-build), plus the bonus marketing-test gate, independently re-run and confirmed. `@astrojs/sitemap` is wired alongside — not replacing — `buildKitZipIntegration`, `site` resolves to a concrete value, `dist/sitemap-index.xml` is emitted, `/article` is excluded from every sitemap file, and all four live routes are listed. Every live page's `og:image` meta resolves to an absolute URL pointing at a committed PNG that is exactly 1200×630, the OG rasterizer (`build-og-images.mjs`) is a one-shot script with no build-time hook wiring, `sharp` is a declared `devDependency`, and the hidden `/article` route carries no custom OG. `robots.txt.ts` derives its `Sitemap:` host from `Astro.site` with no hardcoded domain, and `netlify.toml` is well-formed with `publish = "dist"`, no `base` key, no adapter, and no secrets. No High-or-above finding stands.
