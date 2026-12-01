<!-- Dual-write copy of .context/praxis/specs/docs-site/reviews/full-spec-review.md (canonical). Identical content. -->

# Full-Spec Review: docs-site

## Executive Summary

The spec's load-bearing thesis — config-as-source-of-truth with no drift — holds cleanly at HEAD: the field-types reference is generated from the committed `section.schema.json` (`SectionConfigField.oneOf`), emits exactly 43 `_generated` fragments with a zero symmetric-difference completeness contract, carries do-not-edit provenance headers, is component-imported (never inlined), and its freshness tripwire trips on drift (exit 1 perturbed / exit 0 restored) — there is no hand-maintained parallel catalogue anywhere in `docs-site/`. All seven acceptance criteria are Met, with the single qualification that Netlify live-deploy verification remains deferred behind the unpurchased custom domain (A3 legitimately "Refined"). Every canonical gate is green at HEAD (docs-build, docs-test, docs-type-check, both PHPUnit suites, cli-test), no fixture leaked (`git status --porcelain -- site/ docker/` empty), and the product-tier badge discipline — the spec's most reliable regression — is clean across all premium surfaces.

## Changes Overview

Diff base: first spec commit `b2cba61e` (`git diff b2cba61e~1..HEAD`). **822 files changed, 63,417 insertions(+), 94 deletions(-).** The bulk is spec bookkeeping (per-task pipeline folders, handoffs, progress sessions); the shipped surface is `docs-site/` plus a small, well-bounded product-code touch in Phase 10.

| Area | Files | What shipped |
|---|---|---|
| praxis bookkeeping (`.context/…`) | 685 | 44 progress sessions, 12 phase reviews, 45 task folders (generator/evaluator/documentation prompts + handoffs), task/progress indexes, 5 new lessons, research corpus |
| `docs-site/src` | 117 | 6 content parts (32 built pages), the field-reference generator (`src/lib/field-reference/`), 43 `_generated` fragments, brand skin, screenshot manifest + 29 PNGs, lightbox integration |
| `docs-site/` config | 7 | `astro.config.mjs`, `package.json`/lock, `tsconfig.json`, `vitest.config.ts`, `scripts/check-field-reference.mjs`, `.gitignore` |
| plugin PHP (`site/…`) | 6 | `MetaBox.php` (`hasConfig()` gate) + `MetaBoxTest.php` + `PluginActivationTest.php`; `UsageIndexer.php` (M1 `__kind`-agnostic fix) + `UsageIndexerTest.php`; `section-editor-kit.php` |
| `cli/` | 3 | `bin.js` → `sek-cli.js` rename (git mv), vite entry, package script |
| root | 4 | `netlify.toml` (repo-root, self-configuring base), `README.md`, `package.json` (`sek` script), `plans/rest-security-hardening.md` |

## What's Good

- **The generator is the spec's proof-of-thesis and it delivers.** 43 fragments, single schema source, freshness-checked, component-included, unit-tested. The ds-3-1 completeness correction (discovering the bare-`$ref` `tab` arm as the 43rd type via live-schema enumeration, overriding a stale static snapshot) is the drift-resistance doctrine working exactly as intended.
- **Ledger discipline is unusually rigorous.** The coordination-note register was swept, re-carried as greppable per-item tokens, and reconciled every phase; the deviation counter is accurate (recount matches `meta` exactly); fixture isolation was honoured with on-disk revert AND DB hard-delete on the tasks that seeded real rows (ds-10-3, ds-11-2).
- **The one mixed phase (10) is tightly gated.** The `hasConfig()` takeover gate is locked by paired positive/negative PHPUnit tests; the UsageIndexer product defect was found in-review, fixed at ds-10-review, and live-exercised at ds-11-2; the CLI rename is residue-free; the REST page removal carries a scoped deferral plan.
- **Tier discipline held under pressure.** The Premium-badge leak recurred (ds-4-2, ds-6-1 iter-1) and was caught each time; the shipped state exposes no build-flag / feature-flag / licensing / cross-plugin gating mechanics.

