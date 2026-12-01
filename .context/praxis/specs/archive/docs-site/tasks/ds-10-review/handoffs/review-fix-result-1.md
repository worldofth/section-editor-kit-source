# Review Fix — ds-10-review: Phase 10

Executed the human-decision scope exactly (see `handoffs/human-decision-result-1.md`):
Decision 1 = REQUEST_CHANGES, fix all (M1, L1, L2); Decision 2 = no lesson changes;
Decision 3 = apply template recommendations T1, T2, T3. Inline execution path (all fixes
small/contained; 3 findings + 3 template edits). No sub-agents spawned. No `git add`/`commit`
(the documentation step + orchestrator own that).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: premium `UsageIndexer::extractSections()` `__kind` mismatch → Section-Usage/Mass-Migration index zero rows against editor-saved posts | Medium | Fixed | Assessed feasible + gate-verifiable. Rewrote `extractSections()` to mirror the authoritative React traversal (`src/lib/valuesRecord.ts` `walkSectionArrays`): `__kind`-agnostic recursive walk that recurses into any plain object and duck-types Section[] leaves; added `$sekWrapper` unwrap so orphaned `lostValues` are never indexed. 3 new paired regression tests. Premium suite green (260 tests, up from 257). |
| L1: `spec.md` still enumerates the removed REST-endpoints reference page | Low | Fixed | Removed "REST endpoints" from the Phase 8 deliverable row (was `spec.md:129`) and the Requirements Reference enumeration (was `spec.md:151`), each with a short `ds-10-7` note. Left the factual product-surface mention (`spec.md:49` "premium REST endpoints") — that describes the product, not the docs Reference page set. |
| L2: two ds-10-3 full-page admin captures remain `selector: full` | Low | Fixed | Recropped `premium-global-section-edit-nested` (→ `.sek-editor` box crop) and `editor-global-section-field` (→ left-editor-column `viewport` crop) via agent-browser on the main thread with fixture isolation. Manifest updated (new fixture URLs, selector fields, comments). docs-build green. |

## Deferred Findings

None. "Fix all" honoured across every severity; M1 was fixed inline rather than re-carried
(the fix is safe, contained to one private method + its helpers in one class, and locked by
tests in the premium suite that `make test` runs).

## M1 detail (feasibility assessment + fix)

- **Root cause.** The old `extractSections()` only recursed into top-level values carrying a
  `__kind` key (`tabs`/`children`/`repeater`) and otherwise matched only a literal `content`
  key or a bare Section[]. Real editor-saved `_sek_data` persists its tabs container nested as
  `{ page_tabs: { content_tab: { content: [...] } } }` — the top-level `page_tabs` is the only
  node that could carry `__kind`, and even then the old walk went at most 2 levels deep and
  ignored non-`content` top-level sections/children fields. The authoritative React side
  (`valuesRecord.ts` `walkSectionArrays`) never requires `__kind`; it recurses into every plain
  object, skips the `__kind` key, and duck-types Section[] leaves. Also, `children`/`repeater`
  values in the real data model are bare arrays, not `__kind`-tagged wrappers, so the old
  `children`/`repeater` arms matched a shape that does not occur.
- **Fix.** Rewrote `extractSections()` as a faithful PHP mirror of `walkSectionArrays`:
  `collectSectionArrays()` recurses into plain (associative) arrays, skips `__kind`, collects
  (does not descend into) Section[] leaves — `SectionWalker::walk()` still owns nested-section
  traversal, so no double-counting. Added `unwrapValues()` (mirrors `main.tsx`'s load-time
  unwrap of the `{ $sekWrapper, values, lostValues }` orphan-payload shape) so the walk runs on
  the live `values` tree and never indexes orphaned `lostValues`. Added `MAX_WALK_DEPTH = 10`
  (mirrors the TS constant) and `isSectionArray()`/`isPlainObject()` helpers matching the TS /
  `SectionWalker` / `Migrations\Runner` heuristics.
- **Safety.** Change is contained to one private method + 4 small private helpers in
  `UsageIndexer.php`; no public API, no data-migration, no schema change. All pre-existing
  UsageIndexer tests still pass (flat-content, tabs-with-`__kind`, global-wrapper filtering,
  path round-trip, idempotency, autosave/revision skip). The premium plugin is interpreted PHP
  (no build step), so the live docker site picks up the fix immediately and the admin "Rebuild
  index" button now indexes editor-saved posts.
- **New tests** (`UsageIndexerTest.php`, premium suite): `..._tabs_valuesrecord_without_kind`
  (the M1 regression: tabs container with no `__kind` → produces a row),
  `..._deeply_nested_sections_without_kind` (recursion parity), and
  `..._unwraps_sekwrapper_and_ignores_lost_values` (wrapper unwrap + lostValues exclusion).
- Also silenced a pre-existing docblock `@param` mismatch on `on_save_post` (`$post` → `$_post`)
  flagged by the IDE while editing the same file.

## L2 detail (recrop + fixture isolation)

Reproduced ds-10-3's seed recipe on the premium stack (already up), via agent-browser on the
main conversation thread (per `live-user-reproductions-belong-to-agent-browser-not-playwright`):

