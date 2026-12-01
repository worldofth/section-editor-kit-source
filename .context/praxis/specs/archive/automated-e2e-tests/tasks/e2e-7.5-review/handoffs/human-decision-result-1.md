# Human-Decision Handoff — e2e-7.5-review (iteration 1)

Captures the human scoping decisions for the Phase 7.5 review report (`reviews/phase-7.5-review.md`, `handoffs/review-result-1.md`).

## Decision 1 — Verdict on review report

**Verdict**: REQUEST_CHANGES (matching the review's recommendation).

A10 stays Invalidated. Phase 7.5's six implementation tasks delivered cleanly, but the audit re-run surfaced two new structural gaps (C3, C4). Phase 7.6 is the agreed carve-out — but Phase 7.6 task scaffolding is **out of scope** for this review-fix step, because creating tasks via Praxis is a conversational route requiring human dialogue (per the project's `Conversational Task Delegation` memory). Phase 7.6 will be scoped separately by the human after this review-fix completes.

### Approved findings for inline remediation

- **H1** — Edit `tests/e2e/shared/regression-test-evidence-rerun.md`'s "Critical Observation" section (and any other location that repeats the wrong mechanism) to correct the C4 description from "globalSetup pre-builds the bundle" to **"no test-lifecycle step rebuilds the bundle — the bundle is a pre-existing untracked artifact in `dist/assets/`."**

- **H2** — Edit the same deliverable's Step 0 (baseline) and Step 4 (re-run-after-restore) claims for kitchen-sink-free from `12 passed + 1 skipped` to **`12 passed + 2 skipped`** (matching the regressed-tree dispatch and independent verification).

- **L4** — Move the orphaned `## Critical Observation — JS Bundle Pre-Built Before Regression Edit` top-level section (and the C4 information currently in "Out-of-scope observations") into the deliverable's `## Findings` section as a new `### Critical — C4` entry, so a future Phase 7.6 generator reading `## Findings` doesn't miss C4.

- **M3** — Run `SHOW INDEX FROM wce_global_sections;` via `docker exec wce_premium_php_cli wp db query ...` to confirm `unique_id` has a UNIQUE index. Likely a no-op verification: if confirmed UNIQUE, no code change. If NOT UNIQUE, do not amend in this step — instead surface as a Phase 8 follow-up note (do not silently fix; the implications would warrant a discussion).

- **Missing review file** — The review step skipped the `Save the report to .context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` instruction (line 103 of the review prompt). Copy `tasks/e2e-7.5-review/handoffs/review-result-1.md` to `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` (verbatim — same content, both paths).

- **Review prompt fix (--output flag)** — The review prompt at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-review/review/prompt.md` lines 87–88 instructs `--output=test-results-phase-7.5-review` and `--output=test-results-phase-7.5-review-premium` (sibling dirs at repo root, the orphan-dir anti-pattern). Edit those two lines to use `--output=test-results/phase-7.5-review` and `--output=test-results/phase-7.5-review-premium` (subdirectories of the existing `test-results/` Playwright default). This prevents future re-reviews from regenerating the orphan-dir mess that this session had to clean up.

### Skipped findings (defer; not for this review-fix)

- **C1** — Phase 7.6 carve-out routing. Acknowledged. Action belongs to a separate human + assistant scoping conversation, not to this autonomous step.
- **M1** — Phase 7.6 task index entries. Same reason as C1; conversational, deferred.
- **M2** — Phase 9 carry-forward audit (A2, A8, A10). Defer to Phase 8 documentation pass.
- **M4** — Chain 4.3 Docker container-name coupling. Defer to Phase 8 (already routed there in the review).
- **M5** — MetaBox.php hidden-input contract documentation. Defer to Phase 8 (already routed there in the review).
- **L1** — `wce-e2e-fixtures.php` comment block. Defer; comment correctness exceeds redundancy cost.
- **L2** — C3 follow-up alternates. Pick one approach during Phase 7.6 task creation conversation, not now.
- **L3** — Chain 4.3 wall-clock measurements. Defer to Phase 8 documentation.

## Decision 2 — Lesson catalogue changes

**Skip all.** The human chose not to add lessons in this review-fix iteration. New lessons (`regression-audit-bundle-lifecycle-precondition`, `regression-audit-fixture-trigger-condition-pre-flight`, `static-context-iter-1-correction-as-healthy-deviation`) and weight bumps (`acceptance-criteria` 4 → 5) can be revisited during Phase 8's lessons capture (e2e-8-1) where the broader review of phases 1–7 lessons already happens.

## Decision 3 — Template catalogue changes

**Skip all.** The human chose not to update template files in this review-fix iteration. Recommended template updates (Preconditions section in `playwright-deliberate-regression-audit.md`, static-context-iter-1-correction framing in `playwright-spec-multi-layer.md`, Acorn idioms in `mu-plugin.md`, fixture trigger condition in `evaluator/prompt.md` Phase 2) can be revisited during Phase 8 or as part of the Phase 7.6 audit-procedure update.

## Notes for the executing agent

- All approved fixes are inline-only — no new task entries to create.
- Touch only the files explicitly named above. No scope expansion.
- For H1, H2, L4: the file is `tests/e2e/shared/regression-test-evidence-rerun.md`. Make a single coherent edit pass; do not split into multiple edits if the locations overlap.
- For the review prompt --output fix: this is a meta-fix that prevents future regression of the test-results orphan-dir mess. The user has saved a `feedback_playwright_output_dirs.md` memory; this fix puts the rule into the prompt so future review runs comply automatically.
- After all inline fixes land, verify nothing else in `.frameworks/praxis/` or `.context/praxis/templates/` references `--output test-results-...` (sibling) — if it does, surface the additional sites as a Phase 8 follow-up note rather than expanding scope here.
