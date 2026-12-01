---
step: human-decision
task: skt-7-review
phase: 7
review_report: .context/praxis/specs/starterkit-themes/reviews/phase-7-review.md
reviewer_recommendation: APPROVE
---

# Human Decision — skt-7-review: Phase 7 (demo-content importer)

The human reviewed the Phase 7 review report and returned verdicts for all three gates.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all** (every severity, including Low, per `review-fix-all-scope`).

Findings to remediate:
- **L1** — Wrap the nonce in `wp_unslash()`/`sanitize_text_field()` before `wp_verify_nonce()` in both
  `DemoContentHandler::handleImport()` (DemoContentHandler.php:38) and `handleRemove()`
  (DemoContentHandler.php:71). (Non-exploitable robustness/WPCS nit; mirrors the pre-existing
  `ConfigFormHandler` convention — fix scoped to the two Phase-7 handlers.)
- **L2** — Clear the created showcase page's `_sek_demo_content` marker in `remove()`
  (`delete_post_meta($pageId, '_sek_demo_content')` alongside the `_sek_data` clear), so a "removed"
  showcase page no longer carries the demo-content tag.

Routing: **review-fix runs** (importer remediation).

## Decision 2 — Lessons (Section 2)

**Verdict: Approve both.**

1. **Approve** — Sharpen `section-callsites-must-mirror-reconciliations-recursive-descent` (keep weight 5):
   append the write/seed-consumer + documented-additive-superset application (the skt-7-1 token→ID remap
   opening the `repeater` discriminator the render walker leaves opaque), citing skt-7-1 as the reference.
   Apply to both the `lessons/index.yaml` summary field and the detail file.
2. **Approve** — Record the emerging lesson "mirror the canonical persistence write; do not call a
   `$_POST`-coupled saver programmatically" (proposed weight 2, category architecture), as an emerging
   one-instance candidate (promote if a second WP-integration spec hits the same shape).

## Decision 3 — Template Catalogue (Section 3)

**Verdict: Approve both.**

1. **Approve** — Append the write/seed-consumer application to the recursive-descent lesson index entry +
   detail file (same edit as Decision 2 item 1).
2. **Approve** — Add a `commands.json` caveat (docker/wp-cli notes block): plugin-bootstrap top-level
   globals (e.g. `$configLoader`) are NOT visible via `global $x;` inside `wp eval`/`wp eval-file` —
   re-instantiate the service with the same constructor inputs the bootstrap uses; and prefer
   `docker cp` + `wp eval-file` over multi-line `make wp-cli CMD=` (nested-quote escaping breaks).

## Routing Summary

- Decision 1 REQUEST_CHANGES → review-fix runs, remediating L1 + L2.
- Decision 2 + Decision 3 approved → review-fix also applies the lesson-index and template-catalogue edits
  inline (these apply even on an APPROVE code verdict; here the code verdict is REQUEST_CHANGES anyway).
- No BLOCK → no task is marked failed; documentation records the phase pass after review-fix.
