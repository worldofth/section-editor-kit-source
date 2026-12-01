# Human Decision — Phase 6 Review

This script pauses the pipeline for human review of Phase 6. The orchestrator (running in the main conversation thread, not a subagent) presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-6-review.md` carries:
- Section 1 — Code Findings (severity-categorised)
- Section 2 — Lesson Recommendations
- Section 3 — Template Catalogue Recommendations
- Phase 6-Specific Analyses (Appendix A: Mass migration write-path audit; Appendix B: REST endpoint contract audit; Appendix C: Scale-test baseline capture; Appendix D: Assumption Validation Log updates; Appendix E: Free/Premium boundary audit)
- Final Recommendation

The orchestrator should present the five appendices' PASS/FAIL tallies alongside Decision 1 — the appendices are the load-bearing audit of Phase 6's central risks (FR-13 three-step write strategy correctness + free/premium boundary discipline). FAILs in Appendix A or Appendix E are Critical-equivalent regardless of Section 1's severity categorisation.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Present Phase 6-Specific Analyses appendix verdicts:**

- **Appendix A — Mass Migration Write-Path Audit**: [PASS / FAIL tally; AC-8 status MET/UNMET/PARTIAL]
- **Appendix B — REST Endpoint Contract Audit**: [PASS / FAIL tally; auth-rejection coverage complete?]
- **Appendix C — Scale-Test Baseline Capture**: [PASS / FAIL tally; measured baseline elapsed time]
- **Appendix D — Assumption Validation Log Updates**: [A2 status: Pending / Refined / Confirmed]
- **Appendix E — Free/Premium Boundary Audit**: [PASS / FAIL tally; AC-12 status MET/UNMET/PARTIAL]

A FAIL in Appendix A (FR-13 ordering wrong, wp_update_post present, save_post bypass not tested) is Critical-equivalent. A FAIL in Appendix B's auth-rejection coverage on apply / apply-all is Critical-equivalent. A FAIL in Appendix C's latency capture is Medium-equivalent. A FAIL in Appendix D's A2 row update is Medium-equivalent (audit-trail gap). A FAIL in Appendix E's free-build leak or boundary inversion is Critical-equivalent.

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix for code and proceeds to documentation. AC-8, AC-11, AC-12 closed.

Use when:
- All five appendices PASS
- No critical or high-severity findings in Section 1
- All findings are minor and can be addressed in future work
- FR-13 three-step write strategy holds end-to-end
- Free/premium boundary preserved
- Scale baseline captured

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to review-fix for code remediation.

Use when:
- Appendix A reports FR-13 ordering wrong, wp_update_post present, or save_post bypass not tested
- Appendix B reports auth-callback inconsistency or missing auth-rejection tests
- Appendix C reports scale-test missing or latency capture absent
- Appendix D reports A2 row not updated
- Appendix E reports a free-build leak or boundary inversion
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate to Phase 7

Note: "Fix all" means every severity level. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention required before pipeline continues.

Use when:
- FR-13 three-step ordering is wrong (Step 3 before Step 2; data integrity risk)
- `wp_update_post` present in apply / apply-all path (save_post bypass defeated; mass-migration trigger storm)
- Free→premium boundary inversion (free plugin imports `WCEPro\…`)
- Free-build dist leak (massMigration symbols in free plugin's dist/assets/ after free build — AC-12 fundamentally broken)
- Auth bypass on any /wce/v1/migrations/* route (non-admin gains mass-migration capability)
- `index_post` invoked BEFORE `update_post_meta` (index reflects stale data)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1, H1, H2, and Appendix A's ordering issue")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2, or "None"]

Specific to Phase 6:

- The `mysql-temporary-table-reopen` lesson (weight 2) was prescribed for the scale test. If the trap surfaced and was avoided (or fixed in iteration), the lesson worked-as-designed; consider sharpening if the avoidance was tight. If the trap fully avoided structurally (no UNION queries were attempted), recommend a slight weight reduction or summary clarification noting Phase 6 was a clean low-risk surface.
- The `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5) was applied for ifm-6-2's Playwright dispatch. If the discipline held through every iteration, confirm weight 5; if a regression slipped due to skipped rebuild, sharpen the wording.
- The `wp-cross-plugin-hook-contract` lesson (weight 3) was prescribed for cross-plugin reads of WCE\ConfigLoader / WCE\Migrations\Path. If the priority hierarchy / boundary direction held, confirm weight 3.
- The `premium-suite-default-test` lesson (weight 2) is the standing discipline for new premium PHPUnit cases. Phase 6 adds ~8 new tests; if all discovered cleanly under default `make test`, the lesson held.
- The `playwright-spec-multi-layer-assertion-shape` lesson (weight 4) was applied for ifm-6-2's spec. If Layer 1 + Layer 2 surfaced regressions Layer 1 alone would have missed, confirm or sharpen.

For each recommendation, respond:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3, or "None"]

Specific to Phase 6, likely candidates:

1. **Add `generator/rest-endpoint-php.md`** as a first-class catalogue entry. ifm-6-1 inlined REST endpoint authoring conventions (route registration, permission_callback shape, args validation with handle pattern, handler return shape, PHPUnit auth-rejection patterns). Future REST tasks would benefit from a dedicated template rather than re-deriving from existing files.

2. **Add `generator/scale-test-php.md`**. ifm-6-3's scale-test fixture pattern (factory->post->create at N=100 + microtime + STDERR log + tearDown via wp_delete_post) is generalisable. Priority is lower (single use case so far).

3. **Extend `templates/documentation/deviation.md`** with a "Write-strategy / hook-bypass deviation shapes" section — wp_save_post_revision return-value semantics, wp_slash double-slashing, hook-firing verification via counter, per-post atomicity vs transactional rollback decisions. Phase 6 surfaced these shapes; codifying prevents future generators from re-deriving.

4. **Add `templates/generator/multi-surface-integration.md`** — ifm-6-2's integration-sites file straddled TypeScript + PHP + Vite + Playwright. Cross-surface integration tasks may benefit from a shared scaffold.

For each recommendation, respond:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template catalogue recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs after the human-decision step — it records the review outcome, writes the progress session, updates task status, and proposes the commit message.
