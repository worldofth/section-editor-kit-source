# Full-Spec Review: marketing-site

## Executive Summary

The spec delivered what it set out to build. A deploy-ready, standalone Astro brochureware site exists, and it and docs-site are independent nested repos that build from fresh clones at their current HEADs. Every closure gate is green: 2 fresh clones, 7 in-place site tokens, 4 root gates, 3 copy-fidelity diffs, the `site/` diff and the ZIP contract. All four env-driven URL swaps work end to end, which I proved with a swapped-env scratch build. The integration seams hold from producer to consumer.

The review still finds one unmet acceptance criterion and three gating gaps:

- **H1: the "all motion respects `prefers-reduced-motion`" criterion is not met.** Three shared elements keep a 250ms hover translation under reduced motion. I confirmed this live with agent-browser.
- **M1: A5 is not terminal.** Its row still reads `Pending`.
- **M4: the spec's deferrals have no durable record.** That includes the launch-gating impressum.

Recommendation: **REQUEST_CHANGES**. Everything except H1, M2 and M3 is documentary. H1, M2 and M3 are small edits in the nested marketing-site repo.

## Changes Overview

The spec's output lives in three places, enumerated separately as the prompt directs.

| File | Changes | Assessment |
|------|---------|------------|
| **Monorepo (outside the sites)**, `git diff 648bc18d~1..HEAD` | | |
| `.gitignore` | +7/-1 | PASS: anchored `/docs-site/` and `/marketing-site/` |
| `.ignore` | +11 (new) | PASS: re-includes both sites for rg; git unaffected |
| `README.md` | +12 | PASS: `## Nested Repos` (topology, refresh procedures, no remotes yet) |
| `eslint.config.js` | +11/-1 | PASS: both sites in `globalIgnores`; root lint green at HEAD |
| `vite.config.ts` | +6 | PASS: both sites in `test.exclude`; root test is 135 files, 2123/2123 |
| `netlify.toml` | -25 (deleted) | PASS: replaced by the per-repo tomls |
| `.context/**` | 455 files, +25739/-138 | PASS/WARN: spec tree, lessons and templates. A5 row not terminal (M1); register hygiene (L7) |
| **marketing-site (nested repo; entirely spec output)**, 75 tracked files, `d8a614a` + `32e17b9` | | |
| `astro.config.mjs` | 86 | WARN: sitemap `filter` hardcodes the `/article` substring instead of following `SHOW_ARTICLES` (M2) |
| `src/config/{urls,placeholder-hosts,features}.ts`, `src/env.d.ts` | 40/19/22/18 | PASS: single swap surface, proven by the swap build. `siteUrl` comment is stale (L5); `features.ts` over-claims "only edit" (M2) |
| `src/layouts/BaseLayout.astro` | 72 | PASS: canonical, OG and `noindex` derived from `Astro.site` |
| `src/components/elements/{Card,ArrowLink,ContentCard}.astro` | 35/51/37 | **FAIL**: hover translation not reduced-motion-gated (H1) |
| `src/components/elements/{Button,Icon}.astro` | 51/40 | PASS |
| `src/components/sections/SiteHeader.astro` | 178 | PASS: `f234f60d` wordmark link verified (L1, process only) |
| `src/components/sections/Footer.astro`, `src/pages/{terms,privacy}.astro` | 55/82/100 | WARN: maker contact literal in three files (M3); stale legal-review comment in terms (L2) |
| `src/components/sections/ProductShowcase.astro` | 34 | WARN: `transition-shadow` against the project's opacity cross-fade convention (L6) |
| other sections, `Lightbox.astro`, `Analytics.astro`, other pages | ≈1500 | PASS |
| `src/lib/analytics/*` | 130/94/50 | PASS: inert without a key; cookieless config matches the Privacy Notice |
| `src/pages/robots.txt.ts` | 27 | PASS: derived from `site` |
| `src/lib/__checks__/no-emdash.test.ts`, `__smoke__` | 325/7 | PASS: 53/53 |
| `scripts/build-kit-zip.mjs` | 428 | PASS/WARN: guard, determinism and fixture isolation all hold. Stale "placeholder README" comments (L4) |
| `scripts/build-{icons,og-images}.mjs`, `scripts/og-source/**` | 88/102 | PASS |
| `kit/README.md` | 102 | PASS: zero em dash and zero banned stem by manual sweep; placeholder wp.org URL is a tracked swap |
| `public/downloads/starterkit-kit.zip` | 238,827 B | PASS: sha `df02a50c…debfb7`, 163 entries, matches `git ls-files` of both themes plus Sage `public/build` plus README |
| `netlify.toml`, `.gitignore`, `.nvmrc` | 28/… | PASS/WARN: toml comment says SITE_URL is "the one" env var; there are six (L3) |
| **docs-site (nested repo; spec slice only)** | | |
| `src/styles/{skin.css,tokens.generated.css}` (ms-8-1) | +8/-2, +89 | PASS: diff against the canonical source is empty |
| `src/lib/field-reference/{generate.mjs,section.schema.json}` (ms-8-1) | +21/-?, +4766 | PASS: diff is empty; `check:field-reference` 43/43 |
| `netlify.toml`, `.gitignore`, `.nvmrc`, screenshot `RECIPE.md`/`manifest.yaml` (`7b7a388`, `de24602`) | +29/-3 | PASS |
| **Out-of-pipeline** `f234f60d` (SiteHeader, Analytics, Lightbox) | +27/-8 | PASS on content; process gap (L1) |

## What's Good

- **The self-containment architecture held from Phase 1 to closure.** The Phase 1 decision to internalize tokens let Phase 8's extraction be "boring", as the phase-8 reviewer put it. At current HEADs, both nested repos `git clone` → `npm ci` (registry) → build/type-check/test green. The one out-of-tree code path, `REPO_ROOT` in `build-kit-zip.mjs`, is guarded: the fresh clone logged `theme source not reachable … skipping regeneration (standalone-extraction guard)` and shipped the committed ZIP.
- **The single swap surface is real, not asserted.** A scratch build with `SITE_URL`, `DOCS_URL`, `WP_ORG_URL` and `FREEMIUM_URL` overridden swapped every canonical, OG, sitemap, robots, nav, CTA and footer URL, plus the analytics `data-wporg-host`. Zero `example.invalid` survived in the client JS. The only survivors were the 18 occurrences of the contact literal (M3).
- **The ZIP subsystem is coherent and byte-deterministic.** The committed, `dist/` and HEAD blobs are identical (`df02a50c…`). The ZIP is exactly `git ls-files` of both themes, plus 7 Sage `public/build` assets, plus a README byte-equal to `kit/README.md`. It contains no `node_modules/`, `vendor/`, `.git/`, `.env*` or logs. The `site/` diff over the spec range is empty, so fixture isolation held for the whole spec.
- **Analytics is honest.** It is inert without a key. Where a Privacy-Notice claim could not be honoured in code (IP capture is a PostHog dashboard setting), ms-7-1 flagged it rather than faking it. The Privacy Notice itself labels retention and region as "operating intent … confirmed as part of bringing analytics online".
- **The `SHOW_ARTICLES` gating is correct at every render surface.** The `index.astro` composition, `MechanismSpine` (5 links) and `article.astro` `noindex` are all gated. Built `dist/` links to `/article` from nowhere, and the sitemap lists 6 URLs without it.
- **Phase-over-phase learning was visible.** Voice-gate friction disappeared after ms-2-review Rec 1, and by ms-6-2 the generator reported "zero hits … composed directly against the terminology bank". The create-next-tasks loop moved its focus from dependency hygiene (P1–P3), to prompt contradictions (P4), to runtime ordering (P6–P7), to git safety (P8).

---

## Section 1: Code Findings

Issues found across all phases. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None.

### High (H)

**H1. Acceptance criterion 3 ("all motion respects `prefers-reduced-motion`") is unmet. Three shared elements keep a 250ms hover translation under reduced motion.**

- **Evidence (live).** I served the built site with `astro preview` and set `agent-browser set media reduced-motion`. `matchMedia('(prefers-reduced-motion: reduce)').matches === true`, and `getComputedStyle` gave:
  - `Card` (`/compare`): `transition-property: transform, translate, scale, rotate`, `transition-duration: 0.25s`;
  - `ArrowLink`'s arrow wrapper (`/compare`): same, `0.25s`;
  - `ContentCard`'s arrow (`/article`): same, `0.25s`.

  For contrast, the SiteHeader disclosure on the same page gave `0.001s`, because it is gated.
- **Source.**
  - `marketing-site/src/components/elements/Card.astro:28`: `transition-transform duration-[250ms] … hover:-translate-y-1`;
  - `ArrowLink.astro:51`: `transition-transform duration-[250ms] … group-hover/arrowlink:translate-x-[4px]`;
  - `ContentCard.astro:35`: `transition-transform … group-hover:translate-x-1`.

  None of them carries a `motion-reduce:` variant. No global reduced-motion rule exists either: the built CSS has only the Lightbox's and SiteHeader's gates.
- **Why phases missed it.** phase-2-review Appendix B checked **source parity**, not the criterion: "playground component sources carrying `prefers-reduced-motion` = {7} … Marketing components carrying it = those same 7 + Lightbox. Zero gap." The criterion is universally quantified ("all motion"). These three elements' sources had ungated motion, so a parity check could not see the gap. This is an inventory-domain error (Section 2).
- **Fix (nested marketing-site).** Suppress the decorative movement for reduced-motion users. Stacked variants keep the state change but drop the motion:
  - `Card.astro`: add `motion-reduce:transition-none motion-reduce:hover:translate-y-0`;
  - `ArrowLink.astro`: add `motion-reduce:transition-none motion-reduce:group-hover/arrowlink:translate-x-0` on the wrapper span;
  - `ContentCard.astro`: add `motion-reduce:transition-none motion-reduce:group-hover:translate-x-0` on the arrow span.

  The SiteHeader idiom `motion-reduce:duration-[1ms]` is also acceptable if the human prefers it. Then run `marketing-build`/`type-check`/`test` and the clone-with-delta build, and re-run the agent-browser probe: all three must read `0s` or `0.001s` under `set media reduced-motion`. Confirm `git -C marketing-site status` shows only the three files.

### Medium (M)

**M1. AVL A5 is non-terminal (`Pending (follow-up spec)`) at spec closure.** This is gating under template §5b and `flip-avl-row-at-validating-phase-not-closure`.

- Its code-side evidence landed in Phase 7: `cookieless_mode: 'always'`, `persistence: 'memory'`, and a browser check showing zero cookie, localStorage and sessionStorage writes and the `$posthog_cookieless` sentinel. Only the live-key dimension is deferred.
- **Disposition:** a bookkeeping flip to closed-with-deferral (docs-site A3 precedent). The exact cell texts are in Appendix C.
- **Route:** review-fix. The embedded `COORDINATION-NOTE (open): [ms-7-1] …` token text is not changed.

**M2. The `SHOW_ARTICLES` "single toggle" contract is broken by the sitemap filter.**

