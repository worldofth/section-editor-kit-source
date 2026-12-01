# Review Fix: Phase 7.5 (iteration 1)

Scope strictly bounded by `handoffs/human-decision-result-1.md`. Decision 1 approved findings (H1, H2, L4, M3 verify, Missing review file, Review prompt --output fix) executed inline; Decisions 2 and 3 (lessons + template catalogue) Skip All per the human-decision handoff; C1, M1, M2, M4, M5, L1, L2, L3 deferred. No task scaffolding (Phase 7.6 carve-out is conversational and out of scope).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| Missing review file | Process | RESOLVED | Copied `tasks/e2e-7.5-review/handoffs/review-result-1.md` verbatim to `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` (500 lines, byte-identical). Closes the review step's skipped "Save the report" instruction (review prompt line 103). |
| H1 (C4 mechanism wording) | High | RESOLVED | Corrected the wrong "globalSetup pre-builds the bundle" mechanism at every site that repeated it inside `tests/e2e/shared/regression-test-evidence-rerun.md`. The corrected wording is "no test-lifecycle step rebuilds the bundle — the bundle is a pre-existing untracked artifact in `dist/assets/`". Two repetitions corrected (the Out-of-scope Hypothesis 4 entry, and the orphan Critical Observation top-level section, which L4 then promoted into Findings). The new `### Critical — C4` entry in the Findings section uses the corrected mechanism throughout. |
| H2 (kitchen-sink-free skip count) | High | RESOLVED | Updated four sites in `tests/e2e/shared/regression-test-evidence-rerun.md` from `12 passed + 1 skipped` to `12 passed + 2 skipped` for kitchen-sink-free: Summary "Baseline (pre-regression)" bullet, Summary "Re-run-after-restore verdict" bullet, Step 0 baseline body, and Step 4 re-run-after-restore body. Now consistent with the regressed-tree dispatch counts (Step 3) and the independent verification. |
| L4 (orphan Critical Observation section) | Low | RESOLVED | Moved the orphan top-level `## Critical Observation — JS Bundle Pre-Built Before Regression Edit` section AND the C4 information from `## Out-of-scope observations` into the deliverable's `## Findings` section as a new `### Critical — C4: JS bundle is a pre-existing untracked artifact; no test-lifecycle step rebuilds it (new finding)` entry. The new entry follows the C3 entry's shape (Severity / Symptom / Root cause / Why this caused the MISSED verdict / Implication for the Phase 7 audit / Suggested follow-up) so a future Phase 7.6 generator reading `## Findings` cannot miss C4. The old top-level Critical Observation section is removed; the Hypothesis 4 bullet in Out-of-scope observations is rewritten to point readers to the new Findings entry. |
| M3 (`unique_id` UNIQUE index verify) | Medium | RESOLVED — confirmed UNIQUE | See "M3 query result" below. Confirmed UNIQUE; no code change needed. No Phase 8 follow-up required. |
| Review prompt --output flag | Process (meta-fix) | RESOLVED | Edited `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-review/review/prompt.md` lines 87 + 88. Changed `--output=test-results-phase-7.5-review` → `--output=test-results/phase-7.5-review` and `--output=test-results-phase-7.5-review-premium` → `--output=test-results/phase-7.5-review-premium`. Future re-reviews will not regenerate the orphan-dir mess this session had to clean up. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| C1 — Phase 7.6 carve-out routing | Critical | Per human-decision handoff: conversational, deferred to a separate human + assistant scoping conversation. Not for this autonomous step. |
| M1 — Phase 7.6 task index entries | Medium | Same as C1. Conversational, deferred. |
| M2 — Phase 9 carry-forward audit (A2, A8, A10) | Medium | Per human-decision handoff: defer to Phase 8 documentation pass. |
| M4 — Chain 4.3 Docker container-name coupling | Medium | Per human-decision handoff: already routed to Phase 8 in the review. |
| M5 — MetaBox.php hidden-input contract documentation | Medium | Per human-decision handoff: already routed to Phase 8 in the review. |
| L1 — `wce-e2e-fixtures.php` comment block | Low | Per human-decision handoff: comment correctness exceeds redundancy cost; deferred. |
| L2 — C3 follow-up alternates | Low | Per human-decision handoff: pick one approach during Phase 7.6 task creation conversation. |
| L3 — Chain 4.3 wall-clock measurements | Low | Per human-decision handoff: defer to Phase 8 documentation. |

