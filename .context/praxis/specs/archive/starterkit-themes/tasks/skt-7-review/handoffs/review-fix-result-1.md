---
step: review-fix
task: skt-7-review
phase: 7
review_report: .context/praxis/specs/starterkit-themes/reviews/phase-7-review.md
human_decision: .context/praxis/specs/starterkit-themes/tasks/skt-7-review/handoffs/human-decision-result-1.md
execution_path: inline
code_verdict_in: REQUEST_CHANGES (fix all)
outcome: passed
progress_session: .context/praxis/specs/starterkit-themes/progress/session-045.md
---

# Review Fix — skt-7-review: Phase 7 (demo-content importer)

Executed the recorded human decision (no re-run of the present-findings dialogue). Decision 1
= REQUEST_CHANGES "fix all" → both Low findings remediated inline; Decision 2 = Approve both
lessons; Decision 3 = Approve both template-catalogue items. All applied. Both PHPUnit suites
green; live L2 round-trip verified via agent-browser on the free site; site left as found.

## Findings Addressed (Decision 1 — fix all)

| Finding | Severity | Status | Fix |
|---------|----------|--------|-----|
| L1 | Low | Fixed | `DemoContentHandler::handleImport()` and `handleRemove()` now wrap the nonce in `sanitize_text_field(wp_unslash($_POST[...]))` before `wp_verify_nonce()`. Scoped to the two Phase-7 handlers only (pre-existing `ConfigFormHandler`/`PostMeta` conventions untouched, per the decision). |
| L2 | Low | Fixed | `DemoImporter::remove()` now calls `delete_post_meta($pageId, self::MARKER_META_KEY)` alongside the existing `_sek_data` clear, so a removed-but-preserved showcase page no longer carries the `_sek_demo_content` marker. `DemoImporterTest`'s remove test extended with a positive assertion the marker is empty after remove. |

No Critical/High/Medium findings existed. No deferred findings.

### Files changed (code)
- `site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php`
- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`
- `site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php`

## Lesson Changes Applied (Decision 2)

1. **Sharpened** `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5,
   unchanged) — appended the write/seed-consumer + documented-additive-superset application
   (skt-7-1 token→ID remap as the first WRITE consumer of the descend contract; the `repeater`
   discriminator opened as a documented additive superset of `descendFields()`'s visited set,
   not a silent fork). Edited both `.context/praxis/lessons/index.yaml` (`summary`) and
   `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`.
2. **Recorded** the emerging lesson `mirror-canonical-persistence-write-not-post-coupled-saver`
   (weight 2, architecture) — mirror the canonical write's byte-shape rather than calling a
   `$_POST`-coupled saver programmatically; anchor the duplication with a comment naming the
   saver and mirrored line. One instance (skt-7-1 `DemoImporter` ↔ `PostMeta::save()` line 47).
   Wrote the detail file, then appended the index entry and incremented `total_lessons`
   75 → 76.

## Template Catalogue Changes Applied (Decision 3)

1. Recursive-descent lesson index + detail edit above (identical to Decision 2.1).
2. Added a `wp-eval-bootstrap-globals` section to `.context/praxis/config/commands.json`
   (+ matching `notes` entry): plugin-bootstrap top-level globals (e.g. `$configLoader`) are
   NOT reachable via `global $x;` inside `wp eval`/`wp eval-file` — re-instantiate the service
   with the bootstrap's constructor inputs; prefer `docker cp` + `wp eval-file` over multi-line
   `make wp-cli CMD=` (nested-quote escaping breaks).
- **Composition diagram sync:** reviewed `templates/composition-diagram.md`, no change needed —
  no file under `templates/` was added/renamed/removed or had its purpose/applicability changed;
  the edits live under `.context/praxis/lessons/` and `.context/praxis/config/commands.json`,
  which the composition diagram does not catalogue.

## Validation

- **Both PHPUnit suites (phase closure gate) GREEN** after Docker preflight (`make up SITE=free`,
  `make up SITE=premium`, `make isAccessible` — both HTTP 200). `make test`: free 544 tests /
  1771 assertions (1 pre-existing skip), premium 257 tests / 1342 assertions. `php -l` clean on
  all three edited PHP files. Importer is PHP-only — no TS/bundle surface, so type-check / lint /
  build correctly not applicable (no `.ts`/`.tsx` touched).
- **Live L2 round-trip via agent-browser (free site):** import (idempotency-aware buttons +
  success notice, seed = att=12/post=3/term=3/menu=1/user=1) → re-import (counts unchanged,
  single showcase page) → remove via the real `admin_post_sek_remove_demo` handler → **page
  marker `[]` (L2 confirmed; `1` before fix)**, page preserved with empty `_sek_data`, all
  marked entities = 0, options gone, panel reverted to "Import demo content". agent-browser,
  NOT Playwright.
- **Fixture isolation:** the demo-created empty `fieldwork-showcase` page (created fresh by this
  test) was deleted; free site left as found — no showcase page, no demo options, no marked
  entities.

## Note for the full-spec review (out of L1/L2 scope, not a finding)

The live **free** docker site runs the **`sage`** theme, not `fieldwork`. The importer remaps
against the *active* theme's page config; the `fieldwork-showcase.json` fixture is authored for
the fieldwork theme, so under sage the seed left 20 unmapped `@@…` tokens in `_sek_data` — a
theme-mismatch artifact of the site's as-found state, not a regression (the review verified zero
residual tokens under fieldwork/classic via PHPUnit; my changes do not touch `remapFields`).
Flagged so `skt-review-full` can decide whether the live free site should run the fieldwork
theme for a representative demo seed.

## Routing / Recommendation

- Inline execution path (2 findings, 3 files, no architectural change) — complete.
- **Recommend a re-review** to confirm the remediation.
- Next AND final spec-designated trigger: **`skt-review-full`** (Phase 999) at spec close. The
  two standing older coordination notes (session-021 ×2, session-023) remain correctly
  re-carried there, untouched.
- No git operations performed (orchestrator owns git per `agent-git-discipline`).