- `marketing-site/src/config/features.ts:9-11` says "Flipping this constant to `true` is the only edit the later content spec needs". `astro.config.mjs:41` excludes `/article` with `sitemap({ filter: (page) => !page.includes('/article') })`, a hardcoded substring that ignores the flag.
- Flipping the flag alone therefore un-hides the teaser and the spine links and drops `noindex`, but the article stays **out of the sitemap**.
- Worse, the filter is a substring match, so any future `/articles/<slug>` collection the content spec adds would also be silently excluded.
- The plan's Phase 3 gotcha names exactly this risk: "otherwise un-hiding later is a hunt".
- **Judgement:** this is a finding, not an acceptable leftover. The article route will be re-templated, but nothing points the content spec at `astro.config.mjs`, and the only pointer it has (`features.ts`) says otherwise.
- **Fix (nested marketing-site).** `astro.config.mjs` already imports from `./src/config/placeholder-hosts.ts`. Import `SHOW_ARTICLES` the same way and use `filter: (page) => SHOW_ARTICLES || !new URL(page).pathname.startsWith('/article/')`. Update the `astro.config.mjs:32-40` comment.
- **Also record** in `follow-up.md` Process Notes that `article.astro` passes no `ogImage` (`src/pages/article.astro:43-47`), so an un-hidden article ships with no OG image.
- **Verify:** the default build's sitemap is still 6 URLs without `/article`. A scratch build with the flag `true` (never committed) includes `/article/`.

**M3. The maker contact literal is hardcoded in three files, not two. It is a launch-gating swap that breaks the spec's "every swap is a single edit" requirement.**

- `contact@sek.example.invalid` appears at:
  - `src/components/sections/Footer.astro:48`;
  - `src/pages/terms.astro:72`;
  - `src/pages/privacy.astro:90`.
- The ms-5-1 sanctioned deviation and the Footer comment (`Footer.astro:20-24`, "The same literal appears on /terms") both count two. The ms-review-full prompt also counts two. The real count is three.
- The swap-env scratch build left **18** `sek.example.invalid` occurrences across 7 built pages after every other URL swapped.
- The Footer's rationale ("this section's static subset forbids the {expr} a config import would require") applies to the playground constraint the spec explicitly sets aside ("that subset is correct for a design source and wrong for a deployable product"). `Footer.astro` already imports `Button`.
- **Fix (recommended, nested marketing-site):**
  1. Add one export, e.g. `export const contactEmail = 'contact@sek.example.invalid'` in a new `src/config/identity.ts`. Use a plain constant rather than an env read: the identity is a content decision, not a deploy setting.
  2. Consume it at all three sites (`href={`mailto:${contactEmail}`}`).
  3. Correct the Footer comment.
- **Fallback, if the human keeps the sanctioned deviation:** the impressum token and `follow-up.md` item must list all three edit sites (both drafts below do).

**M4. The spec closes with no deferral record, and its one launch-gating item has no greppable home.**

- **The impressum placeholder.** It was accepted at ms-5-review as launch-gating (`tasks/ms-5-review/handoffs/human-decision-result-1.md:23`). It survives only as prose at `progress/session-020.md:67` and as a source comment. No `COORDINATION-NOTE` sweep can see it.
- **Unrecorded live-config confirmations.** The EU-region, retention and "IP capture turned off" claims in `privacy.astro:69,79` were accepted as intent "to be confirmed against the live PostHog config" (`ms-5-review/handoffs/human-decision-result-1.md:24`). The `[ms-7-1]` body says only "live key + runtime data wiring". The IP setting is a PostHog dashboard setting, flagged at `tasks/ms-7-1/handoffs/generator-result-1.md:48`.
- **Live notes with no successor spec.** Five live notes point at a "live-wiring follow-up spec" that does not exist, and the register stops being swept once this spec closes.
- **Fix:** review-fix writes `follow-up.md` (Appendix F) and hands the impressum token, plus the merged token if approved, to documentation (Appendix D).

### Low (L)

**L1. The out-of-pipeline commit `f234f60d` went unreviewed until closure. Its content is sound.**

- It changed the shared header and two components after the Phase 2 road-tests, and no phase review saw it.
- **Wordmark:**
  - `SiteHeader.astro:122-127` is `<a href="/" aria-label="SEK, home" aria-current={isCurrentRoute('/') ? 'page' : undefined}>`.
  - The nav has no Home link (`navLinks` = How it works / Compare / Docs), so on `/` the wordmark is the **only** `aria-current="page"`. Built `dist/index.html` has exactly one. There is no duplication or conflict.
  - On `/compare`, the two `aria-current` links are the pre-existing desktop and mobile nav pair (ms-2-3 design, separately labelled landmarks).
  - The accessible name starts with the visible text (WCAG 2.5.3).
  - Focus treatment `focus-visible:outline-2 outline-offset-4 outline-[color:var(--sek-color-primary)]` is identical to the desktop nav links.
  - Its `transition-opacity` hover is an opacity change, not motion, and matches the nav links' `transition-colors` treatment.
- **Workaround comments** (`Analytics.astro:8-14`, `Lightbox.astro:71-77`): accurate for the installed `astro@7.3.5` (range `^7.3.2`, lockfile-pinned). No `<script` substring remains in any `.astro` frontmatter comment; the remaining hits are in `.ts` files and real `<script>` tags.
- **No code change.** Process routing: Section 3 Rec 2. The 7.3.6 removal trigger goes into the `follow-up.md` Process Notes.

**L2. The legal-review comment in `terms.astro` is stale.** `src/pages/terms.astro:14-17` says the MIT scope, the GPL distinction and the no-warranty clause "are pending human legal review before launch". ms-5-review accepted all three (`human-decision-result-1.md:20-22`); only the impressum identity remains pending. **Fix (nested marketing-site):** reword so only the registered legal name and postal address are pending. Never write the literal lowercase `<` + `script` substring in a frontmatter comment (Astro 7.3.2–7.3.5 dev scan, `f234f60d`).

**L3. The `netlify.toml` comment understates the build env.** `marketing-site/netlify.toml:11-13` calls `SITE_URL` "The one real-world env var this build reads". The build reads six:
- `SITE_URL`, `DOCS_URL`, `WP_ORG_URL`, `FREEMIUM_URL` (`src/env.d.ts:7-10`);
- `PUBLIC_POSTHOG_KEY`, `PUBLIC_POSTHOG_HOST` (`:16-17`).

A live-wiring author who trusts the toml would set one. **Fix:** reword the comment to list all six (or point at `src/env.d.ts`). `follow-up.md` item 1 lists them.

**L4. Stale "placeholder README" comments in the kit script.** `scripts/build-kit-zip.mjs:75-79` ("This is a deliberate placeholder … ms-6-2 authors the full kit README content") and `:181-183` ("and the placeholder README") predate ms-6-2. No review raised them. **Fix:** say that `kit/README.md` is the authored kit README, copied verbatim to the ZIP root.

**L5. The `siteUrl` design is sound, but its justification is stale.**

- **Assessment: a sound single-swap point, not a two-source drift risk.**
  - Both readers fall back to the one `PLACEHOLDER_SITE_URL` literal.
  - Both read the same `SITE_URL` var: `process.env` in the config, `import.meta.env` server-side in `urls.ts`.
  - The swap build proved that one env setting moves canonical, OG, sitemap and robots together.
- **The stale part:** `src/config/urls.ts:22-27` names "The expected consumer is Phase 7 — the sitemap + OG-image generation". Phase 7 used `Astro.site` for both, so `siteUrl` has no consumer and its stated reason no longer holds.
- **Fix:** reword it to "not consumed; `Astro.site` is the canonical source in Astro context; kept as the spec's named `siteUrl` record entry (spec Data Models) for any future non-Astro script". Do not delete it, per the ms-3-review decision (`human-decision-result-1.md:12`).

**L6. `ProductShowcase.astro:27` transitions `box-shadow`** (`shadow-md transition-shadow … hover:shadow-lg`, lifted verbatim from the playground). That is paint-bound. `Card.astro:28` already uses the project's opacity cross-fade (`::before` at rest, `::after` elevated, opacity transition). **Fix:** apply the same `::before`/`::after` cross-fade to the lightbox trigger button, or accept it and record why.

**L7. Register hygiene at closure.**

- **(a)** Older `(open)` copies of still-deferred notes remain: `[ms-7-1]` at `session-025.md:81` and `session-027.md:30`; `[ms-7-2]` at `session-025.md:45`, `session-025.md:83` and `session-027.md:28`. Flip them per Appendix D.
- **(b)** The `[ms-6-2]` live body (`session-028.md:87`) quotes `https://wordpress.org/plugins/`, but `kit/README.md:19` and `src/config/urls.ts:36` carry `https://wordpress-org.example.invalid`. The inbound pointer (`plugin-directory-submission/spec.md:151`) already has the right value. Correct it in `follow-up.md` only; never rewrite the body.

**L8. docs-site's own `follow-up.md` is stale after extraction.** `.context/praxis/specs/docs-site/follow-up.md` item 2 scopes a live check that "the whole-repo checkout resolves the relative `../src/styles/tokens.generated.css` import … from the `docs-site/` base directory". ms-8-1 removed that import, and ms-8-2 moved docs-site to its own repo with no `base`. Item 1 (domain + `site` + sitemap) overlaps `[ms-8-review]`. **Fix:** append a dated "Superseded context" note under items 1–2. It should say that docs-site is now a standalone repo with internalized copies; that the live verification is now of that repo's root `netlify.toml`; and that the domain and `site` binding is cross-referenced by `marketing-site/follow-up.md` item 4. Do not rewrite the items.

**L9. The deviation register is internally inconsistent.**

- The same class of gate-driven voice fix is counted in ms-2-4, ms-2-5 and ms-3-1 but not in ms-1-5 or ms-3-3.
- ms-2-1, ms-2-2 and ms-2-3 reported deviations in their generator results (e.g. `ms-2-1/handoffs/generator-result-1.md:27-30`) that `tasks/index.yaml` records as `deviations: []`.
- 11 of the 19 budget-counted entries are `pre_approved: true`.
- **Fix:** no history rewrite. The documentation step records the reconciled reading (see Section 3, "Deviation-budget overrun") in the closure session. Calibration is Section 3 Rec 3.

### End-to-End Data Flow Analysis

