# Session 8 — Phase 3 Review-Fix — 2026-09-25

## Task: rsh-3-review - Phase 3 review-fix — input bounding & resource limits (L1/L2/L3 + lesson + templates)

**Status**: passed
**Review Type**: review-fix

## Summary

The Phase 3 review (`reviews/phase-3-review.md`) returned APPROVE with no Critical/High/Medium findings and three forward-looking Low findings. The human-decision step scoped "fix all" (every severity) plus one approved new lesson and both approved template recommendations. This review-fix executed all three code findings, authored the new weight-2 architecture lesson, and applied both template edits. Both PHPUnit suites are green; the one new test is confirmed discovered by name via `--testdox`.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: compound `value_override` round-trip not pinned | Low | Fixed | Added a full-plumbing PHPUnit test dispatching a nested array/object override through the real apply endpoint and asserting byte-intact round-trip into `_sek_data` |
| L2: client-driven OFFSET-over-a-mutable-set skew (inert today) | Low | Fixed (documentation) | Added a docblock caveat to `sweepContentTypePosts` naming the concurrent-mutation skew on the paginated branch and prescribing a keyset cursor when a client activates it |
| L3: `sek_migrations_sweep_chunk_size` filter has no operator-facing docs home yet | Low | Fixed (forward coordination note) | Recorded a `COORDINATION-NOTE (open)` in `project-plan.md`'s rsh-5-1 readme bullet — Phase 5 task folders do not exist yet, so a forward pointer is the correct disposition rather than forcing a Phase-5 edit now |

### L1 — Compound value_override round-trip test

**File changed**: `site/web/app/plugins/section-editor-kit-pro/tests/Migrations/RestEndpointsTest.php`

Added `test_apply_section_scope_compound_value_override_survives_unmutated`. The `value_override` arg carries a permissive `type` union; adding any `type` to a previously-typeless arg makes WP core auto-default `sanitize_callback` to `rest_parse_request_arg`, so a compound value now passes through `rest_sanitize_value_from_schema`'s multi-type resolution before reaching `setValueAtPath`. The pre-existing tests only cover the scalar-string case and assert `!= 400`. The new test dispatches a nested associative structure (mixed scalar leaf types, nested list + object) through the real endpoint and asserts (`assertSame` — order- and type-strict) that the stored destination value is byte-identical to what was supplied. It is a red regression net against a future edit that narrows/reorders the type union or a WP-core multi-type coercion change.

Confirmed by name via `--testdox`: `✔ Apply section scope compound value override survives unmutated`.

### L2 — OFFSET-over-a-mutable-set caveat

**File changed**: `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` (`sweepContentTypePosts` docblock)

The finding's recommended fix has two branches: switch to a keyset cursor (deferred by the review to "when the contract is activated") OR document the mutable-set caveat now. Because the client-driven paged path is shipped inert (both routes `manage_options`-gated, no client drives it today), rewriting to keyset now would be premature and the review itself defers it to activation time. The in-scope action today is the docblock caveat: the INERT full-sweep path is unaffected (one request, a set the sweep never resizes); the PAGINATED path is OFFSET paging over a `publish`-filtered `wp_posts` set that a future client loops across separate requests, so a concurrent publish/unpublish/trash between page fetches can skip or double-process a row. The caveat prescribes a keyset cursor (`WHERE ID > last_seen_id ORDER BY ID ASC`) when a client activates the contract.

### L3 — Forward coordination note for rsh-5-1

**File changed**: `.context/praxis/specs/rest-security-hardening/project-plan.md` (rsh-5-1 readme bullet)

Phase 5 task folders do not exist yet (spec is scaffolded through Phase 3). L3 is an explicit forward-pointer to Phase 5's DoS-responsibility docs, so per the human-decision latitude ("record it as a coordination note rather than forcing a Phase-5 edit now if that is the right call"), a `COORDINATION-NOTE (open, from rsh-3-review L3)` was placed inline in `project-plan.md`'s rsh-5-1 readme bullet — the durable planning doc the future rsh-5-1 task-creation reads. It instructs the readme author to include the `sek_migrations_sweep_chunk_size` filter and its `[1, 200]` clamp as the operator-facing memory-vs-throughput tuning seam, and names the close condition (readme section names the filter).

## Lesson Changes Applied

- **New lesson** (Decision 2, APPROVED): `inert-when-absent-optional-rest-params` (weight 2, category `architecture`). Wrote `lessons/inert-when-absent-optional-rest-params.md` first, then appended the index entry and incremented `total_lessons` 82 → 83. Captures the implementation mechanic — omitting the JSON-schema `default` key makes an optional REST param truly inert (`get_param() === null` distinguishes absent from supplied), enabling a resource-limit retrofit onto an endpoint whose caller cannot change with a byte-identical wire contract and a shipped-but-inert future opt-in seam. Documented as distinct from `three-outcome-diagnostic-framework` (which frames the decision; this captures the mechanic the decision resolves to).

## Template Catalogue Changes Applied

Both Decision 3 recommendations applied to `.context/praxis/templates/generator/three-outcome-categorisation-context.md`:

1. **Rec 1** — Added a new `## Composing with general.md` section documenting the "three-outcome decision gates a normal implementation" composite shape: static three-outcome context + `general.md` generator backbone + an evaluator architectural-decision phase that greps the `## Outcome decision` heading by name, with rsh-3-2 cited as the worked example.
2. **Rec 2** — Folded the acceptance-criteria wording-reconciliation clause into Section 4 (Action paths): when the chosen outcome satisfies acceptance intent via a mechanism other than the literal spec verb, the documentation step must record the reconciliation (literal criterion vs true criterion vs why the mechanism satisfies it). rsh-3-2's "paginate" → internal-chunking reconciliation is the worked example; pinned so future three-outcome tasks carry it by default rather than needing it injected via post-review.

- **Composition diagram sync**: `templates/composition-diagram.md` WAS updated. No template file was added/renamed/removed, but the three-outcome template's applicability broadened materially (a documented general.md-composite mode), so a "Suited for" bullet + an rsh-3-2 example + a Selection-guidance note were added so `create-next-tasks` can select the composite shape. Every subsection still points to an existing file; the Template Reference list and per-category subsections remain in agreement.

## Validation

Ran `make test` (both suites, `WP_TESTS_LOAD_SEK_PRO=1` per the Makefile) after the code/test change:

- **Free suite**: 644 tests / 3269 assertions, 1 skipped (pre-existing, unrelated) — exit 0.
- **Premium suite**: 313 tests / 1647 assertions — exit 0. (312 → 313 = the one new L1 test; +4 assertions.)

The new test was confirmed discovered by name via `--testdox` (`--filter "value_override|compound"`), not merely an aggregate OK. No baseline-red pass-through; no pre-existing failures encountered. L2 (docblock) and L3 (planning-doc coordination note) are non-executable and do not affect the suites.

Per the template's post-closure-audit clause: the runtime-source change (L2 docblock in `RestController.php`) is comment-only and behaviour-inert; the test change (L1) is additive. Both PHPUnit suites — the only gates Phase 3 carries (`validations: [php-test]`, zero TypeScript) — were re-run green. There is no build/Playwright/live-render gate in Phase 3 to re-run.

## Recommend Re-Review

Recommend a light re-confirmation rather than a full re-review: the only executable change is one additive, green, named test; L2 and L3 are documentation. None touches the pagination write-path logic or the outcome-decision record. The orchestrator may mark rsh-3-review passed and advance to Phase 4.
