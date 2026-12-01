# Follow-Up — marketing-site

Items deferred at closure (`ms-review-full`, 2026-10-02). Each item names its source, priority and rough scope. This stub seeds a future create-spec invocation; it is not a plan.

**Not a closure summary.** The `completed.yaml` entry (written by `ms-final`) records what marketing-site built; the items below are out of its scope.

Paths under `src/`, `kit/`, `scripts/` and `netlify.toml` are relative to the nested **marketing-site** repo (`marketing-site/` from the monorepo working tree). Paths under `progress/`, `tasks/` and `spec.md` are relative to `.context/praxis/specs/marketing-site/`.

## Live-wiring follow-up spec (not yet created)

### 1. Domain, DNS, Netlify sites, nested-repo remotes and CD
- **Source**: `COORDINATION-NOTE (open): [ms-7-2 + ms-8-2 → live-wiring follow-up spec]`, ms-review-full closure session (session-030); ms-8-review human decision (`tasks/ms-8-review/handoffs/human-decision-result-1.md:32`).
- **Priority**: high for remotes (the nested repos are the only copy of post-`062f57b8` site state); medium for the rest.
- **Scope**: Create a remote for `marketing-site` and `docs-site` and push. Buy the domain(s), set DNS. Create one Netlify site per nested repo from its repo-root `netlify.toml` (no `base`, `publish = "dist"`, `NODE_VERSION = "24.9.0"`), and repoint any CD still wired to the monorepo. Set marketing-site's build env: `SITE_URL`, `DOCS_URL`, `WP_ORG_URL`, `FREEMIUM_URL` (all typed in `src/env.d.ts`; `netlify.toml`'s header comment lists all six build env vars), plus the PostHog pair in item 3. Proven locally: setting the four URL vars swaps every canonical, OG, sitemap, robots, nav, CTA and footer URL (ms-review-full swap-env build).
- **Rationale for deferral**: account provisioning and DNS are human account-level decisions; the spec built deploy-ready by design.

### 2. (reserved: merged into item 1)

### 3. PostHog live key, runtime wiring and A5 live re-verification
- **Source**: `COORDINATION-NOTE (open): [ms-7-1]` at `progress/session-028.md:83` (AVL anchor `spec.md:103`); AVL A5 (`Confirmed (code-side); closed-with-deferral (live key → follow-up.md)` at ms-review-full).
- **Priority**: medium.
- **Scope**: Set `PUBLIC_POSTHOG_KEY` (and `PUBLIC_POSTHOG_HOST` only if not the EU default `https://eu.i.posthog.com`). With the live key, re-run the ms-7-1 browser check: zero cookies, localStorage and sessionStorage, and the `$posthog_cookieless` sentinel. The vendored snippet loads an unpinned CDN `array.js` (`src/lib/analytics/posthog-snippet.ts:51`), so the check must be repeated against the then-current library. Confirm the `$pageview`, `kit_download` and `outbound_wporg_click` events arrive.
- **Rationale for deferral**: needs a provisioned PostHog project. The code side is confirmed (A5).

### 4. docs-site `site` and sitemap (cross-reference)
- **Source**: `COORDINATION-NOTE (open): [ms-8-review → live-wiring follow-up spec]` at `progress/session-029.md:91`.
- **Priority**: medium.
- **Scope**: owned by `.context/praxis/specs/docs-site/follow-up.md` item 1 (set `astro.config.mjs` `site` once the docs domain exists, and confirm `@astrojs/sitemap` stops skipping). docs-site is now a standalone repo with internalized copies; the docs-site item 2 build-shape wording predates extraction (annotated with a "Superseded context" note at ms-review-full). Not duplicated here.
- **Rationale for deferral**: gated on the docs domain (item 1).

## plugin-directory-submission spec (exists, active)

