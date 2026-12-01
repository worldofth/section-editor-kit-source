# Generator: ms-1-4 — BaseLayout.astro + external-URL config module

You are a generator implementing task ms-1-4 of the `marketing-site` spec. You build the shared page layout that owns the shell and `<head>`, and the single external-URL config module that every page, nav, footer, and CTA reads from — the two site-wide integration points named in the spec's Architecture Overview.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

## Predecessor context

This task depends on ms-1-2 (tokens + `global.css`). Read `.context/praxis/specs/marketing-site/tasks/ms-1-2/handoffs/generator-result-*.md` (latest iteration) to confirm where `global.css` lives and how it is imported, so `BaseLayout` pulls in the global layer correctly. Then read the live `marketing-site/astro.config.mjs` and `marketing-site/src/pages/index.astro` (the ms-1-1 placeholder) before editing — re-locate by structural marker, not by line number.

Note: ms-1-3 (fonts) depends on THIS task and will add `<Font>` tags to the `<head>` you create. Design the `<head>` so a later task can add font tags cleanly (a clear `<head>` block; do not pre-add font tags yourself — that is ms-1-3's deliverable).

## Read first (runtime-read list — read the live files)

- `.context/praxis/research/marketing-site-research.md` §7 — the settled BaseLayout shape (typed SEO props, canonical/OG from `Astro.site`) and the single-swap-point config decision.
- `docs-site/astro.config.mjs` — the `site`/config pattern for reference.

## Deliverables

1. `marketing-site/src/config/urls.ts` — the single external-URL surface. Export named URLs read from `import.meta.env` with placeholder defaults, so the eventual real values are one edit each:
   - `siteUrl` (the site's own canonical base), `docsUrl`, `wpOrgUrl`, `freemiumUrl` — each `import.meta.env.<VAR> ?? '<placeholder default>'`.
   - Use clear placeholder defaults that are obviously placeholders (e.g. an `example.invalid` host) so nothing accidentally ships pointing at a real-looking wrong URL.
   - This module is the ONLY place external URLs are defined; later tasks thread every `href` through it. Keep it a plain typed module (no framework imports).

2. `marketing-site/src/layouts/BaseLayout.astro` — the shared page shell:
   - Typed `Astro.props`: `title`, `description`, `ogImage`, `noindex` (type the props interface explicitly; `title`/`description` required, `ogImage`/`noindex` optional).
   - `<head>` owns SEO: canonical URL and OG URL derived from `Astro.site` (which `astro.config.mjs` sets from `SITE_URL`); a `<meta name="robots" content="noindex">` emitted when `noindex` is set; the `<title>` and `<meta name="description">` from props; OG tags.
   - Import and apply the global CSS layer (`global.css`) so every page inheriting the layout gets the tokens + utilities.
   - Provide a `<slot name="head">` for per-page head additions and a default `<slot>` for page body content.
   - Keep the `<head>` structured so ms-1-3 can add `<Font>` tags without restructuring.

3. `marketing-site/astro.config.mjs` — ensure `site` reads `SITE_URL` from env with a placeholder default (ms-1-1 may have already set this minimally; confirm it and refine if needed so `Astro.site` is populated for the canonical/OG derivation). Keep changes minimal and non-colliding with the fonts block ms-1-3 adds and the sitemap integration ms-7-2 adds.

4. Wire the ms-1-1 placeholder `src/pages/index.astro` (or a minimal page) to use `BaseLayout`, so the layout is exercised by the build. Keep the page copy brand-neutral and em-dash-free (no U+2014).

## Boundaries

- Do NOT hardcode any external URL anywhere except as a placeholder default inside `urls.ts` — the single-swap-point discipline is the acceptance bar. If a page needs a URL, it imports from `urls.ts`.
- Do NOT add `<Font>` tags (ms-1-3), the sitemap integration (ms-7-2), or PostHog hooks (ms-7-1).
- Do NOT author real page content or the nav/footer components (Phase 2/3).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
```

Both must exit green before you declare done (per `test-failures-never-out-of-scope`). `type-check` (astro check) is the gate that validates the typed props interface — do not skip it.

## Output

Return your result in the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (absolute paths), deviations ("None." if you followed the task exactly), lessons applied. Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-1-2 predecessor handoff read under `predecessor_reads`.
