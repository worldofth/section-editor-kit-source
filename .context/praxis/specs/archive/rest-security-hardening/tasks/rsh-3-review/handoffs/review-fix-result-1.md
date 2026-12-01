# Review-Fix Result — rsh-3-review: Phase 3 (Input bounding & resource limits)

**Execution path**: Inline (3 Low findings, 2 files of source/test + 3 metadata files — well within the inline-fix thresholds; no new tests to rewrite, no architectural change).

**Scope executed** (from `handoffs/human-decision-result-1.md`): fix all code findings L1–L3, author the approved weight-2 architecture lesson, apply both approved template recommendations. Scope was NOT re-asked.

## Findings Addressed

| Finding | Severity | Status | Disposition |
|---------|----------|--------|-------------|
| L1 — compound `value_override` round-trip not pinned | Low | Fixed (inline test) | New full-plumbing PHPUnit test |
| L2 — client-driven OFFSET-over-a-mutable-set skew (inert today) | Low | Fixed (inline docblock) | Caveat + keyset-cursor recommendation; keyset rewrite correctly deferred to activation per the review |
| L3 — `sek_migrations_sweep_chunk_size` has no operator-docs home yet | Low | Fixed (forward coordination note) | `COORDINATION-NOTE (open)` in `project-plan.md` rsh-5-1 bullet — Phase 5 folders do not exist, so a forward pointer is the correct call, not a Phase-5 edit now |

### L1 (correctness-first test hardening)
`site/web/app/plugins/section-editor-kit-pro/tests/Migrations/RestEndpointsTest.php` — added `test_apply_section_scope_compound_value_override_survives_unmutated`. Dispatches a nested associative override (mixed scalar leaf types, nested list + object) through the real apply endpoint so WP-core's multi-type `rest_sanitize_value_from_schema` actually runs, and asserts (`assertSame`, order/type-strict) the stored destination value in `_sek_data` is byte-identical to what was supplied. Red regression net against a future narrowing/reordering of the `value_override` type union. Confirmed by name via `--testdox`.

### L2 (documentation, in-scope half of the finding)
`site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — added a caveat to the `sweepContentTypePosts` docblock. The inert full-sweep path is unaffected; the paginated branch is OFFSET over a `publish`-filtered mutable set a future client loops across requests, so concurrent publish/unpublish/trash can skip/double-process a row. Prescribes a keyset cursor (`WHERE ID > last_seen_id ORDER BY ID ASC`) when a client activates the contract. The keyset rewrite itself is explicitly deferred by the review to activation time (path is admin-gated and unused today); the actionable-now half is the caveat.

### L3 (forward coordination note)
`.context/praxis/specs/rest-security-hardening/project-plan.md` — `COORDINATION-NOTE (open, from rsh-3-review L3)` inline in the rsh-5-1 readme bullet (the durable planning doc rsh-5-1 task-creation reads). Instructs the DoS-docs author to name the `sek_migrations_sweep_chunk_size` filter + `[1, 200]` clamp as the operator memory-vs-throughput tuning seam, with an explicit close condition. Judgement call per the human-decision latitude: forcing a Phase-5 edit now is impossible (no Phase 5 folders exist) and wrong; the coordination note is the correct disposition.

## Lesson Changes Applied
- **New** (Decision 2, APPROVED): `inert-when-absent-optional-rest-params` — weight 2, category `architecture`. Detail file written first (`lessons/inert-when-absent-optional-rest-params.md`), then index entry appended and `total_lessons` 82 → 83. Captures the `default`-omission mechanic (`get_param() === null` distinguishes absent from supplied), positioned as distinct from `three-outcome-diagnostic-framework`. No weight adjustments / deprecations / merges (none were approved).

## Template Catalogue Changes Applied
- **Rec 1** (`templates/generator/three-outcome-categorisation-context.md`): new `## Composing with general.md` section documenting the composite (static three-outcome context + `general.md` backbone + evaluator arch-decision phase greps `## Outcome decision` by name), citing rsh-3-2.
- **Rec 2** (same file, Section 4 Action paths): folded in the acceptance-criteria wording-reconciliation clause (record literal-verb-vs-true-criterion reconciliation in documentation when the outcome satisfies intent via a non-literal mechanism), citing rsh-3-2's "paginate" → internal-chunking case.
- **Composition-diagram sync**: `templates/composition-diagram.md` WAS updated — no template file was added/renamed/removed, but the three-outcome template's applicability broadened materially (documented general.md-composite mode), so a "Suited for" bullet + an rsh-3-2 example + a Selection-guidance note were added so `create-next-tasks` can select the composite. Catalogue verification checklist re-run: every subsection points to an existing file; Template Reference list and subsections agree.

## Validation
`make test` (both suites, `WP_TESTS_LOAD_SEK_PRO=1` per Makefile), post-change:
- Free: 644 tests / 3269 assertions, 1 skipped (pre-existing, unrelated) — exit 0.
- Premium: 313 tests / 1647 assertions — exit 0 (312 → 313 = the L1 test; +4 assertions).
- New test confirmed by name via `--testdox` (not aggregate-only): `✔ Apply section scope compound value override survives unmutated`.

No baseline-red encountered; no pre-existing failures to fix. Phase 3 carries only `[php-test]` gates (zero TypeScript, per A5) — both re-run green. No build/Playwright/live-render gate exists in this phase to re-run. L2 is comment-only + behaviour-inert; L3 is a planning-doc note — neither affects the suites.

## Progress
Recorded `progress/session-008.md` (`type: review-fix`); registered in `progress/index.yaml` (total_sessions 7 → 8).

## Recommend Re-Review
Light re-confirmation rather than a full re-review: the sole executable change is one additive, green, named test; L2/L3 are documentation; nothing touches the pagination write-path logic or the outcome-decision record. Orchestrator may mark rsh-3-review passed and advance to Phase 4.