### 5. Kit README wp.org URL swap
- **Source**: `COORDINATION-NOTE (open): [ms-6-2, re-carried → plugin-directory-submission]` at `progress/session-028.md:87`; inbound pointer at `.context/praxis/specs/plugin-directory-submission/spec.md:149-157`.
- **Priority**: high for that spec's launch sequence (the kit is knowingly non-functional until then; AVL A6).
- **Scope**: replace the placeholder **`https://wordpress-org.example.invalid`** at `kit/README.md:19` (and drop the placeholder sentence at `:22-23`). The note body's `https://wordpress.org/plugins/` is stale (bodies are never rewritten); the README and `src/config/urls.ts:37` carry the `.example.invalid` value, which is the value to replace. Then run `npm run build:kit` from the monorepo working tree and commit the README plus ZIP in the nested repo. The pages' own links swap via the `WP_ORG_URL` env (item 1).
- **Rationale for deferral**: the listing does not exist yet.

## Pre-launch checklist

### 6. Impressum identity
- **Source**: `COORDINATION-NOTE (open): [ms-5-review → pre-launch checklist]`, ms-review-full closure session (session-030); `tasks/ms-5-review/handoffs/human-decision-result-1.md:23`.
- **Priority**: high (launch-gating).
- **Scope**: two edits. (a) Replace the placeholder `contact@sek.example.invalid` with the maker's real contact at the single `contactEmail` export, `src/config/identity.ts:22` (ms-review-full M3). The Footer identity line, the `/terms` legal notice and the `/privacy` request contact all read it. (b) Add the registered legal name and postal address to the `/terms` legal notice, "Who runs this site" (`src/pages/terms.astro:76-77`), per the UK Electronic Commerce Regulations 2002. Then update the "Only the impressum identity remains pending" header comment in `src/pages/terms.astro`.
- **Rationale for deferral**: a human launch decision; accepted as a deliberate placeholder.

### 7. Privacy Notice claims against live processor settings
- **Source**: `tasks/ms-5-review/handoffs/human-decision-result-1.md:24`; `tasks/ms-7-1/handoffs/generator-result-1.md:48`; `src/pages/privacy.astro:72,82`.
- **Priority**: high (launch-gating for the Privacy Notice's accuracy).
- **Scope**: confirm against live config:
  - PostHog runs in the EU region (`PUBLIC_POSTHOG_HOST` unset or EU);
  - PostHog project "IP data capture" is off (a dashboard setting; not controllable from `posthog-js` init);
  - PostHog event retention is 12 months;
  - Netlify and Cloudflare request logs roll over within about 30 days;
  - Cloudflare `__cf_bm` is the only cookie set.

  Amend `src/pages/privacy.astro` if any differ.
- **Rationale for deferral**: accepted as authored intent; there are no live accounts yet.

## Process Notes (no successor-spec work owed)

- **Astro ≥ 7.3.6 workaround.** When `astro` is upgraded to ≥ 7.3.6 (withastro/astro#18069), remove the dev-scan NOTE at `src/components/Analytics.astro:8-14` and `src/components/Lightbox.astro:71-77`. Until then, never write the literal lowercase `<` + `script` substring in an `.astro` frontmatter comment. Source: out-of-pipeline commit `f234f60d` (ms-review-full L1).
- **Copy drift (optional).** The three internalized copies (two token files, one schema) have no automatic drift detector, an accepted A4 limitation (`spec.md:102`). An optional monorepo `check:site-copies` script that `diff`s them is a possible nicety, not owed.
- **Article un-hide notes for the content spec.** Flip `SHOW_ARTICLES` in `src/config/features.ts`. That one edit reveals every gated surface, drops the article's `noindex`, and adds `/article/` to the sitemap: the `@astrojs/sitemap` `filter` in `astro.config.mjs` imports the same flag (ms-review-full M2; proven with a never-committed flag-`true` scratch build). Not supplied by the flag: `src/pages/article.astro` passes no `ogImage` (`:43-47`), and `BaseLayout` emits `og:image` only when one is passed, so an un-hidden article ships with no share image until one is authored.
