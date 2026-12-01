# Human Decision — bsh-2-review (Phase 2)

Recorded in the main conversation thread by the orchestrator. Three gates, all resolved.

## Decision 1: Code Findings — REQUEST_CHANGES

Findings presented:
- Critical: None
- High: None
- Medium: None
- Low: **L1** — the over-surfacing guardrail has no automated regression pin.

Appendix verdicts surfaced: mirror-fidelity PASS (byte-exact mirror), over-surfacing guardrail PASS
(all composed messages basename-scoped), three-site completeness PASS (constructor + listSections +
listPostTypes all surfaced; readFile/duplicateFile re-throw correctly ruled out).

**Verdict: REQUEST_CHANGES — fix L1.**

Scope: Add an automated regression pin for the over-surfacing guardrail. Do NOT re-introduce the
removed `assertStringNotContainsString($absolutePath, $out)` check (it tests a boundary we do not
control — Symfony's `ParseException::getMessage()` embeds the absolute path). Instead, assert the
operator-facing prefix our code composes is the basename form — capture the notice output and assert it
contains the literal composed basename-d prefix (e.g. `Failed to parse section config "bad-section.yaml"`),
which pins the prefix shape without colliding with Symfony's trailing path text. Apply to all three H3
tests. Re-run the php-test gate to confirm green.

## Decision 2: Lessons — No lesson recommendations — proceeding

The review recommended no new lessons, no weight adjustments, no summary rewrites, no deprecations, no
merges. The one process event (the `has_action()` boolean-vs-count test bug) is a PHP/WP API-mechanics
misstep best homed as a prompt-template improvement (see Decision 3), not a lesson. Nothing to apply.

## Decision 3: Template Catalogue — Approve R1, Approve R2

- **R1: Approve** — In `templates/generator/general.md` (admin-notice / hook-registration test
  guidance for WP/PHP tasks), note that `has_action(string $tag)` returns **boolean**, not a count;
  prescribe the `$GLOBALS['wp_filter'][$tag]->callbacks` traversal (`WP_Hook::count()` is unavailable in
  this WP version) or the `do_action` + output-capture assertion as the registration proof.
- **R2: Approve** — In `templates/evaluator/prompt.md` (over-surfacing guardrail guidance), note that
  `assertStringNotContainsString(<absolutePath>, $out)` is NOT an adequate over-surfacing assertion when
  the notice includes `$e->getMessage()` (Symfony embeds the absolute path in its own error text). The
  meaningful check is that the composed prefix uses `basename` — positively assert the basename-form
  prefix string.

## Routing

Decision 1 REQUEST_CHANGES → review-fix step runs for code remediation (L1).
Decision 3 R1/R2 Approve → review-fix applies the two template-catalogue edits inline.
Decision 2 → nothing to apply.

All three feed the single review-fix step, then documentation.
