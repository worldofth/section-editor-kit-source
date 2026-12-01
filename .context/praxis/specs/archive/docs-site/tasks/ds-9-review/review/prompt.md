# Review — ds-9-review: Phase 9 (Changelog + consistency + deploy)

You are conducting a single-phase code review of **Phase 9** of the `docs-site` spec: the
hand-curated Changelog page, the whole-site badging + cross-link consistency sweep (including the
promote/relocate/delete disposition of two intentionally-unlinked pages), and production deploy
verification. Produce a review report as the handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template in full at
runtime and follow its methodology, Context Loading Procedure, Analysis Dimensions, Task Design
Assessment, Process Observations, Template Evolution Analysis, severity scheme, and Output Format.
This prompt adds the **Phase-9-specific focus** and **one phase-specific appendix** on top of that
template — it does not restate the base template's structure.

**Phase 9 is the last content phase before the full-spec review (ds-review-full).** Its distinctive
review burden is closure: the spec's coordination-note ledger must reach a clean state here, and the
two standing carry-forwards (the unlinked-page dispositions; the `site`/sitemap L3) must be resolved
or honestly re-deferred. Weight your review toward whether Phase 9 leaves a clean slate for closure.

## The Three-Section Spine — carry it verbatim

The base template's output scaffold is the contract. Preserve, in order, the four pre-spine headers
(`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the three
equally-prominent sections:

1. **Section 1 — Code Findings** (severity C/H/M/L)
2. **Section 2 — Lesson Recommendations**
3. **Section 3 — Template Catalogue Recommendations**

Section 2 keeps its two sub-headers; Section 3 keeps its four. Do NOT flatten the spine into a
numbered list, and do NOT subordinate Section 2/3 to Section 1. The Phase-9 focus areas below are
Section 1 subsections/findings, not spine peers.

Note on this prompt's own headings: some `##` headers in THIS prompt (e.g. "Scope of this phase",
"Phase-9-specific focus", "Lesson Alignment", "Open coordination-note sweep") are prompt-side
instructions to you, NOT headers to emit in the report — route their content into the report per the
instructions, do not echo them as peers of the three sections. The report's top-level headers are
exactly those the base template's Output Format scaffold prescribes: the four pre-spine headers
(including `## Validation Results`), the three Sections, the `## Phase 9-Specific Analyses` appendix
header, and `## Recommendation`.

## Scope of this phase

Phase 9 has one implementation task (ds-9-1) and this review (ds-9-review). ds-9-1:

1. authored `changelog.mdx` over its stub — hand-curated, NOT generated-from-git (out of scope for
   v1; the docs track a single living HEAD);
2. ran a whole-site badging + cross-link consistency sweep across all pages and dispositioned the two
   intentionally-unlinked pages (`reference/field-types/select.mdx` = ds-3-2 proof;
   `premium-badge-demo.mdx` = ds-2-2 demo) via promote/relocate/delete;
3. verified the production build + repo-root `netlify.toml` and conditionally closed the `site`/sitemap
   carry-forward (ds-1-review L3).

The gates are `docs-build` and (conditionally) `browser` — the latter has a live surface only if a
real Netlify deploy exists; otherwise the deploy-render is a documented dry-run.

## Validation Results — reshape to Phase 9's gates

Populate the `## Validation Results` table with Phase-9-relevant rows:

- **docs-build** — run `cd docs-site && npm run build` (redirect to a logfile, read `$?` directly).
  PASS/FAIL. The changelog, every swept page, and any `astro.config.mjs` reconfiguration (a promote or
  a `site` set) build here; report whether the build log still emits the `[@astrojs/sitemap] … requires
  the site option` warning (present = `site` unset; absent + `dist/sitemap.xml` present = `site` set,
  L3 closed).
- **Consistency sweep** — re-run the Premium tier-label leak grep
  (`rg -n -i 'global\.yaml|feature.?flag|SEK_PRO|isPremiumActive|licens|build flag'
  docs-site/src/content/docs/`) and confirm every hit is a legitimate tier mention, not a mechanism
  exposition. PASS/FAIL.
- **Unlinked-page disposition** — confirm BOTH pages reached a terminal state (deleted / promoted /
  relocated), with no page left present-but-still-unlinked-and-undecided. PASS/FAIL.