| Producer | Consumers traced | Result |
|---|---|---|
| `src/config/placeholder-hosts.ts` `PLACEHOLDER_SITE_URL` | `astro.config.mjs:51` `site`; `urls.ts:29` `siteUrl` | One literal, two readers of the same env var. Sound (L5) |
| `astro.config.mjs` `site` | `BaseLayout.astro:24-25` canonical/OG; `@astrojs/sitemap`; `robots.txt.ts:20` | Swap build: all moved to `https://sek-swap.test/…` |
| `urls.ts` `docsUrl` | `SiteHeader` nav (25 built hrefs) | Swapped (25/25) |
| `urls.ts` `wpOrgUrl` | `CompareMatrix`, `compare.astro`, `starter-kit.astro`, `terms.astro` (5 hrefs); `Analytics.astro:41` → `data-wporg-host` → `initAnalytics` outbound detection | Swapped (5/5 plus `data-wporg-host="wporg-swap.test"`). The client bundle holds no placeholder |
| `urls.ts` `freemiumUrl` | 2 hrefs | Swapped |
| `kit/README.md` wp.org URL | the ZIP root `README.md` | Static, not env-driven; tracked by `[ms-6-2]` plus the inbound pointer |
| Maker contact | Footer, terms, privacy | **Three literals** (M3) |
| `features.ts` `SHOW_ARTICLES` | `index.astro:126`; `MechanismSpine.astro:61,69,77,85,101`; `article.astro:46` | All gated. **Not** the sitemap filter (M2) |
| `build-kit-zip.mjs` → `public/downloads/starterkit-kit.zip` | `astro:build:start` hook → `dist/downloads/`; `StarterKitHero`/`ConvertBand` `href="/downloads/starterkit-kit.zip"` (2 in `dist/starter-kit/index.html`); analytics `DOWNLOAD_HREF_PREFIX` | In place: "ZIP is fresh" skip. Fresh clone: guard skip. Hashes equal |
| `PUBLIC_POSTHOG_KEY` | `index.ts:44-47` guard | Absent, so the function returns before any snippet, network or global |
| Analytics config ↔ `privacy.astro` | `cookieless_mode`, `persistence: 'memory'`, `$geoip_disable`, EU host default | Matches; the dashboard-only claims (IP, retention) are labelled intent (M4 item) |

**One dead end:** `siteUrl` has no consumer, by documented design (L5). There are no consumers without a producer.

### Cross-Phase Consistency

- **Motion model.** Phase 2's per-component reduced-motion model is consistent across sections, but it was never extended to the elements whose sources lacked a gate (H1). Phase 7's analytics and Phase 5's legal pages added no motion.
- **Shadow animation.** `Card` (P2, element) uses the opacity cross-fade; `ProductShowcase` (P2, section) transitions `box-shadow` (L6). Same phase, two idioms, both verbatim lifts.
- **Config-surface discipline.** P1 established "one config module". P3 threaded every URL through it. P5 departed for the mailto, a sanctioned deviation (M3). P7 derived `site` consumers from `Astro.site` rather than `siteUrl` (consistent value, L5).
- **Comment accuracy over time.** Four comments were written in one phase and overtaken by a later one: `build-kit-zip.mjs` README pin (P6 → P6), `urls.ts` `siteUrl` (P1 → P7), `netlify.toml` env (P7), `terms.astro` legal review (P5 → P5 review). Each is individually Low (L2–L5). Together they show that phase reviews checked comments against their own phase only.

### Completeness Check

- **Planned and built:** all eight phases; 21 implementation tasks plus 8 reviews.
- **Dropped:**
  - the optional topology diagram (human decision at ms-8-review, replaced by the README section);
  - remotes (human-deferred).
- **Unplanned additions:**
  - `placeholder-hosts.ts` (ms-1-review L1);
  - `src/env.d.ts` (ms-1-4);
  - the OG rasterizer `scripts/build-og-images.mjs` with committed SVG sources and fonts (ms-7-2);
  - the robots endpoint instead of a static file (ms-7-2);
  - the committed ZIP (ms-8-2);
  - root `.ignore` (ms-8-review).

  All are recorded.
- **Explicitly deferred by the spec** (not gaps): live PostHog, Cloudflare, Netlify and domain; the launch article; the wp.org listing. They must be recorded, and M4 records them.
- **Concept-in-N-files check:**
  - The contact identity appears in 3 files, but the docs count 2 (M3).
  - The article-hide concept is in 4 places, but the docs claim 1 edit (M2).

### Component Boundary Analysis

- **marketing-site ↔ monorepo:** a clean one-way read. The guarded `REPO_ROOT` is used only for ZIP regeneration from the monorepo working tree. Root lint and test exclude both sites (verified green).
- **marketing-site ↔ docs-site:** coupled only through `DOCS_URL`, which is env-driven.
- **marketing-site ↔ plugin-directory-submission:** an inbound pointer exists with the correct placeholder value and the three-step multi-repo procedure.
- **marketing-site ↔ docs-site spec records:** the docs-site `follow-up.md` items 1–2 overlap and are partly stale (L8).
- **Analytics ↔ urls.ts:** the server-side resolution passed through a data attribute keeps the non-`PUBLIC_` var out of the client bundle (correct boundary, ms-7-1 deviation 3).
- No overlapping responsibilities and no stale cross-component references were found.

### Previous Review Integration

- **Phases 1–7:** every reviewer APPROVE became a human "fix all". 16 of 18 Lows were fixed, including two the reviewer said needed no action (P6, P7). Phase 8: REQUEST_CHANGES, fix all; L4 (remotes) was human-deferred and L6 was handed over as a token.
- **Items marked "address later" or deferred:**
  - ms-4-review: content-authoring variant promotion deferred. Resolved in place at ms-6-review (see Section 3).
  - ms-5-review: impressum and live-config caveats. **Fell through**: never tokenized (M4).
  - ms-7-review: A5 "stays Pending, accepted". Correct at Phase 7; now due (M1).
  - ms-8-review: remotes deferral, the `check:site-copies` option, and the `[ms-8-2]`/`[ms-7-2]` merge "at closure". All are handled in Appendices D–F.
- **Nothing addressed silently or regressed**, except that phase 2's AC verdict (Appendix B "Verdict: MET") was wrong for the elements (H1).

### Spec Fidelity

- **Intentional, recorded deviations:**
  - robots endpoint;
  - OG via SVG + sharp;
  - committed ZIP;
  - cookieless mode as the primary mechanism;
  - mailto outside `urls.ts`;
  - schema internalization in docs-site;
  - NODE_VERSION pin;
  - remotes deferred.

  Each is in `tasks/index.yaml` `deviations` with rationale.
- **Silent drift:**
  - the reduced-motion gap (H1): the spec says "All motion is gated … per component", and no record acknowledges the three elements;
  - the sitemap filter not following the flag (M2): the plan required "a single toggle";
  - four stale comments (L2–L5).
- **Spec-table hygiene:** the spec's Implementation Phases "Status" column reads `pending` for all eight phases, and the plan's Success Criteria are unticked. This matches the docs-site and rest-security-hardening precedents, so it is a cross-spec convention rather than a finding; no action is proposed.

### Process Observations

#### Systemic Friction Points

1. **zsh shell hazards** were the most persistent friction, recurring in P2, P4, P5, P7 and P8: `PIPESTATUS`, bare `=====` separators, `$stem[...]` subscripts, and unquoted word-split. Examples: ms-5-1 gen:21; ms-8-1 gen:7; ms-8-2 gen:17, eval:11, verify:17. Fixes kept landing in reviewer and evaluator templates until ms-8-review Rec 4 put them in `generator/general.md`. This review hit the `=====` trap twice despite the prompt's warning: a `=====-` echo separator was parsed as a command.
2. **Preview-server teardown by command-name `pkill`** failed in P2, P3 and P7 (ms-2-3 gen:10, ms-3-3 gen:19, ms-7-1 gen:22 and eval:10). It recurred *after* the `server-process-discovery-is-port-keyed` lesson was created at ms-3-review. New datum from this review: `astro@7.3.5`'s `astro preview` daemonizes and prints "(pid N) Stop: astro preview stop". The backgrounded shell exits immediately, so a background-task "completed" signal does not mean the server stopped.
3. **agent-browser command-shape guessing** (P2, P3, P7): `resize`/`viewport`, `--full-page`, and in P7 the network-route surface. Each new subcommand gets rediscovered.
4. **Documentation-step judgement friction**, persistent across all phases:
   - inferring `pre_approved`/`budget_counted` (ms-1-5, ms-3-1, ms-3-3, ms-7-2, ms-8-2);
   - AVL "partial evidence" framing (ms-1-5, ms-3-1, ms-4-1, ms-7-1, ms-8-1, ms-8-2);
   - note re-carry load (ms-4-1, ms-7-2, ms-8-2, ms-8-review).

   These feed L9 and M1.

#### Phase-over-Phase Improvement

- P1 was near zero.
- P2 was the peak: voice gate, browser CLI, pkill, Tailwind preflight.
- P3 fell, apart from allowlist line drift, which was fixed by content-anchor keying.
- P4–P5 had zsh enumeration hazards.
- P6 was the cleanest: ms-6-2's generator, evaluator and documentation all reported zero friction.
- P7 reintroduced browser network and pkill friction.
- P8 had zsh `PIPESTATUS` and `=====`.

The voice-gate and allowlist classes were permanently fixed by template changes. The shell and browser-CLI classes persisted because each phase found a new subcommand or shell construct.

#### Step-Specific Patterns

- **Generators** carried most friction: 19 of 21 reflections have non-empty `tool_friction`.
- **Evaluators** were mostly clean (12 of 21 empty) and explicitly credited the generator's documented gotchas (ms-2-4 eval:12).
- **Documentation (haiku)** had almost no tool friction but recurring classification friction (above).
- **Reflection hygiene:** `ms-6-1/handoffs/process-reflection-documentation.md` is missing, and 17 of 28 documentation reflections are free-form rather than the YAML template.

#### Prompt Improvement Recommendations

- `templates/review/phase-review.md` (Appendix/AC verification): verify universally quantified ACs against the requirement's domain. Evidence: H1 (P2) and M2 (P3's "single flag audit" did not inspect `astro.config.mjs`, added in P7). This is Section 3 Rec 1.
- `templates/review/phase-review.md` (Context Loading): add an out-of-pipeline-commit sweep. Evidence: `f234f60d` (between P7 and P8) was visible only to the closure task's create-next-tasks review. This is Rec 2.
- `templates/documentation/deviation.md` plus `templates/handoff/generator-result.md`: carry `pre_approved`/`budget_counted` from the generator. Evidence: ms-3-3 doc:17 ("I had to infer them"), the ms-2-1/2-2/2-3 unrecorded deviations, and L9. This is Rec 3.
- `.context/praxis/config/commands.json` `browser-testing` and the port-keyed lesson: add the Astro 7.3 `astro preview stop` daemon behaviour (this review) and the `network route "**/*"` prerequisite (ms-7-1 eval:18). This is Section 2.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

