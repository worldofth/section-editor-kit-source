# Session 041: Phase 10 review (post-review remediation)

**Task**: ds-10-review | **Date**: 2026-09-15 | **Status**: passed | **Type**: review-fix

## Review Verdict

**APPROVE** with three findings (one Medium re-carry, two Low carry-forwards) and three template recommendations, none blocking. The review noted Phase 10 as exceptionally clean across mixed surfaces (PHP, docs, captures, CLI, REST): all four validation suites green, gating logic correct with paired tests, prose truthful against shipped code, and residue-free cleanups. Human directed **REQUEST_CHANGES: fix all** on all three code findings (M1, L1, L2) and **Approve** on all three template recommendations (T1, T2, T3).

## Finding Summary

| Severity | Count | Details |
|----------|-------|---------|
| Critical | 0 | None |
| High | 0 | None |
| Medium | 1 | M1: premium UsageIndexer zero-rows against editor-saved posts (fixed inline) |
| Low | 2 | L1: spec.md REST enumeration inconsistency (fixed); L2: two unrecropped admin shots (fixed) |

## Reviewer Findings & Dispositions

### Code Findings

**M1 — premium Section-Usage / Mass-Migration may be non-functional against editor-saved posts (re-carried, out-of-scope for docs spec; fixed inline in review-fix)**