- **Prose-only / no embedded screenshots** — `rg -n '!\[|astro:assets|\.png'
  docs-site/src/content/docs/; echo "img-sweep-exit=$?"` (self-signalling: rg exits 1 = no matches =
  PASS). PASS/FAIL.
- **Deploy / `site`** — `netlify.toml` intact (`base`/`command`/`publish`/`NODE_VERSION`); `site`
  either set to a URL the handoff evidences as real (L3 closed) or left unset with L3 re-deferred; NO
  fabricated `site` URL. PASS/FAIL.
- **Type-check / Lint / Tests / Build (root suites)** — N/A (no source touched this phase).
  **docs-test** — N/A (no generator unit surface added; ds-9-1 authors MDX content + a possible
  `astro.config.mjs` edit).

## Phase-9-specific focus (layer as Section 1 subsections / findings)

Assess and route each into Section 1 (as findings when they fail, or as confirmations in the analysis
prose). Spot-check against live source; do not rewrite.

- **Changelog quality**: `changelog.mdx` has real hand-curated content (no leftover stub body), keeps
  its `title`(quoted)+`description` frontmatter, grounds the current version in the plugin header
  (`site/web/app/plugins/section-editor-kit/section-editor-kit.php`), and is NOT a generated-from-git
  history. A leftover stub is **High**; a fabricated multi-version history not grounded in source is
  Medium.
- **Premium tier-label discipline** (load-bearing — the recurring docs-site risk this task swept the
  whole site for): any exposition of build flags, `global.yaml` gating, feature-flag groups,
  cross-plugin wiring, or the licensing layer on any page is a **High** finding (this is exactly the
  class of leak the ds-6-1 review caught). Badging uses the shared `Premium.astro` / `PremiumAside.astro`
  components. An ad-hoc bold-"Premium" where a badge belongs is Low.
- **Unlinked-page disposition executed** (the standing ds-3-review L2 carry-forward this phase closes):
  BOTH `reference/field-types/select.mdx` and `premium-badge-demo.mdx` reached a terminal state — a
  page still present-but-unlinked-and-undecided is a **High** finding. If deleted, no page cross-links
  its slug and it is absent from `astro.config.mjs`
  (`rg -n 'field-types/select|premium-badge-demo' docs-site/src/content/docs docs-site/astro.config.mjs`
  — a link to a deleted page is a High dangling-link finding, though docs-build would also fail). If
  promoted, it is wired into `astro.config.mjs` with the "unlinked page" note removed and real framing.
- **Cross-link integrity**: internal links are absolute trailing-slash slugs resolving to the intended
  target (the build catches broken links; a link resolving to the wrong-but-existing page is Medium).
- **Deploy / `site`-sitemap disposition**: `netlify.toml` unchanged in topology and no
  `docs-site/netlify.toml` added; the `site` outcome is one of the two acceptable states (set-to-real +
  `sitemap.xml` emitting, or unset + L3 re-deferred) and NOT a fabricated URL (a made-up `.netlify.app`
  or the unpurchased custom domain baked into `astro.config.mjs` is a **Medium** finding — it poisons
  `sitemap.xml`). A dry-run deploy-render recorded honestly is correct for v1; a claimed live render
  with no real reachable URL is a Medium finding.
- **Author-in-place discipline**: swept pages keep their `title`(quoted)+`description` frontmatter with
  no added sidebar/order/template keys and no re-slug; the only legitimate `astro.config.mjs` edits are
  a promote or the conditional `site` set; `_generated/`, other-parts' pages (beyond a
  badging/cross-link/tier-label fix), and all `src/` source are untouched (scope containment — check
  `git diff --name-status`; a `src/`, `_generated/`, or plugin edit is a High finding).
- **MDX-comment hazard**: any shown `{/* */}` example lives inside a fenced code block, not a live
  comment.

## Lesson Alignment (Section 2 input)

ds-9-review has no prescribed lessons of its own. Verify ds-9-1's three prescribed lessons against the
git diff + the built content:

- `spec-assumption-verification` (weight 3) — the plugin version, the `astro.config.mjs` `site` state,
  and the Netlify deploy reality (no concrete subdomain encoded) are grounded in the live plugin
  header / config / ds-1-3's handoff, not asserted from memory; the changelog is not generated-from-git.
