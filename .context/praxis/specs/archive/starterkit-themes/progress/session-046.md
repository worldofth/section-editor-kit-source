## Session 46 - 2026-09-09

### Task: skt-7-review - Phase 7 review — demo-content importer
**Status**: passed
**Complexity**: 1hr
**Review Type**: Phase-boundary review (Phase 7, the optional importer phase)

### Summary

Phase 7 review of the demo-content importer (skt-7-1 and skt-7-2) returned an APPROVE verdict with two Low-severity findings (both optional). The human elected to remediate both findings via `review-fix-all-scope`. The review-fix step (session-045) applied both Low fixes inline and validated them live; both PHPUnit suites remain green (544 free tests + 257 premium tests). Phase 7 closes cleanly with no Assumption Validation Log rows flipped — all A1–A9 remain Confirmed, and the spec's open "What We Don't Know" question regarding the canonical `_sek_data` writer was resolved as a "How We'll Learn" finding (no reusable programmatic writer exists; the importer mirrors `PostMeta::save()` line 47 directly).

### Review Findings

**Critical/High/Medium: none.**

- **L1 (Low)** — Nonce not `wp_unslash()`/`sanitize_text_field()`-wrapped before `wp_verify_nonce()` in both `DemoContentHandler::handleImport()` (DemoContentHandler.php:38) and `handleRemove()` (DemoContentHandler.php:71). Not exploitable but mirrors the pre-existing `ConfigFormHandler` convention for robustness. **Status: Fixed** — both handlers now wrap the nonce in `sanitize_text_field(wp_unslash($_POST[...]))` before `wp_verify_nonce()`.
  
- **L2 (Low)** — The created showcase page retained its `_sek_demo_content` marker after `remove()` (DemoImporter.php:202); harmless residue but unclean. **Status: Fixed** — `DemoImporter::remove()` now calls `delete_post_meta($pageId, self::MARKER_META_KEY)` alongside the existing `_sek_data` clear.

### Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES — fix all (every severity). Both Low findings (L1 and L2) were approved for remediation. No Critical/High/Medium findings required decision.

**Decision 2 — Lessons**: Approved both recommendations.
1. Sharpen `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) with the write/seed-consumer + documented-additive-superset application — skt-7-1 token→ID remap as the first write consumer of the descend contract.
2. Record the emerging lesson `mirror-canonical-persistence-write-not-post-coupled-saver` (weight 2, architecture) — the token→ID remap mirrors `PostMeta::save()` line 47 directly rather than calling it programmatically.

**Decision 3 — Template Catalogue**: Approved both recommendations.
1. Apply the recursive-descent lesson index + detail edits (same as Decision 2.1).
2. Add a `commands.json` caveat (docker/wp-cli notes) — plugin-bootstrap top-level globals (e.g. `$configLoader`) are NOT reachable via `global $x;` inside `wp eval`/`wp eval-file`; re-instantiate the service with the bootstrap's constructor inputs.

### Remediation Applied

**Code findings (Decision 1):**

| Finding | File | Change | Validation |
|---------|------|--------|-----------|
| L1 | DemoContentHandler.php:38 | `sanitize_text_field(wp_unslash($_POST['sek-import-nonce']))` before `wp_verify_nonce()` | PHPUnit rejection path: missing/invalid/wrong-action nonce → `never()`-called service. Free suite: 544 tests, 1 failure (pre-existing skip). |
| L1 | DemoContentHandler.php:71 | Same nonce-unslash/sanitize pattern in `handleRemove()` | Same validation as above. |
| L2 | DemoImporter.php:202 | Added `delete_post_meta($pageId, self::MARKER_META_KEY)` in `remove()` | DemoImporterTest extended with positive assertion: marker is empty (`[]`) after remove. Verified live via agent-browser: before fix marker was `1`, after fix `[]`. |

**Lessons (Decisions 2 and 3.1):**

- **Sharpened** `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — appended the write/seed-consumer + documented-additive-superset application. Edited `.context/praxis/lessons/index.yaml` summary field and detail file `section-callsites-must-mirror-reconciliations-recursive-descent.md`. The skt-7-1 token→ID remap is cited as the first WRITE consumer of the descend contract, opening the `repeater` discriminator as a documented additive superset.

