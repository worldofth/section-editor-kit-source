# Evaluator: ms-7-2 — OG images + @astrojs/sitemap + robots.txt + netlify.toml

You are the evaluator for task ms-7-2. Run mechanical checks, then build-output assertions over the four deploy-readiness deliverables. Then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. The handoff carries the sitemap confirmation, the OG-image manifest, the robots endpoint output, and the netlify.toml shape — those are the claims your audit verifies.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens. `validations` is `[marketing-type-check, marketing-build]`. Read live `.context/praxis/config/commands.json`, then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test` (not in `validations`, but run it — the per-page frontmatter edits are in the voice-gate scan roots; cheap insurance)

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?` off each command directly (redirect to a logfile and read the exit code, not via a `tail` pipe). Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On any mechanical failure, skip later phases and report.

## Phase 2: Sitemap assertions

- Confirm `@astrojs/sitemap` is wired into `astro.config.mjs`'s `integrations` array **alongside** the existing build-kit-zip integration (not replacing it), and that `site` resolves (sitemap silently emits nothing if `site` is unset).
- Confirm `dist/sitemap-index.xml` exists after `marketing-build`.
- **Confirm `/article` is NOT listed** in any emitted `dist/sitemap-*.xml` (grep the sitemap files for `article`; zero hits). A sitemap that advertises the hidden `noindex` route is a High finding — the exclusion filter is the one non-obvious correctness point. Confirm the four live routes (`/`, `/starter-kit`, `/how-it-works`, `/compare`) ARE listed.

## Phase 3: OG-image assertions

- For each live page (Home, Starter kit, How it works, Compare), read the built HTML in `dist/` and confirm `<meta property="og:image">` is present and points at `/og/<page>.png` (resolved absolute via `Astro.site`).
- Confirm every referenced PNG exists under `marketing-site/public/og/` and is **1200×630** (check with `sharp` via a one-liner, or `file`/`identify`). A missing PNG or a wrong dimension is a finding.
- Confirm the OG PNGs are committed static artefacts produced by the one-shot `scripts/build-og-images.mjs` (not a build-time generator wired into `astro build`), and that `sharp` is declared as a `devDependency`. Confirm the hidden `/article` page does not carry a custom OG (it is `noindex`).

## Phase 4: robots + netlify assertions

- Confirm `src/pages/robots.txt.ts` exists and its built output (`dist/robots.txt`) carries `User-agent: *`, an `Allow`, and a `Sitemap:` line whose host matches the configured `site` (not a hardcoded literal). Confirm the domain is derived from `Astro.site`/`siteUrl`, not hardcoded — a hardcoded domain is a finding (it breaks the single-swap-point principle).
- Confirm `marketing-site/netlify.toml` exists with `[build]` carrying `command` (astro build / npm run build) and `publish = "dist"`, and **NO `base = "marketing-site"`** — no `base` (or `base = "."`) is correct, because marketing-site deploys as its own extracted repo and `netlify.toml` sits at that repo root; a `base = "marketing-site"` would make Netlify look for `marketing-site/marketing-site` and is a finding. Also confirm: no Netlify adapter, no SSR runtime, no secrets/account IDs.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`; the three marketing tokens pass/fail with verbatim output; the sitemap assertions (wired alongside build-kit-zip, `dist/sitemap-index.xml` present, `/article` excluded, live routes present); the OG-image assertions (per-page meta present, PNGs exist at 1200×630, static one-shot method, sharp devDependency); and the robots + netlify assertions. `pass` only when all gates are green, the sitemap emits and excludes `/article` while listing the four live routes, every live page's OG meta resolves to an existing 1200×630 PNG, the robots `Sitemap:` line derives the host from `site`, `netlify.toml` is well-formed with no adapter/secrets, and no High+ finding stands. A red gate, a silently-empty sitemap, a sitemap listing `/article`, a missing/mis-sized OG PNG, a hardcoded domain in robots, or a build-time OG generator wired into the build is `iterate` (or `fail` on iteration 3), never `pass`.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