- Re-created the temporary theme gate file
  `site/web/app/themes/starterkit/config/post-types/global.yaml` (byte-identical to ds-10-3's).
- Seeded the nested global section "Shared Promo CTA" (Hero + Call to Action) →
  new `unique_id` `95397eb3-ffa5-468c-8600-bc0c23092bf2`; recropped
  `premium-global-section-edit-nested.png` to the `.sek-editor` form pane's live `get box`
  rect (1858×606).
- Seeded a throwaway page (post id 24) with a `global-section` field via the Add Section
  picker's Global Sections tab; recropped `editor-global-section-field.png` to the left editor
  column (628×478). Its `.sek-editor` root is a split editor+live-preview pane with no single
  selector framing just the field, so this is a hand-framed region → `selector: viewport`.
- Determinism: `agent-browser set media reduced-motion` set first; viewport set to 1920×1080
  to match the manifest; DPR=1 confirmed.
- **Fixture isolation confirmed.** Deleted page 24 (`wp post delete 24 --force`), deleted the
  `sek_global_sections` row (`$wpdb->delete` → 1 row, 0 remaining), `rm`'d the gate file. Gate
  re-check returned "WordPress › Error" (proves the gate file was the only thing holding it
  open). Final `git status --porcelain -- site/ docker/` shows ONLY the two M1 fix files — no
  fixture residue.

## Lesson Changes Applied

None. Decision 2 ratified the reviewer's "no lesson changes" recommendation (no new lessons,
no weight adjustments, no deprecations). `lessons/index.yaml` untouched.

## Template Catalogue Changes Applied

- **T1** (medium) — Codified the selector-scoped recrop technique in the screenshot capture
  recipe. NOTE: the review/decision named `.context/praxis/RECIPE.md`, but the actual screenshot
  capture recipe lives at `docs-site/src/assets/screenshots/RECIPE.md` (there is no
  `.context/praxis/RECIPE.md`); applied there. Added a "Selector-scoped recrops and the
  `viewport` literal" section (the `get box <selector>` → PIL-crop two-step, the `crop()` shape,
  determinism caveat) and extended the `source.selector` schema row to document the `viewport`
  literal.
- **T2** (low) — Added a "Seeding premium Section-Usage / Mass-Migration data for a capture"
  section to the same RECIPE.md. NOTE: applied T2's *intent* (spare a future capture task the
  diagnostic detour) corrected to post-fix reality — since M1 is fixed in this same pass, the
  original "Rebuild indexes zero rows" warning would be false. The note now states that Rebuild
  works, that the zero-rows behaviour was the M1 `__kind` bug now fixed, and that posts saved
  before the fix need one Rebuild/re-save to backfill (wp-eval seeding no longer required as a
  workaround).
- **T3** (low) — Added a guidance block to `.context/praxis/templates/generator/general.md`
  (§ completeness-sweep / MDX-content) noting that prose `rg` sweeps match per physical line, so
  a line-wrapped phrase can hide from the regex; pair the regex sweep with an explicit
  target-line list and/or sweep on the shortest stable token (cites ds-10-2 origin).
- **Composition diagram sync:** reviewed, no change needed. The only `templates/` file touched
  is `generator/general.md`, which received an additive guidance block with no change to its
  purpose/applicability (still the default general generator template) — its
  `composition-diagram.md` entry is unaffected. RECIPE.md (T1/T2) is a docs-site project
  reference doc, not a task-composition template under `templates/`, so it has no
  composition-diagram entry.

## Validation

| Gate | Command | Result |
|------|---------|--------|
| php-test | `make test` (both suites) | PASS — free 550 tests / 1786 assertions (1 pre-existing skip); premium 260 tests / 1347 assertions (was 257/1342 — +3 M1 regression tests). Deprecation/`wp_is_block_theme` lines are pre-existing WP-core/PHP-8 harness noise. |
| docs-build | `cd docs-site && npm run build` | PASS — 32 pages built, all 26 manifest images optimized (both recropped PNGs freshly re-optimized: `editor-global-section-field` 21kB→7kB, `premium-global-section-edit-nested` 30kB→11kB). Only the two pre-existing baseline warnings (sitemap `site` unset; Entry docs → 404), unchanged by this diff. |
| cli-test | `cd cli && npm test` | Not run — no CLI files changed by this pass. |
| type-check / lint | — | N/A for this pass (per the phase review: root type-check doesn't traverse docs-site; no lint gate in scope). No TS/React runtime source was touched — M1 is PHP, the rest are docs/prose/manifest. |

Per the template's post-closure-audit rule: this pass changed premium runtime PHP source. The
relevant gate (php-test, both suites) was re-run green; docs-build re-run green for the capture
change. cli-test is the only phase gate not re-run and is delegated as unnecessary (zero CLI
files touched) — flagged here explicitly rather than assumed.

## Files Changed

- `site/web/app/plugins/section-editor-kit-pro/includes/UsageIndexer.php` — M1 fix
  (`extractSections` rewrite + `collectSectionArrays`/`unwrapValues`/`isSectionArray`/
  `isPlainObject` helpers + `MAX_WALK_DEPTH`; `on_save_post` docblock `@param` fix).
- `site/web/app/plugins/section-editor-kit-pro/tests/UsageIndexerTest.php` — 3 new M1
  regression tests.
- `.context/praxis/specs/docs-site/spec.md` — L1 REST-page enumeration reconcile (2 spots).
- `docs-site/src/assets/screenshots/premium-global-section-edit-nested.png` — L2 recrop (1858×606).
- `docs-site/src/assets/screenshots/editor-global-section-field.png` — L2 recrop (628×478).
- `docs-site/src/assets/screenshots/manifest.yaml` — L2 (both records: URLs, selector fields,
  comments) + header-comment recrop note.
- `docs-site/src/assets/screenshots/RECIPE.md` — T1 (selector-scoped recrop technique + schema
  row) + T2 (Section-Usage seeding note, post-fix reality).
- `.context/praxis/templates/generator/general.md` — T3 (per-physical-line `rg` sweep hazard).

No commit performed. Recommend a re-review (or fold into `ds-review-full`) to verify the M1
fix and the recrops.