| Lesson | Prescribed (tasks) | Self-reported | Code / evidence verdict |
|---|---|---|---|
| `test-failures-never-out-of-scope` (5) | 10 | 9 of 10, plus many unprescribed | **Effective for scoped gates, blind to unlisted ones.** Root lint was red from ms-7-1 (`952b1abd`) to ms-8-review because the ISP profile marked root gates N/A by assumption (fixed by ms-8-review Rec 1). All 16 closure gates are green at HEAD |
| `enumerate-then-reconcile-for-completeness-contracts` (3) | 8 | 7 | **Effective for copy; misapplied for motion.** The banned-term and em-dash enumerations held: this review re-ran the per-stem sweep over `kit/README.md` (outside the gate's scan roots) and found zero. Phase 2's reduced-motion reconcile enumerated the *source's gated set*, not the *domain of motion-bearing elements*, and declared "all motion" met (H1) |
| `schema-generation-invariant` (3) | 5 | 5 | **Confirmed.** All three copies are diff-empty at HEAD. The ZIP is produced only by the script and is byte-deterministic |
| `handoff-runtime-read` (3) | 5 | 5 (plus about 20 unprescribed) | Confirmed. Authoritative handoffs were read at runtime throughout |
| `spec-assumption-verification` | 3 | 3 | Effective. ms-3-3 found 5 un-gated article links that the prompt assumed might not exist; ms-7-1 caught three prompt factual errors |
| `agent-git-discipline` (3) | 3 | 2 | Confirmed. One initial commit per nested repo; this review's only write-capable git was `git clone` into realpath-fenced `mktemp -d` dirs, all removed |
| `fixture-isolation-for-round-trip-tests` (5) | 1 (ms-6-1) | 1 | **Confirmed across the whole spec:** `git diff 648bc18d~1..HEAD --stat -- site/` is empty; the script's self-check backstop is in place |
| `subprocess-injection-via-args-array`, `host-vs-container-path-discipline` | 1 each | 1 each | Confirmed (`execFile` and arrays only; no `shell: true`) |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` | 2 | 2 | Confirmed. The browser gate was agent-browser throughout |
| `nested-repo-extraction-inheritance-breaks` (2) | 2 (ms-8-review, ms-review-full) | 1 (plus this review) | **Effective at closure.** Every load-bearing sweep here used an explicit site path with a positive control (e.g. `Sage` ×6 in `kit/README.md`) |
| `flip-avl-row-at-validating-phase-not-closure` (3) | 1 (ms-review-full) | n/a | **Did not prevent A5 reaching closure non-terminal**, because A5's evidence split: code-side landed in P7, the live side is out of spec. The lesson offers no terminal state for split assumptions (M1) |
| `server-process-discovery-is-port-keyed` (2) | created at ms-3-review | regressed in ms-7-1 | Partly effective; the regression is noted above |

### Suggested Actions

- **Sharpen `enumerate-then-reconcile-for-completeness-contracts`** (weight unchanged at 3). Add an "inventory domain" facet: when the requirement is universally quantified ("all motion", "every URL"), enumerate the requirement's domain from the live tree or built output (every element with a `transition`/`translate`/`animation` utility), not the source's existing coverage. Source parity proves fidelity, not conformance. Origin: ms-review-full H1 (phase-2 Appendix B "same 7 … Zero gap").
- **Sharpen `flip-avl-row-at-validating-phase-not-closure`** (weight unchanged at 3). Add a named terminal disposition for split-evidence assumptions: `Confirmed (code-side); closed-with-deferral (<live dimension> → follow-up.md)`, or `Refined; closed-with-deferral …` when the local evidence is partial. Apply it **at the phase where the local evidence lands**, and route the live dimension to a coordination note plus the eventual `follow-up.md`. Origin: docs-site A3 at ds-review-full, and marketing-site A5 here. That is two occurrences across two specs.
- **Weight +1 for `server-process-discovery-is-port-keyed`** (2 → 3), with an addendum. Evidence: it regressed in ms-7-1 after creation (gen:22 "exit 144", eval:10 "failed exactly as predicted"). Addendum: `astro@7.3.x` `astro preview` daemonizes (prints a pid and `astro preview stop`), so stop it with `npx astro preview stop` and confirm with a port probe. The backgrounded shell's exit does not mean teardown.
- **No new lesson** for `re-read-globals-replaced-by-late-loading-libraries`. Its bar is "a second **spec**" (`ms-7-review/handoffs/review-result-1.md:101`), so it cannot be met inside marketing-site. Keep it flagged.
- **No new lesson** for the node-build-script cleanup-ordering trap. The template note already landed at `templates/generator/node-build-script.md:29` (commit `6b0f4a76`, ms-6-review), so only the lesson is parked, and no second occurrence happened (ms-7-2's OG script and ms-8-review's `zipStagingDir` rewrite).
- **No deprecations or merges.** `netlify-root-toml-base-relative-publish` was already updated at ms-8-review.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

#### Per-Task Analysis

**Phase 1**

| Task | Prompt effectiveness | Prompt issues | Template fit | Validations |
|---|---|---|---|---|
| ms-1-1 | High; single pass | none | Mode-B / ISP correct | correct |
| ms-1-2 | High; byte-identical copy | none | correct | correct; token diff added |
| ms-1-3 | High; pre-approved Fontsource fallback not needed; A2 Confirmed | Plan ordering defect (needs ms-1-4) caught at creation | correct | dist self-hosting sweep: good |
| ms-1-4 | High; plus unplanned `env.d.ts` | Typing requirement for `import.meta.env` unstated (gen:8–9) | correct | correct |
| ms-1-5 | High; mutation self-test | Self-inflicted literal-glyph deviation despite the prompt warning | correct | non-vacuity probe: good |

**Phase 2**

| Task | Prompt effectiveness | Prompt issues | Template fit | Validations |
|---|---|---|---|---|
| ms-2-1, 2-2, 2-3 | Lifts landed | **Verify omitted `npm test`**, so voice-gate collisions were found late (fixed by ms-2-review Rec 1); deviations were reported but not recorded in the index (L9) | correct | missing `marketing-test` |
| ms-2-4 | High; native `<dialog>` | Same omission | correct, deviation doc | browser gate good |
| ms-2-5 | Wiring landed; per-section Lightbox mount became M1 | `/screenshots/` sweep pattern could not certify zero (L2) | correct | missing a reduced-motion domain check (H1 root cause sits in the review, but the prompt's "port each component's own block" also framed motion as source parity) |

**Phase 3**

| Task | Prompt effectiveness | Prompt issues | Template fit | Validations |
|---|---|---|---|---|
| ms-3-1 | High; found the BaseLayout body-chrome gap | Literal evaluator sweeps gave false positives | correct | good |
| ms-3-2 | High; no deviations | none | correct | good |
| ms-3-3 | High; found 5 links | Two extra `#` exemptions caused by prompt scoping; the single-flag audit could not foresee P7's sitemap filter (M2) | correct | single-flag audit good at the time |

**Phases 4–6**

| Task | Prompt effectiveness | Prompt issues | Template fit | Validations |
|---|---|---|---|---|
| ms-4-1 | High | Internal contradiction: italics→weight vs "do not change structure" (fixed by ms-4-review Rec 1) | Content-Authoring shape correct; opus override justified | correct |
| ms-5-1 | High; single iteration | The sanctioned mailto deviation counted two sites when the result was three (M3) | correct | correct |
| ms-6-1 | High; A1 Confirmed in docker | none | node-build-script shape correct | four-phase audit strong |
| ms-6-2 | High; zero friction | "READMEs" plural title | correct | manual README sweep correctly mandated (kit/ is outside the gate) |

**Phases 7–8**

| Task | Prompt effectiveness | Prompt issues | Template fit | Validations |
|---|---|---|---|---|
| ms-7-1 | Design landed | **Three prompt factual errors** (IP capture as init option, `persistence`-only, client import of a non-`PUBLIC_` var), all caught by mandated verification | correct | browser network-log gate good |
| ms-7-2 | High | Font environment unanticipated; netlify `base` corrected pre-dispatch; **toml comment states one env var** (L3) | correct | built-output assertions good |
| ms-8-1 | High; avoided the `SCHEMA_LABEL` trap | none | correct | isolated-copy plus non-vacuity probes strong |
| ms-8-2 | High; three reproducible rehearsals | Parity check tracked-set only (fixed by M1 at ms-8-review); `set -e` shapes in the prompt | custom extended pipeline, effective | root lint and test missing (ISP premise) |

The eight review tasks used the spine overlay effectively. P1–P3 had two appendices each, P4–P8 one. Review-fix scope compensation was needed in 8 of 8.

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution.** It improved markedly. P1–P3 prompts omitted `npm test`, used literal-only sweeps and line-keyed allowlists. P4–P8 prompts carried content-anchor discipline, sanctioned-deviation clauses, independent re-verification and state-robust note checks. Customisation counts grew from about 4 per manifest to 7–10, although `generator/general.md:112` asks authors to cite the sub-profile rather than restate it (only ms-8-1 complied in full).
- **Task-creation handoff usefulness.** High where read at runtime. ms-6-2 read ms-6-1's README cross-task contract; ms-7-1 pinned its instrumentation design. The one gap: ms-5-1's two-site contact count was never re-checked when privacy also used the literal.
- **create-next-tasks review loop effectiveness.** It caught dependency ordering, lesson hygiene, prompt contradictions, runtime hook ordering, and git and shell safety. It **missed** framework and API facts (ms-7-1), environment prerequisites (ms-7-2), ignore-rule coverage (ms-8-2), the ISP traversal premise, and the reduced-motion domain gap. Every miss was a claim about the external world or the built artefact, not about prompt structure. The loop reviews prompts, not reality, so mandated verification inside the generator and evaluator remains the right backstop.
- **Systemic patterns.** The Mode-B / ISP pair fit all 21 implementation tasks. The one systematic template defect, the ISP premise, was fixed at ms-8-review. Six recurring customisations are template-worthy (table below).

#### APPROVE → "fix all" in phases 1–7

**Evidence.** In 7 of 7 phases the reviewer recommended APPROVE and the human chose REQUEST_CHANGES, fix all. 16 of 18 Lows were fixed, including P6's "need no code change" and P7's "No action required this phase". Every one of those reviews also reported zero C/H.

**What it says about calibration.** It does **not** show Lows were under-rated; they were cheap and genuinely worth fixing. What it shows is that the template's recommendation axis conflates two questions: "is the phase coherent?" (APPROVE) and "does review-fix have work?" (it almost always did). Combined with the template's "All severities are equally actionable — do not skip low-severity items", APPROVE has effectively meant "approve after fixing everything". That is information the human re-supplies every time.

**The opposite failure.** The same reviews passed one AC verdict that was wrong (phase 2, H1). Calibration risk sits in *verification method*, not severity labels.

**Recommendation.** Rec 4: make the expected review-fix load explicit and move "no action needed" items out of the findings list.

#### Deviation-budget overrun (19 against the plan's 6–8)

| Class | Count (budget-counted) | Evidence |
|---|---|---|
| Pre-approved / prompt-sanctioned | **11** | ms-3-1 #3 (a deliverable, not a deviation); ms-4-1 #1–2; ms-5-1 #2; ms-7-1 #2, #5 (#5 mislabelled: a runtime bug fix); ms-7-2 #1–2; ms-8-1 #1; ms-8-2 #1–2 |
| Gate-driven mechanical voice fixes | **5** | ms-2-4 #1; ms-2-5 #1–3; ms-3-1 #2 (ms-1-5, 2-1, 2-2, 2-3 and 3-3's identical class were not counted) |
| Genuine discovery or drift | **3** | ms-3-1 #1 (BaseLayout body chrome); ms-7-1 #1 (cookieless_mode); ms-7-1 #3 (non-`PUBLIC_` env in the client) |

**Verdict.** The overrun comes from the counting rule, not from real drift, and the plan's novelty estimate was about right. The three genuine discoveries plus the uncounted genuine ones (ms-7-2 #3 font environment, ms-8-2 #7 ignore coverage) total five, inside the plan's 6–8 band. `expected_per_10_tasks: 3` × 31 tasks (reviews included) also differs from the plan's 21-task basis.

**On the Review Trigger.** "3+ tasks deviate from plan" fired by ms-3-1, but per-phase reviews already ran after every phase, so the trigger added nothing.

**Calibration (Rec 3):**
- `pre_approved: true` implies `budget_counted: false`, tallied separately as `sanctioned_count`;
- gate-mandated in-scope fixes are recorded as "in-scope fix", not as a deviation;
- the generator result carries both flags so documentation never infers them;
- the plan-time budget is stated per implementation task, excluding reviews.

#### Conditional promotions parked by phase reviews

| Candidate | Bar (source) | Status at closure |
|---|---|---|
| Standalone `generator/content-authoring.md` | "If a third distinct sub-package adopts the shape" (`templates/generator/general.md:121`); promoted in place at ms-6-review | **Not met.** Still two sub-packages; ms-7-1 used the parent profile |
| `base/irreversible-operation-pipeline.yaml` | "Promote it to a base pipeline YAML on a second use" (`composition-diagram.md:64`) | **Not met.** One use (ms-8-2) |
| `node-build-script.md` cleanup-ordering note | ms-6-review: "If a second build-script generator hits the same shape, promote then" | **Template part already landed** (`node-build-script.md:29`, commit `6b0f4a76`); this prompt's "parked" status is stale for it. The lesson is not met |
| `re-read-globals-replaced-by-late-loading-libraries` lesson | "a second spec" (`ms-7-review/handoffs/review-result-1.md:101`) | **Not met.** Out of reach within one spec |

**New candidate that has met its bar: a deferral-record step in `full-spec-review.md`.** Both docs-site (ds-review-full) and marketing-site (this review) had to bolt a `follow-up.md` deferral record and a closure register model onto the base template through the task prompt. That is two uses across two specs. Rec 5.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| ms-1-1 | 1 | standard-pipeline.yaml | 4 | Adds 3 `commands.json` tokens |
| ms-1-2 | 1 | standard-pipeline.yaml | 4 | Token byte-diff gate |
| ms-1-3 | 1 | standard-pipeline.yaml | 5 | Dependency on ms-1-4 added; Fontsource fallback pre-flagged |
| ms-1-4 | 1 | standard-pipeline.yaml | 4 | — |
| ms-1-5 | 1 | standard-pipeline.yaml | 4 | Mutation self-test |
| ms-1-review | 1 | review-pipeline.yaml | 4 | 2 appendices |
| ms-2-1 | 2 | standard-pipeline.yaml | 4 | Own sprite build |
| ms-2-2 | 2 | standard-pipeline.yaml | 4 | Rhythm block pinned to global.css |
| ms-2-3 | 2 | standard-pipeline.yaml | 4 | Browser phase moved to Astro preview |
| ms-2-4 | 2 | standard-pipeline.yaml | 3 | From-scratch `<dialog>`; deviation doc |
| ms-2-5 | 2 | standard-pipeline.yaml | 4 | Must-be-zero sweep |
| ms-2-review | 2 | review-pipeline.yaml | 4 | 2 appendices |
| ms-3-1 | 3 | standard-pipeline.yaml | 4 | Reality deltas |
| ms-3-2 | 3 | standard-pipeline.yaml | 4 | — |
| ms-3-3 | 3 | standard-pipeline.yaml | 4 | Single-flag audit |
| ms-3-review | 3 | review-pipeline.yaml | 5 | Spec-designated trigger |
| ms-4-1 | 4 | standard-pipeline.yaml | 8 | Content-Authoring shape; opus evaluator |
| ms-4-review | 4 | review-pipeline.yaml | 6 | 1 appendix |
| ms-5-1 | 5 | standard-pipeline.yaml | 9 | Content-Authoring; legal flag |
| ms-5-review | 5 | review-pipeline.yaml | 7 | Legal correctness routed to the human |
| ms-6-1 | 6 | standard-pipeline.yaml | 10 | Node build-script brief (departs from Mode-B) |
| ms-6-2 | 6 | standard-pipeline.yaml | 10 | Manual README sweep |
| ms-6-review | 6 | review-pipeline.yaml | 9 | Maker sign-offs |
| ms-7-1 | 7 | standard-pipeline.yaml | 9 | Instrumentation design pinned |
| ms-7-2 | 7 | standard-pipeline.yaml | 9 | `base` corrected pre-dispatch |
| ms-7-review | 7 | review-pipeline.yaml | 9 | OG/robots sign-offs |
| ms-8-1 | 8 | standard-pipeline.yaml | 7 | Scope widened (schema) |
| ms-8-2 | 8 | standard-pipeline.yaml (extended) | 10 | `type: human` extraction plus custom verify step |
| ms-8-review | 8 | review-pipeline.yaml | 9 | Three-repo commit model; fresh-clone proof |

### Cross-Phase Template Usage

**Template: `generator/general.md`, Mode-B / `self-contained-astro-subpackage`** (21 tasks, 8 phases)
- P1–P3: followed structure. Verify lacked `npm test` until ms-2-review Rec 1.
- P4–P6: Content-Authoring sub-variant (ms-4-1, 5-1, 6-2); node-build-script departure for ms-6-1.
- P7–P8: parent profile; zsh hazards subsection added at ms-8-review.
- **Evolution assessment: well-evolved.** Customisations became template text: the `npm test` Verify, the content-authoring sub-variant, the zsh hazards, and the ISP verified-exclusion rule.

**Template: `evaluator/prompt.md`, Isolated Sub-Package profile** (21 tasks)
- Phases 1–8: root tokens marked N/A on a false premise until ms-8-review Rec 1.
- **Evolution assessment: corrected late.** The red root lint was latent for two phases.

**Template: `review/phase-review.md` + `review-pipeline.yaml`** (8 tasks)
- P1–P3: 2 appendices each. P4–P8: 1 appendix plus "independent re-verification".
- Review-fix scope compensation was needed in 8 of 8.
- **Evolution assessment: well-evolved**, with the AC-verification method gap (Rec 1).

**Template: `documentation/deviation.md`** (13 tasks)
- Persistent flag-inference friction (L9).
- **Evolution assessment: poorly-evolved** on the counting rule (Rec 3).

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Validations corrected from the create-tasks default to sub-package tokens | 16 | ms-2-1…ms-8-2 | Incorporate into create-tasks for sub-package specs: emit the `<pkg>-*` tokens directly |
| Deviation path pre-sanctioned in the prompt | 10 | 1-3, 2-1, 4-1, 5-1, 6-1, 6-2, 7-1, 7-2, 8-1, 8-2 | Incorporate the field-carrying rule into `deviation.md` and `generator-result.md` (Rec 3) |
| Must-be-zero / self-containment sweeps with a positive control | ≈11 | 1-2…8-1 | Keep as a customisation (already in Search-Tool Discipline) |
| Mandatory predecessor handoff runtime-read | ≥10 | 1-3, 2-2…8-1 | Keep (lesson-backed) |
| agent-browser gate against `npm run preview` | 9 | 2-3…7-1 | Incorporate as the ISP browser leg (built output, port-keyed teardown, `astro preview stop`) |
| Review-fix scope compensation ("known template/pipeline drift") | 8 of 8 reviews | all reviews | **Incorporate into `review/review-fix.md`**: scope comes from the human-decision handoff (Rec 4) |
| Step-model reconciliation stated | 16 | P4–P8 tasks and reviews | Keep as a customisation |

### Composition Diagram Accuracy

Selections were consistently correct: general.md for all implementation work, review-pipeline for reviews, and node-build-script for ms-6-1. The one systematic miss was inside a template (the ISP premise), not a misselection. The custom ms-8-2 pipeline was correctly recorded as a catalogue note pending a second use.

### Specific Recommendations

**Recommendation 1** (priority: high, scope: cross-template)
- **Template**: `templates/review/phase-review.md` (Appendix / acceptance-criterion verdicts) and `templates/review/full-spec-review.md` §3 Completeness.
- **Change**: Add an "AC domain rule". Before marking a universally quantified criterion (all, every, no, nothing) MET, enumerate its domain from the live tree or built output and check every member. Source-parity or prior-inventory reconciliation is fidelity evidence only and cannot carry the verdict. For motion criteria, the domain is every element whose class list carries `transition-*`, `animate-*`, `translate-*` or `@keyframes`, and the check is a computed-style probe under `set media reduced-motion`.
- **Evidence**: phase-2 Appendix B declared "all motion respects `prefers-reduced-motion`" MET on a 7/7 source-parity count (H1). P3's "single flag audit" checked the flag's import sites but not later-added config (M2).
- **Rationale**: both misses were verification-method errors on universally quantified claims. A domain enumeration catches them mechanically.

**Recommendation 2** (priority: medium, scope: cross-template)
- **Template**: `templates/review/phase-review.md` § Context Loading (and the same step in `full-spec-review.md`, replacing step 6's assumption that every spec-range change carries the task prefix).
- **Change**: Add a step: `git log --oneline <phase-first-sha>~1..HEAD -- <spec-owned paths> | rg -v '\[<prefix>-'`. Treat every result as unreviewed phase material and review it with `git show`. For nested-repo specs, run it per repo (`git -C <site> log`).
- **Evidence**: `f234f60d` (a human commit between ms-7-review and ms-8-1) changed the every-page header. No phase review saw it; it surfaced only at the closure task's create-next-tasks review.
- **Rationale**: out-of-pipeline commits are invisible to prefix-filtered enumeration. One sweep per phase review closes that.

**Recommendation 3** (priority: medium, scope: cross-template)
- **Template**: `templates/documentation/deviation.md`, `templates/handoff/generator-result.md` and `templates/create-plan` deviation-budget guidance.
- **Change**:
  1. `pre_approved: true` implies `budget_counted: false`, tracked as a separate `sanctioned_count` in `meta.deviation_tracking`.
  2. Gate-mandated in-scope mechanical fixes (voice gate, lint) are "in-scope fixes", not deviations.
  3. The generator-result Deviations section carries `pre_approved` and `budget_counted` per item, quoting the sanctioning prompt line.
  4. The plan budget is per implementation task.
- **Evidence**: 11 of 19 counted deviations were pre-approved; 5 were mechanical gate fixes counted inconsistently with 5 identical uncounted ones; inference friction in 5 documentation reflections (ms-1-5, ms-3-1, ms-3-3, ms-7-2, ms-8-2); unrecorded deviations in ms-2-1/2-2/2-3 (L9).
- **Rationale**: a budget that counts sanctioned work cannot fire meaningfully. The Review Trigger fired at Phase 3 and was moot.

**Recommendation 4** (priority: low, scope: cross-template)
- **Template**: `templates/review/phase-review.md` § Recommendation Decision, and `templates/review/review-fix.md`.
- **Change**:
  1. A Low the reviewer judges needs no change is listed under "Observations (no action)", not as a numbered finding.
  2. The Recommendation line states the expected review-fix load ("APPROVE, review-fix: N items, ~size"), so APPROVE versus fix-all stops being re-decided implicitly.
  3. `review-fix.md` states once that scope comes from the human-decision handoff. That removes the per-task "known template/pipeline drift" compensation repeated in 8 of 8 reviews.
- **Evidence**: 7 of 7 APPROVE → fix all; Lows explicitly marked "no action" were fixed (P6 rr:194, P7 rr:68); scope compensation in every review manifest.
- **Rationale**: the human's choice is consistent and predictable. Encoding it saves a decision round and keeps findings meaningful.

**Recommendation 5** (priority: medium, scope: single-template)
- **Template**: `templates/review/full-spec-review.md`.
- **Change**:
  1. Add §5c "Deferral Record and Closure Register". Every still-deferred coordination note keeps its newest copy live, older copies flip to `(closed: superseded by …)`, and untokenized human-accepted caveats are swept from every phase human-decision handoff.
  2. Add a proposed `follow-up.md` (docs-site format: Source / Priority / Scope / Rationale, plus Process Notes) to the Output Format as an appendix.
  3. Add a conditional step-6 variant for nested-repo specs (the three-source enumeration).
- **Evidence**: ds-review-full and ms-review-full both had to add these through the task prompt. ms-5-review's launch-gating impressum caveat fell through four phases (M4).
- **Rationale**: two uses across two specs. The closure register model is now stable enough to be the template default.

---

## Phase 999-Specific Analyses

### A. Acceptance-Criteria Closure Matrix

| # | Acceptance criterion (spec.md) | Phase(s) | Evidence verified at HEAD (file:line / command + result) | Verdict |
|---|---|---|---|---|
| 1 | marketing-site builds standalone; type-check and the Vitest gate pass | 1, 8 | Fresh clone of `32e17b9` into `/tmp/tmp.FBRPbge9gT` (fenced): `npm ci` 0, build 0 (7 pages; guard skip logged), type-check 0 (0 errors), test 0 (53/53). In place: all 0 | **Met** |
| 2 | Home, Starter kit, How it works, Compare on real routes, design reproduced; Article and article surfaces exist but hidden/unlinked | 2, 3 | `dist/{index,starter-kit,how-it-works,compare}/index.html` built. `rg -l '/article' dist` matches only `dist/article/index.html` (its own canonical). `<meta name="robots" content="noindex">` on article. Sitemap has 6 URLs without `/article`. Design fidelity from the phase 2/3 agent-browser road-tests. The flag-flip leftover is M2 (does not affect hidden state) | **Met** |
| 3 | Lightbox, mobile nav, active-route work and are accessible; **all motion respects `prefers-reduced-motion`**; `determinism.css` absent | 2 | Lightbox and nav gated (`0.001s` under reduced motion; Lightbox CSS 1ms rule); `aria-current` correct (one on `/`). `rg determinism` shows comments only. **Card, ArrowLink, ContentCard: `0.25s` transform transition under reduced motion (live probe)** | **Unmet** (H1) |
| 4 | Fonts self-hosted; every absolute URL from the single `Astro.site`/config surface; sitemap, robots, per-page OG present | 1, 3, 7 | `dist/_astro/fonts/*.woff2` ×3; `rg 'fonts.googleapis\|fonts.gstatic' dist` exit 1. Swap-env scratch build: every http(s) URL swapped. `dist/sitemap-index.xml`, `dist/robots.txt` (`Sitemap:` from `site`). OG: home, starter-kit, how-it-works, compare dedicated; privacy and terms `default.png`. The mailto literal is outside the surface (M3; not an absolute http URL) | **Met** (M3 noted) |
| 5 | Copy passes the em-dash and banned-word gates and the editorial pass; no manufactured social proof; category noun "section editor for WordPress" | 1, 4 | `marketing-test` 53/53. `kit/README.md` manual per-stem sweep: 0 (output below). Category noun at `index.astro:45,57`. Social-proof sweep (`trusted by\|testimonial\|N+ developers\|★`) gives 0. Editorial pass from phase-4 review (MET) | **Met** |
| 6 | Privacy and Terms pages exist; footer carries identity plus contact; cookieless statement; kit licence MIT | 5 | `dist/privacy`, `dist/terms`; `Footer.astro:48`; `privacy.astro:51-52`; `terms.astro:50-51` (MIT) and `:54-57` (GPL distinction). Impressum identity is a placeholder accepted as launch-gating | **Met with recorded deferral** once M4 lands (impressum token plus `follow-up.md` item 6); untokenized at HEAD |
| 7 | ZIP lean, both themes, Sage pre-built, README with the manual wp.org prerequisite, wired to the Download CTA; both themes verified in real WP | 6 | `unzip -l`: 163 entries = README + starterkit (99) + starterkit-classic (63). Sage `public/build` has 7 assets. Forbidden sweep exit 1 (none). Per-file `cmp` against the themes: identical. README byte-equal to `kit/README.md:16-23` (prerequisite). CTA `href="/downloads/starterkit-kit.zip"` ×2. A1 Confirmed (Phase 6 docker activation) | **Met** |
| 8 | PostHog hooks present and no-op without a key; `netlify.toml` present; no live wiring | 7 | `index.ts:44-47` guard; phase-7 review: zero PostHog references in the keyless build; `netlify.toml` present, no IDs or secrets | **Met with recorded deferral** (live wiring → `follow-up.md` items 1, 3) |
| 9 | docs-site and marketing-site are self-contained nested repos gitignored by the monorepo, each building in isolation | 8 | Fresh clones at `32e17b9` / `de24602`: all gates 0 (docs: 32 pages, 99/99, field-reference 43/43). `git ls-files docs-site marketing-site` is empty in the monorepo (ms-8-review); `.gitignore:55-56` anchored | **Met** |

**`kit/README.md` per-stem enumeration** (prompt focus area; the file is outside the gate's scan roots):

```
positive-control "Sage": 6 hits
U+2014 em dash: 0
19 gate patterns via rg -P -i -c (solution, page builder, component, block [hyphen-guarded],
custom [hyphen+propert-guarded], content type, seamless, frictionless, effortless, easy,
simple, powerful, robust, disrupt, revolutionary, game-changing, innovative, smart, clever): 0 each
inventory-independent stem sweep
  \b(solution|component|block|custom|seamless|friction|effortless|easy|easi|simpl|powerful|
     robust|disrupt|revolution|game-chang|innovat|smart|clever)\w*  : 0 hits
```

### B. Dual-Write Retroactive Sweep

`for phase in 1 2 3 4 5 6 7 8; do test -s ".context/praxis/specs/marketing-site/reviews/phase-${phase}-review.md" || echo "MISSING: phase-${phase}-review.md"; done` printed nothing. All eight canonical reviews are present and non-empty (253,008 bytes total). All eight per-task `review-result-1.md` handoffs exist. Phase 999's canonical file is this report, written to both `reviews/full-spec-review.md` and `tasks/ms-review-full/handoffs/review-result-1.md`. **No gap.**

### C. Assumption Validation Log Terminal-State Audit

| Assumption | Status at HEAD (`spec.md`) | Terminal? | Disposition / review-fix action |
|---|---|---|---|
| A1 Pre-built Sage renders on activation | Confirmed (Phase 6) | Yes | None. Re-corroborated: the ZIP carries the 7 Sage `public/build` assets |
| A2 Fonts API self-hosts | Confirmed (Phase 1) | Yes | None. Re-corroborated: 3 woff2 files, zero Google hosts in `dist` |
| A3 Banned-word gate does not over-trigger | Confirmed (Phases 3, 4) | Yes | None. The allowlist is still the 6 Tailwind `block` entries |
| A4 Copy-by-copy internalization | Confirmed (ms-8-review sign-off) | Yes | None. Re-verified: 3 copy diffs empty at HEAD; fresh clones build |
| A5 Cookieless PostHog stores/reads nothing on-device | **`Pending (follow-up spec)`** | **No** | **M1: flip to closed-with-deferral** (texts below) |
| A6 Kit non-functional until wp.org is live | Confirmed (maker) | Yes | None |

**A5 proposed disposition: `Confirmed (code-side); closed-with-deferral`**, not `Refined`.

The assumption concerns *on-device* storage, which is a client-side property of the loaded library and its config. ms-7-1 exercised it with the **real** CDN-loaded `array.js`: the stub-to-real `window.posthog` swap was observed live (`src/lib/analytics/index.ts:90-101`). It found zero cookie, localStorage and sessionStorage writes and the `$posthog_cookieless` sentinel. The test key was a dummy (`phc_test_dummy`, phase-7 review). A live key changes which project receives events, not what the browser stores.

The genuinely deferred dimension is the real key, plus one risk: the vendored snippet loads an **unpinned** `array.js` (`posthog-snippet.ts:51`), so the on-device check must be re-run when the key goes live. That is carried in `follow-up.md` item 3, so nothing live is over-claimed.

**Exact replacement texts** (the embedded `COORDINATION-NOTE (open): [ms-7-1] …` token is unchanged, byte for byte):

- **`Current Status`** → `Confirmed (code-side); closed-with-deferral (live key → follow-up.md)`
- **`Validated When`** (currently `Phase 5 (ms-5-1): intent; Phase 7 (ms-7-1) — code-side reconciliation partial`; "partial" would contradict the status) → `Phase 5 (ms-5-1): intent; Phase 7 (ms-7-1): code-side confirmed; live-key dimension closed-with-deferral at ms-review-full (follow-up.md)`
- **`Validation Method`** (accuracy, optional but recommended) → `Privacy Notice authored + live code-side reconciliation + browser verification (dummy test key; real CDN-loaded PostHog library; no live project)`
- **`Outcome`**: replace only the sentence `**Live key + runtime data wiring deferred to follow-up spec** — A5 stays Pending until the live configuration and runtime account binding are complete.` with `**Live key + runtime data wiring deferred to follow-up spec**: closed-with-deferral at ms-review-full. The live-key re-verification (zero cookies, localStorage and sessionStorage with the real key and the then-current CDN-loaded array.js, which the vendored snippet does not pin) is carried in follow-up.md.` The rest of the cell, including the token, stays verbatim.

After the edit, the bare word `Pending` no longer appears in A5's status cell, and no prose cell contradicts it.

### D. Coordination-Note Closure Sweep

**Sweep:** `rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/marketing-site/progress .context/praxis/specs/marketing-site/spec.md`.

**Token lines** (line-start or embedded):

- `spec.md:103` `[ms-7-1]`, the A5 anchor
- `session-025.md:45` `[ms-7-2]` (embedded mid-line)
- `session-025.md:81` `[ms-7-1]`
- `session-025.md:83` `[ms-7-2]`
- `session-027.md:28` `[ms-7-2]`
- `session-027.md:30` `[ms-7-1]`
- `session-028.md:83` `[ms-7-1]`
- `session-028.md:85` `[ms-7-2]`
- `session-028.md:87` `[ms-6-2, re-carried → plugin-directory-submission]`
- `session-028.md:91` `[ms-8-2 → live-wiring follow-up spec]`
- `session-029.md:91` `[ms-8-review → live-wiring follow-up spec]`

**Prose mentions (not tokens):** `session-020.md:18,42,68`, `session-027.md:24`, `session-018.md:46`. Already closed: `session-017.md:96`, `021:116`, `025:85`, `027:26`, `027:32`, `027:34`. Every distinct note carries a greppable state token. No open note is undispositioned.

| Origin tag | Surviving live copy | Copies to flip (exact new state) | New token needed |
|---|---|---|---|
| `[ms-7-1]` live PostHog key | `progress/session-028.md:83`, plus the allowed AVL anchor `spec.md:103` | `session-025.md:81`, `session-027.md:30` → `(closed: superseded by session-028)` | No |
| `[ms-7-2]` live Netlify / DNS / domain | **If the merge is approved:** none (the merged token replaces it). **If declined:** `session-028.md:85` | **Merge:** `session-025.md:45`, `session-025.md:83`, `session-027.md:28`, `session-028.md:85` → `(closed: merged into the session-030 closure token)`. **Declined:** `025:45`, `025:83`, `027:28` → `(closed: superseded by session-028)` | **Merge: yes** (text below) |
| `[ms-8-2 → live-wiring follow-up spec]` remotes plus CD repoint | **Merge:** none. **Declined:** `session-028.md:91` | **Merge:** `session-028.md:91` → `(closed: merged into the session-030 closure token)`. **Declined:** none | Merge: shares the merged token |
| `[ms-8-review → live-wiring follow-up spec]` docs-site `site` / sitemap | `session-029.md:91` | none | No. **Cross-reference, don't duplicate:** `follow-up.md` item 4 points at `docs-site/follow-up.md` item 1, which owns the docs domain binding. L8 annotates the docs-site side |
| `[ms-6-2, re-carried → plugin-directory-submission]` kit README wp.org URL | `session-028.md:87` | none (`025:85` and `027:32` are already superseded) | No. Inbound pointer confirmed at `plugin-directory-submission/spec.md:149-157`, carrying the **correct** value `https://wordpress-org.example.invalid` (`:151`), which matches `kit/README.md:19` and `urls.ts:36`. The body's `https://wordpress.org/plugins/` is stale; corrected in `follow-up.md` only (L7b) |
| Impressum placeholder (untokenized) | none | none | **Yes** (text below) |

**Merge recommendation: approve.** `[ms-7-2]` (Netlify binding, DNS, domain) and `[ms-8-2]` (Netlify repoint plus remotes) share the same owner, the same human account-level prerequisite and the same Netlify step. ms-8-review asked for the merge at closure. Use session number `last_session + 1` = **030**. If documentation runs at a different number, substitute it consistently in both the token and the flip text.

**Exact new tokens** (complete lines; documentation emits each verbatim at line start in the closure session):

```
COORDINATION-NOTE (open): [ms-7-2 + ms-8-2 → live-wiring follow-up spec] marketing-site and docs-site are deploy-ready nested repos with no live hosting: buy the domain(s) and set DNS; provision a remote for each nested repo and push (until then the nested repos are the only copy of post-062f57b8 site state); create one Netlify site per nested repo from its repo-root netlify.toml (no base, publish dist, NODE_VERSION 24.9.0) and repoint any CD still wired to the monorepo; set marketing-site's build env SITE_URL, DOCS_URL, WP_ORG_URL and FREEMIUM_URL (PostHog env per [ms-7-1]) (deferred: domain, DNS, Netlify accounts and remote hosting are human account-level decisions outside marketing-site scope; merged at ms-review-full closure from [ms-7-2] and [ms-8-2]).
```

```
COORDINATION-NOTE (open): [ms-5-review → pre-launch checklist] marketing-site impressum identity is a placeholder (contact@sek.example.invalid; no registered legal name or postal address), shown on /terms, in the Footer identity line, and as the privacy-request contact on /privacy; fill the maker's real registered identity and contact before the site goes live (deferred: launch-gating per ms-5-review human decision item 4, registered as a token at ms-review-full closure; the maker's registered identity is a human launch decision).
```

**Expected post-fix `(open)` sweep** (`progress/` + `spec.md`), if the merge is approved:

- `spec.md:103` `[ms-7-1]` (anchor)
- `session-028.md:83` `[ms-7-1]`
- `session-028.md:87` `[ms-6-2 …]`
- `session-029.md:91` `[ms-8-review …]`
- `session-030.md` ×2 (merged + impressum)

That is **6 lines**. If the merge is declined: the same, plus `session-028.md:85` and `:91`, minus the merged token, for **7 lines**.

### E. Untokenized Deferral Reconciliation

| Item | Current trace | Home (exactly one) |
|---|---|---|
| **Impressum placeholder** (ms-5-review hd:23) | Prose `session-020.md:67`; comment `terms.astro:14-17`. The literal appears in **three** files: `Footer.astro:48`, `terms.astro:72`, `privacy.astro:90` | New impressum token (D) plus `follow-up.md` item 6 (pre-launch checklist). Launch-gating |
| **EU region, retention, IP-capture live confirmation** (ms-5-review hd:24) | `privacy.astro:69,79` ("operating intent … confirmed as part of bringing analytics online"); IP flagged in `ms-7-1/handoffs/generator-result-1.md:48`. **Not** covered by A5 (on-device only) or by the `[ms-7-1]` body | **Its own `follow-up.md` item 7** (pre-launch checklist, sourced from the decision handoff). No token: it is a confirmation against live settings, carried with the `[ms-7-1]` live wiring |
| **Stale legal-review comment** (`terms.astro:14-17`) | Says MIT, GPL and no-warranty are pending; all three were accepted | Section 1 **L2** (review-fix in the nested repo). No record needed after the fix |
| **Astro ≥ 7.3.6 workaround reminder** (`f234f60d`) | `Analytics.astro:8-14`, `Lightbox.astro:71-77`; installed `astro@7.3.5` | `follow-up.md` **Process Notes** (maintenance trigger, no successor spec) |
| **Nested repos have no remotes** (ms-8-review L4, hd:32) | `README.md` Nested Repos; `[ms-8-2]` | Folded into the merged token and `follow-up.md` item 1 (marked high priority: only copy) |
| **Silent copy drift / `check:site-copies`** (A4 accepted limitation, `spec.md:102`) | A4 Outcome cell | `follow-up.md` **Process Notes** as an optional pointer to the A4 row. No successor-spec work owed |
| **Other phase human-decision caveats** (swept ms-1 to ms-8 `human-decision-result-1.md`) | ms-6-review hd:15–19: plugin-distribution gap accepted, already A6 plus `[ms-6-2]`. ms-7-review hd:14–17: OG approach and robots endpoint accepted (closed decisions, no deferral); A5 "stays Pending" (superseded by M1). ms-8-review hd:33: topology diagram dropped (closed). ms-3-review hd:12: `siteUrl` kept (L5) | No new record. All are closed decisions or already homed |

### F. Deferral Record (proposed `follow-up.md`)

Proposal only. Review-fix writes `.context/praxis/specs/marketing-site/follow-up.md` if the human approves. **Source rule:** a surviving live token is cited by `file:line`, a new token as "ms-review-full closure session", and a decision handoff by `file:line`.

```markdown
# Follow-Up — marketing-site

Items deferred at closure (`ms-review-full`, 2026-10-02). Each item names its source, priority and rough scope. This stub seeds a future create-spec invocation; it is not a plan.

**Not a closure summary.** The `completed.yaml` entry (written by `ms-final`) records what marketing-site built; the items below are out of its scope.

## Live-wiring follow-up spec (not yet created)

### 1. Domain, DNS, Netlify sites, nested-repo remotes and CD
- **Source**: `COORDINATION-NOTE (open): [ms-7-2 + ms-8-2 → live-wiring follow-up spec]`, ms-review-full closure session (if the merge is declined: `progress/session-028.md:85` and `:91`); ms-8-review human decision (`tasks/ms-8-review/handoffs/human-decision-result-1.md:32`).
- **Priority**: high for remotes (the nested repos are the only copy of post-`062f57b8` site state); medium for the rest.
- **Scope**: Create a remote for `marketing-site` and `docs-site` and push. Buy the domain(s), set DNS. Create one Netlify site per nested repo from its repo-root `netlify.toml` (no `base`, `publish = "dist"`, `NODE_VERSION = "24.9.0"`), and repoint any CD still wired to the monorepo. Set marketing-site's build env: `SITE_URL`, `DOCS_URL`, `WP_ORG_URL`, `FREEMIUM_URL` (all read via `src/env.d.ts`; the toml comment's "one env var" is wrong), plus the PostHog pair in item 3. Proven locally: setting the four URL vars swaps every canonical, OG, sitemap, robots, nav, CTA and footer URL (ms-review-full swap-env build).
- **Rationale for deferral**: account provisioning and DNS are human account-level decisions; the spec built deploy-ready by design.

### 2. (reserved: merged into item 1)

### 3. PostHog live key, runtime wiring and A5 live re-verification
- **Source**: `COORDINATION-NOTE (open): [ms-7-1]` at `progress/session-028.md:83` (AVL anchor `spec.md:103`); AVL A5 (closed-with-deferral at ms-review-full).
- **Priority**: medium.
- **Scope**: Set `PUBLIC_POSTHOG_KEY` (and `PUBLIC_POSTHOG_HOST` only if not the EU default `https://eu.i.posthog.com`). With the live key, re-run the ms-7-1 browser check: zero cookies, localStorage and sessionStorage, and the `$posthog_cookieless` sentinel. The vendored snippet loads an unpinned CDN `array.js`, so the check must be repeated against the then-current library. Confirm the `$pageview`, `kit_download` and `outbound_wporg_click` events arrive.
- **Rationale for deferral**: needs a provisioned PostHog project. The code side is confirmed (A5).

### 4. docs-site `site` and sitemap (cross-reference)
- **Source**: `COORDINATION-NOTE (open): [ms-8-review → live-wiring follow-up spec]` at `progress/session-029.md:91`.
- **Priority**: medium.
- **Scope**: owned by `.context/praxis/specs/docs-site/follow-up.md` item 1 (set `astro.config.mjs` `site` once the docs domain exists, and confirm `@astrojs/sitemap` stops skipping). docs-site is now a standalone repo with internalized copies; the docs-site item 2 build-shape wording predates extraction (annotated at ms-review-full). Not duplicated here.
- **Rationale for deferral**: gated on the docs domain (item 1).

## plugin-directory-submission spec (exists, active)

### 5. Kit README wp.org URL swap
- **Source**: `COORDINATION-NOTE (open): [ms-6-2, re-carried → plugin-directory-submission]` at `progress/session-028.md:87`; inbound pointer at `.context/praxis/specs/plugin-directory-submission/spec.md:149-157`.
- **Priority**: high for that spec's launch sequence (the kit is knowingly non-functional until then; AVL A6).
- **Scope**: replace the placeholder **`https://wordpress-org.example.invalid`** at `marketing-site/kit/README.md:19` (and drop the placeholder sentence at `:22-23`). The note body's `https://wordpress.org/plugins/` is stale; the README and `src/config/urls.ts:36` carry the `.example.invalid` value. Then run `npm run build:kit` from the monorepo working tree and commit the README plus ZIP in the nested repo. The pages' own links swap via the `WP_ORG_URL` env (item 1).
- **Rationale for deferral**: the listing does not exist yet.

## Pre-launch checklist

### 6. Impressum identity
- **Source**: `COORDINATION-NOTE (open): [ms-5-review → pre-launch checklist]`, ms-review-full closure session; `tasks/ms-5-review/handoffs/human-decision-result-1.md:23`.
- **Priority**: high (launch-gating).
- **Scope**: replace `contact@sek.example.invalid` with the maker's real contact, and add the registered legal name and postal address to the `/terms` legal notice (UK Electronic Commerce Regulations 2002). Edit sites: `src/components/sections/Footer.astro:48`, `src/pages/terms.astro:72`, `src/pages/privacy.astro:90`, or the single `contactEmail` export if ms-review-full M3 landed.
- **Rationale for deferral**: a human launch decision; accepted as a deliberate placeholder.

### 7. Privacy Notice claims against live processor settings
- **Source**: `tasks/ms-5-review/handoffs/human-decision-result-1.md:24`; `tasks/ms-7-1/handoffs/generator-result-1.md:48`; `src/pages/privacy.astro:69,79`.
- **Priority**: high (launch-gating for the Privacy Notice's accuracy).
- **Scope**: confirm against live config:
  - PostHog runs in the EU region (`PUBLIC_POSTHOG_HOST` unset or EU);
  - PostHog project "IP data capture" is off (a dashboard setting; not controllable from `posthog-js` init);
  - PostHog event retention is 12 months;
  - Netlify and Cloudflare request logs roll over within about 30 days;
  - Cloudflare `__cf_bm` is the only cookie set.

  Amend `privacy.astro` if any differ.
- **Rationale for deferral**: accepted as authored intent; there are no live accounts yet.

## Process Notes (no successor-spec work owed)

- **Astro ≥ 7.3.6 workaround.** When `astro` is upgraded to ≥ 7.3.6 (withastro/astro#18069), remove the dev-scan NOTE at `src/components/Analytics.astro:8-14` and `src/components/Lightbox.astro:71-77`. Until then, never write the literal lowercase `<` + `script` substring in an `.astro` frontmatter comment. Source: out-of-pipeline commit `f234f60d`.
- **Copy drift (optional).** The three internalized copies (two token files, one schema) have no automatic drift detector, an accepted A4 limitation (`spec.md:102`). An optional monorepo `check:site-copies` script that `diff`s them is a possible nicety, not owed.
- **Article un-hide notes for the content spec.** Flip `SHOW_ARTICLES` in `src/config/features.ts`. If ms-review-full M2 did not land, also update the sitemap `filter` in `astro.config.mjs:41`. `src/pages/article.astro` passes no `ogImage`.
```

**Review-fix actions that make the register consistent with this record** (from D):

1. Flip `session-025.md:81` and `session-027.md:30` to `(closed: superseded by session-028)`.
2. **If the merge is approved:** flip `session-025.md:45`, `session-025.md:83`, `session-027.md:28`, `session-028.md:85` and `session-028.md:91` to `(closed: merged into the session-030 closure token)`. **If declined:** flip `025:45`, `025:83` and `027:28` to `(closed: superseded by session-028)`.
3. Hand both new tokens (or the impressum token alone) to documentation under `## New register tokens for documentation`, verbatim, with the expected sweep list above.
4. Bodies are never rewritten, and nothing is flipped in `tasks/*/handoffs/`.
5. Apply the A5 cell texts (C).
6. Annotate `docs-site/follow-up.md` (L8).

### G. Closure Re-Proof Gate Results

All exit codes were read from `$?` with output redirected to logfiles. Logs are in the session scratchpad `…/scratchpad/gates/`. Fresh-clone scratch dirs came from `mktemp -d` under `/tmp`, were realpath-asserted outside `/data/projects/wp-component-editor`, and were removed afterwards (exit 0).

| Gate | Repo | Where run | `npm ci` or `node_modules` copy | Exit code | Logfile / key output |
|---|---|---|---|---|---|
| clone | marketing-site | fresh clone (`/tmp/tmp.FBRPbge9gT`, HEAD `32e17b9`) | n/a | 0 | `marketing-site-clone.log` |
| npm ci | marketing-site | fresh clone | registry `npm ci` | 0 | "added 451 packages" |
| build | marketing-site | fresh clone | registry | 0 | 7 pages; `theme source not reachable … skipping regeneration (standalone-extraction guard)` |
| type-check | marketing-site | fresh clone | registry | 0 | 0 errors, 0 warnings |
| test | marketing-site | fresh clone | registry | 0 | 2 files, 53/53 |
| clone status after | marketing-site | fresh clone | n/a | clean | `[]` |
| clone | docs-site | fresh clone (`/tmp/tmp.y1mcWCoGKG`, HEAD `de24602`) | n/a | 0 | — |
| npm ci | docs-site | fresh clone | registry `npm ci` | 0 | "added 474 packages" |
| build | docs-site | fresh clone | registry | 0 | 32 pages; pre-existing sitemap `site` WARN (`[ms-8-review]` note) |
| type-check | docs-site | fresh clone | registry | 0 | 0 errors |
| test | docs-site | fresh clone | registry | 0 | 3 files, 99/99 |
| check:field-reference | docs-site | fresh clone | registry | 0 | 43 fragments up to date |
| clone status after | docs-site | fresh clone | n/a | clean | `[]` |
| `marketing-build` | marketing-site | in place | existing | 0 | 7 pages; "ZIP is fresh … skipping regeneration" |
| `marketing-type-check` | marketing-site | in place | existing | 0 | 0 errors |
| `marketing-test` | marketing-site | in place | existing | 0 | 53/53 |
| `docs-build` | docs-site | in place | existing | 0 | 32 pages |
| `docs-type-check` | docs-site | in place | existing | 0 | 0 errors |
| `docs-test` | docs-site | in place | existing | 0 | 99/99 |
| `docs-check-field-reference` | docs-site | in place | existing | 0 | 43 up to date |
| `git -C marketing-site status --porcelain` (after all gates, the reduced-motion probe and the swap build) | marketing-site | in place | n/a | empty | — |
| `git -C docs-site status --porcelain` | docs-site | in place | n/a | empty | — |
| root `type-check` | monorepo | in place | existing | 0 | `root-type-check.log` |
| root `lint` | monorepo | in place | existing | 0 | `eslint .` clean (H1 of phase 8 holds fixed) |
| root `test` | monorepo | in place | existing | 0 | 135 files, 2123/2123 (no nested-repo tests collected) |
| root `build` | monorepo | in place | existing | 0 | built; 9 pre-existing CSS optimizer warnings |
| copy fidelity: marketing token | marketing-site vs monorepo | in place | n/a | `diff` 0 (empty) | `src/styles/tokens.generated.css` |
| copy fidelity: docs token | docs-site vs monorepo | in place | n/a | `diff` 0 (empty) | — |
| copy fidelity: docs schema | docs-site vs plugin | in place | n/a | `diff` 0 (empty) | `section.schema.json` |
| `git diff 648bc18d~1..HEAD --stat -- site/` | monorepo | in place | n/a | empty (0 lines) | fixture isolation held across the spec |
| ZIP contract | marketing-site | in place | n/a | pass | 163 entries: `README.md`, `starterkit/` 99 (incl. 7 `public/build` assets), `starterkit-classic/` 63; forbidden sweep (`node_modules/`, `/vendor/`, `.git/`, `/.env`, `.log`) exit 1 = none; per-file `cmp` vs both themes' `git ls-files`: identical; README byte-equal; sha256 committed = `dist` = HEAD blob = `df02a50c99920ea5c67be6714f596e68e13ab2aba2d83a55b6ca882dd6debfb7` |
| Swap-env build (extra) | marketing-site | fresh clone plus `cp -a node_modules` | node_modules copy | 0 | all four URL vars swapped; 18 `sek.example.invalid` survivors (M3); zero placeholder in client JS |
| Reduced-motion probe (extra) | marketing-site | `astro preview :4399`, agent-browser | n/a | **finding** | Card / ArrowLink / ContentCard `0.25s` under reduced motion (H1); preview stopped via `astro preview stop`; port 4399 probe = refused |

No red gate. The H1 row is a behavioural finding, not a gate failure.

---

## Recommendation: REQUEST_CHANGES

The spec is architecturally sound and its closure gates are fully green. Both nested repos re-prove self-containment at their current HEADs, every copy diffs clean, and fixture isolation held across the spec. The integration seams carry data correctly from producer to consumer, with the URL swap proven empirically. No Critical finding stands, and nothing here is a BLOCK.

The spec cannot close as-is, for these reasons:

- **H1:** acceptance criterion 3 is unmet. Three shared elements animate a hover translation under `prefers-reduced-motion: reduce`, which the spec forbids ("All motion is gated … per component"). The fix is three class-list edits in the nested marketing-site repo, plus the gate re-run and a browser re-probe.
- **M1:** A5's `Pending` status cannot ship into a closed spec (template §5b). The exact replacement texts are in Appendix C.
- **M4:** the deferrals need their durable home. That means `follow-up.md`, the impressum token, and the register flips in Appendices D and F.
- **M2 and M3:** two small nested-repo edits that restore the spec's own "single toggle" and "single edit" promises. If the human prefers to record rather than fix them, `follow-up.md` already carries the fallback text.
- **L1–L9:** comment corrections and register hygiene.

**Where fixes land.**

| Repo | Findings |
|---|---|
| Nested marketing-site (orchestrator `git -C marketing-site commit`; run the 3 marketing gates, the clone-with-delta build and the agent-browser reduced-motion re-probe) | H1, M2, M3 (if fixed), L2, L3, L4, L5, L6 |
| Monorepo `.context/` (review commit) | M1 (`spec.md` A5), M4 (`follow-up.md`; register flips in sessions 025, 027, 028), L7, L8 (`docs-site/follow-up.md` annotation), L9 (recorded in the closure session by documentation); approved lesson and template edits |
| Documentation step | Emit the merged token (if approved) and the impressum token verbatim in session-030 |

Never `git add -f` a site path in the monorepo, and never push.

**For the human gate.**

1. **A5:** accept `Confirmed (code-side); closed-with-deferral (live key → follow-up.md)`, or choose `Refined; closed-with-deferral …` if you judge the dummy-key check short of Confirmed.
2. **`follow-up.md`:** approve the Appendix F draft.
3. **Impressum:** confirm it is launch-gating; the token text is in Appendix D.
4. **Merge:** approve the `[ms-7-2]` + `[ms-8-2]` merge. Recommended.

**Browser spot-check.** This review already ran a partial one. Built `dist` was served on `:4399`. On `/` the only `aria-current="page"` is the wordmark. On `/compare` the nav pair carries it and the wordmark does not. The wordmark focus classes are identical to the nav links'. The Download CTA targets `/downloads/starterkit-kit.zip`. No article surface is linked. The preview server was torn down and the port probe was refused. Lightbox and mobile-nav interaction were **not** re-driven here, so option (a) at the gate should cover those, plus the H1 re-probe after review-fix.
