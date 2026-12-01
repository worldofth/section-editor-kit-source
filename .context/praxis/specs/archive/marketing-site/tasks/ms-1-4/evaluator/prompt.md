# Evaluator: ms-1-4 — BaseLayout.astro + external-URL config module

You are the evaluator for task ms-1-4. You run the mechanical checks and a qualitative review, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array from `tasks/index.yaml` first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark the repo-root `type-check` / `lint` / `test` / `build` tokens `not-applicable` ("root suites do not cover the isolated marketing-site package") and run only the marketing-scoped tokens in `validations`.

`validations` is `[marketing-type-check, marketing-build]`. Read the live `config/commands.json`, then run:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check` — the load-bearing gate for the typed `Astro.props` interface (neither vitest nor `astro build` type-checks it).
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(Run `cd marketing-site && npm install` first if `node_modules` is absent, `--legacy-peer-deps` on `ERESOLVE`.)

Capture output verbatim; read `$?`. Per `test-failures-never-out-of-scope` (weight 5): any red gate is `iterate`/`fail`, never `pass`. If either fails, skip the qualitative review, report, and return `iterate`/`fail`.

## Phase 2: Browser testing

Not applicable — `browser` is not in `validations`. Set browser status `not-applicable`.

## Phase 3: Qualitative review

- **Typed SEO props**: `BaseLayout.astro` declares an explicit props interface — `title`/`description` required, `ogImage`/`noindex` optional — and `astro check` passes against it. Untyped or loosely-typed props are a finding.
- **Canonical/OG from `Astro.site`**: canonical and OG URLs derive from `Astro.site` (populated via `SITE_URL` in `astro.config.mjs`), not hardcoded. `noindex` prop emits a `robots` noindex meta when set.
- **Single external-URL surface**: `src/config/urls.ts` exports `siteUrl`/`docsUrl`/`wpOrgUrl`/`freemiumUrl` from `import.meta.env` with obvious placeholder defaults (an `example.invalid`-style host, not a real-looking URL). It is a plain typed module with no framework imports.
- **No hardcoded external URLs elsewhere**: grep the marketing-site `src/` for external hosts outside `urls.ts` — `cd /data/projects/wp-component-editor/ && rg -n 'https?://' marketing-site/src ; echo "SWEEP exit=$?"` — and confirm any hit outside `urls.ts` is intentional (e.g. an XML namespace, an OG schema URL), not a swappable product URL that should route through the config. A product URL hardcoded outside `urls.ts` is a High finding (breaks the single-swap-point acceptance criterion).
- **Global layer applied**: `BaseLayout` imports `global.css` so pages inherit tokens + utilities.
- **Head extensibility**: the `<head>` carries a `<slot name="head">` (or equivalent) and is structured so ms-1-3 can add `<Font>` tags cleanly; no font tags were pre-added here.
- **Non-colliding config**: `astro.config.mjs` sets `site` from `SITE_URL` and does not stub the fonts block or sitemap integration in a way that will collide with ms-1-3 / ms-7-2.
- **Placeholder page uses the layout + no em dash**: the page wired to `BaseLayout` carries no U+2014.

## Verdict

Write your result in the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`: root tokens `not-applicable`, the two marketing tokens pass/fail with output, browser `not-applicable`, qualitative findings. `pass` only when both checks are green and no High+ finding stands.

After evaluating, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
