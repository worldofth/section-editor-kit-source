# Session 45: skt-7-review Review-Fix

**Task:** skt-7-review — review-fix step (Phase 7, demo-content importer)

**Status:** passed

**Type:** review-fix

**Timestamp:** 2026-09-09

## Summary

Remediated both Low findings from the Phase 7 review (human decision: Decision 1 =
REQUEST_CHANGES "fix all" per `review-fix-all-scope`) and applied the two approved lesson
edits (Decision 2) and the two approved template-catalogue edits (Decision 3) inline. The
importer is PHP-only, so no TypeScript / bundle surface was touched and no type-check /
lint / build gate applies; both PHPUnit suites were re-run (they are the phase's closure
gate) and a live import → idempotent re-import → remove round-trip was re-run via
agent-browser on the free site for the behavioural L2 fix.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: import/remove nonces not `wp_unslash()`/`sanitize_text_field()`-wrapped before `wp_verify_nonce()` (DemoContentHandler.php:38, :71) | Low | Fixed | Wrapped both nonces in `sanitize_text_field(wp_unslash(...))` before `wp_verify_nonce()` in `handleImport()` and `handleRemove()`. Fix scoped to the two Phase-7 handlers only; pre-existing `ConfigFormHandler`/`PostMeta` conventions left untouched per the decision. |
| L2: showcase page keeps its `_sek_demo_content` marker after `remove()` (DemoImporter.php:202/~165) | Low | Fixed | Added `delete_post_meta($pageId, self::MARKER_META_KEY)` alongside the existing `_sek_data` clear inside `remove()`, so a "removed" (but preserved) showcase page no longer carries the demo-content marker. Extended `DemoImporterTest::test_remove_deletes_marked_entities_clears_data_but_keeps_the_page` with a positive assertion that the marker is empty after remove. |

### Files changed

- `site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php` — L1: both nonce checks now `wp_verify_nonce(sanitize_text_field(wp_unslash($_POST[...])), ...)`.
- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` — L2: `remove()` now `delete_post_meta($pageId, self::MARKER_META_KEY)` (with rationale comment) after clearing `_sek_data`.
- `site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php` — regression assertion locking in the L2 marker clear.

## Deferred Findings

None. The human decision was fix-all; both Low findings addressed. (No Critical/High/Medium
findings existed.)

## Verification

- **Both PHPUnit suites (phase closure gate) — GREEN.** Docker preflight: `make up SITE=free`,
  `make up SITE=premium`, `make isAccessible` (both sites HTTP 200). `make test`: free
  **544 tests / 1771 assertions** (1 pre-existing skip), premium **257 tests / 1342
  assertions**. Deprecation/`wp_is_block_theme` notices are pre-existing WP-core noise, not
  from these changes. `php -l` clean on all three edited PHP files (in `sek_premium_php_cli`).
- **Live round-trip via agent-browser on the free site (L2 behavioural).** import → the
  admin panel showed "Re-import"/"Remove" and a success notice, isImported() truthful, seeded
  set = att=12 post=3 term=3 menu=1 user=1; re-import → counts unchanged and single
  `fieldwork-showcase` page (idempotent); remove (via the real `admin_post_sek_remove_demo`
  handler — window.confirm overridden to bypass the button's JS confirm) → **page marker `[]`
  (L2 confirmed; was `1` before the fix)**, page preserved with empty `_sek_data`, all marked
  entities = 0, version/page options gone, panel reverted to "Import demo content".
  agent-browser, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-not-playwright`).
- **Fixture isolation — site left as found.** The demo-created empty `fieldwork-showcase`
  page (id 184, created fresh by this test's import) was deleted; no showcase page, no demo
  options, no marked entities remain on the free site.

### Note surfaced (not a finding, not in L1/L2 scope)

The live **free** docker site has the **`sage`** theme active, not `fieldwork`. Because the
importer remaps against the *active* theme's page config and the seeded fixture is
`fieldwork-showcase.json` (authored for the fieldwork theme's structure), the seed left 20
unmapped `@@…` tokens in `_sek_data` under sage — a theme-mismatch artifact of the site's
as-found state, NOT a regression (my changes do not touch `remapFields`; the review confirmed
zero residual tokens under the fieldwork/classic themes via PHPUnit). Recorded here so the
full-spec review can decide whether the live free site should run the fieldwork theme for a
representative demo seed; out of scope for L1/L2.

## Lesson Changes Applied

- **Sharpened** `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5,
  unchanged) with the **write/seed-consumer + documented-additive-superset** application:
  skt-7-1's token→ID remap is the first WRITE consumer of the descend contract (mirrors
  `descendFields()` byte-for-byte on sections/children/tabs to seed `_sek_data` at nested
  depth, e.g. block-12 `callout.embeddedCta`) and legitimately opens one extra discriminator
  (`repeater`) the render walker leaves opaque — a documented additive superset with a
  callsite rationale, not a silent fork. Updated the index `summary` and the detail file
  (new closing section). (Decision 2.1 / Decision 3.1 — same edit.)
- **Recorded** the emerging lesson
  `mirror-canonical-persistence-write-not-post-coupled-saver` (weight 2, category
  architecture): when a programmatic path must persist to storage a `$_POST`-coupled
  request-saver owns, mirror the canonical write's byte-shape (with a comment naming the
  saver and the mirrored line) rather than calling the saver programmatically. One instance
  (skt-7-1 `DemoImporter` mirroring `PostMeta::save()` line 47); wrote the detail file, then
  appended the index entry and incremented `total_lessons` 75 → 76. (Decision 2.2.)

## Template Catalogue Changes Applied

- **Rec 1** — the recursive-descent lesson index + detail edit above (Decision 3.1; identical
  to Decision 2.1).
- **Rec 2** — added a `wp-eval-bootstrap-globals` section to `config/commands.json` (plus a
  matching `notes` entry): plugin-bootstrap top-level globals (e.g. `$configLoader`) are NOT
  reachable via `global $x;` inside `wp eval`/`wp eval-file`; re-instantiate the service with
  the same constructor inputs `section-editor-kit.php` uses, and prefer `docker cp` +
  `wp eval-file` over multi-line `make wp-cli CMD=` (nested-quote escaping breaks).
  (Decision 3.2.)
- **Composition diagram sync:** reviewed `templates/composition-diagram.md`, **no change
  needed** — no template file under `templates/` was added, renamed, removed, or had its
  purpose/applicability/selection-criteria changed. The lesson edits live under
  `.context/praxis/lessons/` and the wp-cli caveat under `.context/praxis/config/commands.json`,
  neither of which the composition diagram catalogues.

## Recommendation

Recommend a re-review to confirm the remediation (both Low findings fixed, PHPUnit green on
both suites, live L2 round-trip verified). The next AND final spec-designated trigger is the
full-spec review (`skt-review-full`, Phase 999) at spec close; the two standing older
coordination notes (session-021 ×2, session-023) remain correctly re-carried there,
untouched, plus the sage-theme observation above for the full-spec reviewer's consideration.
