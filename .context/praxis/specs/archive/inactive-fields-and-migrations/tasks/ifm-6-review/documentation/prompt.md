# Documentation — ifm-6-review: Phase 6 review

You are the documentation step in a review task pipeline. This adapts `templates/documentation/review.md` minimally — the template covers the full procedure (read prior handoffs → write progress session → update progress index → update task status → evaluate diagrams → craft commit message → process reflection).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-6-review`
- `task_title`: "Phase 6 review"
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff (the review report at `.../reviews/phase-6-review.md` AND the in-task `.../tasks/ifm-6-review/handoffs/review-result-*.md`)
- `human_decision_handoff`: path to the human-decision step's handoff
- `review_fix_handoff`: path to the review-fix step's handoff if that step ran. Absent if the human chose APPROVE or BLOCK.
- `task_status_intent`: `passed` or `failed`
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: 6
- `lessons_applied`: any lessons the review-fix step cited as applied

## Step 1 — Read prior handoffs

Read in order: the review report at `.../reviews/phase-6-review.md`, the in-task review-result handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict, finding counts by severity, the five Phase 6 appendices' PASS/FAIL or ✓/✗ tallies (A — Mass migration write-path audit; B — REST endpoint contract audit; C — Scale-test baseline capture; D — Assumption Validation Log updates; E — Free/premium boundary audit), AC-8 / AC-11 / AC-12 closure status, lesson recommendations, template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved, deferred, or skipped; verdict on lessons and template changes; whether any ✗ in an appendix was scoped for inline fix vs deferred.
- **From the review-fix handoff** (if present): which findings were actually applied, validation results, follow-on tasks suggested, whether the fix was split into waves, whether a re-review was recommended.

Do not paraphrase into a lossy summary; capture concrete decisions and outcomes.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md`.

Use `templates/session.md` as the structural starting point and populate with review-specific content:

- **Summary**: One or two sentences capturing the verdict and AC closures. Example: "Phase 6 review APPROVE; FR-13 three-step write strategy held end-to-end (Appendix A all checks PASS); free/premium boundary preserved (Appendix E all checks PASS, AC-12 closed); scale baseline captured at X.XX seconds for N=100 (Appendix C PASS); A2 Assumption Validation Log row shifted Pending → Confirmed (Appendix D). AC-8 and AC-11 closed."

- **Review findings**: Organise by severity. State whether each was fixed, deferred, or skipped, and why.

- **Phase 6 appendix outcomes**:
  - **Appendix A — Mass migration write-path audit**: per-step verification (wp_save_post_revision → update_post_meta → UsageIndexer::index_post in correct order; no wp_update_post; save_post bypass tested; per-post atomicity; scale-test latency captured). Cite AC-8 status.
  - **Appendix B — REST endpoint contract audit**: four routes, auth uniformity, auth-rejection coverage, response shape parity with spec FR-11. Cite AC-11 status if applicable.
  - **Appendix C — Scale-test baseline capture**: N≥100 fixture posts, elapsed-time captured, loose threshold passes, fixture cleanup, baseline value logged.
  - **Appendix D — Assumption Validation Log updates**: A2 row status shift (Pending → Confirmed / Refined / still Pending), evidence cited; A5 left Pending for Phase 7.
  - **Appendix E — Free/premium boundary audit**: free-build leak audit (3 greps zero hits — AC-12 status), Vite gate verification, no `use WCEPro` in free tree, bundle-rebuild precondition applied. Cite AC-12 status.

- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations (Decision 2), and template catalogue updates (Decision 3).

- **Remediation applied** (if review-fix ran):
  - Code (file paths, line ranges, summary)
  - Tests (any test-shape adjustments)
  - Lessons (which index entries touched, what changes)
  - Templates (which catalogue entries created/modified)

- **Deferrals**: Findings deferred to future phases or follow-on tasks; where the deferral is recorded.

- **Follow-on tasks suggested**: Any follow-on work flagged but not executed.

