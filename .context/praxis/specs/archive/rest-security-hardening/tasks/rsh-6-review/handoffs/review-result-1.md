# Review Result — rsh-6-review (Phase 6: Full-surface hardening review)

## Decision

**APPROVE.**

Report saved to `.context/praxis/specs/rest-security-hardening/reviews/phase-6-review.md`.

## What was reviewed

Phase 6 is the pre-ship verification phase: one implementation task (`rsh-6-1`) that adds no hardening and instead verifies the cumulative Phase 1–5 diff against three evidence contracts (inventory-independent programmatic-caller grep; five-part CVE-category checklist; agent-browser four-role matrix), plus this review. I re-ran the load-bearing enumerations and spot-checks against live source rather than trusting the handoffs.

## Certification (all pass)

- **Programmatic-caller grep**: inventory-independent, reproduced independently — 371/371 `global-sections` matches, 0 `wp_remote_*` repo-wide, `programmatic-edit_posts-caller` count = **0** (acceptance criterion met; A4 defense-in-depth re-confirmed). The two real write-callers (`RowActions.tsx` DELETE, `global-sections-edit.js` POST/PATCH) are `manage_options`-gated at both the PHP menu layer and the REST `permission_callback`.
- **Five-part checklist**: all five rows cite a concrete landed artefact + guarding test. I spot-checked authorization (three writes → `manageOptionsPermission` at RestController.php:610/718/765; reads stay `editPostsPermission`), SQL preparation (`GlobalSectionsRepository::list()` single-table prepared `LIMIT %d`), and the block-padding closure against live source.
- **Role matrix**: cell-complete across Contributor/Author/Editor/Administrator via agent-browser (not Playwright); `sage` activated + restored to `starterkit`; sanitization tested as Contributor/Author (not Editor, who holds `unfiltered_html`). Contributor/Editor get real `rest_forbidden` 403 on the raised writes; Admin CRUD works; reads stay 200 for all roles; non-admin stored `<script>` neutralized at top-level and nested depth; CF7 shortcode renders a working `<form>`.
- **Both PHPUnit suites green** (free 665/3296/1-skipped; premium 313/1647), unconditional. **A5 intact** — the rsh-6-1 commit `ef852ff5` touches zero production `.php`/`.ts`/`.tsx` (verified via `git show --name-only`).

## The stale-prompt issue (per orchestrator coordination note)

Confirmed against live source: the hero `<style>` block-padding residual was **already CLOSED** by commit `61478561` (Phase 5 review "fix all" override) one commit before rsh-6-1 began — `SectionDataSanitizer.php` excludes `block-padding` from `PASS_THROUGH_TYPES`, dispatches to `neutralizeBlockPadding()` (:307-309) with `CSS_DIMENSION_PATTERN` (:93, validator :367-396); `git show --stat 61478561` shows that file (+75/-4) + its test (+53) as the commit's only production changes. rsh-6-1 correctly emitted `COORDINATION-NOTE (closed: rsh-5-review, from rsh-5-2/phase-5-review M1)` rather than `(open)`. **I did NOT flag rsh-6-1 for the absent `(open)` token** — the stale expectation is this review's own scaffold error (`prompt.md:30`), addressed as a template recommendation, not a rsh-6-1 finding.

## Coordination-note sweep

No open notes remain to carry forward. The only `COORDINATION-NOTE (open)` grep hits are descriptive prose in scaffold/instruction files (the review prompt, generator/evaluator prompts, session narrative describing the stale framing) — not emitted register tokens. The one prior genuine register note (rsh-3-review L3, `sek_migrations_sweep_chunk_size` docs) is already `(closed: phase-5-review)` in `project-plan.md:195`. The hero residual note is `(closed)`. Nothing to disposition open.

## Findings

- **No Critical, no High, no Medium.** The ship gate is clean.
- **L1 (Low)**: bonus activation-hook seam undercounts — generator says "only two `register_activation_hook`" but three exist (missed `PreviewController::onActivation` at section-editor-kit.php:103). Already caught by the evaluator; the third hook is security-irrelevant to the global-sections REST surface. Documentation-fix only.
- **L2 (Low)**: `documentation-result-1.md` + commit message call it a "52-row reconciliation table"; the actual table has ~19-21 rows. Cosmetic count mislabel.

Neither Low warrants a review-fix cycle.

## Lessons & template notes

- Lesson application is clean across all 9 prescribed lessons; `handoff-runtime-read` + `spec-assumption-verification` are the stars (they caught the stale scaffold). **No new lessons recommended**, no weight changes possible (`handoff-runtime-read` already at ceiling 5).
- **Section 3 Recommendation 1 (high)**: `templates/review/phase-review.md` — review/generator scaffolds must NOT hard-code an expected coordination-note *state* (`open` vs `closed`) for a residual a predecessor phase may resolve mid-spec; assert "dispositioned with a greppable token" instead. This phase is the concrete evidence.
- **Section 3 Recommendation 2 (medium)**: `commands.json` browser-testing section — codify the TinyMCE Code→Visual resync gotcha (bit both rsh-6-1 and rsh-2-2).

## AVL

A3 left `Pending` with a documented deferral rationale (closure belongs to full-spec review) — defensible, not a stale row, below the prompt's Medium bar. A4 corroborated, no second flip required (already Confirmed at Phase 1). A1/A2/A5/A6 unchanged/Confirmed.

## Next

rsh-6-review is a human-review gate (`requires_human_review: true`). Present the APPROVE verdict + the two Low nits + the two Section 3 recommendations for the APPROVE/REQUEST_CHANGES/REDO decision. On APPROVE, next pending task is `rsh-review-full` (Phase 999 full-spec review), which inherits this phase's evidence.