## Section 1: Code Findings

### Critical (C)

No critical findings. All five canonical gates pass at HEAD (see Process Observations → Mechanical Verification); `git status --porcelain -- site/ docker/` is empty; every field type has a reference page (43/43); `make test` runs both suites unconditionally.

### High (H)

No high findings. Generated-fragment count (43) reconciles exactly with the schema arm count and the build/freshness-check counts; the manifest two-way index has no broken link, orphaned record, or missing/empty PNG; all twelve canonical `reviews/phase-*-review.md` files are present.

### Medium (M)

**M1 — AVL row A3 (Netlify live-deploy) is not in a fully final state at closure (D2).** `spec.md`'s A3 reads "Refined": Netlify topology authored + local build verified, but the *live* Netlify build was never executed (phase-9 review correctly held it Refined; no concrete production/placeholder URL exists in the repo). ds-9-1's "production deploy verification" was a config/local-build verification, not a live deploy. This is the one AVL row with a genuinely unresolved dimension, tied to the unpurchased-domain deferral.
*Failure scenario:* a closure reader treats A3 as fully validated and assumes the live site is confirmed reachable, when only the build shape is proven.
*Proposed disposition (review-fix, on approval):* annotate A3 as **closed-with-deferral** — keep "Refined", append that live Netlify verification is intentionally deferred until the domain is purchased — and carry the live-deploy verification into `follow-up.md` alongside the domain-binding note. Do not advance to "Confirmed".

### Low (L)

**L1 — `spec.md` Implementation-Phases table stops at Phase 9 (D8.2).** Phases 9.5, 10, and 11 exist as first-class phases (`tasks/index.yaml` `meta.phases`, each with a `reviews/phase-*-review.md`) and are narrated in `project-plan.md` prose, but the `spec.md` table (lines ~120–130) does not list them.
*Proposed disposition (review-fix, on approval):* add rows 9.5 / 10 / 11 to the table, each marked "post-review insertion", so the spec's own phase ledger matches the shipped phase set.

**L2 — A second coordination note remains `(open)` at closure (D9.1).** Beyond the expected `[ds-9-1 → domain-binding]` note, `[ds-10-5]` (free-showcase PHP `Deprecated:` banner in the docker dev env) is still `(open)` in `progress/session-038.md:44`. It is cosmetic — committed images are framed below the banner, no shipped artifact is affected, and no fix is owed.
*Proposed disposition (review-fix, on approval):* either carry it into `follow-up.md` with the domain-binding note, or flip it to `(closed: ds-review-full — cosmetic, no fix owed)` so the closure ledger reads clean under the grep sweep.