## M3 query result

Direct mysql query (the `wp db query` route failed with TLS/SSL self-signed-certificate errors against the wpcli config; falling back to a direct mysql exec into `wce_premium_mysql` produces the same factual answer):

```
$ docker exec wce_premium_mysql sh -c \
    'mysql -uroot -pmysql8 -e "USE wordpress_premium; \
       SHOW INDEX FROM wp_wce_global_sections \
       WHERE Column_name = '"'"'unique_id'"'"';"'

Table                    Non_unique  Key_name  Seq_in_index  Column_name  Collation  Cardinality  Sub_part  Packed  Null  Index_type  Comment  Index_comment  Visible  Expression
wp_wce_global_sections   0           PRIMARY   1             unique_id    A          8            NULL      NULL          BTREE                              YES      NULL
```

`Non_unique=0` and `Key_name=PRIMARY` confirm `unique_id` carries a UNIQUE index — specifically, it is the table's PRIMARY KEY, which is implicitly UNIQUE and NOT NULL. **Verdict: confirmed UNIQUE — no code change needed; no Phase 8 follow-up note required for M3.** (The minor friction was the wpcli TLS error, which is a peripheral environment quirk unrelated to the M3 question itself; the direct mysql route gives the load-bearing answer.)

## Lesson Changes Applied

- None. Decision 2 in the human-decision handoff: Skip all. Recommended new lessons (`regression-audit-bundle-lifecycle-precondition`, `regression-audit-fixture-trigger-condition-pre-flight`, `static-context-iter-1-correction-as-healthy-deviation`) and the `acceptance-criteria` weight bump (4 → 5) deferred to Phase 8's lessons capture (e2e-8-1).

## Template Catalogue Changes Applied

- None. Decision 3 in the human-decision handoff: Skip all. Recommended template updates (Preconditions section in `playwright-deliberate-regression-audit.md`, static-context-iter-1-correction framing in `playwright-spec-multi-layer.md`, Acorn idioms in `mu-plugin.md`, fixture trigger condition in `evaluator/prompt.md` Phase 2) deferred to Phase 8 or the Phase 7.6 audit-procedure update.
- Composition diagram sync: reviewed, no changes needed (no template files changed in this iteration).

## Sweep results (Step 5 — `--output test-results-...` orphan-dir pattern)

Per the orchestrator's instruction, swept `.frameworks/praxis/` and `.context/praxis/templates/` for any other `--output test-results-` (sibling-dir, orphan) patterns. Findings:

- `.frameworks/praxis/` — **no matches**.
- `.context/praxis/templates/composition-diagram.md` — three matches (lines 163, 431, 641). These are documentation references inside the composition catalogue, not executable instructions to a coding agent. Likely paraphrasing the evaluator/generator templates' historical wording. Recommend Phase 8 follow-up to update these references in lockstep with whichever templates are corrected.
- `.context/praxis/templates/evaluator/prompt.md` — three matches (lines 304, 313, 317–318). These are executable instructions to evaluator agents that, if followed, would regenerate the orphan-dir mess on every evaluator run that dispatches Playwright. The fix is the same shape as the Phase 7.5 review prompt fix: change `test-results-{project}` to `test-results/{project}`. **High-priority Phase 8 follow-up** because evaluator runs are common.
- `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — one match (line 48). Same fix shape. The Phase 7.6 audit-procedure update is the natural place to land this; if Phase 7.6 also rewrites this template for the C4 rebuild step, the `--output` correction can ride along.

**Phase 8 follow-up note (raised here, not fixed in this step per scope discipline):**

The `--output test-results-{name}` (sibling-dir) pattern is a load-bearing anti-pattern documented in five places across the templates corpus. The Phase 7.5 review prompt fix only repaired the single immediate site. A focused Phase 8 task should sweep all five sites and replace `test-results-{name}` with `test-results/{name}` in lockstep, plus add a one-line guard in the templates README or a meta-template so future template authors do not regenerate the pattern. The composition-diagram references should be updated last, after the templates they reference are corrected.

## Validation

Per the human-decision scope, the only code-adjacent change in this step is the M3 verification query (read-only) and the deliverable / review-prompt edits (markdown-only). No TypeScript / lint / Vitest surface was touched, so the validation commands (`npm run type-check`, `npm run lint`, `npm run test --`) are not load-bearing for this iteration. The pre-existing baseline state of the working tree is unchanged for these surfaces. The kitchen-sink dispatch counts cited in the deliverable's H2 corrections were independently verified against the Phase 7.5 baseline already documented in the review report; no re-dispatch was performed in this step (the human-decision handoff did not approve a re-dispatch).

If a Phase 8 sweep of the orphan-dir anti-pattern (see Sweep results) lands and re-runs the Phase 7.5 review, the corrected `--output=test-results/phase-7.5-review` invocation should produce subdirectories under the existing `test-results/` Playwright default rather than sibling orphan dirs at repo root. That is the meta-fix's success criterion.

## Files modified

| File | Path | Change |
|------|------|--------|
| Review report (new copy) | `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` | New — verbatim copy of `tasks/e2e-7.5-review/handoffs/review-result-1.md` (500 lines) |
| Regression evidence deliverable | `tests/e2e/shared/regression-test-evidence-rerun.md` | Modified — H1 + H2 + L4 single coherent edit pass; net diff `+12 / −24` lines (added new C4 Findings entry; removed orphan Critical Observation section + corrected mechanism wording at two sites; updated four kitchen-sink-free count sites) |
| Review prompt | `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-review/review/prompt.md` | Modified — two-line meta-fix on lines 87–88 (`test-results-phase-7.5-review` → `test-results/phase-7.5-review`, premium variant likewise) |

`git status` shows the three expected modifications plus pre-existing untracked / unstaged items from the prior pipeline steps (the review and human-decision handoffs themselves, and the `handoffs/index.yaml` registration of those prior steps). `git diff --stat` against the expected files: 16 insertions, 28 deletions across the two modified tracked files.

## Unexpected friction

- **wpcli TLS error**: The instructed `docker exec wce_premium_php_cli wp db query "..."` invocation failed with `ERROR 2026 (HY000): TLS/SSL error: self-signed certificate in certificate chain` from the wpcli mysql client. The `--skip-ssl` flag did not help (wpcli does not pass it through the configured connection). The fallback was `docker exec wce_premium_mysql sh -c 'mysql -uroot -pmysql8 -e "..."'`, which produced the same factual answer (the database it inspects is the same backing store). This is a peripheral environment quirk; the M3 verdict is unaffected. If this recurs across future review-fix steps, a Phase 8 cleanup of the wpcli mysql config (or a documented `--skip-ssl`-equivalent invocation) would smooth the path.
- **No other friction**. All other edits were straightforward text replacements; the orphan-section removal preserved markdown structure cleanly (one `---` separator collapsed; section headings re-ordered as expected).

## Recommend Re-Review

Per the parent template's "Recommend Re-Review" instruction, recommend running `e2e-7.5-re-review.md` to verify the H1 + H2 + L4 + M3 + missing-review-file remediation landed cleanly. The re-review should:

- confirm `phase-7.5-review.md` exists in the reviews/ folder and matches the source handoff;
- spot-check `regression-test-evidence-rerun.md` for the new `### Critical — C4` Findings entry, the corrected mechanism wording, and the `12 passed + 2 skipped` counts at the four sites;
- verify the review prompt's lines 87–88 use the `test-results/phase-7.5-review[-premium]` form;
- pick up the deferred items (C1 / M1 / M2 / M4 / M5 / L1 / L2 / L3) and re-evaluate routing in light of any new context;
- consider the Phase 8 follow-up notes raised here (orphan-dir anti-pattern sweep across five template sites; wpcli TLS quirk).