- **Lessons applied**: Lessons cited by the review-fix step. For Phase 6, likely candidates:
  - `mysql-temporary-table-reopen` — confirmation that the trap was avoided structurally (no UNION queries in the diff) or fixed in iteration; weight may stay or adjust.
  - `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — held cleanly through ifm-6-2's Playwright dispatch.
  - `wp-cross-plugin-hook-contract` (weight 3) — free→premium boundary direction preserved.
  - `premium-suite-default-test` (weight 2) — new tests discovered cleanly.
  - `playwright-spec-multi-layer-assertion-shape` (weight 4) — Layer 1 + Layer 2 present in ifm-6-2's spec.

- **Validation**: Final test counts, type-check, lint, Vitest, build, browser results for any review-fix wave(s). If review-fix did not run (APPROVE path), record "No validation re-run; Phase 6 implementation validations stand as the closing gate" and cite the validation counts from each implementation task.

- **AC closure narratives**: One paragraph per closing AC:
  - **AC-8** ("Mass migration works end-to-end"): closed via ifm-6-1's REST endpoints + ifm-6-2's admin page + ifm-6-3's write strategy. Evidence: the apply / apply-all handlers invoke the three-step FR-13 sequence; the React island consumes the endpoints; the Playwright spec exercises the end-to-end flow; the PHPUnit pins each layer.
  - **AC-11** ("Indexer refreshable + last-indexed badge"): closed via ifm-6-2's React island + ifm-6-3's explicit `UsageIndexer::index_post` call after each meta write. Evidence: the rebuild button is wired; the badge reads from the ranked-sections endpoint; index_post fires explicitly per write.
  - **AC-12** ("Free build excludes premium mass-migration code"): closed via ifm-6-2's `!isFreeBuild()` Vite gate + the ongoing leak audit in the evaluator. Evidence: `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build` produces a dist with zero massMigration / MassMigrationPage / wce-mass-migration symbols.

- **Assumption Validation Log A2 closure narrative**: One paragraph stating that A2 ("Bypassing save_post + wp_save_post_revision is the correct mass-migration write strategy") shifts Pending → Confirmed via ifm-6-3's save_post bypass tests (counter remains 0 after apply) + the scale-test baseline (100 posts processed without third-party hook firing). Reference the specific test method names and the scale-test elapsed-time figure.

Write as clear flowing prose with markdown for tables where helpful (the appendix-outcomes section).

## Step 3 — Update the progress index

Edit `{spec_path}/progress/index.yaml`:

1. Increment `total_sessions`.
2. Update `last_session` to the new number.
3. Append a `sessions` entry:
   - `id`: zero-padded new number
   - `file`: `session-{NNN}.md`
   - `task_id`: `ifm-6-review`
   - `phase`: 6
   - `date`: today's actual date
   - `type`: `review` (or `review-fix` if review-fix ran and modified code)
   - `verdict`: APPROVE / REQUEST_CHANGES / BLOCK
   - `lessons_applied`: list of lessons applied during this review (typically `[wp-cross-plugin-hook-contract, mysql-temporary-table-reopen, premium-suite-default-test, host-vs-container-path-discipline, bundle-rebuild-precondition-for-typescript-regressions, playwright-spec-multi-layer-assertion-shape]`)

## Step 4 — Update the task index

Edit `{spec_path}/tasks/index.yaml`:

- `ifm-6-review.status`: `passed` (APPROVE or successful REQUEST_CHANGES) or `failed` (BLOCK or unresolved REQUEST_CHANGES). Update `failure_count` and `last_failure_reason` per task-status-intent.

- Top-level fields:
  - `current_phase`: increment to 7 (Phase 6 complete) — only if APPROVE or successful REQUEST_CHANGES.
  - `next_task`: `ifm-7-1` — only if Phase 6 closes cleanly. If BLOCKed, leave at `ifm-6-review` for the human's follow-up.

- If review-fix landed any deviations during remediation, append entries to `ifm-6-review.deviations` AND increment `meta.deviation_tracking.current_count`.

## Step 5 — Evaluate diagrams

Read the architectural diagrams under `.context/praxis/diagrams/architecture/`:

- **`overall-architecture.md`**: Phase 6 added the Mass Migration premium admin page and the four /wce/v1/migrations/* REST endpoints. If the diagram has admin-page or REST-endpoint nodes, consider adding the mass-migration entries. Decisions:
  - If a previous task (ifm-6-2's documentation) already updated the diagram, no change.
  - If the diagram is high-level (does not enumerate individual admin pages), add a "Mass migration admin (premium)" node.
  - If a substantive update is warranted but feels out-of-scope for the review's documentation step, flag as a follow-on diagram task.

- **`crud-operations.md`**: Phase 6's mass-migration write path is distinct (bypasses save_post). If the diagram has a "Write paths" section, add a "Mass migration write path" node group showing the three-step sequence (wp_save_post_revision → update_post_meta direct → UsageIndexer::index_post). If ifm-6-3's documentation step deferred this update, the review's documentation step is the natural place to land it.

- **`reconciliation-flow.md`**: unaffected by Phase 6 (no per-page reconciliation changes).

Flag in the documentation-result handoff which diagrams were updated/deferred, with rationale.

## Step 6 — Craft commit message

Compose a commit message:

```
[ifm-6-review]: chore - Close Phase 6 review (N findings fixed)

Phase 6 review APPROVED. FR-13 three-step write strategy (wp_save_post_revision
→ update_post_meta → UsageIndexer::index_post) held end-to-end (Appendix A all
PASS). Free/premium boundary preserved with zero free-build leak (Appendix E,
AC-12 closed). Scale baseline at N=100 captured X.XX seconds (Appendix C).
A2 Assumption Validation Log row shifted Pending → Confirmed via save_post
bypass tests + scale baseline (Appendix D). AC-8 ("Mass migration works
end-to-end") and AC-11 ("Indexer refreshable") closed.

[If review-fix ran:]
Remediation: <one-line per finding fixed>.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Adjust counts and AC closure language to match the actual review outcome. If BLOCK or unresolved REQUEST_CHANGES, the commit message reflects the gap state, not closure.

## Step 7 — Process reflection

Write `handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`.

## Step 8 — Report

Return per `templates/handoff/documentation-result.md`. Include:

- Session number written
- Task status set
- Index updates (progress + tasks)
- Diagrams evaluated (which updated, which deferred, rationale)
- AC closure narratives (AC-8, AC-11, AC-12)
- A2 Assumption Validation Log status shift
- Commit message proposed
- Any anomalies

## Boundaries

- Do not modify source code (review-fix's territory).
- Do not re-run validation (review-fix's territory if needed).
- Do not commit (orchestrator owns git).
- Do not interpret the review verdict — pass through.

## Template variant choice rationale

This task uses `templates/documentation/review.md` (the review variant) because review tasks have a different shape from implementation tasks: inputs are review + human-decision + (optional) review-fix handoffs rather than a generator/evaluator pair; status writes are gated on the human's decision rather than the evaluator's verdict; diagram evaluation and commit messaging follow review-specific framing. The standard or deviation variants would not match the context fields (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`).
