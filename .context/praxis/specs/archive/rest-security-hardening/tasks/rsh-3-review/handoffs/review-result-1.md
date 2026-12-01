# Review Result — rsh-3-review: Phase 3 (Input bounding & resource limits)

## Verdict

**APPROVE.** No Critical, High, or Medium findings. Three Low findings, all forward-looking (none block merge).

## Report location

`.context/praxis/specs/rest-security-hardening/reviews/phase-3-review.md` (first review — no prior phase-3 report existed; not a re-review).

## Scope reviewed

- Phase-start commit `a9b0c886` (Phase 3 task-folder creation) → HEAD `9680cf21`.
- Implementation commits: `0ed1c002` (rsh-3-1, four array/list bounds) and `9680cf21` (rsh-3-2, content-type sweep pagination + A5-tension Outcome B).
- Source files: `RestController.php`, `GlobalSectionsRepository.php`, `ClipboardRepository.php` (pro + free), plus three test files.

## Independent verification performed (not just trusting evaluator handoffs)

- **Re-ran `make test`**: free 644/3269 (1 pre-existing unrelated skip), premium 312/1643 — both suites green, exit 0.
- **Re-confirmed all 14 new tests by name via `--testdox`**: 8 rsh-3-2 (`RestEndpointsBoundTest`), 5 rsh-3-1 (`RestControllerTest`), 1 rsh-3-1 (`ClipboardRepositoryTest`).
- **Read the actual PHP diff** for all three source files and both handlers; verified reject-not-truncate on the `ids[]` cap, prepared+ordered LIMITs, the `$processPost` verbatim hoist, deterministic `ID ASC` paging, and single-table-reference (`count(page) < limit`, no companion COUNT).
- **Re-grepped the React callers** in `src/admin/mass-migration/MassMigrationPage.tsx` — confirmed single-shot fetches at `:273`/`:306`/`:348` and no cursor fields in `PreviewResponse`/`ApplyAllResponse`. The Outcome-B decision is correct on live evidence.
- **Confirmed A5**: `git diff --name-only` shows zero `.ts`/`.tsx` in the phase.
- **Confirmed `handleMigrationsApply` (single-post)** uses `post_id` directly and does not iterate the now-emptied `postIds` — no regression from the content-type `postIds => []` change.
- **Verified spec.md AVL row A5** was updated with Phase 3 re-confirmation.

## Findings summary

- **C/H/M**: none.
- **L1**: `value_override` `type`-union addition silently enables WP-core multi-type schema sanitization on a previously-raw param; no test pins that a compound (array/object) override survives unmutated end-to-end (common string path is covered by pre-existing test). Add a full-plumbing compound-value round-trip test or a docblock note.
- **L2**: the shipped-but-inert client-driven `offset`/`batch_size` contract uses OFFSET over a mutable set; when a future client activates it, prefer a keyset cursor (currently admin-gated + unused, so latent).
- **L3**: forward-pointer — document the new `sek_migrations_sweep_chunk_size` filter in Phase 5's rsh-5-1 DoS-responsibility docs.

## Spine sections populated

- Section 1 (Code Findings) — 3 Low + Process Observations.
- Section 2 (Lesson Recommendations) — Prescribed-vs-Applied (all 5+5 prescribed lessons applied and effective; noted `test-failures-never-out-of-scope` applied-but-unprescribed in rsh-3-2, not a defect) + Suggested Actions (one low-priority new-lesson candidate: "inert-when-absent optional REST params"; no weight changes).
- Section 3 (Template Catalogue) — Task Design Assessment, Manifest Summary table, Pattern Observations, 2 low-priority Specific Recommendations (codify the general.md + three-outcome composite; fold the acceptance-criteria wording-reconciliation clause into the three-outcome template).
- Phase 3-Specific Analyses appendix — Input-Bounding Coverage Matrix (6 rows, all PASS) + A5-Tension Outcome Note (Outcome B verified on all three axes + acceptance-criteria reconciliation) + coordination-note sweep (none open) + scope-bleed check (clean).

## Coordination notes

No open coordination notes found in the spec (`rg 'COORDINATION-NOTE (open)'` returned only a prior review's quoted-command line). Nothing to close or carry.

## Recommended next step

Phase 3 is approved. The orchestrator may mark rsh-3-review passed and advance the phase. L1/L2 are optional small carry-forwards (a follow-on review-fix, or notes into Phase 6's full-surface review); L3 is a natural input to rsh-5-1. None require REQUEST_CHANGES.