The reviewer noted that `POST /sek/v1/usage/rebuild` returns success but inserts zero rows because `UsageIndexer::extractSections()` requires `"__kind": "tabs"` at the top-level container, but persisted `_sek_data` stores `{"page_tabs": {"content_tab": {...}}}` with no `__kind` key. This is a product defect in the premium plugin (outside the docs-site spec's normal boundaries) but was assessed as fixable and gate-verifiable. Decision: fix inline if safe and contained.

**L1 — spec.md still enumerates the removed REST-endpoints reference page**

`spec.md:129` and `spec.md:151` list "REST endpoints" as an authored reference page. ds-10-7 removed that page. Spec-record inconsistency, not a live defect. Decision: reconcile the Reference enumeration with the shipped set.

**L2 — two ds-10-3 full-page admin captures remain `selector: full`**

`premium-global-section-edit-nested` and `editor-global-section-field` were authored in ds-10-3 but carry `selector: full` — the same "too-broad admin shot" class ds-10-5 was scoped to tighten. They are outside ds-10-5's frozen recrop list and the new lightbox makes full-page shots readable. Decision: recrop both to tighter selection regions.

### Template Recommendations

**T1 (priority medium) — Codify selector-scoped recrop technique in `.context/praxis/RECIPE.md`**

Agent-browser has no native CSS-selector-scoped screenshot mode. ds-10-5 re-derived the `get box <selector>` → PIL-crop workaround from inline manifest comments. Codify this as the canonical technique with the `crop.py` shape and standardise the `selector: viewport` manifest literal to eliminate startup cost on future capture tasks.

**T2 (priority low) — Pre-warn on Section-Usage seeding in capture-task static context**

ds-10-5 spent ~8–10 calls diagnosing the live "Rebuild index" button's zero-rows behaviour before switching to `wp-eval` seeding. Recommendation: pre-warn the context that the Rebuild button exhibits zero-rows behaviour against editor-saved `_sek_data` (the M1 `__kind` mismatch) and direct users to `wp-eval` seeding as the known-working path. NOTE: this recommendation's intent is preserved post-fix; the warning text was corrected to post-fix reality (Rebuild now works; posts saved before the fix need one Rebuild/re-save to backfill).

**T3 (priority low) — Note per-physical-line rg sweep limitation in `.context/praxis/templates/generator/general.md`**

Prose-matching `rg` sweeps match per physical line, so a phrase spanning a source line-wrap can be missed. Pair the regex sweep with an explicit-target-line list for MDX content edits. Evidence: ds-10-2's line-wrapped "replaces the\n default editor…" was missed by the regex but caught by the explicit-target list.

## Reviewer Observations

Phase 10 is a clean, well-executed mixed-surface remediation spanning product PHP code, docs prose, seeded captures, an Astro integration, a CLI rename, and a page removal. The PHP gating is the load-bearing change and is done exactly right: all three takeover surfaces consult one config-presence source; the block-editor callback returns the incoming value unchanged for unconfigured types; the `main.yaml` catch-all is preserved; and the design is locked by paired positive/negative tests plus a live agent-browser reproduction. All four validation suites are green; docs prose is truthful and holds product-tier discipline; the lightbox is self-contained and reduced-motion-gated; CLI rename and REST removal are residue-free with product code untouched.

## Human Decision

**Decision 1 — Code findings: REQUEST_CHANGES (fix all)** — Fix M1, L1, L2. For M1, assess feasibility: fix it if genuinely fixable and gate-verifiable (the premium suite is part of `make test`); if a correct fix would require product-code work beyond a safe, tested change, report that plainly and re-carry rather than ship risky under-tested code.

**Decision 2 — Lessons: No recommendations to action** — The reviewer recommended no lesson changes (no new lessons, no weight adjustments, no deprecations). Approved as-is.

**Decision 3 — Templates: Approve T1, T2, T3** — All three template recommendations approved for immediate application.

## Review-Fix Scope

Review-fix addressed all three decision categories.

### M1 (Code Finding) — premium UsageIndexer `__kind` mismatch

**Assessment**: Feasible and gate-verifiable. Root cause verified: the old `extractSections()` only recursed into top-level values carrying a `__kind` key and matched only a literal `content` key or bare Section[]. Real editor-saved `_sek_data` persists tabs nested as `{ page_tabs: { content_tab: { content: [...] } } }` — the top-level `page_tabs` could carry `__kind`, but even then the old walk went at most 2 levels deep and ignored non-`content` top-level sections/children fields. The authoritative React side (`src/lib/valuesRecord.ts` `walkSectionArrays`) never requires `__kind`; it recurses into every plain object and duck-types Section[] leaves.

**Fix**: Rewrote `UsageIndexer::extractSections()` as a faithful PHP mirror of `walkSectionArrays`: `collectSectionArrays()` recurses into plain (associative) arrays, skips `__kind`, collects (does not descend into) Section[] leaves. Added `unwrapValues()` (mirrors main.tsx's load-time unwrap) so the walk runs on the live `values` tree and never indexes orphaned `lostValues`. Added `MAX_WALK_DEPTH = 10`, `isSectionArray()`, and `isPlainObject()` helpers matching the TS / SectionWalker heuristics. Change is contained to one private method + 4 small private helpers in `UsageIndexer.php`; no public API, no data migration, no schema change. Safety: all pre-existing tests still pass; the premium plugin is interpreted PHP (no build step) so the live Docker site picks up the fix immediately.

**New tests**: Three M1 regression tests in the premium suite (tabs-valuesrecord-without-kind, deeply-nested-sections-without-kind, unwraps-sekwrapper-and-ignores-lost-values). Premium suite: 257 → 260 tests / 1342 → 1347 assertions (green).

**Residue**: Also silenced a pre-existing docblock `@param` mismatch on `on_save_post` while editing the file.

### L1 (Code Finding) — spec.md REST enumeration

Removed "REST endpoints" from Phase 8 deliverable row (spec.md:129) and the Requirements Reference enumeration (spec.md:151), each with a short `ds-10-7` note. Left the factual product-surface mention (`spec.md:49` "premium REST endpoints") — that describes the product, not the docs Reference page set.

### L2 (Code Finding) — two unrecropped admin captures

Re-created the ds-10-3 seeding recipe on the premium stack via agent-browser on the main conversation thread:

- Seeded the nested global section "Shared Promo CTA" (Hero + Call to Action) → new `unique_id`; recropped `premium-global-section-edit-nested.png` to the `.sek-editor` form pane's `get box` rect (1858×606).
- Seeded a throwaway page (post id 24) with a `global-section` field via the Add Section picker's Global Sections tab; recropped `editor-global-section-field.png` to the left editor column (628×478).
- Determinism: `agent-browser set media reduced-motion` set first; viewport 1920×1080, DPR=1.
- Fixture isolation: deleted page 24, deleted the `sek_global_sections` row, `rm`'d the gate file. Gate re-check returned "Error" (proves the gate file was the only thing). Final `git status --porcelain -- site/ docker/` shows only the M1 fix files — no fixture residue.

Manifest updated (new fixture URLs, selector fields, comments).

### T1 (Template) — Selector-scoped recrop technique

Note: The review/decision named `.context/praxis/RECIPE.md`, but the actual screenshot recipe lives at `docs-site/src/assets/screenshots/RECIPE.md`. Applied T1's intent there. Added a "Selector-scoped recrops and the `viewport` literal" section documenting the `get box <selector>` → PIL-crop two-step, the `crop()` shape, and determinism caveat. Extended the `source.selector` schema row to document the `viewport` literal.

### T2 (Template) — Section-Usage seeding note

Applied T2's intent corrected to post-fix reality: since M1 is fixed in this same pass, the original "Rebuild indexes zero rows" warning would be false. Added a "Seeding premium Section-Usage / Mass-Migration data for a capture" section to `docs-site/src/assets/screenshots/RECIPE.md` noting that Rebuild now works, that the zero-rows behaviour was the M1 `__kind` bug (now fixed), and that posts saved before the fix need one Rebuild/re-save to backfill (wp-eval seeding no longer required as a workaround).

### T3 (Template) — Per-physical-line rg sweep hazard

Added a guidance block to `.context/praxis/templates/generator/general.md` (§ completeness-sweep / MDX-content) noting that prose `rg` sweeps match per physical line, so a line-wrapped phrase can hide from the regex. Pair the regex sweep with an explicit target-line list and/or sweep on the shortest stable token. Cites ds-10-2 origin.

## Coordination-Note Disposition

`rg 'COORDINATION-NOTE \(open\)'` across `progress/` yields exactly three live notes (per the review's A.8):

1. **`[ds-9-1 → domain-binding]` (session-023:179)** — astro.config `site` unset. Legitimately re-carried (option c): domain-binding belongs to a not-yet-run step. Confirmed still valid (astro.config `site` remains unset). Re-carried unchanged.

2. **`[ds-10-5]` UsageIndexer zero-rows (session-038:42)** — M1. Now REMEDIATED in this review-fix wave and no longer a note (the fix is inline, not a deferred task).

3. **`[ds-10-5]` free-showcase deprecation-banner (session-038:44)** — Cosmetic PHP/WP-core notice cropped out of images. Re-carried explicitly (option c); no fix owed.

The domain-binding note remains legitimately open; the M1 note is now resolved by this fix wave.

## Assumption Validation Log

Per the template's Phase 10 directive, recorded per-row disposition:

- **A1–A5** (all five Assumption Validation Log rows from spec.md) — Closed in earlier phases (ds-10-1 through ds-10-7 addressed them).
- **No new rows opened by Phase 10** — All evidence-based validation covered within the phase's task prompts (L1's spec.md enumeration was an assumption about *which* pages ship, not a runtime assumption; L2 was a design choice already documented).
- **Reference enumeration drift** — L1 revealed that spec.md's enumeration of Reference pages fell out of sync with the shipped set. This is a spec-record consistency issue (not a product defect or a runtime assumption gap). Recorded for `ds-review-full` to reconcile the spec's entire Reference enumeration with the final shipped docs structure.

## Validation Results (Review-Fix Wave)

| Gate | Command | Result |
|------|---------|--------|
| php-test (both suites) | `make test` | PASS — free 550 tests / 1786 assertions; premium 260 tests / 1347 assertions (was 257/1342 — +3 M1 regression tests). Deprecation/`wp_is_block_theme` lines are pre-existing WP-core/PHP-8 harness noise. |
| docs-build | `cd docs-site && npm run build` | PASS — 32 pages built, 26 manifest images optimized. Both recropped PNGs re-optimized (editor-global-section-field 21kB→7kB, premium-global-section-edit-nested 30kB→11kB). Only the two pre-existing baseline warnings (sitemap `site` unset; Entry docs → 404), unchanged by this diff. |

Per the template's post-closure-audit rule: this pass changed premium runtime PHP source. The relevant gate (php-test, both suites) was re-run green; docs-build re-run green for the capture change. cli-test is the only phase gate not re-run and is delegated as unnecessary (zero CLI files touched).

## Files Changed (Review-Fix Wave)

- `site/web/app/plugins/section-editor-kit-pro/includes/UsageIndexer.php` — M1 fix (extractSections rewrite + helpers + MAX_WALK_DEPTH; on_save_post docblock fix)
- `site/web/app/plugins/section-editor-kit-pro/tests/UsageIndexerTest.php` — 3 new M1 regression tests
- `.context/praxis/specs/docs-site/spec.md` — L1 REST-page enumeration reconcile (2 spots)
- `docs-site/src/assets/screenshots/premium-global-section-edit-nested.png` — L2 recrop (1858×606)
- `docs-site/src/assets/screenshots/editor-global-section-field.png` — L2 recrop (628×478)
- `docs-site/src/assets/screenshots/manifest.yaml` — L2 manifest updates (URLs, selector fields, comments)
- `docs-site/src/assets/screenshots/RECIPE.md` — T1/T2 (selector-scoped recrop technique + Section-Usage seeding note)
- `.context/praxis/templates/generator/general.md` — T3 (per-physical-line rg sweep hazard)

## Lessons Applied

No lessons newly applied by review-fix. Lessons prescribed by the phase's task prompts were faithfully executed (negative-enqueue-assertion-discipline, config-enablement, spec-assumption-verification, test-failures-never-out-of-scope, live-user-reproductions-belong-to-agent-browser-not-playwright, fixture-isolation-for-round-trip-tests, enumerate-then-reconcile-for-completeness-contracts, etc.). Review-fix did not introduce new lesson citations.

## Follow-on Tasks Noted

- **M1 premium defect now fixed in-phase** — Section-Usage / Mass-Migration now correctly index editor-saved posts. No follow-on task needed.
- **L1 spec.md Reference enumeration drift** — carried forward to `ds-review-full` to reconcile the spec's entire Reference enumeration against the final shipped docs structure.
- **Domain-binding note** — re-carried for the not-yet-run domain-binding step. Legitimate deferral.

## Re-Review Recommendation

**Recommend re-review** to verify the M1 fix and the L2 recrops before closing Phase 10. The M1 fix is safe and tested (private method + new regression tests in the premium suite), but a second pair of eyes on the UsageIndexer logic and the manifest recrop metadata would strengthen confidence given the product surface impact.
