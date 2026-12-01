# Task Creation Result: ms-1-4

## Task overview

ms-1-4 builds the two site-wide integration points named in the spec's Architecture Overview: `BaseLayout.astro` (the shared page shell that owns the `<head>` — typed SEO props, canonical/OG from `Astro.site`, the global CSS layer, and slots for page content) and `src/config/urls.ts` (the single external-URL surface every page, nav, footer, and CTA reads from, so the eventual real domain/docs/wp.org/freemium URLs are one edit each). It depends on ms-1-2 (the global layer it applies). It runs before ms-1-3 in the dependency order because ms-1-3 adds `<Font>` tags to the `<head>` this task creates.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as an astro-layout + TS-config-module brief, in the Mode-B empty-`context[]` + runtime-read-list shape (research §7 for the settled layout shape; docs-site's `astro.config.mjs` for the `site` pattern). The evaluator adapts `evaluator/prompt.md`'s Isolated Sub-Package Phase Profile and adds a single-swap-point grep. Documentation uses `documentation/standard.md`.

## Validations rationale

`validations: [marketing-type-check, marketing-build]`. `marketing-type-check` (`astro check`) is essential here — it is the only gate that validates the typed `Astro.props` interface, which is the load-bearing correctness surface of the layout. `marketing-build` proves the layout renders and the URL module imports resolve. `marketing-test` is omitted (ms-1-5 owns the test gate); no browser validation is warranted yet (no interactive surface). Marketing-scoped tokens are used for the isolated-sub-package reason.

## Prompt design choices

The prompt is optimised for the single-swap-point discipline — the acceptance bar that no external product URL is hardcoded anywhere except as a placeholder default in `urls.ts` — and for a `<head>` that a later task can extend cleanly. It explicitly tells the generator NOT to pre-add `<Font>` tags (ms-1-3's deliverable), NOT to add the sitemap integration (ms-7-2) or PostHog hooks (ms-7-1), and to keep placeholder defaults obviously fake (`example.invalid`) so nothing ships pointing at a real-looking wrong URL. The evaluator carries a matching grep for external hosts outside `urls.ts`, with guidance to distinguish real product URLs (a finding) from benign namespace/schema URLs. No static context was staged — research and the docs-site config are best read live.

## Concerns and risks

The reverse dependency with ms-1-3 (ms-1-3 edits the `<head>` this task creates) is the main coordination risk; it is handled by making ms-1-3 depend on ms-1-4, and by instructing this task to structure the `<head>` for clean extension. A secondary risk is a benign non-product URL (OG schema, XML namespace) tripping the single-swap-point grep as a false positive; the evaluator prompt explicitly directs the reviewer to distinguish those from swappable product URLs. Validation coverage (type-check + build) is appropriate for a layout + config module with no interactive surface.
