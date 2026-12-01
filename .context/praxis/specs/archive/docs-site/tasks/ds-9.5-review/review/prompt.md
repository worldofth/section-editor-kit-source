# Review — ds-9.5-review: Phase 9.5 (post-review content completion)

You are the reviewer for Phase 9.5 of the `docs-site` spec. This prompt **adapts
`.context/praxis/templates/review/phase-review.md`** — read that template and follow its
full methodology, its Context Loading Procedure, and its Output Format **verbatim**. This
prompt only adds the phase-9.5-specific focus areas; it does not restate or override the
report shape.

Spec: `docs-site`. Phase: `9.5`. Spec path:
`.context/praxis/specs/docs-site/`.

## The report shape is the base template's — honour it verbatim

Produce the report exactly as `phase-review.md` prescribes:

- The **three-section spine**, in order and equally prominent: `## Section 1: Code
  Findings` (severity-categorised C/H/M/L), `## Section 2: Lesson Recommendations`,
  `## Section 3: Template Catalogue Recommendations`.
- The **four pre-spine headers**: `## Summary`, `## Changes Overview`, `## Validation
  Results`, `## What's Good`.
- Section 2's two sub-headers and Section 3's four sub-headers (including the Manifest
  Summary table) as the base template requires.
- Finding IDs use the `C1/H1/M1/L1` scheme, not `F-1…`.

Do NOT re-author or re-describe the report scaffold in this prompt's terms — the base
template is authoritative for structure. The phase-specific material below is layered as
a **`## Phase 9.5-Specific Analyses` appendix placed after Section 3 and before the final
Recommendation** (the Phase-4-review appendix pattern), except where a finding is
genuinely code/content-level (then it is a Section 1 finding) or lesson-/template-
flavoured (Section 2 / Section 3).

## What Phase 9.5 is

Phase 9.5 ("post-review content completion") discharges gaps the earlier phases and the
Phase-9 review surfaced. Its tasks:

- **ds-9.5-1** — CLI packaging + invocation docs: a repo-root `sek` npm script (run via
  `npm run` / inline `node`, not a global bin) and a rewrite of `defining-sections/cli.mdx`
  + `reference/cli.mdx` dropping the bare-`sek` global-binary framing and the
  `build:cli`/`test:cli` + bundled-path dev-tooling leaks; documents cwd→`.sek.yml`
  resolution.
- **ds-9.5-2** — getting-started scope hygiene: removed the Docker/`make SITE=`/Bedrock
  local-dev framing and the README-rebuild pointer from `install.mdx` +
  `your-first-section.mdx`; fixed `site/web/app/themes/…` example paths to
  `wp-content/themes/…`.
- **ds-9.5-3** — Blade/PHP synced code tabs: introduced `<Tabs syncKey="theme-lang">` /
  `<TabItem>` and converted the section-template examples (PHP + Blade) into synced tab
  sets persisting the choice site-wide in localStorage.
- **ds-9.5-4** — capture completion: seeded + captured `editor-inactive-fields-panel`,
  `premium-global-sections-list`, and a populated `premium-section-usage-list`; re-shot
  the `WP_DEBUG_DISPLAY`-bannered admin PNGs; updated the manifest so no shot remains
  deferred.
- **ds-9.5-5 / ds-9.5-6** — screenshot wiring: embedded each manifest shot into its
  `consumedBy` pages with explanatory prose (5 = editor/getting-started/core-concepts;
  6 = dev/reference/premium, plus the stale field-ux consumedBy reconciliation).
- **ds-9.5-7** — home landing page: replaced the `index.mdx` stub with a real hero +
  seven-part spine + dev/editor fork + install CTA.
- **ds-9.5-8** — source-path & build-internal scrub: reframed internal src/scripts/
  main.tsx/cli/README citations as behaviour, dropped the docs-self-edit `_generated`
  prose notes, fixed repo example paths, removed the "verified live values" table —
  preserving the public API surface and the load-bearing `_generated` imports.

## Phase 9.5-Specific Analyses (appendix content)

Add a `## Phase 9.5-Specific Analyses` appendix (after Section 3, before the
Recommendation) covering the following. Where any check surfaces a defect, ALSO raise it
as a numbered Section 1 finding at the right severity — the appendix is analysis, Section
1 is where actionable findings live.

1. **Truthfulness against shipped code (9.5-1, 9.5-8).** Spot-verify that the CLI docs'
   invocation (`npm run sek` / `node cli/bin.js`) and theme-resolution prose match
   `cli/bin.js` + `cli/lib/config.js`, and that the source-path scrub reframed internal
   citations without deleting genuine public-API contracts. Confirm the root `package.json`
   carries the `sek` script and no `bin`/PATH install was added.

2. **Residue / completeness anti-greps.** Re-run the phase's must-be-zero sweeps and
   record the results: no `build:cli`/`test:cli`/bundled `…/cli/sek.js` in the CLI pages;
   no `Local development with Docker`/`make …SITE=`/`Bedrock`/`site/web/app/themes` in the
   getting-started pages; no internal `src/`/`scripts/`/`main.tsx` citations left in the
   scrub target pages' PROSE (the `_generated` import lines are PRESERVED, not residue —
   verify they survive and the build renders them).

3. **Screenshot-manifest two-way index (9.5-4, 9.5-5, 9.5-6).** This is a completeness
   contract (`enumerate-then-reconcile-for-completeness-contracts`). Verify: the manifest
   declares no remaining deferred shot; every shot's `consumedBy` page actually embeds it
   and every embedded shot is in its `consumedBy`; no `consumedBy` route points at a
   nonexistent page (the stale `reference/field-types/*` routes were reconciled onto
   `reference/field-types-catalogue`); `premium-section-usage-list` is no longer
   `consumedBy: []`.

4. **Synced-tabs behaviour (9.5-3).** Verify the recorded agent-browser road-test
   evidence demonstrates render + localStorage persistence (`starlight-synced-tabs__theme-
   lang`) + cross-page sync, and that labels/syncKey are uniform site-wide.

5. **Capture evidence + fixture isolation (9.5-4).** Confirm captures were VERIFIED not
   re-run, seeding was reverted (committed fixtures clean), and the re-shot admin PNGs
   carry no debug banner.

6. **Product-tier discipline (cross-cutting).** Sweep every premium mention added this
   phase (Global Sections / Mass Migration / Section Usage in prose, manifest
   descriptions, and the landing page) and confirm each is a product-tier label only — no
   `global.yaml`/`registerMenu`/build-flag/gating-mechanism exposition (ds-4-2's review
   flagged exactly this leak; check it did not recur).

7. **Home landing page (9.5-7).** Confirm every hero/card link resolves to a real route
   and the page is an orientation surface, not marketing.

8. **Coordination-note closure.** Grep the spec's progress sessions for
   `COORDINATION-NOTE (open)`. Confirm ds-4-2's two open notes (the manifest deferral and
   the usage-data top-up) were closed by ds-9.5-4, and disposition any note still open
   (per the base template's coordination-note closure procedure). Also confirm the
   Phase-9 review's re-carried notes did not silently regress.

## Re-review

If a prior `phase-9.5-review.md` report exists, this is a re-review: scope the diff to the
remediation commits and verify the previously-raised findings are resolved, per the base
template's re-review guidance (output to `phase-9.5-re-review.md`).

## Output

Write the review report per `phase-review.md`'s Output Format to the path that template
prescribes, and return it as your handoff (`handoffs/review-result.md`). Conclude with the
Recommendation (APPROVE / REQUEST_CHANGES / BLOCK) the base template defines.
