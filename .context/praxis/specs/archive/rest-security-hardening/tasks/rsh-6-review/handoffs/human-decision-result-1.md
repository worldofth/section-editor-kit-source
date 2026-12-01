# Human Decision Result — rsh-6-review: Phase 6 (full-surface hardening)

Recorded by the orchestrator directly from the transcript. Source review: `.context/praxis/specs/rest-security-hardening/reviews/phase-6-review.md` (recommendation: APPROVE).

## Decision 1 — Code Findings: REQUEST_CHANGES ("fix all")

The human directed **fix all** code findings. Full scope, all severities:

- **L1** — `register_activation_hook` bonus-seam undercount. `generator-result-1.md:32` states "only two `register_activation_hook` calls exist (`UsageTable::install`, `GlobalSectionsTable::install`)"; a third exists at `site/web/app/plugins/section-editor-kit/section-editor-kit.php:103` → `[\SEK\PreviewController::class, 'onActivation']` (security-irrelevant to the global-sections REST surface, traced by the evaluator). Correct the count to acknowledge the third (irrelevant, dispositioned) hook.
- **L2** — "52-row reconciliation table" mislabel. `documentation-result-1.md:5,30` (and the rsh-6-1 commit message, which is already committed and left as historical record) describe the grep reconciliation as a "52-row" table; the actual table in `generator-result-1.md` § Step 1 has ~19–21 disposition rows. Correct the count in the documentation handoff summary.

Both are documentation-accuracy fixes in rsh-6-1's handoff artefacts. No production code is involved (A5 remains intact). BLOCK not invoked; no task marked failed.

## Decision 2 — Lessons: APPROVE

Section 2 recommended **no new lessons** (standout behaviour already covered by `handoff-runtime-read` ∩ `spec-assumption-verification`; both at appropriate weight; no deprecations/merges). Approve = nothing to apply.

## Decision 3 — Template Catalogue: APPROVE BOTH

- **Rec 1 (high)** — `templates/review/phase-review.md` (and `templates/generator/general.md`): add a directive that a review/generator scaffold referencing a carried residual/coordination-note must NOT hard-code the expected note *state* (`open`/`closed`) as a pass/fail assertion; instead phrase the check as "confirm the residual is dispositioned with a greppable `COORDINATION-NOTE (open|closed: ...)` token and assess the disposition." Apply inline.
- **Rec 2 (medium)** — `.context/praxis/config/commands.json` browser-testing/wysiwyg guidance: codify the TinyMCE Code→Visual resync gotcha (switch back to Visual, forcing `switchEditors.go()`, before submitting the outer form, or `tinymce.triggerSave()` silently overwrites the raw-mode HTML with the stale iframe content on save). Apply inline.

## Routing

REQUEST_CHANGES on Decision 1 + Approve on Decisions 2/3 → **review-fix** runs (not skipped). Scope for review-fix: apply L1 + L2 documentation-accuracy corrections; apply Template Rec 1 and Rec 2 inline; no lesson-index edits.