- **Created** the emerging lesson `mirror-canonical-persistence-write-not-post-coupled-saver` (weight 2, architecture). Wrote detail file `.context/praxis/lessons/mirror-canonical-persistence-write-not-post-coupled-saver.md`, then appended index entry and incremented `total_lessons` from 75 → 76. Anchor: the skt-7-1 `DemoImporter` mirrors `PostMeta::save()` line 47 directly because `save()` is `$_POST`-coupled and cannot be reused programmatically.

**Template Catalogue (Decision 3.2):**

- Added `wp-eval-bootstrap-globals` section to `.context/praxis/config/commands.json` (+ matching `notes` entry). Plugin-bootstrap top-level globals (e.g., `$configLoader`) are NOT reachable via `global $x;` inside `wp eval`/`wp eval-file` — re-instantiate the service with the bootstrap's constructor inputs; prefer `docker cp` + `wp eval-file` over multi-line `make wp-cli CMD=` (nested-quote escaping breaks).

### Assumption Validation Log

A1–A9 all remain Confirmed. No new rows closed by Phase 7. The spec's open "What We Don't Know" question — "whether the plugin exposes a canonical validated `_sek_data` writer the importer should use" — was resolved as a "How We'll Learn" finding during skt-7-1: the answer is no. `PostMeta::save()` is `$_POST`-coupled and returns silently for non-form callers, so the importer mirrors the canonical write line directly (`update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($remapped)))`) rather than reusing `save()`. This is a design resolution, not an AVL row flip.

### Deviation Tracking

Phase 7 was expected to be higher-deviation (design-heavy placement, fixtures, media handling, idempotency). The review audit confirms the `deviation_tracking` block is accurate against skt-7-1/skt-7-2 handoffs. Phase 7 added four deviations (all pre-approved/uncounted): token scheme (whole-leaf vs. partial-object), `deckFile: null` for showreel, `remove()` preserves page, and `remapFields()` opens `repeater` as a documented superset. No new deviations recorded during review.

### Coordination Notes

No new Phase 7 open coordination notes. Two standing older notes remain legitimately open and are re-carried to `skt-review-full`:
- Session-021 (skt-5-2): `useSvgSprite.tsx` icon-picker + manifest mismatch (outside Phase 7 edit scope)
- Session-023 (skt-5-4): Sage `kitchen-sink.blade.php` `ksSwitch` (outside Phase 7 edit scope)

Both lie outside every remaining implementation phase's scope; `skt-review-full` is their terminal sweep.

### Validation

**PHPUnit suites (phase closure gate):** Both GREEN.
- Free site: 544 tests / 1771 assertions (1 pre-existing skip)
- Premium site: 257 tests / 1342 assertions
- No new failures. `php -l` clean on all edited PHP files.

**Live L2 round-trip verification (agent-browser, free site):**
- Import: idempotency-aware buttons + success notice (seed: 12 attachments, 3 posts, 3 terms, 1 menu, 1 user)
- Re-import: counts unchanged, single showcase page
- Remove via admin_post handler: showcase page preserved with empty `_sek_data`, all marked entities gone, panel reverted to "Import demo content"
- L2 confirmed: marker changed from `1` to `[]` after remove

### Lessons Applied

- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — sharpened to include the write-consumer + documented-additive-superset application
- `mirror-canonical-persistence-write-not-post-coupled-saver` (weight 2, architecture) — new emerging lesson recorded
- `review-fix-all-scope` — policy applied for both Low findings
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — L2 verification used agent-browser, not Playwright
- `premium-suite-default-test` — both PHPUnit suites validated

### Phase Completion

With Phase 7 approved, all seven phase reviews (1, 2, 3, 4, 5, 6, 6.5, 7) have passed. The spec is at closure. The next AND final spec-designated review trigger is `skt-review-full` (Phase 999, the full-spec review). After that, `skt-final` removes the spec from active and adds it to completed.

### Next Action

- Advance `current_phase` to 7 and set `next_task` to `skt-review-full`
- Commit the progress session and index updates
- Full-spec review (`skt-review-full`) is next; it will carry forward the two standing coordination notes for terminal sweep

---