**L3 — Fixture-isolation DB-teardown evidence is under-documented on two of four seeding tasks (D6.2).** ds-10-3 and ds-11-2 recorded BOTH on-disk revert and explicit DB hard-delete (`wp post delete --force`, `$wpdb->delete(...)`, verified empty). ds-5-1 recorded an on-disk revert scoped to the theme dir plus a *soft* editor-state restore (no new post was seeded, so there was nothing to hard-delete — defensible for that task's shape). ds-9.5-4 recorded a verbatim `git status --porcelain -- site/ docker/` empty but only a generic "every seed reverted" assurance for its DB seeds (orphaned-field injection, global-sections rows, usage-index pages) with no explicit hard-delete line.
*Failure scenario:* a future reader cannot confirm from the ds-9.5-4 record alone that seeded DB rows were removed (git cannot see DB state); the seeds live in an ephemeral docker showcase DB and closure-time git is clean, so there is no demonstrated leak — this is an audit-trail gap, not a correctness defect.
*Proposed disposition:* process note only (no code action); worth a one-line reinforcement that DB-seeding tasks record an explicit hard-delete + verification line, as ds-10-3/ds-11-2 did.

### End-to-End Data Flow Analysis

Two internal contracts, both intact end to end. **(1) Schema → fragment → page:** committed `section.schema.json` (`SectionConfigField.oneOf`, 43 arms) → `generate.mjs` (`deriveBaseProperties()` frequency threshold subtracts `BaseFieldConfig`; premium allowlist `['global-section']`) → 43 `_generated/*.mdx` fragments with provenance headers → component-imported into `reference/field-types-catalogue.mdx`, `defining-sections/field-types.mdx`, `defining-sections/global-sections-authoring.mdx`. The Astro integration re-emits on every `dev|build|preview|sync`; `check:field-reference` guards drift. **(2) Capture → manifest → page:** two docker showcase stacks → agent-browser (reduced-motion first, absolute paths) → 29 PNGs under `src/assets/screenshots/` → `manifest.yaml` records (description / source recipe / path / consumedBy) → MDX embeds (Astro resolves at build; a broken embed would fail the build, which is green). No deliverable consumes stored `_sek_data` section instances, so the recursive-descent contract correctly does not apply.

### Cross-Phase Consistency

Consistent. The Premium component and `<PremiumAside>` idiom (Phase 2) are applied uniformly across every premium surface authored in Phases 6/8/10/11. The generated-fragment include mechanism (Phase 3 spike) is the same across all consuming pages (Phases 6, 8). The screenshot manifest schema (Phase 4) is the single index every later capture/wiring task (9.5, 10, 11) reconciled against. The `.sek.yml` / post-type-config vocabulary is used consistently between the dev track and the global-sections authoring page. The CLI invocation framing was corrected once (ds-9.5-1) and stayed consistent through the ds-10-6 rename.

### Completeness Check

All seven IA parts present with real content (32 built pages); dev/editor fork navigable (sidebar labels "· For developers" / "· For content editors", shared Core Concepts upstream). Every field type documented (43/43, zero symmetric difference). Every premium surface badged. Changelog hand-curated. The two v1 exclusions that were later revisited (a docs home page, ds-9.5-7; the REST-reference page, removed ds-10-7) are both reflected in `spec.md`. The only incomplete item is the deferred live Netlify deploy (M1), which is an intentional, documented deferral.

### Component Boundary Analysis

Boundaries are clean. `docs-site/` is a fully isolated sub-package (own `package.json`/`node_modules`, isolated Astro 7 vs root's Astro 6 — the A5-sanctioned split), touching no plugin build. The generator is a thin Astro integration wrapping a pure, unit-tested module — the boundary the spec prescribed. The one boundary crossing is deliberate and minimal: Phase 10's product-code fix (`MetaBox.php` gate, `UsageIndexer.php` indexer) lives in the plugin, is separately gated by PHPUnit, and does not entangle the docs build. The brand skin imports the committed `tokens.generated.css` by relative path (does not reuse `playground.css`), exactly as specified.

### Previous Review Integration

All twelve phase reviews were APPROVE except **phase-9 (REQUEST_CHANGES)** — whose sole failure was coordination-note ledger hygiene (prose re-carries instead of greppable tokens), remediated by review-fix before this gate; the ledger is now canonical and swept. Threads the phase reviews explicitly handed to full-spec review, and their disposition here:
- *spec.md still lists the removed REST page (ds-10-review L1):* **resolved** — `spec.md:129` and `:151–153` now carry the ds-10-7 removal note at HEAD.
- *UsageIndexer product defect (ds-10-review M1):* **resolved** — fixed at ds-10-review (the `__kind`-agnostic `collectSectionArrays()` rewrite), live-confirmed at ds-11-2, token closed at phase-11-review; premium PHPUnit suite (260 tests, incl. `[scale-baseline] apply-all 100 posts`) green at HEAD.
- *Domain-binding / sitemap note:* **legitimately still open** → carry to `follow-up.md` (D9.1).
- *Content-authoring template variant (recurring across ds-5…11):* routed to Section 3.
- *Ledger-hygiene pattern (recurring closures-without-token-flips):* the closure sweep relied on rationale, not raw grep counts — L2 is the residual.

### Spec Fidelity

High. The out-of-scope home-page supersession (ds-9.5-7) is a genuinely lightweight orientation surface (hero with install/first-section CTAs, role-fork cards, seven-part spine — no pricing or persuasion copy), materially distinct from the "marketing landing" the exclusion targeted; the reframing is captured as a pre-approved deviation. The REST-reference removal is reflected in the spec. The two fidelity gaps are documentation-only: the Implementation-Phases table omission (L1) and the A3 status framing (M1).

### Process Observations

- **Deviation handling.** Deviations were consistently classified (`pre_approved` / `budget_counted` / finding-corrects-assumption). The budget recount is accurate — exactly 3 `budget_counted: true` entries (ds-3-1, ds-4-2, ds-6-1), matching `meta.deviation_tracking.current_count: 3` and `tasks_with_deviations` exactly. No stale-counter drift (contrast the `skt-review-full` 8→15 precedent). **No finding.**
- **Test discipline.** `test-failures-never-out-of-scope` was applied repeatedly (ds-3-1 stood up the `docs-type-check` gate rather than let vitest hide a red type surface). At HEAD every gate is green. Note: `make test` initially reported red in this review's environment purely because the premium docker stack was down (`service "php-cli" is not running`); bringing the stack up (`make up SITE=premium`) and re-running yielded free 550 / premium 260, both OK. This is an environment-provisioning artifact, not a code failure — recorded, not filed as a finding. (Stack was torn back down after verification to restore the environment.)
- **Documentation quality.** Progress sessions are detailed and evidence-bearing; the coordination-note ledger is greppable and reconciled. The one residual is L2 (a cosmetic note left open).
- **Reusability.** The manifest's `consumedBy` two-way index made three later recapture/reconcile passes mechanical, as designed — a reusable pattern (see Section 3).

## Section 2: Lesson Recommendations

No new lessons required — the spec's lessons are well-established and were applied faithfully. Two weight-promotion / sharpening candidates, surfaced for the human:

- **`enumerate-then-reconcile-for-completeness-contracts` — recommend sharpening (already flagged at ds-9-review M1).** This lesson did the heaviest cross-phase lifting of any in the spec: it caught the 43rd field type (ds-3-1), verified the 43/43 catalogue (ds-8-1), drove the manifest two-way reconciliations (ds-9.5-5/6, ds-10-5, ds-11-1), and the CLI-rename zero-residue sweep (ds-10-6) — 6+ tasks. The ds-9-review sharpening (the reconciliation must *land in the durable, greppable artifact*, not free prose) is borne out by the recurring ledger-hygiene misses (ds-9 M1/L1, ds-9.5, ds-10, ds-11 L1). Recommend folding that clause into the lesson detail.
- **`capture-evidence-verified-not-re-run-for-asset-gates` — well-established, no change needed.** It governed every asset gate in Phases 4/9.5/10/11 correctly (this review verified captures from record, did not re-run agent-browser). Cited here only to confirm it did not need promotion.

## Section 3: Template Catalogue Recommendations

Two patterns recurred across 3+ tasks and warrant codification; both were flagged by phase reviews and deferred to this retrospective:

- **A `generator/product-docs-content.md` (content-authoring) variant of `generator/general.md`.** The content-authoring adaptation recurred across ds-5-1 through ds-11-2 (6+ prose tasks): prose-only-page conventions, screenshot-wiring-via-manifest-`consumedBy`, source-of-definition helper attribution, and the product-tier-badge discipline (badge answers only "free or premium", never gating mechanics). Phase-9 and phase-9.5 reviews both raised this and deferred it here. Recommend authoring the variant so future docs specs inherit the discipline rather than re-deriving it.
- **A documentation-template "literal-per-item token + self-grep" ledger clause (from ds-9-review).** The single most repeated process miss in this spec was documenting a coordination-note closure without flipping the source `(open)` token, so the closure vanishes from the grep sweep. Codifying "emit one greppable line-start token per item and self-grep before close" into the documentation template would prevent the recurrence.

## Docs-Site-Specific Analyses

### Dimension 1 — Acceptance-criteria coverage

| # | Criterion | Phase(s) | Evidence | Verdict |
|---|---|---|---|---|
| 1 | Seven parts present, dev/editor fork navigable | 2,5–8 | `src/content/docs/` has all 6 part dirs + changelog + index; sidebar lists all 7 with "· For developers"/"· For content editors" fork; 32 pages built | **Met** |
| 2 | Every field type → generated-from-source table under hand prose, included not copied | 3,6,8 | 43 `_generated/*.mdx` (incl. `tab`, `global-section`); `import …Options from '…/_generated/*.mdx'` in `field-types-catalogue.mdx` (component import); freshness check exit 0 "43 fragment(s)" | **Met** |
| 3 | Premium documented in-context, badged, no build/impl exposition | 2,6,8,10,11 | `Premium`/`<PremiumAside>` on all 5 premium surfaces; D5 leak grep clean | **Met** |
| 4 | Getting-started reproduced live, fixture reverted | 5 | ds-5-1 agent-browser live walkthrough (session-015); `git status` clean at HEAD | **Met** |
| 5 | Manifest complete, every capture reproducible | 4,9.5,10,11 | 29 records = 29 non-empty PNGs; no `deferred`/orphan; `RECIPE.md` + `source` recipes; `viewport` convention documented | **Met** |
| 6 | Generator unit-tested, site builds clean | 3 | docs-test 17/17; docs-build exit 0 (32 pages); docs-type-check 0 errors/0 warnings/0 hints | **Met** |
| 7 | Deploys to Netlify, custom domain deferred | 1,9 | root `netlify.toml` (self-configuring base); local build verified; **live Netlify build not executed** (A3 Refined), domain unpurchased | **Met (config + local build); live-deploy Partially Met / intentionally deferred** — see M1 |

### Dimension 2 — Assumption Validation Log final-status sweep

- **A1** (integration beats prebuild) — **Confirmed** (Phase 3). 43 fragments, deterministic idempotence, freshness tripwire — all re-verified at HEAD. Final. ✔
- **A2** (build consumes committed artefacts; freshness upstream) — **Confirmed** (Phase 8). Docs build reads committed schema + tokens without regeneration. Final. ✔
- **A3** (relative `tokens.generated.css` resolves in Netlify build) — **Refined**, correctly not over-claimed to Confirmed. But the *live* dimension is genuinely unresolved → **M1** (annotate closed-with-deferral; carry live verification to `follow-up.md`).
- **A4** (getting-started reproduces on `starterkit-classic`) — **Confirmed** (Phase 5) via live agent-browser; fixture reverted. Final. ✔
- **A5** (Starlight peer range vs `astro@6.4.8`) — **Refined** (Phase 1): isolated Astro pinned. Final (a completed refinement). ✔

Four rows final; A3 is the sole non-final row (M1).

### Dimension 3 — Drift-resistance / field-types generator integrity (LOAD-BEARING)

All four checks pass. **(1) Single source:** `generate.mjs` reads `SectionConfigField.oneOf` from committed `section.schema.json`; premium allowlist is the one-entry `['global-section']`; no hand-maintained parallel field-type list exists in `docs-site/` (the only `_generated` tree is `src/lib/field-reference/_generated`). **(2) Completeness:** 43 fragments on disk = build log "emitted 43 field-type fragment(s)" = `check:field-reference` "up to date (43 fragment(s))"; `tab.mdx` (the ds-3-1 43rd-type correction) present; `global-section.mdx` present and premium-marked. **(3) Freshness:** do-not-edit provenance header on every fragment; `check:field-reference.mjs` exists and is wired; perturb→**exit 1** ("out of date"), restore→**exit 0** — tripwire verified live this review. **(4) Include mechanism:** hand pages `import …Options from '…/_generated/*.mdx'` (component import), confirmed across 3 pages — not inlined. This is the spec's thesis and it is sound.

### Dimension 4 — Screenshot-manifest two-way index + reproducibility

Verified from record (not re-run), per `capture-evidence-verified-not-re-run-for-asset-gates`. **(1)** 29 records → 29 non-empty PNGs on disk (0 empty/zero-length). **(2)** No `consumedBy: []` orphans; the build embeds/optimizes all image assets (a broken embed fails the build, which is green) — so no unregistered embed and no dangling record. The ds-9.5-6 / ds-10-5 / ds-11-1 reconciliations landed. **(3)** No deferred/placeholder entries (the "deferred" grep hits are historical header prose, each stating "none deferred"); the ds-4-2 deferrals (editor-inactive-fields-panel, premium-global-sections-list, populated usage-list) were all discharged by ds-9.5-4. **(4)** `RECIPE.md` + `source` fields describe reproducible captures (absolute path, reduced-motion-first); the ds-10-5 `selector: viewport` local convention is documented in the manifest header. No finding.

### Dimension 5 — Product-tier badge discipline

Clean. **(1)** The leak grep (`global.yaml`, build/feature flag, licens*, `WCEPro`, `section-editor-kit-pro`, build-profile) surfaces only `global.yaml` references in `global-sections-authoring.mdx` and one in `changing-config-safely.mdx` — and these are **legitimate theme-authoring documentation**, not tier-gating exposition: the page explains that a developer adds a `global.yaml` post-type config file to *their own theme* to enable the Global Sections content type ("an ordinary post-type config file, not a separate switch or setting screen"), exactly parallel to `main.yaml`/`page.yaml`. This is telling the reader how to *use* the premium feature, not how the free/premium split is engineered — the very distinction the ds-6-1 iter-2 fix drew when it removed the *gating* framing. **(2)** The `Premium` component is used on all premium surfaces (core-concepts/global-sections, config-editor, global-sections-authoring, mass-migration, changelog); no premium surface ships unbadged. No finding.

### Dimension 6 — Live getting-started validation + fixture isolation

**(1) A4:** ds-5-1 reproduced the walkthrough live (author throwaway section → picker → render → revert); closure-time `git status --porcelain -- site/` is clean. ✔ **(2) Two-part fixture isolation:** ds-10-3 and ds-11-2 recorded BOTH on-disk revert and explicit DB hard-delete (verified empty via `wp post exists`/`SELECT`); ds-5-1 (no new post seeded — soft editor-state restore is appropriate) and ds-9.5-4 (on-disk revert verbatim, DB hard-delete under-documented) are the **L3** audit-trail gap. **(3) Closure-time git cleanliness:** `git status --porcelain -- site/ docker/` empty at review time (overall porcelain 0) — no Critical leak. **Live-regression deferral (for the human-decision Closure-Phase Sidebar):** three live surfaces remain unexercised since their last capture — the free-showcase getting-started flow (A4), the premium Mass Migration interface (ds-11-2), and post-type-opt-in behaviour (ds-10-1). The human resolves run-now / waive / block; the recommendation below waives it as low-risk given green PHPUnit + verified-from-record captures.

### Dimension 7 — Mixed-phase product-code verification (Phase 10)

**(1) ds-10-1 gate:** `MetaBox.php` gates the takeover on `hasConfig()` (extracted to `MetaBox::shouldUseBlockEditor` for a single config-presence source); `main.yaml` stays valid as deliberate apply-to-all; paired positive/negative tests (`test_register_removes_editor_support` / `…retains…when_no_config`, `…block_editor_returns_false_for_configured` / `…incoming_value_for_unconfigured`, plus the main.yaml catch-all guard). `make test` free suite **550 tests / 1786 assertions, OK** at HEAD. **(2) ds-10-6 rename:** `bin.js` → `sek-cli.js` (git mv, byte-identical), vite entry + `sek` script updated, zero-residue sweep passed; `cli-test` **51/51** at HEAD; built-artifact `sek.js` correctly untouched. **(3) ds-10-review M1 UsageIndexer:** `__kind`-agnostic `collectSectionArrays()` fix present + `UsageIndexerTest.php`; premium suite **260 tests / 1347 assertions, OK** (incl. `[scale-baseline] apply-all 100 posts`); live-confirmed at ds-11-2. **(4) ds-10-7 REST removal:** `reference/` has 5 pages (no `rest-endpoints`); `plans/rest-security-hardening.md` exists; no dangling links (docs-build green at 32 pages). **(5) Root JS gates:** `git diff b2cba61e~1..HEAD --name-only | rg '^src/.*\.(ts|tsx)$'` returns **nothing** — Phase 10's product-code changes are PHP/CLI/docs-only, so the plugin JS bundle gates (`type-check`/`lint`/`test`/`build:free`/`build:premium`) are **not implicated** and are correctly skipped.

### Dimension 8 — Spec fidelity + deviation-budget reconciliation

**(1) Out-of-scope supersession:** ds-9.5-7's home page is orientation, not marketing (verified: hero + install/first-section CTAs + fork/spine cards, no pricing/persuasion) — supersession captured as a pre-approved deviation + progress session. ✔ **(2) Implementation-Phases table:** stops at Phase 9 while 9.5/10/11 exist as first-class phases → **L1** (add rows, "post-review insertion"). **(3) REST-reference removal reflected in spec:** `spec.md:129` (Phase-8 row note) and `:151–153` (Requirements) both carry the ds-10-7 note at HEAD. ✔ **(4) Deviation-budget reconciliation:** independent recount of `budget_counted: true` across ALL tasks = **3** (ds-3-1, ds-4-2, ds-6-1), matching `meta.deviation_tracking.current_count: 3` and `tasks_with_deviations` exactly. Counter is accurate — **no finding** (contrast the skt precedent's drift).

### Dimension 9 — Coordination-note closure + dual-write retroactive sweep

**(1) Coordination-note closure:** two `(open)` tokens at HEAD — `[ds-9-1 → domain-binding]` (session-023:179, expected legitimately-open; correct closure is `follow-up.md` carry-forward, not a forced flip) and `[ds-10-5]` free-showcase deprecation-banner (session-038:44, cosmetic, no fix owed) → **L2**. No earlier note silently regressed from `(closed)`/`(superseded)` back to `(open)` (verified against the full token history). **(2) Dual-write retroactive sweep:** all twelve `meta.phases` entries have a canonical `reviews/phase-{N}-review.md` (1–9, 9.5, 10, 11) — re-verified present and non-empty at HEAD. **(3) Own dual-write:** this report is written to both the canonical `reviews/full-spec-review.md` and the per-task `handoffs/review-result-1.md`.

## Recommendation: APPROVE

Grounded in D1 + D3 + D5. **D3 (load-bearing):** the drift-resistance thesis is proven at HEAD — single schema source, 43/43 completeness with zero symmetric difference, freshness tripwire live-verified, component-include not copy, no parallel catalogue. **D1:** all seven acceptance criteria Met, the sole qualification being the intentionally-deferred live Netlify deploy behind the unpurchased domain (M1, a documentation annotation, not a capability gap). **D5:** the spec's most reliable regression — the product-tier leak — is absent from the shipped state. Every canonical gate is green (docs-build / docs-test / docs-type-check / free 550 + premium 260 PHPUnit / cli-test 51), no fixture leaked, the deviation counter is accurate, and all twelve phase reviews are integrated with their carried-forward threads resolved.

No blocking findings. One Medium (M1) and three Lows (L1–L3) are all documentation/audit-trail refinements for review-fix to apply on approval: annotate A3 as closed-with-deferral, add the 9.5/10/11 table rows, disposition the two open coordination notes, and (process-only) reinforce the DB-hard-delete evidence convention. **Deferred work for a successor spec (flag to the human; do not scaffold here):** (a) custom-domain binding + `astro.config.mjs` `site` + `sitemap.xml` emission (the domain-binding note → `follow-up.md`); (b) REST security hardening (`plans/rest-security-hardening.md`). The closure-phase live-regression spot-check (D6) is the human-decision Closure-Phase Sidebar's call — recommended **waived** as low-risk given green PHPUnit and verified-from-record captures.
