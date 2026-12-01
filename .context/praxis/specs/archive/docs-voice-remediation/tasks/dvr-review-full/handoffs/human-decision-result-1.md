# Human Decision — dvr-review-full (full-spec closure review)

Recorded by the orchestrator from the main-thread decision gate.

## Decision 1: Code Findings
**Response: APPROVE — fix all.**
The reviewer's verdict was APPROVE with a single cosmetic Low finding. The human directed "fix all", which per the human-decision contract means every severity including Low. review-fix must remediate the one Low finding: the misleading `advisory_template: generator/general.md` label on the two code tasks (dvr-2-1, dvr-4-1), which are docs-site TypeScript/JS-check tasks rather than general.md generators.

Appendix A (all six acceptance criteria PASS, incl. tree-wide `rg -c '—' docs-site/` = 0), Appendix B (A1–A5 all Confirmed), and the Dual-Write sweep (canonical `reviews/phase-{1..4}-review.md` all present) were all accepted as-is. No AVL edit required.

## Decision 2: Lessons
**Response: APPROVE.**
Capture the proposed new lesson (weight 3, category `testing`): "a mechanical detector must not contain the token it detects" — the em-dash-in-regex trap that recurred in dvr-2-1 and dvr-4-1. review-fix creates `lessons/<id>.md` and appends the index entry (increment `total_lessons`). No weight/deprecation/merge changes to existing lessons.

## Decision 3: Template Catalogue
**Response: APPROVE.**
No hard template change is mandated; the review's Section 3 note is informational (product-docs-content.md judged well-evolved; the skill-implementation.md standing-note generalization sits at the right altitude for in-plugin-docs phases 2–5 to inherit). review-fix should record acknowledgement; no catalogue file edit is required unless review-fix judges the standing-note confirmation warrants a minor documentation touch.

## Routing
review-fix runs (Decision 1 fix-all + Decision 2 lesson approve + Decision 3 approve all feed the single review-fix step). After review-fix, proceed to documentation. Neither this step nor review-fix closes the spec — on the clean-APPROVE spine, documentation sets `next_task` to `dvr-final`, which performs the active.yaml→completed.yaml move and the Criterion-6 rename.