- `enumerate-then-reconcile-for-completeness-contracts` (weight 3) — the whole-site badging+cross-link
  sweep and the coordination-note closure are backed by inventory-independent enumeration reconciled
  item-by-item (verify the generator handoff shows the sweep table + the closed/open note sets, and
  re-run the leak grep + the open-note sweep yourself).
- `test-failures-never-out-of-scope` (weight 5) — docs-build is green; no red gate was passed through.

## Open coordination-note sweep (the closure gate — load-bearing this phase)

This is the last content phase before ds-review-full, so the ledger must be clean. Per the base
template's Context Loading step 9, run `rg -n 'COORDINATION-NOTE \(open\)'` across the spec's progress
sessions and task handoffs. EVERY open note must be either closed this phase
(`COORDINATION-NOTE (closed: ds-9-1)`) or explicitly re-deferred with a fresh
`COORDINATION-NOTE (open): [ds-9-1 → capture-top-up | domain-binding] …` carrying its reason. In
particular confirm:

- The two intentionally-unlinked pages (`reference/field-types/select.mdx`, `premium-badge-demo.mdx`)
  are recorded as **closed** by ds-9-1's disposition (not still carried forward).
- The genuinely-deferred items are re-carried with reasons: the never-captured
  `editor-inactive-fields-panel` shot, the unreachable `premium-global-sections-list` shot, the
  `premium-section-usage-list` empty-data / UsageIndexer mismatch, the ~17 admin captures'
  `WP_DEBUG_DISPLAY` deprecation-banner re-shoot, and the `site`/sitemap set IF it remained deferred.
- No open note this phase neither closed nor consciously re-carried survives silently — a
  silently-surviving note is a **Medium** finding (the full-spec review will trip over it).

## Phase 9-Specific Analyses (appendix — after Section 3, before Recommendation)

Add exactly one appendix under a `## Phase 9-Specific Analyses` header:

### Appendix A — Closure Readiness Verification

Produce a table (Contract | Present/Resolved? | Evidence — file/citation | Verdict) covering:

- **Changelog**: present, hand-curated, version grounded in the plugin header, not generated-from-git.
- **Whole-site tier-label discipline**: leak grep clean across all pages; a leak is **High**.
- **Unlinked-page dispositions**: `reference/field-types/select.mdx` and `premium-badge-demo.mdx` each
  at a terminal state (name it — deleted/promoted/relocated) with no dangling reference. A still-open
  disposition is **High**.
- **Cross-link integrity**: densest dev-track ⇄ reference ⇄ concept links resolve to the intended
  targets.
- **Deploy / `site`-sitemap**: `netlify.toml` topology intact; `site` set-to-real-and-`sitemap.xml`-
  emitting OR unset-and-L3-re-deferred; NO fabricated URL. A fabricated `site` is **Medium**.
- **Coordination-note ledger**: enumerate every open note pre-phase and its post-phase disposition
  (closed / re-deferred-with-reason); confirm none survives silently. A silent survivor is **Medium**.
- **AVL disposition (A3)**: A3 is the assumption that *the relative import of `tokens.generated.css`
  resolves in the Netlify build context* (spec.md — currently `Refined`; ds-1-3 verified the topology
  locally, live Netlify build pending). Read A3's exact wording in spec.md before assessing. It may
  advance to Confirmed ONLY on a genuine live-deploy render; if ds-9-1 recorded a dry-run, A3 correctly
  stays Refined with the local-build re-verification recorded. An A3 row overclaimed to Confirmed
  without a real live deploy is a Medium finding (fix is a `spec.md` edit). ds-1-review L3 is NOT an AVL
  row — its disposition is recorded via coordination notes, not a spec.md edit.
- **Scope containment**: `_generated/`, `src/` source, the plugins, and other-parts' pages (beyond
  badging/cross-link fixes) untouched. An edit is High.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale, per the base
template.

## Output

Save the report to `.context/praxis/specs/docs-site/reviews/phase-9-review.md` (or
`phase-9-re-review.md` if a prior report exists — this is then a re-review; scope the diff to
remediation commits per the base template). Write the review-result handoff.
